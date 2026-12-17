'use client'

import {
  assetPreviewResponseSchema,
  type QaReviewBody,
  qaReviewBodySchema,
  type ReleaseDetailResponse,
} from '@nyxo/types/http/production'
import { type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from 'react'
import { ApiError, readPilotData, writePilotData } from '../../../lib/pilot-api'

type PageAnnotation = NonNullable<QaReviewBody['pageAnnotations']>[number]
type PinPosition = { x: number; y: number }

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
  const approveButton = useRef<HTMLButtonElement>(null)
  const rejectButton = useRef<HTMLButtonElement>(null)
  const previewImage = useRef<HTMLImageElement>(null)
  const [selected, setSelected] = useState(correctionAssetId ?? '')
  const [previewUrl, setPreviewUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [pageNote, setPageNote] = useState('')
  const [pin, setPin] = useState<PinPosition | null>(null)
  const [annotations, setAnnotations] = useState<{ id: string; note: PageAnnotation }[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const finalPages = assets.filter((asset) => asset.type === 'final')
  const asset = finalPages.find(({ id }) => id === selected)
  const pageAnnotations = annotations.filter(({ note }) => note.pageNumber === asset?.pageNumber)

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

  function selectPin(event: MouseEvent<HTMLButtonElement>) {
    const image = previewImage.current
    if (!image?.complete || !image.naturalWidth) return

    const { left, top, width, height } = image.getBoundingClientRect()
    if (!width || !height) return

    const x = event.detail === 0 ? 0.5 : (event.clientX - left) / width
    const y = event.detail === 0 ? 0.5 : (event.clientY - top) / height
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) setPin({ x, y })
  }

  function addAnnotation(pageNumber: number) {
    const id = crypto.randomUUID()
    const text = pageNote.trim()
    const note = { pageNumber, text, ...pin }
    setAnnotations((current) => [...current, { id, note }])
    setPageNote('')
    setPin(null)
  }

  function handleDecisionShortcut(event: KeyboardEvent<HTMLDialogElement>) {
    const key = event.key.toLowerCase()
    if (
      (key !== 'a' && key !== 'r') ||
      !event.currentTarget.open ||
      event.defaultPrevented ||
      event.repeat ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return
    }

    const target = event.target
    if (
      !(target instanceof Element) ||
      !event.currentTarget.contains(target) ||
      target.closest(
        'input, select, textarea, [contenteditable], [role="textbox"], [role="searchbox"], [role="combobox"], [role="spinbutton"]'
      )
    ) {
      return
    }

    const button = key === 'a' ? approveButton.current : rejectButton.current
    if (button?.matches(':enabled')) {
      event.preventDefault()
      button.click()
    }
  }

  async function decide(decision: 'approve' | 'reject') {
    setBusy(true)
    setError('')
    try {
      const body = qaReviewBodySchema.parse({
        notes,
        correctionAssetId,
        pageAnnotations: annotations.map(({ note }) => note),
      })
      await writePilotData(`${path}/qa/${decision}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      dialog.current?.close()
      setNotes('')
      setPageNote('')
      setPin(null)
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
      <dialog
        ref={dialog}
        className="reader-settings"
        aria-labelledby="qa-title"
        onKeyDown={handleDecisionShortcut}
      >
        <h2 id="qa-title">Review release</h2>
        <label>
          Final page{' '}
          <select
            value={selected}
            onChange={(event) => {
              setPreviewUrl('')
              setError('')
              setPin(null)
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
              <>
                <p id="qa-pin-help" className="muted">
                  Select a point on the image to pin a note. Keyboard activation selects the center.
                </p>
                <button
                  type="button"
                  className="qa-page-preview"
                  aria-label="Set pin position"
                  aria-describedby="qa-pin-help"
                  onClick={selectPin}
                >
                  {/* biome-ignore lint/performance/noImgElement: Render the original signed page for review. */}
                  <img
                    ref={previewImage}
                    className="qa-page-image"
                    src={previewUrl}
                    alt={`Final page ${asset.pageNumber}`}
                    draggable={false}
                  />
                  <svg className="qa-page-pins" aria-hidden="true">
                    {pageAnnotations.map(({ id, note }, index) =>
                      'x' in note ? (
                        <g key={id}>
                          <circle cx={`${note.x * 100}%`} cy={`${note.y * 100}%`} r="10" />
                          <text x={`${note.x * 100}%`} y={`${note.y * 100}%`}>
                            {index + 1}
                          </text>
                        </g>
                      ) : null
                    )}
                    {pin && (
                      <circle
                        className="qa-page-pin-draft"
                        cx={`${pin.x * 100}%`}
                        cy={`${pin.y * 100}%`}
                        r="10"
                      />
                    )}
                  </svg>
                </button>
              </>
            )}
            <label>
              Page note{' '}
              <input value={pageNote} onChange={(event) => setPageNote(event.target.value)} />
            </label>
            <button
              type="button"
              disabled={!pageNote.trim()}
              onClick={() => addAnnotation(asset.pageNumber)}
            >
              {pin ? 'Add pinned note' : 'Add page note'}
            </button>
            {pin && (
              <button type="button" onClick={() => setPin(null)}>
                Clear pin position
              </button>
            )}
            {pageAnnotations.length > 0 && (
              <ol
                className="qa-page-annotations"
                aria-label={`Annotations for page ${asset.pageNumber}`}
              >
                {pageAnnotations.map(({ id, note }) => (
                  <li key={id}>
                    {'x' in note ? 'Pinned note' : 'Page note'}: {note.text}{' '}
                    <button
                      type="button"
                      onClick={() =>
                        setAnnotations((current) =>
                          current.filter((annotation) => annotation.id !== id)
                        )
                      }
                    >
                      Remove note
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
        <label>
          Review notes (at least 20 characters)
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        {error && <p role="alert">{error}</p>}
        <p className="muted">Shortcuts: A to approve, R to reject.</p>
        <div className="release-actions">
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
          <button
            ref={rejectButton}
            type="button"
            aria-keyshortcuts="R"
            disabled={busy || notes.trim().length < 20}
            onClick={() => decide('reject')}
          >
            Reject
          </button>
          <button
            ref={approveButton}
            type="button"
            className="primary"
            aria-keyshortcuts="A"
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
