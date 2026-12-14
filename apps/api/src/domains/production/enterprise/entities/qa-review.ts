import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export type QaDecision = 'approved' | 'rejected'

export interface QaPageAnnotation {
  pageNumber: number
  text: string
  x?: number
  y?: number
}

export interface QaReview {
  id: UniqueEntityID
  chapterReleaseId: UniqueEntityID
  reviewedBy: UniqueEntityID
  decision: QaDecision
  notes: string
  pageAnnotations: QaPageAnnotation[]
  correctionAssetId?: string | undefined
  reviewedAt: Date
}
