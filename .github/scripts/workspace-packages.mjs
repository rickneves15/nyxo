import { execFileSync } from 'node:child_process';

export function workspacePackages() {
  const packages = JSON.parse(
    execFileSync('pnpm', ['list', '--recursive', '--depth', '-1', '--json'], { encoding: 'utf8' })
  );
  return packages.filter(({ path }) => path !== process.cwd());
}

export function sharedWorkspaceVersion(packages) {
  const versions = new Set(packages.map(({ version }) => version));
  const [version] = versions;
  if (versions.size !== 1 || !version) {
    throw new Error('Expected all workspace packages to have one shared version');
  }
  return version;
}
