import { eq } from 'drizzle-orm'
import type { ChapterReleaseRepository } from '@/domains/production/application/repositories/chapter-release.repository'
import type { ChapterRelease } from '@/domains/production/enterprise/entities/chapter-release.entity'
import type { DB } from '@/infra/database/drizzle/client'
import { DrizzleChapterReleaseMapper } from '@/infra/database/drizzle/mappers/production/drizzle-chapter-release.mapper'
import { chapters } from '@/infra/database/drizzle/schema/catalog'
import { chapterReleases } from '@/infra/database/drizzle/schema/production'

export class DrizzleChapterReleaseRepository implements ChapterReleaseRepository {
  constructor(private readonly database: Pick<DB, 'transaction'>) {}

  create(release: ChapterRelease): ReturnType<ChapterReleaseRepository['create']> {
    return this.database.transaction(async (transaction) => {
      const [chapter] = await transaction
        .select({ id: chapters.id })
        .from(chapters)
        .where(eq(chapters.id, release.chapterId.value))
        .for('key share')

      if (!chapter) {
        return 'chapter-not-found'
      }

      const [inserted] = await transaction
        .insert(chapterReleases)
        .values(DrizzleChapterReleaseMapper.toDrizzle(release))
        .onConflictDoNothing({
          target: [chapterReleases.chapterId, chapterReleases.teamId, chapterReleases.language],
        })
        .returning({ id: chapterReleases.id })

      return inserted ? 'created' : 'duplicate'
    })
  }
}
