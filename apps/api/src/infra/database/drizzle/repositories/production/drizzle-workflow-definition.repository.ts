import { and, eq } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import type { DB } from '@/infra/database/drizzle/client'
import {
  toDomainWorkflowDefinition,
  toDrizzleWorkflowDefinition,
} from '@/infra/database/drizzle/mappers/production/drizzle-workflow-definition.mapper'
import { toDrizzleWorkflowStage } from '@/infra/database/drizzle/mappers/production/drizzle-workflow-stage.mapper'
import { workflowDefinitions, workflowStages } from '@/infra/database/drizzle/schema/production'

export class DrizzleWorkflowDefinitionRepository implements WorkflowDefinitionRepository {
  constructor(private readonly database: Pick<DB, 'delete' | 'select' | 'transaction'>) {}

  async create(workflow: WorkflowDefinition): Promise<void> {
    await this.database.transaction(async (tx) => {
      // If this is a default workflow, unset any existing default for the team
      if (workflow.isDefault) {
        await tx
          .update(workflowDefinitions)
          .set({ isDefault: false })
          .where(
            and(
              eq(workflowDefinitions.teamId, workflow.teamId.toString()),
              eq(workflowDefinitions.isDefault, true)
            )
          )
      }

      await tx.insert(workflowDefinitions).values(toDrizzleWorkflowDefinition(workflow))

      const stages = workflow.stages.map((stage) => toDrizzleWorkflowStage(stage, workflow.id))
      if (stages.length) {
        await tx.insert(workflowStages).values(stages)
      }
    })
  }

  async findById(id: UniqueEntityID): Promise<WorkflowDefinition | null> {
    const [workflowRow] = await this.database
      .select()
      .from(workflowDefinitions)
      .where(eq(workflowDefinitions.id, id.toString()))
      .limit(1)

    if (!workflowRow) {
      return null
    }

    const stagesRows = await this.database
      .select()
      .from(workflowStages)
      .where(eq(workflowStages.workflowDefinitionId, id.toString()))
      .orderBy(workflowStages.order)

    return toDomainWorkflowDefinition(workflowRow, stagesRows)
  }
}
