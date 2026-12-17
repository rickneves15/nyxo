import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const web = fileURLToPath(new URL('../../apps/web/', import.meta.url))
const skipWeb = process.env.SMOKE_WEB === 'false'

function startHttpServer(t, args, { cwd, env = {} } = {}) {
  const processEnv = { ...process.env, ...env }
  const child = spawn(process.execPath, args, { cwd, env: processEnv })
  const closed = once(child, 'close')
  let output = ''
  child.stdout.on('data', (data) => {
    output += data
  })
  child.stderr.on('data', (data) => {
    output += data
  })
  t.after(async () => {
    child.kill()
    await closed
  })
  return async (path, options) => {
    const deadline = Date.now() + 15_000
    while (Date.now() < deadline && child.exitCode === null && child.signalCode === null) {
      const origin = output.match(/http:\/\/127\.0\.0\.1:[1-9]\d*/)?.[0]
      if (origin) {
        try {
          return await fetch(`${origin}${path}`, { ...options, signal: AbortSignal.timeout(1000) })
        } catch {}
      }
      await delay(50)
    }
    assert.fail(`No HTTP response for ${path}:\n${output}`)
  }
}

const RELEASE_ID = '01940000-0000-7000-8000-000000000048'
const EXPIRES_AT = '2030-01-01T00:00:00Z'
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

async function injectAxe(page) {
  const axeCorePath = fileURLToPath(
    new URL('../../apps/web/node_modules/axe-core/axe.min.js', import.meta.url)
  )
  await page.addScriptTag({ path: axeCorePath })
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
  const { chromium } = await import('playwright')
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
    page.route('**/v1/auth/refresh', (route) => route.fulfill({ json: { accessToken: 'fixture' } }))
    page.route(`**/v1/chapter/${RELEASE_ID}`, (route) =>
      route.fulfill({
        json: {
          chapter: { serieTitle: 'Reader fixture', number: '1', title: 'A test chapter' },
          publication: {
            id: '01940000-0000-7000-8000-000000000049',
            chapterReleaseId: RELEASE_ID,
            visibility: 'private',
            status: 'live',
            publishedAt: '2026-12-01T00:00:00Z',
          },
          pages: [
            {
              id: '01940000-0000-7000-8000-000000000050',
              pageNumber: 1,
              width: 800,
              height: 1000,
              url: `${webOrigin}/reader-fixture.svg`,
              expiresAt: EXPIRES_AT,
            },
          ],
          readingLayout: 'pages',
          isFullColor: false,
        },
      })
    )
    page.route('**/reader-fixture.svg', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"/>',
      })
    )
    await page.goto(`${webOrigin}/chapter/${RELEASE_ID}`)
    await injectAxe(page)
    await checkAccessibility(page, 'Private reader in dark theme')

    const controls = {
      layout: 'select[name="Reading layout"]',
      fit: 'select[name="Page fit"]',
      preload: 'select[name="Preload pages"]',
      gap: 'select[name="Long strip gap"]',
      theme: 'select[name="Theme"]',
      closeSettings: 'button[aria-label="Close reader settings"]',
      backLink: 'a[aria-label="Back to published releases"]',
      pageNext: 'button[aria-label="Next page"]',
      pagePrev: 'button[aria-label="Previous page"]',
      pageJump: 'select[aria-label="Jump to page"]',
    }
    for (const [name, selector] of Object.entries(controls)) {
      const element = page.locator(selector).first()
      if (await element.count()) {
        const label =
          (await element.getAttribute('aria-label')) ||
          (await element.getAttribute('aria-labelledby'))
        assert.ok(label, `${name}: missing aria-label/aria-labelledby`)
      }
    }

    const settingsBtn = page.getByRole('button', { name: 'Reader settings' })
    await settingsBtn.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Reader settings' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Close reader settings' })).toBeFocused()
    await injectAxe(page)
    await checkAccessibility(page, 'Reader settings in dark theme')

    dialog.getByLabel('Theme').selectOption({ label: 'Light' })
    await injectAxe(page)
    await checkAccessibility(page, 'Reader settings in light theme')

    const reduced = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
    assert.ok(reduced, 'prefers-reduced-motion: reduce not active in headless viewport')
    console.log('PASS: prefers-reduced-motion media query respected')

    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(settingsBtn).toBeFocused()
    await injectAxe(page)
    await checkAccessibility(page, 'Private reader in light theme')

    await browser.close()
  } catch (error) {
    await browser.close()
    throw error
  }
}

test('the private reader and settings pass WCAG 2.1 A/AA axe checks', {
  skip: skipWeb,
}, async (t) => {
  const request = startHttpServer(
    t,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '0'],
    { cwd: web }
  )
  const response = await request('/')
  assert.equal(response.status, 200)
  await checkReaderAccessibility(new URL(response.url).origin)
})
