export class FixedWorkflowError extends Error {
  constructor() {
    super('The team uses a fixed workflow')
  }
}
