import { z } from 'zod'

export const createWorkflowStageDtoSchema = z.object({
  name: z.string().min(1).max(50),
  order: z.number().int().positive(),
  requiredRole: z.enum(['translator', 'cleaner', 'typesetter', 'qa', 'redrawer']).optional(),
  isQaStage: z.boolean(),
})

export const createWorkflowDefinitionDtoSchema = z.object({
  name: z.string().min(1).max(100),
  stages: z.array(createWorkflowStageDtoSchema).min(2),
})

export const updateWorkflowDefinitionDtoSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  stages: z.array(createWorkflowStageDtoSchema).min(2).optional(),
})

export type CreateWorkflowStageDto = z.infer<typeof createWorkflowStageDtoSchema>
export type CreateWorkflowDefinitionDto = z.infer<typeof createWorkflowDefinitionDtoSchema>
export type UpdateWorkflowDefinitionDto = z.infer<typeof updateWorkflowDefinitionDtoSchema>
