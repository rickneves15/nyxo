import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const selector = fileURLToPath(new URL('affected-workspaces.mjs', import.meta.url))
const _api = '--filter=@nyxo/api'
const _web = '--filter=@nyxo/web'
const packages = '--filter=./packages/**'

function select(paths, env = {}) {
  return execFileSync(process.execPath, [selector], {
    encoding: 'utf8',
    input: paths.map((path) => `${path}\0`).join(''),
    env: { ...process.env, ...env },
  }).trim()
}

test('an app-only change selects just that app', () => {
  assert.equal(select(['apps/api/src/health.ts']), '--filter=@nyxo/api')
  assert.equal(select(['apps/web/app/page.tsx']), '--filter=@nyxo/web')
})

test('package changes select the package group and its affected apps', () => {
  const _all = '--filter=@nyxo/api --filter=@nyxo/web --filter=./packages/**'
  assert.equal(select(['packages/infra/bin/nyxo-infra.ts']), _all)
  assert.equal(select(['packages/ui/src/card.tsx']), '--filter=@nyxo/web --filter=./packages/**')
  assert.equal(select(['packages/types/src/index.ts']), _all)
  assert.equal(select(['packages/config/tsconfig.base.json']), _all)
  assert.equal(select(['packages/other/package.json']), '--filter=./packages/**')
})

test('workflow and workspace changes select the entire workspace', () => {
  const _all = '--filter=@nyxo/api --filter=@nyxo/web --filter=./packages/**'
  assert.equal(select(['pnpm-lock.yaml', 'apps/api/src/health.ts']), _all)
  assert.equal(select(['.github/actions/pnpm-setup/action.yml']), _all)
  assert.equal(select([], ['--all']), _all)
})

test('root JSON and JSONC changes select the entire workspace for lint', () => {
  const _all = '--filter=@nyxo/api --filter=@nyxo/web --filter=./packages/**'
  assert.equal(select(['shared-config.json']), _all)
  assert.equal(select(['shared-config.jsonc']), _all)
  assert.equal(select(['docs/examples/shared-config.jsonc']), '')
})

test('unrelated files do not select a workspace (non-PR context)', () => {
  assert.equal(select(['docs/guide.md', 'prototypes/web/app.tsx']), '')
  assert.equal(select([]), '')
})

test('PR context selects all workspaces regardless of changed files', () => {
  const _all = '--filter=@nyxo/api --filter=@nyxo/web --filter=./packages/**'
  assert.equal(
    select(['docs/guide.md'], { GITHUB_EVENT_NAME: 'pull_request' }),
    _all,
  )
  assert.equal(
    select(['prototypes/web/app.tsx'], { GITHUB_EVENT_NAME: 'pull_request' }),
    _all,
  )
})
