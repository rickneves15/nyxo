"""Exercise the solo pilot through the Web app on a fresh Compose stack."""

import argparse
import os
import re
import struct
import subprocess
import zlib
from collections.abc import Callable
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import Browser, Page, expect, sync_playwright


WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]


def inject_axe(page: Page) -> None:
    """Inject axe-core into the page for accessibility testing."""
    page.add_script_tag(url="https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.14.1/axe.min.js")


def check_accessibility(page: Page, context: str) -> None:
    """Run axe-core accessibility checks on the current page."""
    violations = page.evaluate(
        """(tags) => axe.run({ runOnly: { type: 'tag', values: tags } }).then(r => r.violations)""",
        WCAG_TAGS,
    )
    assert len(violations) == 0, f"{context}: {violations}"
    print(f"PASS: Accessibility check - {context}")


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
    assets.get_by_role("combobox", name="Asset type").select_option(asset_type)
    assets.get_by_label("Images").set_input_files([
        {
            "name": f"chapter-{chapter}-{asset_type}-{number}.png",
            "mimeType": "image/png",
            "buffer": fixture_image(chapter, number, version),
        }
        for number in range(1, page_count + 1)
    ])
    assets.get_by_role("button", name="Upload images").click()
    noun = "image" if page_count == 1 else "images"
    expect(assets.get_by_role("status")).to_have_text(f"Uploaded {page_count} {noun}.", timeout=60000)
    expect(assets.get_by_text(f"{asset_type} · Page {page_count}", exact=True)).to_be_visible()
    if asset_type != "final":
        first = assets.get_by_role("listitem").filter(has_text=re.compile(rf"^{asset_type} · Page 1\b"))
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

    inject_axe(page)
    check_accessibility(page, f"QA review dialog {'(correction)' if correction else ''}")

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
    second_page = fixture_image(chapter, 2, 4)
    layout = page.get_by_role("combobox", name="Reading layout")
    pages = page.get_by_role("region", name="Chapter pages")
    jump = page.get_by_role("combobox", name="Jump to page")

    expect_image(page, "Page 1", fixture_image(chapter, 1, 4))
    expect(page).to_have_url(first_url)
    expect(layout).to_have_value("pages")
    pages.press("ArrowLeft")
    expect_image(page, "Page 2", second_page)

    inject_axe(page)
    check_accessibility(page, "Private reader in dark theme")

    # Open settings dialog and check accessibility in dark theme
    settings_btn = page.get_by_role("button", name="Reader settings")
    settings_btn.focus()
    page.keyboard.press("Enter")
    dialog = page.get_by_role("dialog", name="Reader settings")
    expect(dialog).to_be_visible()
    expect(dialog.get_by_role("button", name="Close reader settings")).to_be_focused()

    inject_axe(page)
    check_accessibility(page, "Reader settings in dark theme")

    # Switch to light theme and check
    dialog.get_by_role("combobox", name="Theme").select_option(label="Light")
    inject_axe(page)
    check_accessibility(page, "Reader settings in light theme")

    # Check prefers-reduced-motion
    reduced = page.evaluate(
        "() => window.matchMedia('(prefers-reduced-motion: reduce)').matches"
    )
    assert reduced, "prefers-reduced-motion: reduce not active"
    print("PASS: prefers-reduced-motion media query respected")

    # Close settings
    page.keyboard.press("Escape")
    expect(dialog).not_to_be_visible()
    expect(settings_btn).to_be_focused()

    inject_axe(page)
    check_accessibility(page, "Private reader in light theme")

    layout.select_option(label="Western · left to right")
    jump.select_option(label="Page 1")
    expect(page).to_have_url(first_url)
    pages.press("ArrowRight")
    expect_image(page, "Page 2", second_page)

    layout.select_option(label="Long strip · vertical")
    expect(page).to_have_url(reader_base)
    expect(page.get_by_role("img", name="Page 1", exact=True)).to_be_visible()
    expect_image(page, "Page 2", second_page)
    page.reload()
    expect(layout).to_have_value("long_strip")
    expect(jump.locator("option:checked")).to_have_text("Page 2")
    layout.select_option(label="Manga · right to left")


