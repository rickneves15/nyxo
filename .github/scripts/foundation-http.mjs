import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const api = fileURLToPath(new URL('../../apps/api/dist/infra/main.js', import.meta.url))
const web = fileURLToPath(new URL('../../apps/web/', import.meta.url))
const skipApi = process.env.SMOKE_API === 'false'
const skipWeb = process.env.SMOKE_WEB === 'false'

function startHttpServer(t, args, { cwd, env = {} } = {}) {
  const processEnv = { ...process.env, ...env }
  const child = spawn(process.execPath, args, { cwd, env: processEnv })
  const closed = once(child, 'close')
  let output = ''
  child.stdout.on('data', (data) => {
    output += data
  })
  child.stderr.on('data', (data) => {
    output += data
  })
  t.after(async () => {
    child.kill()
    await closed
  })

  return async (path, options) => {
    const deadline = Date.now() + 15_000
    while (Date.now() < deadline && child.exitCode === null && child.signalCode === null) {
      const origin = output.match(/http:\/\/127\.0\.0\.1:[1-9]\d*/)?.[0]
      if (origin) {
        try {
          return await fetch(`${origin}${path}`, { ...options, signal: AbortSignal.timeout(1000) })
        } catch {
          // The server may have bound its port before it is ready to serve requests.
        }
      }
      await delay(50)
    }
    assert.fail(`No HTTP response for ${path}:\n${output}`)
  }
}

const passwordFixture = 'smoke-fixture-password'
const invalidUrls = {
  'invalid URI port': `postgresql://nyxo:${passwordFixture}@127.0.0.1:not-a-port/nyxo`,
  'invalid query port': `postgresql://nyxo:${passwordFixture}@127.0.0.1/nyxo?port=not-a-port`,
  'invalid percent encoding': `postgresql://nyxo:${passwordFixture}%FF@127.0.0.1/nyxo`,
}

for (const [reason, url] of Object.entries(invalidUrls)) {
  test(`the API refuses to start with ${reason} without printing the URL`, {
    skip: skipApi,
  }, () => {
    const result = spawnSync(process.execPath, [api], {
      encoding: 'utf8',
      env: { ...process.env, APP_URL: 'http://localhost:3000', DATABASE_URL: url, PORT: '0' },
      timeout: 4000,
    })

    assert.ifError(result.error)
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /DATABASE_URL.*PostgreSQL/)
    assert.doesNotMatch(result.stdout + result.stderr, new RegExp(passwordFixture))
  })
}

test('the API rejects a partially numeric port instead of silently using its numeric prefix', {
  skip: skipApi,
}, () => {
  const result = spawnSync(process.execPath, [api], {
    encoding: 'utf8',
    env: { ...process.env, DATABASE_URL: 'postgresql://127.0.0.1/nyxo', PORT: '0invalid' },
    timeout: 4000,
  })

  assert.ifError(result.error)
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /PORT must be an integer/)
})

test('Node loads the compiled identity repositories', { skip: skipApi }, async () => {
  const directory = new URL(
    '../../apps/api/dist/infra/database/drizzle/repositories/identity/',
    import.meta.url
  )
  const [{ DrizzleUserRepository }, { DrizzleSessionRepository }] = await Promise.all([
    import(new URL('drizzle-user.repository.js', directory)),
    import(new URL('drizzle-session.repository.js', directory)),
  ])
  assert.equal(typeof DrizzleUserRepository, 'function')
  assert.equal(typeof DrizzleSessionRepository, 'function')
})

test('the API serves its public health endpoint from the configured web origin', {
  skip: skipApi,
}, async (t) => {
  assert.ok(process.env.DATABASE_URL, 'Set DATABASE_URL to a running PostgreSQL instance')
  const webOrigin = 'http://localhost:4400'
  const request = startHttpServer(t, [api], { env: { APP_URL: webOrigin, PORT: '0' } })

  const allowed = await request('/v1/health', { headers: { Origin: webOrigin } })
  assert.equal(allowed.status, 200)
  assert.equal((await allowed.json()).status, 'ok')
  assert.equal(allowed.headers.get('access-control-allow-origin'), webOrigin)
  assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true')

  for (const [path, method] of [
    ['/v1/tasks/task-id/start', 'PATCH'],
    ['/v1/assets/asset-id', 'DELETE'],
  ]) {
    const preflight = await request(path, {
      method: 'OPTIONS',
      headers: {
        Origin: webOrigin,
        'Access-Control-Request-Method': method,
        'Access-Control-Request-Headers': 'authorization',
      },
    })
    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('access-control-allow-origin'), webOrigin)
    assert.ok(
      preflight.headers
        .get('access-control-allow-methods')
        ?.split(/\s*,\s*/)
        .includes(method)
    )
  }

  const denied = await request('/v1/health', { headers: { Origin: 'https://other.example' } })
  assert.equal(denied.status, 200)
  assert.equal(denied.headers.get('access-control-allow-origin'), null)
})

