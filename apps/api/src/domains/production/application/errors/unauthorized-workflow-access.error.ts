export class UnauthorizedWorkflowAccessError extends Error {
  constructor() {
    super('Only team administrators can perform this action')
    this.name = 'UnauthorizedWorkflowAccessError'
  }
}
