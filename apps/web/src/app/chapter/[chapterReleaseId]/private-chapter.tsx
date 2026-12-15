'use client'

import {
  type PrivateChapterResponse,
  privateChapterResponseSchema,
} from '@nyxo/types/http/production'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { ApiError, readPilotData } from '../../../lib/pilot-api'
import { ChapterReader } from './chapter-reader'

export function PrivateChapter({
  releaseId,
  pageNumber,
}: {
  releaseId: string
  pageNumber: number | undefined
}) {
  const router = useRouter()
  const [chapter, setChapter] = useState<PrivateChapterResponse>()
  const [imageVersion, setImageVersion] = useState(0)
  const [error, setError] = useState<'unavailable' | 'load' | 'images'>()
  const [retrying, setRetrying] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const path = `/chapter/${releaseId}${pageNumber ? `/${pageNumber}` : ''}`

  const load = useCallback(async () => {
    return privateChapterResponseSchema.parse(await readPilotData(`/chapter/${releaseId}`))
  }, [releaseId])

  const handleError = useCallback(
    (error: unknown, loadingImages = false) => {
      if (error instanceof ApiError && error.status === 401) {
        setChapter(undefined)
        router.replace(`/login?next=${encodeURIComponent(window.location.pathname || path)}`)
      } else if (error instanceof ApiError && error.status === 404) {
        setChapter(undefined)
        setError('unavailable')
      } else {
        setError(loadingImages ? 'images' : 'load')
      }
    },
    [router, path]
  )

  // biome-ignore lint/correctness/useExhaustiveDependencies: A manual retry repeats the same request.
  useEffect(() => {
    let active = true
    load()
      .then((data) => {
        if (active) setChapter(data)
      })
      .catch((error) => {
        if (active) handleError(error)
      })
    return () => {
      active = false
    }
  }, [load, handleError, attempt])

  async function reloadImages() {
    setRetrying(true)
    setError(undefined)
    try {
      setChapter(await load())
      setImageVersion((version) => version + 1)
    } catch (error) {
      handleError(error, true)
    } finally {
      setRetrying(false)
    }
  }

  if (chapter) {
    return (
      <ChapterReader
        chapter={chapter}
        initialPageNumber={pageNumber}
        imageVersion={imageVersion}
        retrying={retrying}
        retryImages={reloadImages}
        retryFailed={error === 'images'}
      />
    )
  }

  return (
    <main className="workspace workspace-content">
      <Link href="/releases">← Published releases</Link>
      {error === 'unavailable' && <h1>Chapter unavailable</h1>}
      {error === 'unavailable' && (
        <p className="muted">This release is missing or you do not have access.</p>
      )}
      {error === 'load' && (
        <div className="notice">
          <p role="alert">The reader could not be loaded.</p>
          <button
            type="button"
            onClick={() => {
              setError(undefined)
              setAttempt(attempt + 1)
            }}
          >
            Try again
          </button>
        </div>
      )}
      {!error && (
        <p role="status" className="notice">
          Opening private reader…
        </p>
      )}
    </main>
  )
}
