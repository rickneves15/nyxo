export class InvalidCredentialsError extends Error {
  override name = 'InvalidCredentialsError';

  constructor() {
    super('Invalid credentials');
  }
}

export class UserInactiveError extends Error {
  override name = 'UserInactiveError';

  constructor() {
    super('User account is inactive');
  }
}

export class InvalidRefreshTokenError extends Error {
  override name = 'InvalidRefreshTokenError';

  constructor() {
    super('Invalid refresh token');
  }
}

export class SessionRevokedError extends Error {
  override name = 'SessionRevokedError';

  constructor() {
    super('Session was revoked');
  }
}

export class SessionExpiredError extends Error {
  override name = 'SessionExpiredError';

  constructor() {
    super('Session has expired');
  }
}
