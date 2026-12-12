export type Result<Error, Value> = { ok: false; error: Error } | { ok: true; value: Value };

export function failure<Error>(error: Error): Result<Error, never> {
  return { ok: false, error };
}

export function success<Value>(value: Value): Result<never, Value> {
  return { ok: true, value };
}
