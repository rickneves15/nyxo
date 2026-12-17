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
type PinMarker = { position: PinPosition; number: number; count: number }

const pinMoves = new Map<string, { axis: keyof PinPosition; direction: number }>([
  ['ArrowLeft', { axis: 'x', direction: -1 }],
  ['ArrowRight', { axis: 'x', direction: 1 }],
  ['ArrowUp', { axis: 'y', direction: -1 }],
  ['ArrowDown', { axis: 'y', direction: 1 }],
])
const percentage = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })

function clampCoordinate(value: number) {
  return Math.min(1, Math.max(0, value))
}

function describePin({ x, y }: PinPosition) {
  return `${percentage.format(x)} from left, ${percentage.format(y)} from top`
}

function markerLabel(marker: PinMarker) {
  return marker.count > 1 ? `${marker.number}+` : String(marker.number)
}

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
  const previewImage = useRef<HTMLImageElement>(null)
  const reviewButton = useRef<HTMLButtonElement>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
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

  // Focus management for dialog
  useEffect(() => {
    if (dialogOpen) {
      const focusable = dialog.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      focusable?.focus()
    } else if (!dialogOpen && reviewButton.current) {
      reviewButton.current.focus()
    }
  }, [dialogOpen])

  const pinMarkers = new Map<string, PinMarker>()
  const pageAnnotations = annotations
    .filter(({ note }) => note.pageNumber === asset?.pageNumber)
    .map((annotation, index) => {
      const { note } = annotation
      if (!('x' in note)) return { ...annotation, marker: null }

      const key = `${note.x}:${note.y}`
      const marker = pinMarkers.get(key) ?? { position: note, number: index + 1, count: 0 }
      marker.count += 1
      pinMarkers.set(key, marker)
      return { ...annotation, marker }
    })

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
    setPin({ x: clampCoordinate(x), y: clampCoordinate(y) })
  }

  function movePin(event: KeyboardEvent<HTMLButtonElement>) {
    const move = pinMoves.get(event.key)
    if (
      !pin ||
      !move ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return
    }

    const { axis, direction } = move
    const percent = Math.round(pin[axis] * 100) + direction * (event.shiftKey ? 10 : 1)
    event.preventDefault()
    setPin({ ...pin, [axis]: clampCoordinate(percent / 100) })
  }

  function addAnnotation(pageNumber: number) {
    const id = crypto.randomUUID()
    const text = pageNote.trim()
    const note = { pageNumber, text, ...pin }
    setAnnotations((current) => [...current, { id, note }])
    setPageNote('')
    setPin(null)
  }

  function handleDecisionShortcut(event: KeyboardEvent<HTMLButtonElement>) {
    const button = event.currentTarget
    if (
      event.key.toUpperCase() !== button.getAttribute('aria-keyshortcuts') ||
      !dialog.current?.open ||
      button !== button.ownerDocument.activeElement ||
      !button.matches(':enabled') ||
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

    event.preventDefault()
    button.click()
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
      <button
        ref={reviewButton}
        type="button"
        className="primary"
        onClick={() => {
          dialog.current?.showModal()
          setDialogOpen(true)
        }}
      >
        Review release
      </button>
      <dialog
        ref={dialog}
        className="reader-settings"
        aria-labelledby="qa-title"
        onClose={() => setDialogOpen(false)}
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
                  Select a point on the image to pin a note. With the image focused, press Enter or
                  Space to start at the center. Use the arrow keys to move 1%, or hold Shift to move
                  10%.
                </p>
                <button
                  type="button"
                  className="qa-page-preview"
                  aria-label="Set pin position"
                  aria-describedby="qa-pin-help"
                  onClick={selectPin}
                  onKeyDown={movePin}
                >
                  <span className="qa-page-artwork">
                    {/* biome-ignore lint/performance/noImgElement: Render the original signed page for review. */}
                    <img
                      ref={previewImage}
                      className="qa-page-image"
                      src={previewUrl}
                      alt={`Final page ${asset.pageNumber}`}
                      draggable={false}
                    />
                    <svg className="qa-page-pins" aria-hidden="true">
                      {Array.from(pinMarkers, ([key, marker]) => {
                        const { x, y } = marker.position
                        const label = markerLabel(marker)
                        return (
                          <g key={key}>
                            <circle
                              cx={`${x * 100}%`}
                              cy={`${y * 100}%`}
                              r={Math.max(10, label.length * 4 + 2)}
                            />
                            <text x={`${x * 100}%`} y={`${y * 100}%`}>
                              {label}
                            </text>
                          </g>
                        )
                      })}
                      {pin && (
                        <circle
                          className="qa-page-pin-draft"
                          cx={`${pin.x * 100}%`}
                          cy={`${pin.y * 100}%`}
                          r="14"
                        />
                      )}
                    </svg>
                  </span>
                </button>
                <p className="muted" role="status" aria-label="Draft pin position">
                  {pin && `Pin position: ${describePin(pin)}.`}
                </p>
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
                {pageAnnotations.map(({ id, note, marker }) => (
                  <li key={id}>
                    {marker ? `Pinned note (pin ${markerLabel(marker)})` : 'Page note'}: {note.text}{' '}
                    {marker && <span className="muted">{describePin(marker.position)}. </span>}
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
        <p className="muted">With Approve focused, press A. With Reject focused, press R.</p>
        <div className="release-actions">
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
          <button
            type="button"
            aria-keyshortcuts="R"
            disabled={busy || notes.trim().length < 20}
            onClick={() => decide('reject')}
            onKeyDown={handleDecisionShortcut}
          >
            Reject
          </button>
          <button
            type="button"
            className="primary"
            aria-keyshortcuts="A"
            disabled={busy || hasOutstandingTasks || notes.trim().length < 20}
            onClick={() => decide('approve')}
            onKeyDown={handleDecisionShortcut}
          >
            Approve
          </button>
        </div>
      </dialog>
    </section>
  )
}
