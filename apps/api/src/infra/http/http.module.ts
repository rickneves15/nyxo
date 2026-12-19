import { Logger, Module } from '@nestjs/common'
import { SessionRevokedPublisher } from '@/domains/identity/application/events/session-revoked.publisher'
import { IdentityService } from '@/domains/identity/application/services/identity.service'
import { RefreshSessionLookup } from '@/domains/identity/application/services/refresh-session-lookup'
import { SessionIssuer } from '@/domains/identity/application/services/session-issuer'
import { GetMeUseCase } from '@/domains/identity/application/use-cases/get-me.use-case'
import { LoginUseCase } from '@/domains/identity/application/use-cases/login.use-case'
import { LogoutUseCase } from '@/domains/identity/application/use-cases/logout.use-case'
import { RefreshUseCase } from '@/domains/identity/application/use-cases/refresh.use-case'
import { RevokeSessionUseCase } from '@/domains/identity/application/use-cases/revoke-session.use-case'
import { AssetRepository } from '@/domains/production/application/repositories/asset.repository'
import { ChapterReleaseRepository } from '@/domains/production/application/repositories/chapter-release.repository'
import { ProductionAccessRepository } from '@/domains/production/application/repositories/production-access.repository'
import { ProgressRepository } from '@/domains/production/application/repositories/progress.repository'
import { PublicationRepository } from '@/domains/production/application/repositories/publication.repository'
import { ReleaseQueries } from '@/domains/production/application/repositories/release-queries'
import { TaskRepository } from '@/domains/production/application/repositories/task.repository'
import { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import { AssetService } from '@/domains/production/application/services/asset.service'
import { ProductionAccess } from '@/domains/production/application/services/production-access'
import { ProgressService } from '@/domains/production/application/services/progress.service'
import { PublicationService } from '@/domains/production/application/services/publication.service'
import { ReleaseQueryService } from '@/domains/production/application/services/release-query.service'
import { WorkflowDefinitionService } from '@/domains/production/application/services/workflow-definition.service'
import { AssetStorage } from '@/domains/production/application/storage/asset-storage'
import { CreateReleaseUseCase } from '@/domains/production/application/use-cases/create-release.use-case'
import { CreateTaskUseCase } from '@/domains/production/application/use-cases/create-task.use-case'
import { CreateWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/create-workflow-definition.use-case'
import { DeleteWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/delete-workflow-definition.use-case'
import { GetWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/get-workflow-definition.use-case'
import { GetWorkflowDefinitionsUseCase } from '@/domains/production/application/use-cases/get-workflow-definitions.use-case'
import { UpdateWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/update-workflow-definition.use-case'
import type {
  CorrectionApprovedEvent,
  CorrectionRejectedEvent,
  CorrectionStartedEvent,
  QaDecisionRecordedEvent,
  StageAdvancedEvent,
  TaskCompletedEvent,
} from '@/domains/production/enterprise/events/production-progress.events'
import { digestRefreshToken } from '@/infra/cryptography/digest-refresh-token'
import { issueTokenPair } from '@/infra/cryptography/jwt'
import { DatabaseModule } from '@/infra/database/database.module'
import { DrizzleSessionRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-session.repository'
import { DrizzleUserRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-user.repository'
import { readAuthEnv } from '@/infra/env/env'
import { S3AssetStorage } from '@/infra/storage/s3-asset-storage'
import { ListCatalogChaptersController } from './controllers/catalog/list-catalog-chapters.controller'
import { GetMeController } from './controllers/identity/get-me.controller'
import { LoginController } from './controllers/identity/login.controller'
import { LogoutController } from './controllers/identity/logout.controller'
import { RefreshController } from './controllers/identity/refresh.controller'
import { RevokeAllController } from './controllers/identity/revoke-all.controller'
import { AdvanceReleaseController } from './controllers/production/advance-release.controller'
import { ApproveReleaseController } from './controllers/production/approve-release.controller'
import { CompleteTaskController } from './controllers/production/complete-task.controller'
import { CreateReleaseController } from './controllers/production/create-release.controller'
import { CreateTaskController } from './controllers/production/create-task.controller'
import { CreateWorkflowDefinitionController } from './controllers/production/create-workflow-definition.controller'
import { DeleteAssetController } from './controllers/production/delete-asset.controller'
import { DeleteWorkflowDefinitionController } from './controllers/production/delete-workflow-definition.controller'
import { GetAssetPreviewController } from './controllers/production/get-asset-preview.controller'
import { GetPendingCorrectionController } from './controllers/production/get-pending-correction.controller'
import { GetPrivateChapterController } from './controllers/production/get-private-chapter.controller'
import { GetPublicationController } from './controllers/production/get-publication.controller'
import { GetReleaseController } from './controllers/production/get-release.controller'
import { GetWorkflowDefinitionController } from './controllers/production/get-workflow-definition.controller'
import { ListAssetsController } from './controllers/production/list-assets.controller'
import { ListReleasesController } from './controllers/production/list-releases.controller'
import { ListWorkflowDefinitionsController } from './controllers/production/list-workflow-definitions.controller'
import { PublishReleaseController } from './controllers/production/publish-release.controller'
import { RejectReleaseController } from './controllers/production/reject-release.controller'
import { StartTaskController } from './controllers/production/start-task.controller'
import { UpdateWorkflowDefinitionController } from './controllers/production/update-workflow-definition.controller'
import { UploadAssetController } from './controllers/production/upload-asset.controller'

@Module({
  imports: [DatabaseModule],
  controllers: [
    CreateWorkflowDefinitionController,
    ListWorkflowDefinitionsController,
    GetWorkflowDefinitionController,
    UpdateWorkflowDefinitionController,
    DeleteWorkflowDefinitionController,
    ListCatalogChaptersController,
    LoginController,
    RefreshController,
    GetMeController,
    LogoutController,
    RevokeAllController,
    CreateReleaseController,
    ListReleasesController,
    GetReleaseController,
    UploadAssetController,
    GetAssetPreviewController,
    ListAssetsController,
    DeleteAssetController,
    CreateTaskController,
    StartTaskController,
    CompleteTaskController,
    AdvanceReleaseController,
    ApproveReleaseController,
    RejectReleaseController,
    PublishReleaseController,
    GetPublicationController,
    GetPrivateChapterController,
    GetPendingCorrectionController,
  ],
  providers: [
    {
      provide: ProductionAccess,
      inject: [ProductionAccessRepository],
      useFactory: (records: ProductionAccessRepository) => new ProductionAccess(records),
    },
    { provide: AssetStorage, useFactory: () => new S3AssetStorage() },
    {
      provide: PublicationService,
      inject: [PublicationRepository, ProductionAccess, AssetStorage],
      useFactory: (
        publications: PublicationRepository,
        access: ProductionAccess,
        storage: AssetStorage
      ) => {
        const logger = new Logger(PublicationService.name)
        return new PublicationService(publications, access, storage, (event) => {
          try {
            logger.log(event)
          } catch (error) {
            logger.error('Production event delivery failed', error)
          }
        })
      },
    },
    {
      provide: AssetService,
      inject: [AssetRepository, ProductionAccess, AssetStorage],
      useFactory: (assets: AssetRepository, access: ProductionAccess, storage: AssetStorage) => {
        const logger = new Logger(AssetService.name)
        return new AssetService(assets, access, storage, (event) => {
          try {
            logger.log(event)
          } catch (error) {
            logger.error('Production event delivery failed', error)
          }
        })
      },
    },
    {
      provide: SessionRevokedPublisher,
      useFactory: () => {
        const logger = new Logger(SessionRevokedPublisher.name)
        return new SessionRevokedPublisher((event) => {
          try {
            logger.log(event)
          } catch (error) {
            logger.error('Identity event delivery failed', error)
          }
        })
      },
    },
    {
      provide: LogoutUseCase,
      inject: [DrizzleSessionRepository, SessionRevokedPublisher],
      useFactory: (sessions: DrizzleSessionRepository, publisher: SessionRevokedPublisher) =>
        new LogoutUseCase(sessions, publisher),
    },
    {
      provide: RevokeSessionUseCase,
      inject: [DrizzleSessionRepository, SessionRevokedPublisher],
      useFactory: (sessions: DrizzleSessionRepository, publisher: SessionRevokedPublisher) =>
        new RevokeSessionUseCase(sessions, publisher),
    },
    {
      provide: SessionIssuer,
      useFactory: () => {
        const { REFRESH_TOKEN_TTL } = readAuthEnv()
        return new SessionIssuer(issueTokenPair, digestRefreshToken, REFRESH_TOKEN_TTL)
      },
    },
    {
      provide: RefreshSessionLookup,
      inject: [DrizzleSessionRepository, DrizzleUserRepository],
      useFactory: (sessions: DrizzleSessionRepository, users: DrizzleUserRepository) =>
        new RefreshSessionLookup(sessions, users, digestRefreshToken),
    },
    {
      provide: GetMeUseCase,
      inject: [RefreshSessionLookup],
      useFactory: (lookup: RefreshSessionLookup) => new GetMeUseCase(lookup),
    },
    {
      provide: RefreshUseCase,
      inject: [RefreshSessionLookup, DrizzleSessionRepository, SessionIssuer],
      useFactory: (
        lookup: RefreshSessionLookup,
        sessions: DrizzleSessionRepository,
        issuer: SessionIssuer
      ) => new RefreshUseCase(lookup, sessions, issuer),
    },
    {
      provide: LoginUseCase,
      inject: [DrizzleUserRepository, DrizzleSessionRepository, SessionIssuer],
      useFactory: (
        users: DrizzleUserRepository,
        sessions: DrizzleSessionRepository,
        issuer: SessionIssuer
      ) => new LoginUseCase(users, sessions, issuer),
    },
    {
      provide: IdentityService,
      inject: [LoginUseCase, RefreshUseCase, LogoutUseCase, RevokeSessionUseCase, GetMeUseCase],
      useFactory: (
        login: LoginUseCase,
        refresh: RefreshUseCase,
        logout: LogoutUseCase,
        revokeSession: RevokeSessionUseCase,
        getMe: GetMeUseCase
      ) => new IdentityService({ login, refresh, logout, revokeSession, getMe }),
    },
    {
      provide: CreateReleaseUseCase,
      inject: [ChapterReleaseRepository, ProductionAccess, WorkflowDefinitionRepository],
      useFactory: (
        releases: ChapterReleaseRepository,
        access: ProductionAccess,
        workflows: WorkflowDefinitionRepository
      ) => {
        const logger = new Logger(CreateReleaseUseCase.name)
        return new CreateReleaseUseCase(releases, access, workflows, (event) => {
          try {
            logger.log(event)
          } catch (error) {
            logger.error('Production event delivery failed', error)
          }
        })
      },
    },
    {
      provide: CreateTaskUseCase,
      inject: [TaskRepository, ProductionAccess],
      useFactory: (tasks: TaskRepository, access: ProductionAccess) => {
        const logger = new Logger(CreateTaskUseCase.name)
        return new CreateTaskUseCase(tasks, access, (event) => {
          try {
            logger.log(event)
          } catch (error) {
            logger.error('Production event delivery failed', error)
          }
        })
      },
    },
    {
      provide: ProgressService,
      inject: [ProgressRepository, ProductionAccess],
      useFactory: (progress: ProgressRepository, access: ProductionAccess) => {
        const logger = new Logger(ProgressService.name)
        return new ProgressService(
          progress,
          access,
          (
            event:
              | TaskCompletedEvent
              | StageAdvancedEvent
              | QaDecisionRecordedEvent
              | CorrectionApprovedEvent
              | CorrectionRejectedEvent
              | CorrectionStartedEvent
          ) => {
            try {
              logger.log(event)
            } catch (error) {
              logger.error('Production event delivery failed', error)
            }
          }
        )
      },
    },
    {
      provide: ReleaseQueryService,
      inject: [ReleaseQueries, ProductionAccess, WorkflowDefinitionRepository],
      useFactory: (
        queries: ReleaseQueries,
        access: ProductionAccess,
        workflows: WorkflowDefinitionRepository
      ) => new ReleaseQueryService(queries, access, workflows),
    },
    {
      provide: WorkflowDefinitionService,
      useFactory: () => new WorkflowDefinitionService(),
    },
    {
      provide: CreateWorkflowDefinitionUseCase,
      inject: [WorkflowDefinitionRepository, WorkflowDefinitionService],
      useFactory: (repo: WorkflowDefinitionRepository, service: WorkflowDefinitionService) =>
        new CreateWorkflowDefinitionUseCase(repo, service),
    },
    {
      provide: GetWorkflowDefinitionsUseCase,
      inject: [WorkflowDefinitionRepository],
      useFactory: (repo: WorkflowDefinitionRepository) => new GetWorkflowDefinitionsUseCase(repo),
    },
    {
      provide: GetWorkflowDefinitionUseCase,
      inject: [WorkflowDefinitionRepository],
      useFactory: (repo: WorkflowDefinitionRepository) => new GetWorkflowDefinitionUseCase(repo),
    },
    {
      provide: UpdateWorkflowDefinitionUseCase,
      inject: [WorkflowDefinitionRepository, WorkflowDefinitionService],
      useFactory: (repo: WorkflowDefinitionRepository, service: WorkflowDefinitionService) =>
        new UpdateWorkflowDefinitionUseCase(repo, service),
    },
    {
      provide: DeleteWorkflowDefinitionUseCase,
      inject: [WorkflowDefinitionRepository],
      useFactory: (repo: WorkflowDefinitionRepository) => new DeleteWorkflowDefinitionUseCase(repo),
    },
  ],
})
export class HttpModule {}
