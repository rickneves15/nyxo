import { and, desc, eq, not } from 'drizzle-orm'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import type { DB } from '@/infra/database/drizzle/client'
import {
  toDomainWorkflowDefinition,
  toDrizzleWorkflowDefinition,
} from '@/infra/database/drizzle/mappers/production/drizzle-workflow-definition.mapper'
import { toDrizzleWorkflowStage } from '@/infra/database/drizzle/mappers/production/drizzle-workflow-stage.mapper'
import {
  chapterReleases,
  workflowDefinitions,
  workflowStages,
} from '@/infra/database/drizzle/schema/production'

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

  async findByTeamId(teamId: UniqueEntityID): Promise<WorkflowDefinition[]> {
    const workflowsRows = await this.database
      .select()
      .from(workflowDefinitions)
      .where(eq(workflowDefinitions.teamId, teamId.toString()))
      .orderBy(desc(workflowDefinitions.createdAt))

    const workflows = await Promise.all(
      workflowsRows.map(async (workflowRow) => {
        const stagesRows = await this.database
          .select()
          .from(workflowStages)
          .where(eq(workflowStages.workflowDefinitionId, workflowRow.id))
          .orderBy(workflowStages.order)

        return toDomainWorkflowDefinition(workflowRow, stagesRows)
      })
    )

    return workflows
  }

  async findDefaultByTeamId(teamId: UniqueEntityID): Promise<WorkflowDefinition | null> {
    const [workflowRow] = await this.database
      .select()
      .from(workflowDefinitions)
      .where(
        and(
          eq(workflowDefinitions.teamId, teamId.toString()),
          eq(workflowDefinitions.isDefault, true)
        )
      )
      .limit(1)

    if (!workflowRow) {
      return null
    }

    return this.findById(UniqueEntityID.createFromString(workflowRow.id))
  }

  async save(workflow: WorkflowDefinition): Promise<void> {
    const { id, teamId, createdAt: _createdAt, ...changes } = toDrizzleWorkflowDefinition(workflow)
    const stages = workflow.stages.map((stage) => toDrizzleWorkflowStage(stage, workflow.id))
    await this.database.transaction(async (tx) => {
      // If this is a default workflow, unset any existing default for the team
      if (workflow.isDefault) {
        await tx
          .update(workflowDefinitions)
          .set({ isDefault: false })
          .where(
            and(eq(workflowDefinitions.teamId, teamId), eq(workflowDefinitions.isDefault, true))
          )
      }

      await tx.update(workflowDefinitions).set(changes).where(eq(workflowDefinitions.id, id))

      const existingStages = await tx
        .select({ id: workflowStages.id })
        .from(workflowStages)
        .where(eq(workflowStages.workflowDefinitionId, id))

      const existingStageIds = new Set(existingStages.map((s) => s.id))
      const newStageIds = new Set(stages.map((stage) => stage.id))

      for (const stageId of existingStageIds) {
        if (!newStageIds.has(stageId)) {
          await tx.delete(workflowStages).where(eq(workflowStages.id, stageId))
        }
      }

      for (const stage of stages) {
        if (existingStageIds.has(stage.id)) {
          const { id: stageId, workflowDefinitionId: _workflowDefinitionId, ...changes } = stage
          await tx.update(workflowStages).set(changes).where(eq(workflowStages.id, stageId))
        } else {
          await tx.insert(workflowStages).values(stage)
        }
      }
    })
  }

  async delete(id: UniqueEntityID): Promise<void> {
    await this.database.delete(workflowDefinitions).where(eq(workflowDefinitions.id, id.toString()))
  }

  async existsById(id: UniqueEntityID): Promise<boolean> {
    const [result] = await this.database
      .select({ id: workflowDefinitions.id })
      .from(workflowDefinitions)
      .where(eq(workflowDefinitions.id, id.toString()))
      .limit(1)

    return !!result
  }

  async isInUseByNonArchivedRelease(id: UniqueEntityID): Promise<boolean> {
    const [result] = await this.database
      .select({ id: chapterReleases.id })
      .from(chapterReleases)
      .where(
        and(
          eq(chapterReleases.workflowDefinitionId, id.toString()),
          not(eq(chapterReleases.status, 'archived'))
        )
      )
      .limit(1)

    return !!result
  }
}
