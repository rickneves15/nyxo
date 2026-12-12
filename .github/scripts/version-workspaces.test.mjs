import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const syncVersion = fileURLToPath(new URL('sync-workspace-version.mjs', import.meta.url));
const publishVersion = fileURLToPath(new URL('publish-workspace-release.mjs', import.meta.url));

function workspace(t, versions) {
  const directory = mkdtempSync(join(tmpdir(), 'nyxo-release-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  writeFileSync(join(directory, 'pnpm-workspace.yaml'), 'packages:\n  - "apps/*"\n');
  writeFileSync(
    join(directory, 'package.json'),
    JSON.stringify({ name: 'nyxo', private: true, version: '0.1.0' })
  );
  for (const [name, version] of Object.entries(versions)) {
    mkdirSync(join(directory, 'apps', name), { recursive: true });
    writeFileSync(
      join(directory, 'apps', name, 'package.json'),
      JSON.stringify({ name: `@nyxo/${name}`, version })
    );
  }
  return directory;
}

test('a Changesets version update also synchronizes the root manifest', (t) => {
  const cwd = workspace(t, { api: '0.2.0', web: '0.2.0' });
  const result = spawnSync(process.execPath, [syncVersion], { cwd, encoding: 'utf8' });

  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')).version, '0.2.0');
});

test('a GitHub release is created only once for a version bump on main', (t) => {
  const cwd = workspace(t, { api: '0.2.0', web: '0.2.0' });
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const commit = (message) => {
    git('add', 'package.json', 'apps');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', message);
    return git('rev-parse', 'HEAD');
  };
  git('init', '--quiet', '--initial-branch=main');
  const before = commit('initial version');
  writeFileSync(
    join(cwd, 'package.json'),
    '{"name":"nyxo","version":"0.1.0","description":"Update"}'
  );
  const unchanged = commit('same version');
  writeFileSync(join(cwd, 'package.json'), '{"name":"nyxo","version":"0.2.0"}');
  writeFileSync(
    join(cwd, 'apps/api/CHANGELOG.md'),
    '# @nyxo/api\n\n## 0.2.0\n\n### Minor Changes\n\n- Update the API.\n\n## 0.1.0\n\n- Old entry.\n'
  );
  const releaseCommit = commit('version packages');

  const log = join(cwd, 'release.log');
  writeFileSync(
    join(cwd, 'gh'),
    `#!/usr/bin/env node
    const fs = require('node:fs');
    const args = process.argv.slice(2);
    if (args[0] !== 'release') process.exit(2);
    if (args[1] === 'view') process.exit(fs.existsSync(process.env.RELEASE_LOG) ? 0 : 1);
    if (args[1] !== 'create') process.exit(2);
    const notes = args.includes('--notes-file') ? fs.readFileSync(0, 'utf8') : '';
    fs.appendFileSync(process.env.RELEASE_LOG, JSON.stringify({ args, notes }) + '\\n');
    `,
    { mode: 0o755 }
  );
  const publish = (previous, current) =>
    spawnSync(process.execPath, [publishVersion, previous, current], {
      cwd,
      encoding: 'utf8',
      env: { ...process.env, PATH: `${cwd}${delimiter}${process.env.PATH}`, RELEASE_LOG: log },
    });

  for (const result of [
    publish(before, unchanged),
    publish(unchanged, releaseCommit),
    publish(unchanged, releaseCommit),
  ]) {
    assert.equal(result.status, 0, result.stderr);
  }

  writeFileSync(join(cwd, 'package.json'), '{"name":"nyxo","version":"0.3.0"}');
  const mismatched = commit('change only the root version');
  const rejected = publish(releaseCommit, mismatched);
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /workspace packages/);

  assert.deepEqual(readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse), [
    {
      args: ['release', 'create', 'v0.2.0', '--target', releaseCommit, '--notes-file', '-'],
      notes: '## @nyxo/api\n\n### Minor Changes\n\n- Update the API.\n',
    },
  ]);
});
