import type { ErrorCode, ErrorDetails } from '../types/index.js';

/** Unified 12 error codes for fastgeo. */
export const FASTGEO_ERROR_CODES: Readonly<Record<ErrorCode, ErrorCode>> = Object.freeze({
  INVALID_OPTION: 'INVALID_OPTION',
  INVALID_ID: 'INVALID_ID',
  MISSING_FIELD: 'MISSING_FIELD',
  NOT_FOUND: 'NOT_FOUND',
  DUPLICATE_ID: 'DUPLICATE_ID',
  WRONG_KIND: 'WRONG_KIND',
  INVALID_INPUT: 'INVALID_INPUT',
  PARSE_ERROR: 'PARSE_ERROR',
  COMPUTATION_FAILED: 'COMPUTATION_FAILED',
  LIMIT_EXCEEDED: 'LIMIT_EXCEEDED',
  ABORTED: 'ABORTED',
  IO_ERROR: 'IO_ERROR',
});

const CODE_SET = new Set<string>(Object.values(FASTGEO_ERROR_CODES));

/** Standardized fail-fast error class for fastgeo. */
export class FastGeoError extends Error {
  readonly code: ErrorCode;
  readonly operation: string;
  readonly details: ErrorDetails | undefined;

  constructor(code: ErrorCode, operation: string, message: string, details?: ErrorDetails) {
    super(`[${code}] ${operation}: ${message}`);
    this.name = 'FastGeoError';
    this.code = code;
    this.operation = operation;
    this.details = details ? Object.freeze({ ...details }) : undefined;
  }
}

/** Type guard checking if a value is a FastGeoError instance. */
export function isFastGeoError(value: unknown): value is FastGeoError {
  return value instanceof FastGeoError;
}

/** Type guard checking if a value is a valid FASTGEO_ERROR_CODES member. */
export function isFastGeoErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && CODE_SET.has(value);
}
