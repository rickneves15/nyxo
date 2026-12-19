import type {
  AdvanceReleaseResponse,
  CreateReleaseResponse,
  ListReleasesResponse,
  PilotBoardResponse,
  ReleaseDetailResponse,
} from '@nyxo/types/http/production'
import type {
  ReleaseBoardColumn,
  ReleaseDetail,
  ReleasePage,
  ReleaseSummary,
  ReleaseView,
} from '@/domains/production/application/repositories/release-queries'
import type { ChapterRelease } from '@/domains/production/enterprise/entities/chapter-release.entity'
import { toAssetSummary } from './asset-summary.presenter'

export class ChapterReleasePresenter {
  static toBoardResponse(teamId: string, columns: ReleaseBoardColumn[]): PilotBoardResponse {
    return {
      teamId,
      columns: columns.map(({ stageId, name, order, releases }) => ({
        stageId,
        name,
        order,
        releases: releases.map(ChapterReleasePresenter.toSummary),
      })),
    }
  }

  static toReleaseResponse(release: ReleaseSummary): AdvanceReleaseResponse {
    return { release: ChapterReleasePresenter.toSummary(release) }
  }

  static toListResponse(page: ReleasePage<ReleaseView>): ListReleasesResponse {
    return { data: page.data.map(ChapterReleasePresenter.toSummary), pagination: page.pagination }
  }

  static toDetailResponse(detail: ReleaseDetail<ReleaseView>): ReleaseDetailResponse {
    return {
      release: ChapterReleasePresenter.toSummary(detail.release),
      tasks: detail.tasks,
      assets: detail.assets.map(toAssetSummary),
      currentStage: detail.currentStage,
    }
  }

  private static toSummary<T extends ReleaseView>(
    release: T
  ): Omit<T, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string } {
    const { createdAt, updatedAt, ...fields } = release
    return {
      ...fields,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    }
  }

  static toCreateResponse(release: ChapterRelease): CreateReleaseResponse {
    return {
      release: {
        id: release.id.value,
        chapterId: release.chapterId.value,
        teamId: release.teamId.value,
        language: release.language,
        status: release.status,
        workflowDefinitionId: release.workflowDefinitionId.value,
        currentWorkflowStageId: release.currentWorkflowStageId.value,
        createdAt: release.createdAt.toISOString(),
        updatedAt: release.updatedAt.toISOString(),
      },
    }
  }
}
