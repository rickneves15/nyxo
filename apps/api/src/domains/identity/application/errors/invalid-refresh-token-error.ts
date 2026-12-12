import type { UseCaseError } from '../../../../core/errors/use-case-error';

export class InvalidRefreshTokenError extends Error implements UseCaseError {
  override name = 'InvalidRefreshTokenError';

  constructor() {
    super('Invalid refresh token');
  }
}
