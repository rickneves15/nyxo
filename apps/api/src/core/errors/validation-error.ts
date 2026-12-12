import type { UseCaseError } from './use-case-error';

export interface ValidationFieldError {
  field: string;
  message: string;
}

export class ValidationError extends Error implements UseCaseError {
  override name = 'ValidationError';
  readonly statusCode = 422;
  readonly code = 'VALIDATION_ERROR';
  readonly fields: ValidationFieldError[];

  constructor(message: string, fields: ValidationFieldError[] = []) {
    super(message);
    this.fields = fields;
  }
}
