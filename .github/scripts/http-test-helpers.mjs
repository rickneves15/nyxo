import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'

/**
 * Starts an HTTP server (API or Web) and returns a request function.
 * The server is automatically killed when the test context ends.
 *
 * @param t - Test context (from `node:test`)
 * @param args - Arguments to pass to `node` (e.g., ['dist/infra/main.js'] or ['node_modules/next/dist/bin/next', 'start', ...])
 * @param options - Options: cwd (working directory), env (environment variables)
 * @returns Async function (path, options) => Response for making HTTP requests
 */
export function startHttpServer(t, args, { cwd, env = {} } = {}) {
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
    throw new Error(`No HTTP response for ${path}:\n${output}`)
  }
}
