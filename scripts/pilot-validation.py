"""Exercise the solo pilot through the Web app on a fresh Compose stack."""

import argparse
import re
import struct
import subprocess
import zlib
from collections.abc import Callable
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import Browser, Page, expect, sync_playwright


STAGES = ["Draft", "Translation", "Cleaning", "Typesetting", "QA", "Approved", "Published"]
FINAL_VERSION = 4
MANGA_LAYOUT = "Manga · right to left"
STRIP_LAYOUT = "Long strip · vertical"


def compose_origin(project: str, service: str, container_port: int) -> str:
    command = [
        "docker", "compose", "-p", project,
        "-f", "compose.yaml", "-f", "scripts/pilot-validation.compose.yaml",
        "port", service, str(container_port),
    ]
    result = subprocess.run(
        command, cwd=Path(__file__).resolve().parents[1], text=True, capture_output=True
    )
    if result.returncode:
        raise SystemExit(f"Cannot find {service} in Compose project {project}: {result.stderr.strip()}")
    binding = re.fullmatch(r"127\.0\.0\.1:([1-9][0-9]*)", result.stdout.strip())
    if not binding:
        raise SystemExit(f"Expected one loopback port for {service} in Compose project {project}.")
    return f"http://localhost:{binding[1]}"


def read_json_response(page: Page, url: str, action: Callable[[], object]):
    with page.expect_response(lambda response: response.url == url and response.request.method == "GET") as pending:
        action()
    response = pending.value
    assert response.ok, f"{url} returned HTTP {response.status}"
    return response.json()


def fixture_image(chapter: int, page: int, version: int) -> bytes:
    """Make distinct, synthetic 800×1000 PNGs without downloading artwork."""

    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    pixel = bytes((chapter * 70, page * 53 % 256, version * 40))
    row = b"\0" + pixel * 800
    # Encode the full page number as well as varying the visible color.
    first_row = b"\0" + page.to_bytes(4, "big") + row[5:]
    header = struct.pack(">IIBBBBB", 800, 1000, 8, 2, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(first_row + row * 999))
        + chunk(b"IEND", b"")
    )


def sign_in(page: Page) -> None:
    page.get_by_label("Email").fill("admin@nyxo.local")
    page.get_by_label("Password").fill("changeme123")
    page.get_by_role("button", name="Sign in", exact=True).click()


def expect_stage(page: Page, name: str) -> None:
    expect(page.get_by_text(f"Stage: {name}", exact=True)).to_be_visible()


def complete_task(page: Page) -> None:
    page.get_by_role("button", name="Start task").click()
    complete = page.get_by_role("button", name="Complete task")
    complete.click()
    expect(complete).to_have_count(0)


def upload_pages(page: Page, chapter: int, page_count: int, asset_type: str, version: int) -> None:
    assets = page.get_by_role("region", name="Assets")
    for number in range(1, page_count + 1):
        assets.get_by_role("combobox", name="Asset type").select_option(asset_type)
        assets.get_by_role("spinbutton", name="Start page").fill(str(number))
        assets.get_by_label("Images").set_input_files({
            "name": f"chapter-{chapter}-{asset_type}-{number}.png",
            "mimeType": "image/png",
            "buffer": fixture_image(chapter, number, version),
        })
        assets.get_by_role("button", name="Upload images").click()
        expect(assets.get_by_role("status")).to_have_text(
            re.compile(r"^(?:Image uploaded|Uploaded 1 image)\.$")
        )
        expect(assets.get_by_text(f"{asset_type} · Page {number}", exact=True)).to_be_visible()
    if asset_type != "final":
        first = assets.get_by_role("listitem").filter(
            has=page.get_by_text(f"{asset_type} · Page 1", exact=True)
        )
        first.get_by_role("button", name="Preview").click()
        expect_image(page, f"{asset_type} page 1", fixture_image(chapter, 1, version))
        assets.get_by_role("button", name="Close preview").click()


def expect_image(page: Page, alt: str, expected: bytes) -> None:
    image = page.get_by_alt_text(alt, exact=True)
    expect(image).to_be_visible()
    expect(image).to_have_js_property("naturalWidth", 800)
    src = image.get_attribute("src")
    assert src, f"{alt} has no image URL"
    response = page.request.get(src)
    assert response.ok, f"{alt} image returned HTTP {response.status}"
    assert response.body() == expected, f"{alt} does not show the expected fixture"


