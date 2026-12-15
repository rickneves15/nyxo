import type { Either } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { NewTaskProps, Task } from '@/domains/production/enterprise/entities/task.entity'

export abstract class TaskRepository {
  abstract createForRelease(
    teamId: UniqueEntityID,
    props: NewTaskProps
  ): Promise<Either<'release-not-found' | 'invalid-stage' | 'stage-passed', Task>>
}
