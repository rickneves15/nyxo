import type { UseCaseError } from '../../../../core/errors/use-case-error';

export class UserInactiveError extends Error implements UseCaseError {
  override name = 'UserInactiveError';

  constructor() {
    super('User account is inactive');
  }
}
