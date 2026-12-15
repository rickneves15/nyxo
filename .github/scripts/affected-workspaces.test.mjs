import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const selector = fileURLToPath(new URL('affected-workspaces.mjs', import.meta.url))
const api = '--filter=@nyxo/api'
const web = '--filter=@nyxo/web'
const packages = '--filter=./packages/**'

function select(paths, args = []) {
  return execFileSync(process.execPath, [selector, ...args], {
    encoding: 'utf8',
    input: paths.map((path) => `${path}\0`).join(''),
    env: { ...process.env, ...args.reduce((acc, arg) => {
      const [key, value] = arg.split('=');
      if (key && value) acc[key] = value;
      return acc;
    }, {}),
  }).trim()
}

test('an app-only change selects just that app', () => {
  assert.equal(select(['apps/api/src/health.ts']), api)
  assert.equal(select(['apps/web/app/page.tsx']), web)
})

test('package changes select the package group and its affected apps', () => {
  assert.equal(select(['packages/infra/bin/nyxo-infra.ts']), `${api} ${packages}`)
  assert.equal(select(['packages/ui/src/card.tsx']), `${web} ${packages}`)
  assert.equal(select(['packages/types/src/index.ts']), `${api} ${web} ${packages}`)
  assert.equal(select(['packages/config/tsconfig.base.json']), `${api} ${web} ${packages}`)
  assert.equal(select(['packages/other/package.json']), packages)
})

test('workflow and workspace changes select the entire workspace', () => {
  const all = `${api} ${web} ${packages}`
  assert.equal(select(['pnpm-lock.yaml', 'apps/api/src/health.ts']), all)
  assert.equal(select(['.github/actions/pnpm-setup/action.yml']), all)
  assert.equal(select([], ['--all']), all)
})

test('root JSON and JSONC changes select the entire workspace for lint', () => {
  const all = `${api} ${web} ${packages}`
  assert.equal(select(['shared-config.json']), all)
  assert.equal(select(['shared-config.jsonc']), all)
  assert.equal(select(['docs/examples/shared-config.jsonc']), '')
})

test('unrelated files do not select a workspace (non-PR context)', () => {
  assert.equal(select(['docs/guide.md', 'prototypes/web/app.tsx']), '')
  assert.equal(select([]), '')
})

test('PR context selects all workspaces regardless of changed files', () => {
  const all = `${api} ${web} ${packages}`
  assert.equal(select(['docs/guide.md'], { env: { GITHUB_EVENT_NAME: 'pull_request' } }), `${api} ${web} ${packages}`)
  assert.equal(select(['prototypes/web/app.tsx'], { env: { GITHUB_EVENT_NAME: 'pull_request' } }), `${api} ${web} ${packages}`)
})
