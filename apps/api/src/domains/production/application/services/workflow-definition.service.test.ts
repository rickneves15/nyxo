import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { WorkflowValidationError } from '@/domains/production/application/errors/workflow-validation.error'
import { WorkflowDefinitionService } from '@/domains/production/application/services/workflow-definition.service'
import { SerieRole } from '@/domains/production/enterprise/entities/workflow-stage.entity'

describe('WorkflowDefinitionService', () => {
  const teamId = UniqueEntityID.create()
  const service = new WorkflowDefinitionService()

  describe('validateStages', () => {
    it('should pass with valid stages (exactly one QA stage, sequential order)', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
        { name: 'Typesetting', order: 3, requiredRole: SerieRole.TYPESETTER, isQaStage: false },
        { name: 'QA', order: 4, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      expect(() => service.validateStages(stages)).not.toThrow()
    })

    it('should throw when there are less than 2 stages', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: true },
      ]

      expect(() => service.validateStages(stages)).toThrow(WorkflowValidationError)
      expect(() => service.validateStages(stages)).toThrow('at least 2 stages')
    })

    it('should throw when there is no QA stage', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
      ]

      expect(() => service.validateStages(stages)).toThrow(WorkflowValidationError)
      expect(() => service.validateStages(stages)).toThrow('exactly one QA stage')
    })

    it('should throw when there are multiple QA stages', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'QA 1', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
        { name: 'QA 2', order: 3, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      expect(() => service.validateStages(stages)).toThrow(WorkflowValidationError)
      expect(() => service.validateStages(stages)).toThrow('exactly one QA stage')
    })

    it('should throw when order is not sequential starting at 1', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 3, requiredRole: SerieRole.CLEANER, isQaStage: false },
        { name: 'QA', order: 4, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      expect(() => service.validateStages(stages)).toThrow(WorkflowValidationError)
      expect(() => service.validateStages(stages)).toThrow('sequential starting at 1')
    })

    it('should throw when order has duplicates', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
        { name: 'QA', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      expect(() => service.validateStages(stages)).toThrow(WorkflowValidationError)
      expect(() => service.validateStages(stages)).toThrow('unique')
    })

    it('should throw when stage names are not unique', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Translation', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
        { name: 'QA', order: 3, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      expect(() => service.validateStages(stages)).toThrow(WorkflowValidationError)
      expect(() => service.validateStages(stages)).toThrow('unique')
    })
  })

  describe('createWorkflowDefinition', () => {
    it('should create a workflow definition with valid stages', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
        { name: 'Typesetting', order: 3, requiredRole: SerieRole.TYPESETTER, isQaStage: false },
        { name: 'QA', order: 4, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      const workflow = service.createWorkflowDefinition(teamId, 'Test Workflow', stages)

      expect(workflow.name).toBe('Test Workflow')
      expect(workflow.teamId.equals(teamId)).toBe(true)
      expect(workflow.isDefault).toBe(false)
      expect(workflow.isActive).toBe(true)
      expect(workflow.version).toBe(1)
      expect(workflow.stages).toHaveLength(4)
      expect(workflow.qaStage).toBeDefined()
      expect(workflow.qaStage?.name).toBe('QA')
    })

    it('should throw when stages are invalid', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
      ]

      expect(() => service.createWorkflowDefinition(teamId, 'Test', stages)).toThrow(
        WorkflowValidationError
      )
    })

    it('should create default workflow with isDefault=true', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'QA', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      const workflow = service.createWorkflowDefinition(teamId, 'Default', stages, true)

      expect(workflow.isDefault).toBe(true)
    })
  })

  describe('updateWorkflowDefinition', () => {
    it('should update workflow name and isActive', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'QA', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      const original = service.createWorkflowDefinition(teamId, 'Original', stages)
      const updated = service.updateWorkflowDefinition(original, {
        name: 'Updated',
        isActive: false,
      })

      expect(updated.name).toBe('Updated')
      expect(updated.isActive).toBe(false)
      expect(updated.version).toBe(2)
      expect(updated.id.equals(original.id)).toBe(true)
      expect(updated.createdAt).toEqual(original.createdAt)
    })

    it('should update stages when provided', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'QA', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      const original = service.createWorkflowDefinition(teamId, 'Original', stages)

      const newStages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
        { name: 'QA', order: 3, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      const updated = service.updateWorkflowDefinition(original, { stages: newStages })

      expect(updated.stages).toHaveLength(3)
      expect(updated.version).toBe(2)
    })

    it('should throw when new stages are invalid', () => {
      const stages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'QA', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
      ]

      const original = service.createWorkflowDefinition(teamId, 'Original', stages)

      const invalidStages = [
        { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
        { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
      ]

      expect(() => service.updateWorkflowDefinition(original, { stages: invalidStages })).toThrow(
        WorkflowValidationError
      )
    })
  })
})