def review(
    page: Page, number: int, expected_image: bytes, *, correction: bool = False, decision: str = "Approve"
) -> None:
    page.get_by_role("button", name="Review release").click()
    dialog = page.get_by_role("dialog", name="Review release")
    if not correction:
        dialog.get_by_role("combobox", name="Final page").select_option(label=f"Page {number}")
    expect_image(page, f"Final page {number}", expected_image)

    note = "Checked the page against the validation fixture."
    dialog.get_by_role("textbox", name="Page note", exact=True).fill(note)
    dialog.get_by_role("button", name="Add page note").click()
    expect(dialog.get_by_text(note)).to_be_visible()
    dialog.get_by_role("textbox", name="Review notes").fill(
        "Reviewed the pilot image and recorded a page-level annotation."
    )
    dialog.get_by_role("button", name=decision, exact=True).click()
    expect(dialog).to_be_hidden()


def submit_correction(page: Page, chapter: int, number: int, replacement: bytes) -> None:
    correction = page.get_by_role("region", name="Published page correction")
    correction.get_by_role("combobox", name="Page to replace").select_option(label=f"Page {number}")
    correction.get_by_label("Replacement image").set_input_files({
        "name": f"chapter-{chapter}-replacement-{number}.png",
        "mimeType": "image/png",
        "buffer": replacement,
    })
    correction.get_by_role("button", name="Submit correction").click()
    expect(correction.get_by_text(f"Page {number} has a replacement waiting for QA.")).to_be_visible()
    expect_stage(page, "QA")


def read_chapter(page: Page, reader_base: str, chapter: int) -> None:
    first_url = f"{reader_base}/1"
    second_page = fixture_image(chapter, 2, FINAL_VERSION)
    layout = page.get_by_role("combobox", name="Reading layout")
    pages = page.get_by_role("region", name="Chapter pages")
    jump = page.get_by_role("combobox", name="Jump to page")

    expect_image(page, "Page 1", fixture_image(chapter, 1, FINAL_VERSION))
    expect(page).to_have_url(first_url)
    expect(layout.locator("option:checked")).to_have_text(MANGA_LAYOUT)
    pages.press("ArrowLeft")
    expect_image(page, "Page 2", second_page)

    layout.select_option(label="Western · left to right")
    jump.select_option(label="Page 1")
    expect(page).to_have_url(first_url)
    pages.press("ArrowRight")
    expect_image(page, "Page 2", second_page)

    layout.select_option(label=STRIP_LAYOUT)
    expect(page).to_have_url(reader_base)
    expect(page.get_by_role("img", name="Page 1", exact=True)).to_be_visible()
    expect_image(page, "Page 2", second_page)
    page.reload()
    expect(layout.locator("option:checked")).to_have_text(STRIP_LAYOUT)
    expect(jump.locator("option:checked")).to_have_text("Page 2")
    layout.select_option(label=MANGA_LAYOUT)


