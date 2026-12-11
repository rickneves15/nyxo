import { describe, expect, it } from 'vitest';
import { TokenPair } from './token-pair.vo';

describe('TokenPair', () => {
  describe('create', () => {
    it('should create a valid token pair', () => {
      const tokenPair = TokenPair.create('access-token', 'refresh-token', 900);
      expect(tokenPair.accessToken).toBe('access-token');
      expect(tokenPair.refreshToken).toBe('refresh-token');
      expect(tokenPair.expiresIn).toBe(900);
    });

    it('should throw for empty access token', () => {
      expect(() => TokenPair.create('', 'refresh-token', 900)).toThrow('Access token is required');
    });

    it('should throw for empty refresh token', () => {
      expect(() => TokenPair.create('access-token', '', 900)).toThrow('Refresh token is required');
    });

    it('should throw for non-positive expiresIn', () => {
      expect(() => TokenPair.create('access-token', 'refresh-token', 0)).toThrow(
        'Expires in must be a positive integer'
      );
      expect(() => TokenPair.create('access-token', 'refresh-token', -1)).toThrow(
        'Expires in must be a positive integer'
      );
    });

    it('should throw for non-integer expiresIn', () => {
      expect(() => TokenPair.create('access-token', 'refresh-token', 900.5)).toThrow(
        'Expires in must be a positive integer'
      );
    });
  });

  describe('equals', () => {
    it('should return true for same token pair', () => {
      const tokenPair1 = TokenPair.create('access-token', 'refresh-token', 900);
      const tokenPair2 = TokenPair.create('access-token', 'refresh-token', 900);
      expect(tokenPair1.equals(tokenPair2)).toBe(true);
    });

    it('should return false for different access token', () => {
      const tokenPair1 = TokenPair.create('access-token-1', 'refresh-token', 900);
      const tokenPair2 = TokenPair.create('access-token-2', 'refresh-token', 900);
      expect(tokenPair1.equals(tokenPair2)).toBe(false);
    });

    it('should return false for different refresh token', () => {
      const tokenPair1 = TokenPair.create('access-token', 'refresh-token-1', 900);
      const tokenPair2 = TokenPair.create('access-token', 'refresh-token-2', 900);
      expect(tokenPair1.equals(tokenPair2)).toBe(false);
    });

    it('should return false for different expiresIn', () => {
      const tokenPair1 = TokenPair.create('access-token', 'refresh-token', 900);
      const tokenPair2 = TokenPair.create('access-token', 'refresh-token', 1800);
      expect(tokenPair1.equals(tokenPair2)).toBe(false);
    });

    it('should return false for non-TokenPair objects', () => {
      const tokenPair = TokenPair.create('access-token', 'refresh-token', 900);
      expect(
        tokenPair.equals({
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          expiresIn: 900,
        } as TokenPair)
      ).toBe(false);
      expect(tokenPair.equals(null as unknown as TokenPair)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return a string representation with truncated access token', () => {
      const tokenPair = TokenPair.create('access-token-value', 'refresh-token', 900);
      const str = tokenPair.toString();
      expect(str).toContain('TokenPair');
      expect(str).toContain('access-tok'); // truncated to 10 chars
      expect(str).toContain('900');
    });
  });
});
