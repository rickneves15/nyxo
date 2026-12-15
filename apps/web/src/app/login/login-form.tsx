'use client'

import { ArrowRight, MoonStar } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { ApiError, signIn } from '../../lib/pilot-api'

export function LoginForm({ destination }: { destination: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      await signIn({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      })
      router.replace(destination)
    } catch (error) {
      setError(
        error instanceof ApiError && [400, 401, 403].includes(error.status)
          ? 'The email or password is incorrect.'
          : 'NYXO could not sign you in. Try again.'
      )
      setPending(false)
    }
  }

  return (
    <main className="login-shell">
      <section className="login-panel" aria-labelledby="login-heading">
        <div className="brand">
          <MoonStar aria-hidden="true" size={20} /> NYXO
        </div>
        <div>
          <p className="eyebrow">Private workspace</p>
          <h1 id="login-heading">Sign in to NYXO</h1>
          <p className="muted">Use your operator account to open your published releases.</p>
        </div>
        <form onSubmit={submit}>
          <label>
            Email <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Password{' '}
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button type="submit" className="primary" disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'} <ArrowRight aria-hidden="true" size={18} />
          </button>
        </form>
      </section>
      <div className="login-art" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </main>
  )
}
