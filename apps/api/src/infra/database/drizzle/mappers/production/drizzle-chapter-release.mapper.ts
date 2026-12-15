import type { ReleaseSummary } from '@/domains/production/application/repositories/release-queries'
import type { ChapterRelease } from '@/domains/production/enterprise/entities/chapter-release.entity'
import type { chapterReleases } from '@/infra/database/drizzle/schema/production'

export class DrizzleChapterReleaseMapper {
  static toSummary(row: ReleaseSummary): ReleaseSummary {
    return {
      id: row.id,
      chapterId: row.chapterId,
      teamId: row.teamId,
      language: row.language,
      status: row.status,
      workflowDefinitionId: row.workflowDefinitionId,
      currentWorkflowStageId: row.currentWorkflowStageId,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }
  }

  static toDrizzle(release: ChapterRelease): typeof chapterReleases.$inferInsert {
    return {
      id: release.id.value,
      chapterId: release.chapterId.value,
      teamId: release.teamId.value,
      language: release.language,
      workflowDefinitionId: release.workflowDefinitionId.value,
      currentWorkflowStageId: release.currentWorkflowStageId.value,
      status: release.status,
      createdBy: release.createdBy.value,
      createdAt: release.createdAt,
      updatedAt: release.updatedAt,
    }
  }
}
