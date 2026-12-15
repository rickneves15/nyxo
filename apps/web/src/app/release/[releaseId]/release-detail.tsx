'use client'

import {
  type PendingCorrectionResponse,
  type PilotBoardResponse,
  pendingCorrectionResponseSchema,
  pilotBoardResponseSchema,
  type ReleaseDetailResponse,
  releaseDetailResponseSchema,
} from '@nyxo/types/http/production'
import { ChevronRight, MoonStar } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ApiError, PILOT_BOARD_PATH, readPilotData, writePilotData } from '../../../lib/pilot-api'
import { ReleaseAssets } from './release-assets'
import { ReleaseCorrection } from './release-correction'
import { ReleaseQa } from './release-qa'

export function ReleaseDetail({ releaseId }: { releaseId: string }) {
  const router = useRouter()
  const [workspace, setWorkspace] = useState<{
    detail: ReleaseDetailResponse
    board: PilotBoardResponse
    correction: PendingCorrectionResponse | null
  } | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [pending, setPending] = useState(false)
  const path = `/releases/${releaseId}`

  // biome-ignore lint/correctness/useExhaustiveDependencies: Mutations and retries reload these reads.
  useEffect(() => {
    let active = true
    const correction = readPilotData(`${path}/correction`)
      .then((response) => pendingCorrectionResponseSchema.parse(response))
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
      })
    Promise.all([readPilotData(path), readPilotData(PILOT_BOARD_PATH), correction])
      .then(([detail, board, correction]) => {
        if (active) {
          setWorkspace({
            detail: releaseDetailResponseSchema.parse(detail),
            board: pilotBoardResponseSchema.parse(board),
            correction,
          })
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) router.replace('/login?next=/board')
        else setError('The release could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [path, attempt, router])

  function refresh() {
    setAttempt((current) => current + 1)
  }

  async function update(url: string, method: 'POST' | 'PATCH', body?: object) {
    setPending(true)
    setError('')
    try {
      await writePilotData(url, {
        method,
        ...(body && {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
      })
      refresh()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace('/login?next=/board')
      else {
        setError(
          error instanceof ApiError && error.status === 409
            ? 'The action is blocked by the current stage or outstanding tasks.'
            : 'The release could not be updated.'
        )
      }
    } finally {
      setPending(false)
    }
  }

  const detail = workspace?.detail
  const correction = workspace?.correction
  const stage = detail?.currentStage
  const currentTasks = detail?.tasks.filter((task) => task.workflowStageId === stage?.id) ?? []
  const editable = stage && stage.order <= 4 && detail?.release.status !== 'archived'
  const nextStage = stage && stage.order < 4 ? workspace?.board.columns[stage.order + 1] : null
  const hasOutstandingTasks = currentTasks.some(
    ({ status }) => !['done', 'cancelled'].includes(status)
  )

  return (
    <main className="workspace">
      <header className="workspace-header">
        <div className="brand">
          <MoonStar aria-hidden="true" size={20} /> NYXO
        </div>
        <Link href="/board">Back to board</Link>
      </header>
      <section className="workspace-content">
        <p className="eyebrow">Release detail</p>
        <h1>Release</h1>
        {error && (
          <div className="notice">
            <p role="alert">{error}</p>
            {!detail && (
              <button type="button" onClick={refresh}>
                Try again
              </button>
            )}
          </div>
        )}
        {!error && !detail && <p role="status">Loading release…</p>}
        {detail && (
          <>
            <div className="release-meta">
              <span className={`status-badge ${detail.release.status}`}>
                {detail.release.status}
              </span>
              <span>Stage: {stage?.name ?? 'Unknown'}</span>
              <span>{detail.release.language.toUpperCase()}</span>
            </div>
            <ol className="stage-progress" aria-label="Workflow progress">
              {workspace?.board.columns.map((column) => (
                <li
                  key={column.stageId}
                  aria-current={stage?.order === column.order ? 'step' : undefined}
                  className={`stage-step ${stage && column.order < stage.order ? 'completed' : ''} ${stage?.order === column.order ? 'current' : ''}`}
                >
                  {column.name}
                </li>
              ))}
            </ol>
            <section className="detail-section" aria-labelledby="tasks-heading">
              <header>
                <h2 id="tasks-heading">Tasks</h2>
                {editable && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => update(`${path}/tasks`, 'POST', { workflowStageId: stage.id })}
                  >
                    Add task
                  </button>
                )}
              </header>
              {detail.tasks.length === 0 && <p className="muted">No tasks yet.</p>}
              <ul className="task-list">
                {detail.tasks.map((task) => (
                  <li key={task.id} className={`task ${task.status}`}>
                    <span className="task-type">{task.type}</span>
                    <span className="task-status">{task.status}</span>
                    {task.startPage && task.endPage && (
                      <span>
                        pp {task.startPage}–{task.endPage}
                      </span>
                    )}
                    {editable && task.workflowStageId === stage.id && (
                      <>
                        {(task.status === 'todo' || task.status === 'reopened') && (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => update(`/tasks/${task.id}/start`, 'PATCH')}
                          >
                            Start task
                          </button>
                        )}
                        {task.status === 'in_progress' && (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => update(`/tasks/${task.id}/complete`, 'PATCH')}
                          >
                            Complete task
                          </button>
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
            <ReleaseAssets
              path={path}
              assets={detail.assets}
              canUpload={
                !correction && ['draft', 'in_progress', 'in_review'].includes(detail.release.status)
              }
              onChange={refresh}
            />
            {correction && (
              <ReleaseCorrection
                path={path}
                assets={detail.assets}
                pending={correction.pending}
                onChange={refresh}
              />
            )}
            {stage?.isQaStage &&
              detail.release.status === 'in_review' &&
              (!correction || correction.pending) && (
                <ReleaseQa
                  key={correction?.pending?.asset.id ?? 'initial-review'}
                  path={path}
                  assets={correction?.pending ? [correction.pending.asset] : detail.assets}
                  correctionAssetId={correction?.pending?.asset.id}
                  hasOutstandingTasks={hasOutstandingTasks}
                  onChange={refresh}
                />
              )}
            {editable && nextStage && (
              <div className="advance-bar">
                <span>Next: {nextStage.name}</span>
                <button
                  type="button"
                  className="primary"
                  onClick={() =>
                    update(`${path}/advance`, 'POST', { targetStageId: nextStage.stageId })
                  }
                  disabled={pending || hasOutstandingTasks}
                >
                  Advance <ChevronRight aria-hidden="true" size={16} />
                </button>
              </div>
            )}
            {detail.release.status === 'approved' && (
              <div className="advance-bar">
                <span>Ready for private publication</span>
                <button
                  type="button"
                  className="primary"
                  disabled={pending}
                  onClick={() => update(`${path}/publish`, 'POST')}
                >
                  Publish privately
                </button>
              </div>
            )}
            {correction && (
              <div className="advance-bar">
                <Link className="primary" href={`/chapter/${releaseId}`}>
                  Open in reader
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
