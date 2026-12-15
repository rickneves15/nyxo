import { eq } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import {
  PILOT_TEAM_ID,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'
import type { DB } from './client'
import { DrizzleWorkflowDefinitionRepository } from './repositories/production/drizzle-workflow-definition.repository'
import { teamMemberships, teams } from './schema/collaboration'

export async function seedPilotWorkflow(
  database: Pick<DB, 'transaction'>,
  operatorId: UniqueEntityID
) {
  await database.transaction(async (transaction) => {
    await transaction
      .insert(teams)
      .values({
        id: PILOT_TEAM_ID.value,
        name: 'Solo Pilot',
        slug: 'solo-pilot',
        createdBy: operatorId.value,
      })
      .onConflictDoNothing({ target: teams.id })

    // Serialize concurrent seed runs before checking for the fixed workflow.
    const [team] = await transaction
      .select({ createdBy: teams.createdBy })
      .from(teams)
      .where(eq(teams.id, PILOT_TEAM_ID.value))
      .for('no key update')

    if (team?.createdBy !== operatorId.value) {
      throw new Error('The reserved pilot team belongs to another user')
    }

    await transaction
      .insert(teamMemberships)
      .values({ teamId: PILOT_TEAM_ID.value, userId: operatorId.value, teamRole: 'team_admin' })
      .onConflictDoNothing({ target: [teamMemberships.teamId, teamMemberships.userId] })

    const workflows = new DrizzleWorkflowDefinitionRepository(transaction)
    const existing = await workflows.findById(PILOT_WORKFLOW_ID)
    if (!existing) {
      await workflows.create(WorkflowDefinition.createPilot())
    } else if (!existing.teamId.equals(PILOT_TEAM_ID)) {
      throw new Error('The reserved pilot workflow belongs to another team')
    }
  })
}
