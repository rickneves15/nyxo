import type {
  PrivateChapterResponse,
  PrivatePublicationResponse,
  PublishReleaseResponse,
} from '@nyxo/types/http/production'
import type { PrivatePublicationView } from '@/domains/production/application/services/pilot-publication.service'
import type { Publication } from '@/domains/production/enterprise/entities/publication.entity'
import { toAssetPreviewResponse } from './asset.presenter'

export function toPublishReleaseResponse(publication: Publication): PublishReleaseResponse {
  return {
    publication: {
      id: publication.id.value,
      chapterReleaseId: publication.chapterReleaseId.value,
      visibility: publication.visibility,
      status: publication.status,
      publishedAt: publication.publishedAt.toISOString(),
    },
  }
}

export function toPrivatePublicationResponse(
  content: PrivatePublicationView
): PrivatePublicationResponse {
  return {
    ...toPublishReleaseResponse(content.publication),
    pages: content.pages.map((page) => ({
      id: page.id,
      pageNumber: page.pageNumber,
      width: page.width,
      height: page.height,
      ...toAssetPreviewResponse(page),
    })),
  }
}

export function toPrivateChapterResponse(content: PrivatePublicationView): PrivateChapterResponse {
  return {
    ...toPrivatePublicationResponse(content),
    chapter: content.chapter,
    readingLayout: content.readingLayout,
    isFullColor: content.isFullColor,
  }
}
