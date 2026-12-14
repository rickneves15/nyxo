import type { ChapterRelease } from '@/domains/production/enterprise/entities/chapter-release.entity'

export abstract class ChapterReleaseRepository {
  abstract create(release: ChapterRelease): Promise<'created' | 'chapter-not-found' | 'duplicate'>
}
