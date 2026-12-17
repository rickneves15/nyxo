'use client'

import { assetPreviewResponseSchema, type ReleaseDetailResponse } from '@nyxo/types/http/production'
import { Upload } from 'lucide-react'
import { type DragEvent, type FormEvent, useRef, useState } from 'react'
import { ApiError, readPilotData, writePilotData } from '../../../lib/pilot-api'

const imageTypes = ['raw', 'cleaned', 'redraw', 'typeset', 'final'] as const

export function ReleaseAssets({
  path,
  assets,
  canUpload,
  onChange,
}: {
  path: string
  assets: ReleaseDetailResponse['assets']
  canUpload: boolean
  onChange: () => void
}) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [multipleFilesDropped, setMultipleFilesDropped] = useState(false)
  const [preview, setPreview] = useState<{ url: string; label: string } | null>(null)

  function allowFileDrop(event: DragEvent<HTMLButtonElement>) {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    event.dataTransfer.dropEffect = busy ? 'none' : 'copy'
  }

  function dropImage(event: DragEvent<HTMLButtonElement>) {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()

    const input = fileInput.current
    const files = event.dataTransfer.files
    if (!input || busy || files.length === 0) return
    if (files.length > 1) {
      setMultipleFilesDropped(true)
      return
    }

    input.files = files
    setMultipleFilesDropped(false)
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const file = data.get('files')
    if (!(file instanceof File)) {
      setError('No file selected.')
      return
    }
    const start = Number(data.get('startPage'))
    setBusy(true)
    setError('')
    setMultipleFilesDropped(false)
    setStatus('')
    try {
      const body = new FormData()
      body.set('file', file)
      body.set('type', String(data.get('type')))
      body.set('pageNumber', String(start))
      setStatus('Uploading…')
      await writePilotData(`${path}/assets`, { method: 'POST', body })
      form.reset()
      setStatus('Image uploaded.')
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Upload failed.')
    } finally {
      onChange()
      setBusy(false)
    }
  }

  async function view(asset: ReleaseDetailResponse['assets'][number]) {
    setBusy(true)
    setError('')
    try {
      const { url } = assetPreviewResponseSchema.parse(
        await readPilotData(`/assets/${asset.id}/url`)
      )
      setPreview({ url, label: `${asset.type} page ${asset.pageNumber}` })
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'Preview could not be opened.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    setBusy(true)
    setError('')
    try {
      await writePilotData(`/assets/${id}`, { method: 'DELETE' })
      setPreview(null)
      onChange()
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'The asset could not be removed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="detail-section" aria-labelledby="assets-heading">
      <header>
        <h2 id="assets-heading">
          Assets <Upload aria-hidden="true" size={18} />
        </h2>
      </header>
      {error && <p role="alert">{error}</p>}
      {status && <p role="status">{status}</p>}
      {canUpload && (
        <form className="advance-bar" onSubmit={upload}>
          <label>
            Asset type{' '}
            <select name="type" defaultValue="raw" disabled={busy}>
              {imageTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label>
            Start page{' '}
            <input
              type="number"
              name="startPage"
              min="1"
              defaultValue="1"
              required
              disabled={busy}
            />
          </label>
          <button
            type="button"
            className="asset-drop-zone"
            onDragOver={allowFileDrop}
            onDrop={dropImage}
            aria-label="Drop zone for image upload"
            disabled={busy}
          >
            <label>
              Images
              <input
                ref={fileInput}
                type="file"
                name="files"
                accept="image/jpeg,image/png,image/webp"
                aria-describedby="asset-drop-hint"
                required
                disabled={busy}
                onChange={() => setMultipleFilesDropped(false)}
              />
            </label>
            <p id="asset-drop-hint" className="muted">
              Drop one image here, or use the file picker.
            </p>
            {multipleFilesDropped && <p role="alert">Drop one image at a time.</p>}
          </button>
          <button type="submit" className="primary" disabled={busy}>
            Upload images
          </button>
        </form>
      )}
      {assets.length ? (
        <ul className="task-list">
          {assets.map((asset) => (
            <li key={asset.id} className="task">
              <span>
                {asset.type} · Page {asset.pageNumber}
              </span>
              <button type="button" disabled={busy} onClick={() => view(asset)}>
                Preview
              </button>
              {canUpload && (
                <button type="button" disabled={busy} onClick={() => remove(asset.id)}>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No images uploaded yet.</p>
      )}
      {preview && (
        <figure>
          <figcaption>
            {preview.label}{' '}
            <button type="button" onClick={() => setPreview(null)}>
              Close preview
            </button>
          </figcaption>
          {/* biome-ignore lint/performance/noImgElement: Preview uses original signed URL. */}
          <img
            src={preview.url}
            alt={preview.label}
            style={{ maxWidth: '100%', maxHeight: '70vh' }}
          />
        </figure>
      )}
    </section>
  )
}
