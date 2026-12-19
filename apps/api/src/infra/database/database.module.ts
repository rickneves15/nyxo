import { Module } from '@nestjs/common'
import { CatalogChaptersRepository } from '@/domains/catalog/application/repositories/catalog-chapters.repository'
import { ChapterRepository } from '@/domains/catalog/application/repositories/chapter.repository'
import { SerieRepository } from '@/domains/catalog/application/repositories/serie.repository'
import { AssetRepository } from '@/domains/production/application/repositories/asset.repository'
import { ChapterReleaseRepository } from '@/domains/production/application/repositories/chapter-release.repository'
import { ProductionAccessRepository } from '@/domains/production/application/repositories/production-access.repository'
import { ProgressRepository } from '@/domains/production/application/repositories/progress.repository'
import { PublicationRepository } from '@/domains/production/application/repositories/publication.repository'
import { ReleaseQueries } from '@/domains/production/application/repositories/release-queries'
import { TaskRepository } from '@/domains/production/application/repositories/task.repository'
import { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import { db } from './drizzle/client'
import { DrizzleHealthCheck } from './drizzle/drizzle-health-check'
import { DrizzleCatalogChaptersRepository } from './drizzle/repositories/catalog/drizzle-catalog-chapters.repository'
import { DrizzleChapterRepository } from './drizzle/repositories/catalog/drizzle-chapter.repository'
import { DrizzleSerieRepository } from './drizzle/repositories/catalog/drizzle-serie.repository'
import { DrizzleSessionRepository } from './drizzle/repositories/identity/drizzle-session.repository'
import { DrizzleUserRepository } from './drizzle/repositories/identity/drizzle-user.repository'
import { DrizzleAssetRepository } from './drizzle/repositories/production/drizzle-asset.repository'
import { DrizzleChapterReleaseRepository } from './drizzle/repositories/production/drizzle-chapter-release.repository'
import { DrizzleProductionAccessRepository } from './drizzle/repositories/production/drizzle-production-access.repository'
import { DrizzleProgressRepository } from './drizzle/repositories/production/drizzle-progress.repository'
import { DrizzlePublicationRepository } from './drizzle/repositories/production/drizzle-publication.repository'
import { DrizzleReleaseQueries } from './drizzle/repositories/production/drizzle-release-queries'
import { DrizzleTaskRepository } from './drizzle/repositories/production/drizzle-task.repository'
import { DrizzleTeamMembershipRepository } from './drizzle/repositories/production/drizzle-team-membership.repository'
import { DrizzleWorkflowDefinitionRepository } from './drizzle/repositories/production/drizzle-workflow-definition.repository'

@Module({
  providers: [
    DrizzleHealthCheck,
    {
      provide: CatalogChaptersRepository,
      useFactory: () => new DrizzleCatalogChaptersRepository(db),
    },
    {
      provide: SerieRepository,
      useFactory: () => new DrizzleSerieRepository(db),
    },
    {
      provide: ChapterRepository,
      useFactory: () => new DrizzleChapterRepository(db),
    },
    { provide: DrizzleUserRepository, useFactory: () => new DrizzleUserRepository(db) },
    { provide: DrizzleSessionRepository, useFactory: () => new DrizzleSessionRepository(db) },
    {
      provide: ChapterReleaseRepository,
      useFactory: () => new DrizzleChapterReleaseRepository(db),
    },
    { provide: ReleaseQueries, useFactory: () => new DrizzleReleaseQueries(db) },
    {
      provide: ProductionAccessRepository,
      useFactory: () => new DrizzleProductionAccessRepository(db),
    },
    { provide: TaskRepository, useFactory: () => new DrizzleTaskRepository(db) },
    { provide: AssetRepository, useFactory: () => new DrizzleAssetRepository(db) },
    { provide: ProgressRepository, useFactory: () => new DrizzleProgressRepository(db) },
    { provide: PublicationRepository, useFactory: () => new DrizzlePublicationRepository(db) },
    {
      provide: WorkflowDefinitionRepository,
      useFactory: () => new DrizzleWorkflowDefinitionRepository(db),
    },
    {
      provide: TeamMembershipRepository,
      useFactory: () => new DrizzleTeamMembershipRepository(db),
    },
  ],
  exports: [
    DrizzleHealthCheck,
    CatalogChaptersRepository,
    SerieRepository,
    ChapterRepository,
    DrizzleUserRepository,
    DrizzleSessionRepository,
    ChapterReleaseRepository,
    ReleaseQueries,
    ProductionAccessRepository,
    TaskRepository,
    AssetRepository,
    ProgressRepository,
    PublicationRepository,
    WorkflowDefinitionRepository,
    TeamMembershipRepository,
  ],
})
export class DatabaseModule {}
