import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const workspaces = JSON.parse(
  execFileSync('pnpm', ['list', '--recursive', '--depth', '-1', '--json'], { encoding: 'utf8' })
);
const versions = new Set(
  workspaces.filter(({ name }) => name !== manifest.name).map(({ version }) => version)
);
const [version] = versions;

if (versions.size !== 1 || !version) {
  throw new Error('Expected all workspace packages to have one shared version');
}

if (manifest.version !== version) {
  manifest.version = version;
  writeFileSync('package.json', `${JSON.stringify(manifest, null, 2)}\n`);
}
