import { execFileSync, spawnSync } from 'node:child_process';

const [before, commit] = process.argv.slice(2);
const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function versionAt(revision) {
  return JSON.parse(git(['show', `${revision}:package.json`])).version;
}

if (!/^[0-9a-f]{40}$/.test(before) || !/^[0-9a-f]{40}$/.test(commit)) {
  throw new Error('Expected the before and after commit SHAs for the main branch push');
}

if (/^0+$/.test(before) || versionAt(before) === versionAt(commit)) {
  process.exit(0);
}

const tag = `v${versionAt(commit)}`;
const existingTag = git(['tag', '--list', tag]);
if (existingTag && git(['rev-parse', `refs/tags/${tag}^{commit}`]) !== commit) {
  throw new Error(`Release tag ${tag} already points to another commit`);
}

const existingRelease = spawnSync('gh', ['release', 'view', tag], { stdio: 'ignore' });
if (existingRelease.error) {
  throw existingRelease.error;
}
if (existingRelease.status !== 0) {
  execFileSync('gh', ['release', 'create', tag, '--target', commit, '--generate-notes'], {
    stdio: 'inherit',
  });
}
