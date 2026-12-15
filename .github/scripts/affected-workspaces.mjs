import { readFileSync } from 'node:fs'

const isPR = process.env.GITHUB_EVENT_NAME === 'pull_request'
const forceAll = process.argv.includes('--all') || isPR
const paths = forceAll ? [] : readFileSync(0, 'utf8').split('\0')
const workspaceFiles = new Set(['.npmrc', 'pnpm-lock.yaml', 'pnpm-workspace.yaml'])
const rootJsonFile = /^[^/]*\.jsonc?$/
const all =
  forceAll ||
  paths.some(
    (path) => workspaceFiles.has(path) || rootJsonFile.test(path) || path.startsWith('.github/')
  )

const workspaces = [
  ['@nyxo/api', /^(apps\/api|packages\/(types|config|infra))\//],
  ['@nyxo/web', /^(apps\/web|packages\/(types|config|ui))\//],
  ['./packages/**', /^packages\//],
]
const filters = workspaces
  .filter(([, pattern]) => all || paths.some((path) => pattern.test(path)))
  .map(([selector]) => `--filter=${selector}`)

console.log(filters.join(' '))
