import type { UseCaseError } from './use-case-error';

export class UnauthorizedError extends Error implements UseCaseError {
  override name = 'UnauthorizedError';
  readonly statusCode = 401;
  readonly code = 'UNAUTHORIZED';

  constructor(message = 'Unauthorized') {
    super(message);
  }
}
