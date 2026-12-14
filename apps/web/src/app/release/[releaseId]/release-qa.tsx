'use client'

import {
  assetPreviewResponseSchema,
  qaReviewBodySchema,
  type ReleaseDetailResponse,
} from '@nyxo/types/http/production'
import { useEffect, useRef, useState } from 'react'
import { ApiError, readPilotData, writePilotData } from '../../../lib/pilot-api'

export function ReleaseQa({
  path,
  assets,
  correctionAssetId,
  hasOutstandingTasks,
  onChange,
}: {
  path: string
  assets: ReleaseDetailResponse['assets']
  correctionAssetId?: string | undefined
  hasOutstandingTasks: boolean
  onChange: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(correctionAssetId ?? '')
  const [previewUrl, setPreviewUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [pageNote, setPageNote] = useState('')
  const [annotations, setAnnotations] = useState<
    { id: string; pageNumber: number; text: string }[]
  >([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const finalPages = assets.filter((asset) => asset.type === 'final')
  const asset = finalPages.find(({ id }) => id === selected)

  useEffect(() => {
    if (!selected) return
    let active = true
    readPilotData(`/assets/${selected}/url`)
      .then((response) => {
        if (active) setPreviewUrl(assetPreviewResponseSchema.parse(response).url)
      })
      .catch(() => {
        if (active) setError('The selected page could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [selected])

  async function decide(decision: 'approve' | 'reject') {
    setBusy(true)
    setError('')
    try {
      const body = qaReviewBodySchema.parse({
        notes,
        correctionAssetId,
        pageAnnotations: annotations.map(({ pageNumber, text }) => ({ pageNumber, text })),
      })
      await writePilotData(`${path}/qa/${decision}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      dialog.current?.close()
      setNotes('')
      setPageNote('')
      setAnnotations([])
      onChange()
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'The review could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="advance-bar" aria-label="Quality review">
      <span>
        {hasOutstandingTasks
          ? 'Finish the QA tasks to enable approval.'
          : 'Ready for a QA decision.'}
      </span>
      <button type="button" className="primary" onClick={() => dialog.current?.showModal()}>
        Review release
      </button>
      <dialog ref={dialog} className="reader-settings" aria-labelledby="qa-title">
        <h2 id="qa-title">Review release</h2>
        <label>
          Final page{' '}
          <select
            value={selected}
            onChange={(event) => {
              setPreviewUrl('')
              setError('')
              setSelected(event.target.value)
            }}
          >
            <option value="">Choose a page</option>
            {finalPages.map(({ id, pageNumber }) => (
              <option key={id} value={id}>
                Page {pageNumber}
              </option>
            ))}
          </select>
        </label>
        {asset && (
          <>
            {previewUrl && (
              <img
                src={previewUrl}
                alt={`Final page ${asset.pageNumber}`}
                style={{ maxWidth: '100%', maxHeight: '35vh' }}
              />
            )}
            <label>
              Page note{' '}
              <input value={pageNote} onChange={(event) => setPageNote(event.target.value)} />
            </label>
            <button
              type="button"
              disabled={!pageNote.trim()}
              onClick={() => {
                const annotation = {
                  id: crypto.randomUUID(),
                  pageNumber: asset.pageNumber,
                  text: pageNote.trim(),
                }
                setAnnotations((current) => [...current, annotation])
                setPageNote('')
              }}
            >
              Add page note
            </button>
          </>
        )}
        {annotations.length > 0 && (
          <ol>
            {annotations.map((annotation) => (
              <li key={annotation.id}>
                Page {annotation.pageNumber}: {annotation.text}{' '}
                <button
                  type="button"
                  onClick={() =>
                    setAnnotations((current) => current.filter(({ id }) => id !== annotation.id))
                  }
                >
                  Remove note
                </button>
              </li>
            ))}
          </ol>
        )}
        <label>
          Review notes (at least 20 characters)
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="release-actions">
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
          <button
            type="button"
            disabled={busy || notes.trim().length < 20}
            onClick={() => decide('reject')}
          >
            Reject
          </button>
          <button
            type="button"
            className="primary"
            disabled={busy || hasOutstandingTasks || notes.trim().length < 20}
            onClick={() => decide('approve')}
          >
            Approve
          </button>
        </div>
      </dialog>
    </section>
  )
}
