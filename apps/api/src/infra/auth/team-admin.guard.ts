import {
  BadRequestException,
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { teamIdParamsSchema, workflowDefinitionParamsSchema } from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'

@Injectable()
export class TeamAdminGuard implements CanActivate {
  constructor(
    @Inject(TeamMembershipRepository)
    private readonly memberships: TeamMembershipRepository,
    @Inject(WorkflowDefinitionRepository)
    private readonly workflows: WorkflowDefinitionRepository
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<TeamAdminRequest>()

    const params = request.params as Record<string, string | undefined>
    const teamId = await this.resolveTeamId(params)
    const membership = await this.memberships.findByUserIdAndTeamId(request.user.id, teamId)

    if (membership?.role !== 'team_admin') {
      throw new ForbiddenException('Only team administrators can perform this action')
    }

    request.teamId = teamId

    return true
  }

  private async resolveTeamId(params: Record<string, string | undefined>) {
    if (params.teamId !== undefined) {
      const team = teamIdParamsSchema.safeParse(params)
      if (!team.success) throw new BadRequestException('Invalid team ID')
      return UniqueEntityID.createFromString(team.data.teamId)
    }

    const workflowId = workflowDefinitionParamsSchema.safeParse(params)
    if (!workflowId.success) throw new BadRequestException('Invalid workflow ID')
    const workflow = await this.workflows.findById(
      UniqueEntityID.createFromString(workflowId.data.id)
    )
    if (!workflow) throw new NotFoundException('Workflow not found')
    return workflow.teamId
  }
}

export interface TeamAdminRequest extends AuthenticatedRequest {
  teamId: UniqueEntityID
}
