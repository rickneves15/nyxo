import type { UseCaseError } from '../../../../core/errors/use-case-error';

export class SessionRevokedError extends Error implements UseCaseError {
  override name = 'SessionRevokedError';

  constructor() {
    super('Session was revoked');
  }
}
