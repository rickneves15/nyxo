import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sharedWorkspaceVersion, workspacePackages } from './workspace-packages.mjs';

const [before, commit] = process.argv.slice(2);
const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function versionAt(revision) {
  return JSON.parse(git(['show', `${revision}:package.json`])).version;
}

function notesFor(pkg, version) {
  const changelog = join(pkg.path, 'CHANGELOG.md');
  if (!existsSync(changelog)) {
    return '';
  }
  const lines = readFileSync(changelog, 'utf8').split(/\r?\n/);
  const start = lines.indexOf(`## ${version}`);
  if (start === -1) {
    return '';
  }
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  const entry = lines
    .slice(start + 1, end === -1 ? lines.length : end)
    .join('\n')
    .trim();
  return entry ? `## ${pkg.name}\n\n${entry}` : '';
}

if (!/^[0-9a-f]{40}$/.test(before) || !/^[0-9a-f]{40}$/.test(commit)) {
  throw new Error('Expected the before and after commit SHAs for the main branch push');
}

const version = versionAt(commit);
if (/^0+$/.test(before) || versionAt(before) === version) {
  process.exit(0);
}

if (git(['rev-parse', 'HEAD']) !== commit) {
  throw new Error('Release checkout must match the tested commit');
}

const packages = workspacePackages();
if (sharedWorkspaceVersion(packages) !== version) {
  throw new Error('The root version does not match the workspace packages');
}

const tag = `v${version}`;
const existingTag = git(['tag', '--list', tag]);
if (existingTag && git(['rev-parse', `refs/tags/${tag}^{commit}`]) !== commit) {
  throw new Error(`Release tag ${tag} already points to another commit`);
}

const existingRelease = spawnSync('gh', ['release', 'view', tag], { stdio: 'ignore' });
if (existingRelease.error) {
  throw existingRelease.error;
}
if (existingRelease.status !== 0) {
  const notes = packages
    .map((pkg) => notesFor(pkg, version))
    .filter(Boolean)
    .join('\n\n');
  if (!notes) {
    throw new Error(`No Changesets changelog entries found for ${tag}`);
  }
  execFileSync('gh', ['release', 'create', tag, '--target', commit, '--notes-file', '-'], {
    input: `${notes}\n`,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
}
