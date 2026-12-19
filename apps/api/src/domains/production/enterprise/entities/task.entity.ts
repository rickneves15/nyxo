import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export type TaskPriority = 'low' | 'normal' | 'high'

export interface NewTaskProps {
  chapterReleaseId: UniqueEntityID
  workflowStageId: UniqueEntityID
  assigneeId: UniqueEntityID
  actorId: UniqueEntityID
  priority: TaskPriority
  pageRange: { start: number; end: number } | null
}

interface TaskProps extends NewTaskProps {
  id: UniqueEntityID
  type: string
  status: 'todo'
}

export class Task extends Entity<TaskProps> {
  static create(props: NewTaskProps, stageName: string): Task {
    return new Task({
      ...props,
      id: UniqueEntityID.create(),
      type: stageName.toLowerCase(),
      status: 'todo',
    })
  }

  get chapterReleaseId() {
    return this.props.chapterReleaseId
  }

  get workflowStageId() {
    return this.props.workflowStageId
  }

  get assigneeId() {
    return this.props.assigneeId
  }

  get actorId() {
    return this.props.actorId
  }

  get priority() {
    return this.props.priority
  }

  get pageRange() {
    return this.props.pageRange
  }

  get type() {
    return this.props.type
  }

  get status() {
    return this.props.status
  }
}