def run_release(page: Page, base_url: str, api_origin: str, chapter: int) -> str:
    catalog = read_json_response(
        page, f"{api_origin}/v1/catalog/chapters", lambda: page.goto(f"{base_url}/board")
    )
    candidates = [entry for entry in catalog["data"] if entry["number"] == str(chapter)]
    assert len(candidates) == 1, f"Expected exactly one seeded Chapter {chapter}"
    entry = candidates[0]
    page_count = entry["pageCount"]
    assert isinstance(page_count, int) and page_count >= 2, "The fixture needs at least two pages"
    print(f"Chapter {chapter}: creating Draft and completing production tasks", flush=True)
    page.get_by_role("combobox", name="Chapter", exact=True).select_option(
        value=entry["id"]
    )
    page.get_by_role("button", name="Create release").click()
    expect(page).to_have_url(re.compile(rf"{re.escape(base_url)}/release/[0-9a-f-]+$"))
    release_url = page.url
    release_id = release_url.rsplit("/", 1)[1]
    reader_base = f"{base_url}/chapter/{release_id}"

    expect_stage(page, "Draft")
    upload_pages(page, chapter, page_count, "raw", 1)
    page.get_by_role("button", name="Advance", exact=True).click()
    for stage in STAGES[1:5]:
        expect_stage(page, stage)
        if stage == "Cleaning":
            upload_pages(page, chapter, page_count, "cleaned", 2)
        if stage == "Typesetting":
            upload_pages(page, chapter, page_count, "typeset", 3)
            upload_pages(page, chapter, page_count, "final", FINAL_VERSION)
        page.get_by_role("button", name="Add task").click()
        complete_task(page)
    expect(page.get_by_text("Ready for a QA decision.")).to_be_visible()
    expect(page.get_by_role("button", name="Publish privately")).to_have_count(0)

    correction_page = min(5, page_count)
    original = fixture_image(chapter, correction_page, FINAL_VERSION)
    print(f"Chapter {chapter}: reviewing, publishing privately and opening the reader", flush=True)
    review(page, correction_page, original)
    expect_stage(page, "Approved")
    page.get_by_role("button", name="Publish privately").click()
    expect_stage(page, "Published")
    link = page.get_by_role("link", name="Open in reader")
    expect(link).to_have_attribute("href", f"/chapter/{release_id}")
    chapter_endpoint = f"{api_origin}/v1/chapter/{release_id}"
    payload = read_json_response(page, chapter_endpoint, link.click)
    publication = payload["publication"]
    assert publication["visibility"] == "private" and publication["status"] == "live"
    assert [entry["pageNumber"] for entry in payload["pages"]] == list(range(1, page_count + 1))
    read_chapter(page, reader_base, chapter)
    reader_url = f"{reader_base}/{correction_page}"

    print(f"Chapter {chapter}: checking the original during QA and the corrected reader URL", flush=True)
    page.goto(release_url)
    if chapter == 1:
        rejected = fixture_image(chapter, correction_page, 5)
        submit_correction(page, chapter, correction_page, rejected)
        review(page, correction_page, rejected, correction=True, decision="Reject")
        expect(page.get_by_text("reopened", exact=True)).to_be_visible()
        complete_task(page)

    replacement = fixture_image(chapter, correction_page, 6)
    submit_correction(page, chapter, correction_page, replacement)
    during = read_json_response(page, chapter_endpoint, lambda: page.goto(reader_url))
    assert during["publication"] == publication
    expect_image(page, f"Page {correction_page}", original)
    expect(page).to_have_url(reader_url)

    page.goto(release_url)
    review(page, correction_page, replacement, correction=True)
    expect_stage(page, "Published")
    expect(page.get_by_role("link", name="Open in reader")).to_have_attribute(
        "href", f"/chapter/{release_id}"
    )
    after = read_json_response(page, chapter_endpoint, lambda: page.goto(reader_url))
    assert after["publication"] == publication
    expect_image(page, f"Page {correction_page}", replacement)
    expect(page).to_have_url(reader_url)
    print(
        f"PASS: Chapter {chapter} ({release_id}), correction visible at the original reader URL",
        flush=True,
    )
    return f"/chapter/{release_id}/1"


def check_reader_access(browser: Browser, base_url: str, api_origin: str, reader_paths: list[str]) -> None:
    # A new page opens a separate context without the operator's cookies or preferences.
    guest = browser.new_page(has_touch=True, viewport={"width": 390, "height": 844})
    for path in reader_paths:
        endpoint = f"{api_origin}/v1{path.rsplit('/', 1)[0]}"
        assert guest.request.get(endpoint).status == 401, f"{endpoint} must require authentication"
        guest.goto(f"{base_url}{path}")
        expect(guest).to_have_url(f"{base_url}/login?next={quote(path, safe='')}")
        expect(guest.get_by_role("heading", name="Sign in to NYXO")).to_be_visible()
    print("PASS: both reader links require sign-in", flush=True)

    sign_in(guest)
    expect(guest).to_have_url(f"{base_url}{reader_paths[-1]}")
    first_page = guest.get_by_role("img", name="Page 1", exact=True)
    expect(first_page).to_have_js_property("naturalWidth", 800)
    first_page.tap(position={"x": 20, "y": 60})
    second_page = guest.get_by_role("img", name="Page 2", exact=True)
    expect(second_page).to_have_js_property("naturalWidth", 800)
    print("PASS: sign-in returns to the chapter and a mobile side tap advances the page", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True, help="Disposable nyxo-pilot-check-* Compose project")
    project = parser.parse_args().project
    if not re.fullmatch(r"nyxo-pilot-check-[a-z0-9-]+", project):
        parser.error("Use a fresh Compose project with the nyxo-pilot-check- prefix.")
    base_url = compose_origin(project, "web", 3000)
    api_origin = compose_origin(project, "api", 8888)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        try:
            page = browser.new_page()
            page.goto(f"{base_url}/login?next=/board")
            sign_in(page)
            expect(page).to_have_url(f"{base_url}/board")
            workflow = page.get_by_role("region", name="Production workflow")
            expect(workflow.get_by_role("heading")).to_have_text(STAGES)
            expect(
                workflow.get_by_role("link"), "Use a fresh Compose project with no releases"
            ).to_have_count(0)
            reader_paths = [run_release(page, base_url, api_origin, chapter) for chapter in (1, 2)]
            assert len(set(reader_paths)) == 2, "Expected two distinct releases"
            check_reader_access(browser, base_url, api_origin, reader_paths)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
