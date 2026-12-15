export class FixedPilotWorkflowError extends Error {
  constructor() {
    super('The pilot team uses a fixed workflow')
    this.name = 'FixedPilotWorkflowError'
  }
}
