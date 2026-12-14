import {
  type LoginRequest,
  loginResponseSchema,
  refreshResponseSchema,
} from '@nyxo/types/http/identity'

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8888').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`API request failed (${status})`)
  }
}

let accessToken: string | undefined
let refreshing: Promise<string> | undefined

function call(path: string, init?: RequestInit) {
  return fetch(`${apiUrl}/v1${path}`, { ...init, cache: 'no-store' })
}

async function refresh(): Promise<string> {
  const renew = async () => {
    const response = await call('/auth/refresh', { method: 'POST', credentials: 'include' })
    if (!response.ok) throw new ApiError(response.status)
    accessToken = refreshResponseSchema.parse(await response.json()).accessToken
    return accessToken
  }
  // A rotating refresh cookie is shared by every tab on this web origin.
  const withCookieLock = async () =>
    navigator.locks ? await navigator.locks.request('nyxo-refresh', renew) : renew()
  refreshing ??= withCookieLock().finally(() => {
    refreshing = undefined
  })
  return refreshing
}

export async function signIn(body: LoginRequest) {
  const response = await call('/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new ApiError(response.status)
  accessToken = loginResponseSchema.parse(await response.json()).accessToken
}

async function authenticatedCall(path: string, init?: RequestInit) {
  const send = (token: string) => {
    const headers = new Headers(init?.headers)
    headers.set('Authorization', `Bearer ${token}`)
    return call(path, { ...init, headers })
  }
  const token = accessToken ?? (await refresh())
  let response = await send(token)
  if (response.status === 401) {
    if (accessToken === token) accessToken = undefined
    response = await send(accessToken ?? (await refresh()))
  }
  if (!response.ok) throw new ApiError(response.status)
  return response
}

export async function signOut() {
  try {
    await authenticatedCall('/auth/logout', { method: 'POST', credentials: 'include' })
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error
  }
  accessToken = undefined
}

export const PILOT_TEAM_ID = '01a26340-d973-7140-904e-f0732a1e55e8'

export async function readPilotData(path: string, init?: RequestInit): Promise<unknown> {
  return (await authenticatedCall(path, init)).json()
}

export async function writePilotData(path: string, init: RequestInit): Promise<unknown> {
  return (await authenticatedCall(path, init)).json()
}
