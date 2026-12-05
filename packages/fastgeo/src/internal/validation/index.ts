import { FastGeoError, FASTGEO_ERROR_CODES } from '../../errors/index.js';
import type { AbortSignalLike, BaseEntity } from '../../types/index.js';

const ID_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;

export function assertPlainObject(
  value: unknown,
  operation: string,
): asserts value is object {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      operation,
      'Expected a plain options object.',
      { reason: 'not-plain-object' },
    );
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      operation,
      'Expected a plain options object.',
      { reason: 'non-plain-prototype' },
    );
  }
}

export function rejectUnknownKeys(
  obj: object,
  allowedKeys: readonly string[],
  operation: string,
): void {
  const allowed = new Set(allowedKeys);
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (key !== undefined && !allowed.has(key)) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        operation,
        `Unexpected option "${key}". Use a declared key.`,
        { reason: 'unknown-option', key, allowed: allowedKeys },
      );
    }
  }
}

export function validateId(
  id: unknown,
  operation: string,
  reserved: readonly string[] = [],
): string {
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_ID,
      operation,
      `Identifier "${String(id)}" must match /^[A-Za-z][A-Za-z0-9_-]*$/.`,
      { reason: 'invalid-id-format', id },
    );
  }
  if (reserved.includes(id)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_ID,
      operation,
      `Identifier "${id}" is a reserved keyword.`,
      { reason: 'reserved-id', id },
    );
  }
  return id;
}

export function validateEntityKind<K extends string>(
  entity: unknown,
  allowedKinds: readonly K[],
  operation: string,
): asserts entity is BaseEntity<K> {
  if (entity === null || typeof entity !== 'object' || !('kind' in entity)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.WRONG_KIND,
      operation,
      'Expected a valid entity with a "kind" field.',
      { reason: 'missing-kind', allowedKinds },
    );
  }
  const kind = (entity as { kind: unknown }).kind;
  if (typeof kind !== 'string' || !allowedKinds.includes(kind as K)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.WRONG_KIND,
      operation,
      `Unsupported entity kind "${String(kind)}".`,
      { reason: 'wrong-kind', kind, allowedKinds },
    );
  }
}

export function validateFinite(value: unknown, operation: string, field = 'value'): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      operation,
      `Field "${field}" must be a finite number.`,
      { reason: 'non-finite-number', field, value },
    );
  }
  return value;
}

export function validateRange(
  range: unknown,
  operation: string,
): readonly [number, number] {
  if (!Array.isArray(range) || range.length !== 2) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      operation,
      'Range must be a 2-element tuple [min, max].',
      { reason: 'invalid-range-shape' },
    );
  }
  const min = validateFinite(range[0], operation, 'range[0]');
  const max = validateFinite(range[1], operation, 'range[1]');
  if (min >= max) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      operation,
      `Range must satisfy min < max (received [${min}, ${max}]).`,
      { reason: 'degenerate-range', min, max },
    );
  }
  return [min, max] as const;
}

export function checkAborted(signal: AbortSignalLike | undefined, operation: string): void {
  if (signal?.aborted) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.ABORTED,
      operation,
      'Operation aborted via AbortSignal.',
      { reason: 'aborted' },
    );
  }
}

export function enforceLimit(
  value: number,
  max: number,
  operation: string,
  field: string,
): void {
  if (value > max) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.LIMIT_EXCEEDED,
      operation,
      `${field} (${value}) exceeds limit (${max}).`,
      { reason: 'limit-exceeded', field, value, max },
    );
  }
}
