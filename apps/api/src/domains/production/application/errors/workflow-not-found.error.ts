export class WorkflowNotFoundError extends Error {
  constructor(id: string) {
    super(`Workflow with id ${id} not found`)
    this.name = 'WorkflowNotFoundError'
  }
}
