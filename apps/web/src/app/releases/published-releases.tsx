'use client'

import { type ListReleasesResponse, listReleasesResponseSchema } from '@nyxo/types/http/production'
import { ArrowRight, BookOpen, MoonStar } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ApiError, readPilotData, signOut } from '../../lib/pilot-api'

export function PublishedReleases() {
  const router = useRouter()
  const [releases, setReleases] = useState<ListReleasesResponse | null>(null)
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const [signingOut, setSigningOut] = useState(false)

  // biome-ignore lint/correctness/useExhaustiveDependencies: A manual retry repeats the same request.
  useEffect(() => {
    let active = true
    readPilotData(`/releases?privatePublication=live&page=${page}`)
      .then((data) => {
        if (active) setReleases(listReleasesResponseSchema.parse(data))
      })
      .catch((error) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          router.replace('/login')
        } else {
          setError(
            error instanceof ApiError && error.status === 403
              ? 'This account does not have access to the pilot workspace.'
              : 'Published releases could not be loaded.'
          )
        }
      })
    return () => {
      active = false
    }
  }, [page, attempt, router])

  function changePage(next: number) {
    setReleases(null)
    setPage(next)
  }

  async function logout() {
    setSigningOut(true)
    try {
      await signOut()
      router.replace('/login')
    } catch {
      setError('Sign out failed. Try again.')
      setSigningOut(false)
    }
  }

  return (
    <main className="workspace">
      <header className="workspace-header">
        <div className="brand">
          <MoonStar aria-hidden="true" size={20} /> NYXO
        </div>
        <Link href="/board">Production board</Link>
        <button type="button" onClick={logout} disabled={signingOut}>
          Sign out
        </button>
      </header>
      <section className="workspace-content">
        <p className="eyebrow">Solo pilot / Reading room</p>
        <h1>Published releases</h1>
        <p className="muted">Open a private release to start or resume reading.</p>
        {error && (
          <div className="notice">
            <p role="alert">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError('')
                setAttempt(attempt + 1)
              }}
            >
              Try again
            </button>
          </div>
        )}
        {!error && !releases && (
          <p role="status" className="notice">
            Loading releases…
          </p>
        )}
        {releases &&
          (releases.data.length ? (
            <ul className="release-list">
              {releases.data.map((release) => (
                <li key={release.id}>
                  <Link href={`/chapter/${release.id}`}>
                    <BookOpen aria-hidden="true" size={22} />
                    <span>
                      <strong>Release · {release.language.toUpperCase()}</strong>
                      <small>{release.id}</small>
                    </span>
                    <ArrowRight aria-hidden="true" size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="notice">No releases have been published yet.</p>
          ))}
        {releases && releases.pagination.total > releases.pagination.limit && (
          <nav aria-label="Release list pages" className="list-pagination">
            <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>
              Previous
            </button>
            <span>Page {page}</span>
            <button
              type="button"
              disabled={page * releases.pagination.limit >= releases.pagination.total}
              onClick={() => changePage(page + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </main>
  )
}
