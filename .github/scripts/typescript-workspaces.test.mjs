import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const repository = fileURLToPath(new URL('../..', import.meta.url))
const buildExtensions = ['d.ts', 'd.ts.map', 'js', 'js.map']
let workspace

function writeFixture(path, source) {
  const destination = join(workspace, path)
  mkdirSync(dirname(destination), { recursive: true })
  writeFileSync(destination, source)
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: workspace, encoding: 'utf8' })
  assert.ifError(result.error)
  return { status: result.status, output: result.stdout + result.stderr }
}

function pnpm(...args) {
  const { status, output } = run('pnpm', args)
  assert.equal(status, 0, output)
}

function assertBuildOutput(stem) {
  for (const extension of buildExtensions) {
    const path = `${stem}.${extension}`
    assert.ok(existsSync(join(workspace, path)), `Missing build output: ${path}`)
  }
}

before(() => {
  workspace = mkdtempSync(join(tmpdir(), 'nyxo-typescript-'))
  const projects = ['apps/api', 'apps/web', 'packages/config', 'packages/types', 'packages/ui']
  const files = [
    '.npmrc',
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'patches/changesets-format-biome-binary.patch',
    'apps/api/nest-cli.json',
    'apps/api/tsconfig.build.json',
    'apps/web/next.config.ts',
    'packages/config/tsconfig.base.json',
    'packages/infra/package.json',
    ...projects.flatMap((path) => [`${path}/package.json`, `${path}/tsconfig.json`]),
  ]
  for (const path of files) {
    const destination = join(workspace, path)
    mkdirSync(dirname(destination), { recursive: true })
    copyFileSync(join(repository, path), destination)
  }
  const store = execFileSync('pnpm', ['store', 'path'], {
    cwd: repository,
    encoding: 'utf8',
  }).trim()
  pnpm('install', '--offline', '--frozen-lockfile', '--ignore-scripts', '--store-dir', store)
})

after(() => {
  if (workspace) rmSync(workspace, { recursive: true, force: true })
})

test('the API recreates missing outputs even when its incremental cache is present', () => {
  writeFixture('apps/api/src/index.ts', 'export const ready = true;\n')
  pnpm('--filter', '@nyxo/api', 'run', 'build')
  assertBuildOutput('apps/api/dist/index')
  assert.ok(existsSync(join(workspace, 'apps/api/dist/tsconfig.build.tsbuildinfo')))
  for (const extension of buildExtensions) {
    rmSync(join(workspace, `apps/api/dist/index.${extension}`))
  }

  pnpm('--filter', '@nyxo/api', 'run', 'typecheck')
  pnpm('--filter', '@nyxo/api', 'run', 'build')
  assertBuildOutput('apps/api/dist/index')
})

test('the API can use the public contract export but cannot import old internal modules', (t) => {
  const consumer = 'apps/api/src/consume.ts'
  writeFixture(
    'packages/types/src/http/identity.ts',
    "export type Contract = 'ready';\nexport const contract: Contract = 'ready';\n"
  )
  writeFixture(
    consumer,
    "import { type Contract, contract } from '@nyxo/types/http/identity';\n" +
      "const status: Contract = contract;\nif (status !== 'ready') throw new Error(status);\n"
  )
  t.after(() => rmSync(join(workspace, consumer)))

  pnpm('--filter', '@nyxo/api', 'run', 'typecheck')
  pnpm('--filter', '@nyxo/api...', '--if-present', 'run', 'build')
  assertBuildOutput('packages/types/dist/http/identity')
  const publicImport = run(process.execPath, ['apps/api/dist/consume.js'])
  assert.equal(publicImport.status, 0, publicImport.output)
  assert.ok(!existsSync(join(workspace, 'packages/types/src/http/identity.d.ts')))
  assert.ok(!existsSync(join(workspace, 'packages/types/src/http/identity.js')))

  // An old build can still have a file on disk. It must not be package-importable.
  writeFixture('packages/types/dist/entities/entity.js', 'exports.Entity = class Entity {};\n')
  const privateImport = run(process.execPath, [
    '-e',
    "require.resolve('@nyxo/types/entities/entity', { paths: ['./apps/api'] });",
  ])
  assert.notEqual(privateImport.status, 0, privateImport.output)
  assert.match(privateImport.output, /ERR_PACKAGE_PATH_NOT_EXPORTED/)
})

test('the API does not emit JavaScript for invalid input', (t) => {
  const path = 'apps/api/src/invalid.ts'
  writeFixture(path, 'export const status: string = 42;\n')
  t.after(() => rmSync(join(workspace, path)))

  const { status, output } = run('pnpm', ['--filter', '@nyxo/api', 'run', 'build'])
  assert.notEqual(status, 0)
  assert.match(output, /TS2322/)
  assert.ok(!existsSync(join(workspace, 'apps/api/dist/invalid.js')))
})

test('the shared UI checks and builds a TSX component using DOM types', () => {
  writeFixture(
    'packages/ui/src/button.tsx',
    'export const button = (element: HTMLButtonElement) => <button disabled={element.disabled} />;\n'
  )

  pnpm('--filter', '@nyxo/ui', 'run', 'typecheck')
  pnpm('--filter', '@nyxo/ui', 'run', 'build')
  assertBuildOutput('packages/ui/dist/button')
})

test('the web app type checks and builds the reading workspace from a clean checkout', () => {
  cpSync(join(repository, 'apps/web/src'), join(workspace, 'apps/web/src'), { recursive: true })
  cpSync(join(repository, 'packages/types/src'), join(workspace, 'packages/types/src'), {
    recursive: true,
  })
  pnpm('--filter', '@nyxo/web', 'run', 'typecheck')
  pnpm('--filter', '@nyxo/web...', '--if-present', 'run', 'build')
  const html = readFileSync(join(workspace, 'apps/web/.next/server/app/releases.html'), 'utf8')
  assert.match(html, /<h1>Published releases<\/h1>/)
})
