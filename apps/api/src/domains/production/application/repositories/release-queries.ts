import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

type ReleaseStatus = 'draft' | 'in_progress' | 'in_review' | 'approved' | 'published' | 'archived'

export interface ReleaseFilters {
  publisherId?: UniqueEntityID | undefined
  status?: ReleaseStatus | undefined
  stage?: string | undefined
  page: number
  limit: number
}

export interface ReleaseSummary {
  id: string
  chapterId: string
  teamId: string
  language: string
  status: ReleaseStatus
  workflowDefinitionId: string
  currentWorkflowStageId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface ReleasePage {
  data: ReleaseSummary[]
  pagination: { page: number; limit: number; total: number }
}

export interface ReleaseBoardColumn {
  stageId: string
  name: string
  order: number
  releases: ReleaseSummary[]
}

export interface TaskSummary {
  id: string
  workflowStageId: string
  type: string
  assignees: string[]
  startPage: number | null
  endPage: number | null
  status: 'todo' | 'in_progress' | 'done' | 'reopened' | 'cancelled'
  priority: 'low' | 'normal' | 'high' | 'urgent'
}

export interface ReleaseDetail {
  release: ReleaseSummary
  tasks: TaskSummary[]
  assets: {
    id: string
    type: 'raw' | 'cleaned' | 'redraw' | 'translated_text' | 'typeset' | 'final'
    pageNumber: number
    fileSizeBytes: number
    mimeType: string
    width: number | null
    height: number | null
    uploadedAt: Date
  }[]
  currentStage: { id: string; name: string; order: number; isQaStage: boolean } | null
}

export abstract class ReleaseQueries {
  abstract list(teamId: UniqueEntityID, filters: ReleaseFilters): Promise<ReleasePage>

  abstract findDetail(teamId: UniqueEntityID, id: UniqueEntityID): Promise<ReleaseDetail | null>

  abstract findBoard(
    teamId: UniqueEntityID,
    workflowId: UniqueEntityID
  ): Promise<ReleaseBoardColumn[]>
}
