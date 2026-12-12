import type { UseCaseError } from './use-case-error';

export class NotFoundError extends Error implements UseCaseError {
  override name = 'NotFoundError';
  readonly statusCode = 404;
  readonly code = 'NOT_FOUND';

  constructor(resource: string) {
    super(`${resource} not found`);
  }
}
