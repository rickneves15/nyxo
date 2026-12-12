import { readFileSync, writeFileSync } from 'node:fs';
import { sharedWorkspaceVersion, workspacePackages } from './workspace-packages.mjs';

const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const version = sharedWorkspaceVersion(workspacePackages());

if (manifest.version !== version) {
  manifest.version = version;
  writeFileSync('package.json', `${JSON.stringify(manifest, null, 2)}\n`);
}
