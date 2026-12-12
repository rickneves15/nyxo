import type { UseCaseError } from '../../../../core/errors/use-case-error';

export class InvalidCredentialsError extends Error implements UseCaseError {
  override name = 'InvalidCredentialsError';

  constructor() {
    super('Invalid credentials');
  }
}
