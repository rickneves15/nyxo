import { ValueObject } from '../../../../core/value-objects/value-object';

interface TokenPairProps {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * TokenPair value object containing access token, refresh token, and expiration time.
 */
export class TokenPair extends ValueObject<TokenPairProps> {
  private constructor(props: TokenPairProps) {
    super(props);
  }

  static create(accessToken: string, refreshToken: string, expiresIn: number): TokenPair {
    if (!accessToken || typeof accessToken !== 'string') {
      throw new Error('Access token is required');
    }
    if (!refreshToken || typeof refreshToken !== 'string') {
      throw new Error('Refresh token is required');
    }
    if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
      throw new Error('Expires in must be a positive integer');
    }

    return new TokenPair({ accessToken, refreshToken, expiresIn });
  }

  get accessToken(): string {
    return this.props.accessToken;
  }

  get refreshToken(): string {
    return this.props.refreshToken;
  }

  get expiresIn(): number {
    return this.props.expiresIn;
  }

  equals(other: TokenPair): boolean {
    return (
      other instanceof TokenPair &&
      this.accessToken === other.accessToken &&
      this.refreshToken === other.refreshToken &&
      this.expiresIn === other.expiresIn
    );
  }

  toString(): string {
    return `TokenPair(accessToken: ${this.accessToken.slice(0, 10)}..., expiresIn: ${this.expiresIn})`;
  }
}
