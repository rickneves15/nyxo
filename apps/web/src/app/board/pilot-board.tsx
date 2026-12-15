'use client'

import { catalogChaptersResponseSchema } from '@nyxo/types/http/catalog'
import {
  createReleaseBodySchema,
  createReleaseResponseSchema,
  type PilotBoardResponse,
  pilotBoardResponseSchema,
} from '@nyxo/types/http/production'
import { MoonStar } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import { ApiError, PILOT_BOARD_PATH, readPilotData, writePilotData } from '../../lib/pilot-api'

export function PilotBoard() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState<{
    board: PilotBoardResponse
    chapters: ReturnType<typeof catalogChaptersResponseSchema.parse>['data']
  } | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [pending, setPending] = useState(false)

  // biome-ignore lint/correctness/useExhaustiveDependencies: Retry deliberately reloads the same data.
  useEffect(() => {
    let active = true
    Promise.all([readPilotData(PILOT_BOARD_PATH), readPilotData('/catalog/chapters')])
      .then(([board, catalog]) => {
        if (active) {
          setWorkspace({
            board: pilotBoardResponseSchema.parse(board),
            chapters: catalogChaptersResponseSchema.parse(catalog).data,
          })
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) router.replace('/login?next=/board')
        else setError('The production board could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [attempt, router])

  async function createRelease(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!workspace) return
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      const body = createReleaseBodySchema.parse({
        chapterId: form.get('chapter'),
        teamId: workspace.board.teamId,
        language: String(form.get('language')).trim(),
      })
      const response = await writePilotData('/releases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const { release } = createReleaseResponseSchema.parse(response)
      router.push(`/release/${release.id}`)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace('/login?next=/board')
      else {
        setError(
          error instanceof ApiError && error.status === 409
            ? 'A release already exists for this chapter and language.'
            : 'The release could not be created. Check the chapter and language.'
        )
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="workspace">
      <header className="workspace-header">
        <div className="brand">
          <MoonStar aria-hidden="true" size={20} /> NYXO
        </div>
        <Link href="/releases">Reading room</Link>
      </header>
      <section className="workspace-content">
        <p className="eyebrow">Solo pilot / Production board</p>
        <h1>Kanban Board</h1>
        {error && (
          <div className="notice">
            <p role="alert">{error}</p>
            {!workspace && (
              <button
                type="button"
                onClick={() => {
                  setError('')
                  setAttempt((current) => current + 1)
                }}
              >
                Try again
              </button>
            )}
          </div>
        )}
        {!error && !workspace && <p role="status">Loading board…</p>}
        {workspace && (
          <>
            <form className="advance-bar" onSubmit={createRelease}>
              <label>
                Chapter{' '}
                <select name="chapter" required defaultValue="">
                  <option value="" disabled>
                    Choose a chapter
                  </option>
                  {workspace.chapters.map((chapter) => (
                    <option key={chapter.id} value={chapter.id}>
                      {chapter.serie.title} · {chapter.number} · {chapter.title ?? chapter.language}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Language <input name="language" defaultValue="en" required maxLength={10} />
              </label>
              <button
                type="submit"
                className="primary"
                disabled={pending || !workspace.chapters.length}
              >
                Create release
              </button>
            </form>
            <section className="board" aria-label="Production workflow">
              {workspace.board.columns.map((column) => (
                <section
                  key={column.stageId}
                  className="board-column"
                  aria-labelledby={`stage-${column.stageId}`}
                >
                  <header>
                    <h2 id={`stage-${column.stageId}`}>{column.name}</h2>
                    <span className="column-count">{column.releases.length}</span>
                  </header>
                  <ul className="release-stack">
                    {column.releases.map((release) => {
                      const chapter = workspace.chapters.find(({ id }) => id === release.chapterId)
                      return (
                        <li key={release.id} className="release-card">
                          <Link href={`/release/${release.id}`} className="release-link">
                            <span className="release-title">
                              {chapter?.title ?? 'Release'} · {release.language.toUpperCase()}
                            </span>
                            <span className="release-id">{release.id.slice(0, 8)}…</span>
                            <span className={`release-status ${release.status}`}>
                              {release.status}
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                    {!column.releases.length && <li className="empty-column">No releases</li>}
                  </ul>
                </section>
              ))}
            </section>
          </>
        )}
      </section>
    </main>
  )
}
