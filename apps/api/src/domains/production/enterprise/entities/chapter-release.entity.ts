import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

interface CreateDraftProps {
  chapterId: UniqueEntityID
  teamId: UniqueEntityID
  language: string
  workflowDefinitionId: UniqueEntityID
  currentWorkflowStageId: UniqueEntityID
  createdBy: UniqueEntityID
}

interface ChapterReleaseProps extends CreateDraftProps {
  id: UniqueEntityID
  status: 'draft'
  createdAt: Date
  updatedAt: Date
}

export class ChapterRelease extends Entity<ChapterReleaseProps> {
  static createDraft(props: CreateDraftProps): ChapterRelease {
    const now = new Date()
    return new ChapterRelease({
      ...props,
      id: UniqueEntityID.create(),
      language: props.language.toLowerCase(),
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    })
  }

  get chapterId() {
    return this.props.chapterId
  }

  get teamId() {
    return this.props.teamId
  }

  get language() {
    return this.props.language
  }

  get workflowDefinitionId() {
    return this.props.workflowDefinitionId
  }

  get currentWorkflowStageId() {
    return this.props.currentWorkflowStageId
  }

  get status() {
    return this.props.status
  }

  get createdBy() {
    return this.props.createdBy
  }

  get createdAt() {
    return this.props.createdAt
  }

  get updatedAt() {
    return this.props.updatedAt
  }
}
