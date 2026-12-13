import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const api = fileURLToPath(new URL('../../apps/api/dist/main.js', import.meta.url));
const web = fileURLToPath(new URL('../../apps/web/', import.meta.url));
const skipApi = process.env.SMOKE_API === 'false';
const skipWeb = process.env.SMOKE_WEB === 'false';

function startHttpServer(t, args, { cwd, env = {} } = {}) {
  const processEnv = { ...process.env, ...env };
  const child = spawn(process.execPath, args, { cwd, env: processEnv });
  const closed = once(child, 'close');
  let output = '';
  child.stdout.on('data', (data) => {
    output += data;
  });
  child.stderr.on('data', (data) => {
    output += data;
  });
  t.after(async () => {
    child.kill();
    await closed;
  });

  return async (path, options) => {
    const deadline = Date.now() + 15_000;
    while (Date.now() < deadline && child.exitCode === null && child.signalCode === null) {
      const origin = output.match(/http:\/\/127\.0\.0\.1:[1-9]\d*/)?.[0];
      if (origin) {
        try {
          return await fetch(`${origin}${path}`, { ...options, signal: AbortSignal.timeout(1000) });
        } catch {
          // The server may have bound its port before it is ready to serve requests.
        }
      }
      await delay(50);
    }
    assert.fail(`No HTTP response for ${path}:\n${output}`);
  };
}

const passwordFixture = 'smoke-fixture-password';
const invalidUrls = {
  'invalid URI port': `postgresql://nyxo:${passwordFixture}@127.0.0.1:not-a-port/nyxo`,
  'invalid query port': `postgresql://nyxo:${passwordFixture}@127.0.0.1/nyxo?port=not-a-port`,
  'invalid percent encoding': `postgresql://nyxo:${passwordFixture}%FF@127.0.0.1/nyxo`,
};

for (const [reason, url] of Object.entries(invalidUrls)) {
  test(`the API refuses to start with ${reason} without printing the URL`, {
    skip: skipApi,
  }, () => {
    const result = spawnSync(process.execPath, [api], {
      encoding: 'utf8',
      env: { ...process.env, APP_URL: 'http://localhost:3000', DATABASE_URL: url, PORT: '0' },
      timeout: 4000,
    });

    assert.ifError(result.error);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /DATABASE_URL.*PostgreSQL/);
    assert.doesNotMatch(result.stdout + result.stderr, new RegExp(passwordFixture));
  });
}

test('Node loads the compiled identity repositories', { skip: skipApi }, async () => {
  const directory = new URL(
    '../../apps/api/dist/infra/database/drizzle/repositories/identity/',
    import.meta.url
  );
  const [{ DrizzleUserRepository }, { DrizzleSessionRepository }] = await Promise.all([
    import(new URL('drizzle-user.repository.js', directory)),
    import(new URL('drizzle-session.repository.js', directory)),
  ]);
  assert.equal(typeof DrizzleUserRepository, 'function');
  assert.equal(typeof DrizzleSessionRepository, 'function');
});

test('the API serves its public health endpoint from the configured web origin', {
  skip: skipApi,
}, async (t) => {
  assert.ok(process.env.DATABASE_URL, 'Set DATABASE_URL to a running PostgreSQL instance');
  const webOrigin = 'http://localhost:4400';
  const request = startHttpServer(t, [api], { env: { APP_URL: webOrigin, PORT: '0' } });

  const allowed = await request('/v1/health', { headers: { Origin: webOrigin } });
  assert.equal(allowed.status, 200);
  assert.equal((await allowed.json()).status, 'ok');
  assert.equal(allowed.headers.get('access-control-allow-origin'), webOrigin);
  assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true');

  const denied = await request('/v1/health', { headers: { Origin: 'https://other.example' } });
  assert.equal(denied.status, 200);
  assert.equal(denied.headers.get('access-control-allow-origin'), null);
});

test('the compiled web app serves its root page over HTTP', { skip: skipWeb }, async (t) => {
  const request = startHttpServer(
    t,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '0'],
    { cwd: web }
  );

  const response = await request('/');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<h1>NYXO OK<\/h1>/);
});
