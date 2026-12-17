import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { startHttpServer } from './http-test-helpers.mjs'

const web = fileURLToPath(new URL('../../apps/web/', import.meta.url))
const requireFromWeb = createRequire(new URL('../../apps/web/package.json', import.meta.url))

const FIXTURE_CHAPTER_RELEASE_ID = '00000000-0000-7000-8000-000000000000'
const FIXTURE_EXPIRES_AT = '2030-01-01T00:00:00Z'
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

async function injectAxe(page) {
  await page.addScriptTag({ path: requireFromWeb.resolve('axe-core/axe.min.js') })
}

async function checkAccessibility(page, state) {
  const violations = await page.evaluate(async (tags) => {
    const results = await axe.run({ runOnly: { type: 'tag', values: tags } })
    return results.violations
  }, WCAG_TAGS)
  assert.equal(violations.length, 0, `${state}: ${JSON.stringify(violations, null, 2)}`)
  console.log(`PASS: ${state}`)
}

async function checkReaderAccessibility(webOrigin) {
  const { chromium } = requireFromWeb('playwright')
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    await page.route('**/v1/auth/refresh', (route) =>
      route.fulfill({ json: { accessToken: 'fixture' } })
    )
    await page.route(`**/v1/chapter/${FIXTURE_CHAPTER_RELEASE_ID}`, (route) =>
      route.fulfill({
        json: {
          chapter: { serieTitle: 'Reader fixture', number: '1', title: 'A test chapter' },
          publication: {
            id: '00000000-0000-7000-8000-000000000001',
            chapterReleaseId: FIXTURE_CHAPTER_RELEASE_ID,
            visibility: 'private',
            status: 'live',
            publishedAt: '2026-12-01T00:00:00Z',
          },
          pages: [
            {
              id: '00000000-0000-7000-8000-000000000002',
              pageNumber: 1,
              width: 800,
              height: 1000,
              url: `${webOrigin}/reader-fixture.svg`,
              expiresAt: FIXTURE_EXPIRES_AT,
            },
          ],
          readingLayout: 'pages',
          isFullColor: false,
        },
      })
    )
    await page.route('**/reader-fixture.svg', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"/>',
      })
    )
    await page.goto(`${webOrigin}/chapter/${FIXTURE_CHAPTER_RELEASE_ID}`)
    await page.getByRole('heading', { name: 'Chapter 1 · A test chapter' }).waitFor()
    await page.getByRole('img', { name: 'Page 1' }).waitFor()
    await injectAxe(page)
    await checkAccessibility(page, 'Private reader in dark theme')

    for (const [role, name] of [
      ['link', 'Back to published releases'],
      ['progressbar', 'Reading progress'],
      ['button', 'Next page'],
      ['button', 'Previous page'],
      ['combobox', 'Reading layout'],
      ['combobox', 'Jump to page'],
    ]) {
      await page.getByRole(role, { name, exact: true }).waitFor()
    }

    const settingsBtn = page.getByRole('button', { name: 'Reader settings' })
    await settingsBtn.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Reader settings' })
    await dialog.waitFor()
    const closeBtn = dialog.getByRole('button', { name: 'Close reader settings' })
    assert.ok(
      await closeBtn.evaluate((button) => button.matches(':focus-visible')),
      'The dialog close button should visibly receive keyboard focus'
    )
    for (const name of ['Theme', 'Page fit', 'Preload pages', 'Long strip gap']) {
      await dialog.getByRole('combobox', { name, exact: true }).waitFor()
    }
    await checkAccessibility(page, 'Reader settings in dark theme')

    const themeSelect = dialog.getByRole('combobox', { name: 'Theme' })
    await themeSelect.selectOption({ label: 'Light' })
    await checkAccessibility(page, 'Reader settings in light theme')

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await page
      .getByRole('button', { name: 'Reader settings' })
      .and(page.locator(':focus-visible'))
      .waitFor()
    await checkAccessibility(page, 'Private reader in light theme')
  } finally {
    await browser.close()
  }
}

test('the private reader and settings pass WCAG 2.1 A/AA axe checks', async (t) => {
  const request = startHttpServer(
    t,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '0'],
    { cwd: web }
  )
  const response = await request('/')
  assert.equal(response.status, 200)
  await checkReaderAccessibility(new URL(response.url).origin)
})
