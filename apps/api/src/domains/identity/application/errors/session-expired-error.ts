import type { UseCaseError } from '../../../../core/errors/use-case-error';

export class SessionExpiredError extends Error implements UseCaseError {
  override name = 'SessionExpiredError';

  constructor() {
    super('Session has expired');
  }
}
