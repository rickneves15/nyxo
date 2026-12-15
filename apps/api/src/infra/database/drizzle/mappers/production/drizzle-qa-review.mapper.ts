import type { QaReview } from '@/domains/production/enterprise/entities/qa-review'
import type { NewQAReview } from '@/infra/database/drizzle/schema/production'

export function toDrizzleQaReview(review: QaReview): NewQAReview {
  return {
    id: review.id.value,
    chapterReleaseId: review.chapterReleaseId.value,
    reviewedBy: review.reviewedBy.value,
    decision: review.decision,
    comments: review.notes,
    pageAnnotations: review.pageAnnotations,
    correctionAssetId: review.correctionAssetId ?? null,
    reviewedAt: review.reviewedAt,
  }
}