test('the compiled API describes its S1 authentication routes in OpenAPI', {
  skip: skipApi,
}, async (t) => {
  const request = startHttpServer(t, [api], {
    env: { PORT: '0', REFRESH_COOKIE_NAME: 's1_fixture' },
  })
  const response = await request('/v1/openapi.json')
  assert.equal(response.status, 200)
  const { paths, components } = await response.json()
  const operationIds = Object.fromEntries(
    Object.entries(paths)
      .filter(([path]) => path.startsWith('/v1/auth/'))
      .flatMap(([path, methods]) =>
        Object.entries(methods).map(([method, operation]) => [
          `${method.toUpperCase()} ${path}`,
          operation.operationId,
        ])
      )
  )
  assert.deepEqual(operationIds, {
    'POST /v1/auth/login': 'AuthController_login',
    'POST /v1/auth/refresh': 'AuthController_refresh',
    'GET /v1/auth/me': 'AuthController_me',
    'POST /v1/auth/logout': 'AuthController_logout',
    'POST /v1/auth/revoke-all': 'AuthController_revokeAll',
  })
  assert.equal(paths['/v1/health'], undefined)
  const jsonSchema = (message) => message.content['application/json'].schema
  assert.deepEqual(components.securitySchemes.refreshCookie, {
    type: 'apiKey',
    in: 'cookie',
    name: 's1_fixture',
  })
  assert.equal(components.securitySchemes.bearer.scheme, 'bearer')

  const login = paths['/v1/auth/login'].post
  const loginRequest = jsonSchema(login.requestBody)
  assert.deepEqual(loginRequest.required, ['email', 'password'])
  assert.match(' ops/lead@nyxo.local ', new RegExp(loginRequest.properties.email.pattern))
  assert.equal(loginRequest.properties.email.format, undefined)
  assert.deepEqual(jsonSchema(login.responses['200']).required, ['accessToken', 'user'])
  assert.equal(login.responses['200'].headers['Set-Cookie'].schema.type, 'string')
  assert.deepEqual(jsonSchema(login.responses['400']).required, ['statusCode', 'error', 'message'])
  const refresh = paths['/v1/auth/refresh'].post
  assert.deepEqual(refresh.security, [{ refreshCookie: [] }])
  assert.deepEqual(jsonSchema(refresh.responses['200']).required, ['accessToken'])
  assert.equal(refresh.responses['200'].headers['Set-Cookie'].schema.type, 'string')
  const me = paths['/v1/auth/me'].get
  assert.deepEqual(me.security, [{ refreshCookie: [] }])
  assert.deepEqual(jsonSchema(me.responses['200']).required, ['id', 'email', 'userType'])
  for (const path of ['/v1/auth/logout', '/v1/auth/revoke-all']) {
    const { post } = paths[path]
    assert.deepEqual(post.tags, ['Auth'])
    assert.deepEqual(post.security, [{ bearer: [] }])
    assert.equal(post.responses['204'].headers['Set-Cookie'].schema.type, 'string')
    assert.deepEqual(jsonSchema(post.responses['401']).required, ['statusCode', 'error', 'message'])
  }
  for (const operation of [login, refresh, me]) {
    assert.deepEqual(jsonSchema(operation.responses['401']).required, [
      'statusCode',
      'error',
      'message',
    ])
    assert.deepEqual(operation.tags, ['Auth'])
    assert.ok(operation.summary)
  }
})

test('the compiled API serves the Scalar UI for its OpenAPI definition', {
  skip: skipApi,
}, async (t) => {
  const request = startHttpServer(t, [api], { env: { PORT: '0' } })
  const response = await request('/v1/docs')

  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /text\/html/)
  const html = await response.text()
  assert.match(html, /@scalar\/api-reference/)
  assert.match(html, /\/v1\/openapi\.json/)
})

test('the compiled web app serves the login and reading workspace over HTTP', {
  skip: skipWeb,
}, async (t) => {
  const request = startHttpServer(
    t,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '0'],
    { cwd: web }
  )

  const response = await request('/')
  assert.equal(response.status, 200)
  assert.match(await response.text(), /<h1>Published releases<\/h1>/)

  const login = await request('/login')
  assert.equal(login.status, 200)
  assert.match(await login.text(), />Sign in to NYXO<\/h1>/)
})
