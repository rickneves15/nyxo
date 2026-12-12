import { describe, expect, expectTypeOf, it } from 'vitest';
import { left, right } from './either';

describe('Either', () => {
  it('exposes the failure value as the left side', () => {
    const error = new Error('Expected failure');
    const result = left<Error, string>(error);

    expect(result.isRight()).toBe(false);
    if (!result.isLeft()) {
      throw new Error('Expected a Left result');
    }
    expectTypeOf(result.value).toEqualTypeOf<Error>();
    expect(result.value).toBe(error);
  });

  it('exposes the success value as the right side', () => {
    const result = right<Error, string>('success');

    expect(result.isLeft()).toBe(false);
    if (!result.isRight()) {
      throw new Error('Expected a Right result');
    }
    expectTypeOf(result.value).toEqualTypeOf<string>();
    expect(result.value).toBe('success');
  });
});
