import { FastGeoError, FASTGEO_ERROR_CODES } from '../../errors/index.js';
import type { BigRat, MathValue } from '../../types/index.js';
import { deepFreeze } from '../utils/freeze.js';

export const EPSILON = 1e-12;

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function ratNormalize(num: bigint, den: bigint): BigRat {
  if (den === 0n) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      'ratNormalize',
      'Division by zero in exact rational arithmetic.',
      { reason: 'division-by-zero' },
    );
  }
  const sign = den < 0n ? -1n : 1n;
  const g = gcdBigInt(num, den);
  return Object.freeze({ num: (num * sign) / g, den: (den * sign) / g });
}

export function ratParse(input: string | number | bigint | BigRat): BigRat {
  if (typeof input === 'bigint') return ratNormalize(input, 1n);
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        'ratParse',
        'Cannot convert non-finite number to BigRat.',
        { reason: 'non-finite-number' },
      );
    }
    if (Number.isSafeInteger(input)) return ratNormalize(BigInt(input), 1n);
    const str = input.toString();
    return ratParse(str);
  }
  if (typeof input === 'object' && input !== null && 'num' in input && 'den' in input) {
    return ratNormalize(input.num, input.den);
  }
  const s = String(input).trim();
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, 'ratParse', `Invalid fraction "${s}".`);
    }
    return ratNormalize(BigInt(parts[0].trim()), BigInt(parts[1].trim()));
  }
  if (s.includes('.')) {
    const [intPart = '0', fracPart = ''] = s.split('.');
    const sign = intPart.startsWith('-') ? -1n : 1n;
    const absInt = intPart.replace(/^[+-]/, '') || '0';
    const den = 10n ** BigInt(fracPart.length);
    const num = sign * (BigInt(absInt) * den + BigInt(fracPart || '0'));
    return ratNormalize(num, den);
  }
  return ratNormalize(BigInt(s), 1n);
}

export function ratAdd(a: BigRat, b: BigRat): BigRat {
  return ratNormalize(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function ratSub(a: BigRat, b: BigRat): BigRat {
  return ratNormalize(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function ratMul(a: BigRat, b: BigRat): BigRat {
  return ratNormalize(a.num * b.num, a.den * b.den);
}

export function ratDiv(a: BigRat, b: BigRat): BigRat {
  if (b.num === 0n) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      'ratDiv',
      'Division by zero in exact rational division.',
      { reason: 'division-by-zero' },
    );
  }
  return ratNormalize(a.num * b.den, a.den * b.num);
}

export function ratCompare(a: BigRat, b: BigRat): -1 | 0 | 1 {
  const lhs = a.num * b.den;
  const rhs = b.num * a.den;
  if (lhs < rhs) return -1;
  if (lhs > rhs) return 1;
  return 0;
}

export function ratToNumber(r: BigRat): number {
  return Number(r.num) / Number(r.den);
}

export function ratToString(r: BigRat): string {
  return r.den === 1n ? r.num.toString() : `${r.num.toString()}/${r.den.toString()}`;
}

/** Compensated Neumaier-Kahan summation for IEEE-754 stability. */
export function kahanSum(values: readonly number[]): number {
  let sum = 0;
  let c = 0;
  for (let i = 0; i < values.length; i += 1) {
    const v = values[i];
    if (v === undefined) continue;
    const t = sum + v;
    if (Math.abs(sum) >= Math.abs(v)) {
      c += sum - t + v;
    } else {
      c += v - t + sum;
    }
    sum = t;
  }
  return sum + c;
}

/** Single-pass Welford algorithm avoiding catastrophic cancellation. */
export function welfordStats(values: readonly number[]): Readonly<{
  n: number;
  mean: number;
  m2: number;
  varPop: number;
  varSample: number;
}> {
  let n = 0;
  let mean = 0;
  let m2 = 0;
  for (let i = 0; i < values.length; i += 1) {
    const x = values[i];
    if (x === undefined) continue;
    n += 1;
    const delta = x - mean;
    mean += delta / n;
    const delta2 = x - mean;
    m2 += delta * delta2;
  }
  const varPop = n > 0 ? m2 / n : 0;
  const varSample = n > 1 ? m2 / (n - 1) : 0;
  return Object.freeze({ n, mean, m2, varPop, varSample });
}

export function toMathValue(value: number, exact?: string, display?: string): MathValue {
  const finite = Number.isFinite(value);
  return deepFreeze({
    value: finite ? value : null,
    exact,
    display: display ?? (finite ? String(value) : String(value)),
  });
}