def run_release(page: Page, base_url: str, chapter: int) -> str:
    page.goto(f"{base_url}/board")
    print(f"Chapter {chapter}: creating Draft and completing production tasks", flush=True)
    page.get_by_role("combobox", name="Chapter", exact=True).select_option(
        label=f"{SERIE} · {chapter} · Chapter {chapter}"
    )
    page.get_by_role("button", name="Create release").click()
    expect(page).to_have_url(re.compile(rf"{re.escape(base_url)}/release/[0-9a-f-]+$"))
    release_url = page.url
    release_id = release_url.rsplit("/", 1)[1]
    reader_base = f"{base_url}/chapter/{release_id}"

    expect_stage(page, "Draft")
    upload_pages(page, chapter, "raw", 1)
    page.get_by_role("button", name="Advance", exact=True).click()
    for stage in STAGES[1:5]:
        expect_stage(page, stage)
        if stage == "Cleaning":
            upload_pages(page, chapter, "cleaned", 2)
        if stage == "Typesetting":
            upload_pages(page, chapter, "typeset", 3)
            upload_pages(page, chapter, "final", 4)
        page.get_by_role("button", name="Add task").click()
        complete_task(page)
    expect(page.get_by_text("Ready for a QA decision.")).to_be_visible()
    expect(page.get_by_role("button", name="Publish privately")).to_have_count(0)

    original = fixture_image(chapter, 1, 4)
    print(f"Chapter {chapter}: reviewing, publishing privately and opening the reader", flush=True)
    review(page, original)
    expect_stage(page, "Approved")
    page.get_by_role("button", name="Publish privately").click()
    expect_stage(page, "Published")
    link = page.get_by_role("link", name="Open in reader")
    expect(link).to_have_attribute("href", f"/chapter/{release_id}")
    link.click()
    read_chapter(page, reader_base, chapter)
    reader_url = f"{reader_base}/1"

    print(f"Chapter {chapter}: checking the original during QA and the corrected reader URL", flush=True)
    page.goto(release_url)
    if chapter == 1:
        rejected = fixture_image(chapter, 1, 5)
        submit_correction(page, chapter, rejected)
        review(page, rejected, correction=True, decision="Reject")
        expect(page.get_by_text("reopened", exact=True)).to_be_visible()
        complete_task(page)

    replacement = fixture_image(chapter, 1, 6)
    submit_correction(page, chapter, replacement)
    page.goto(reader_url)
    expect_image(page, "Page 1", original)
    expect(page).to_have_url(reader_url)

    page.goto(release_url)
    review(page, replacement, correction=True)
    expect_stage(page, "Published")
    expect(page.get_by_role("link", name="Open in reader")).to_have_attribute(
        "href", f"/chapter/{release_id}"
    )
    page.goto(reader_url)
    expect_image(page, "Page 1", replacement)
    expect(page).to_have_url(reader_url)
    print(
        f"PASS: Chapter {chapter} ({release_id}), correction visible at the original reader URL",
        flush=True,
    )
    return f"/chapter/{release_id}/1"


def check_reader_access(browser: Browser, base_url: str, reader_paths: list[str]) -> None:
    # A new page opens a separate context without the operator's cookies or preferences.
    guest = browser.new_page(has_touch=True, viewport={"width": 390, "height": 844})
    for path in reader_paths:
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
    port = os.environ.get("NYXO_WEB_PORT", "")
    if not port.isascii() or not port.isdecimal() or not 1 <= int(port) <= 65535:
        raise SystemExit("Set NYXO_WEB_PORT to the Web port of the disposable Compose project.")
    base_url = f"http://localhost:{port}"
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
            reader_paths = [run_release(page, base_url, chapter) for chapter in (1, 2)]
            assert len(set(reader_paths)) == 2, "Expected two distinct releases"
            check_reader_access(browser, base_url, reader_paths)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
