export class WorkflowInUseError extends Error {
  constructor(id: string) {
    super(`Workflow with id ${id} is in use by a non-archived release and cannot be deleted`)
    this.name = 'WorkflowInUseError'
  }
}
