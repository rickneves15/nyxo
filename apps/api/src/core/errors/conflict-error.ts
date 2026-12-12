import type { UseCaseError } from './use-case-error';

export class ConflictError extends Error implements UseCaseError {
  override name = 'ConflictError';
  readonly statusCode = 409;
  readonly code = 'CONFLICT';

  constructor(message: string) {
    super(message);
  }
}
