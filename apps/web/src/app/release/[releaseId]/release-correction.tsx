'use client'

import type { PendingCorrectionResponse, ReleaseDetailResponse } from '@nyxo/types/http/production'
import { type FormEvent, useState } from 'react'
import { ApiError, writePilotData } from '../../../lib/pilot-api'

export function ReleaseCorrection({
  path,
  assets,
  pending,
  onChange,
}: {
  path: string
  assets: ReleaseDetailResponse['assets']
  pending: PendingCorrectionResponse['pending']
  onChange: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pages = assets.filter(({ type }) => type === 'final')

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = new FormData(form)
    const asset = pages.find(({ id }) => id === body.get('correctsAssetId'))
    if (!asset) return
    body.set('correction', 'true')
    body.set('type', asset.type)
    body.set('pageNumber', String(asset.pageNumber))
    setBusy(true)
    setError('')
    try {
      await writePilotData(`${path}/assets`, { method: 'POST', body })
      form.reset()
      onChange()
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'The correction could not be uploaded.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="detail-section" aria-labelledby="correction-heading">
      <h2 id="correction-heading">Published page correction</h2>
      <p className="muted">The current page stays live until the replacement passes QA.</p>
      {error && <p role="alert">{error}</p>}
      {pending ? (
        <p role="status">Page {pending.asset.pageNumber} has a replacement waiting for QA.</p>
      ) : (
        <form className="advance-bar" onSubmit={upload}>
          <label>
            Page to replace{' '}
            <select name="correctsAssetId" required defaultValue="" disabled={busy}>
              <option value="" disabled>
                Choose a page
              </option>
              {pages.map(({ id, pageNumber }) => (
                <option key={id} value={id}>
                  Page {pageNumber}
                </option>
              ))}
            </select>
          </label>
          <label>
            Replacement image{' '}
            <input
              type="file"
              name="file"
              accept="image/jpeg,image/png,image/webp"
              required
              disabled={busy}
            />
          </label>
          <button type="submit" className="primary" disabled={busy || !pages.length}>
            Submit correction
          </button>
        </form>
      )}
    </section>
  )
}
