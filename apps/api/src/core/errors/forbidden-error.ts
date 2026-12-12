import type { UseCaseError } from './use-case-error';

export class ForbiddenError extends Error implements UseCaseError {
  override name = 'ForbiddenError';
  readonly statusCode = 403;
  readonly code = 'FORBIDDEN';

  constructor(message = 'Forbidden') {
    super(message);
  }
}
