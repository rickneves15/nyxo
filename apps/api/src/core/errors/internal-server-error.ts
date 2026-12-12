import type { UseCaseError } from './use-case-error';

export class InternalServerError extends Error implements UseCaseError {
  override name = 'InternalServerError';
  readonly statusCode = 500;
  readonly code = 'INTERNAL_SERVER_ERROR';

  constructor(message = 'Internal server error') {
    super(message);
  }
}
