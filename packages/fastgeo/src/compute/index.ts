import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import { EPSILON, kahanSum, toMathValue } from '../internal/math/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  checkAborted,
  enforceLimit,
  rejectUnknownKeys,
  validateEntityKind,
  validateFinite,
  validateRange,
} from '../internal/validation/index.js';
import {
  createLine,
  createPoint,
  createTheoremLine,
  type PointInput,
} from '../core/entities.js';
import type {
  AbortSignalLike,
  AssertResult,
  CircleEntity,
  ConicEntity,
  CoreEntityKind,
  GeoEntity,
  LineEntity,
  MathValue,
  PlaneEntity,
  PointEntity,
  SectorEntity,
  SphereEntity,
  TriangleEntity,
  VectorEntity,
} from '../types/index.js';

const DEFAULT_TOLERANCE = 1e-9;

function asPoint(input: PointInput, operation: string, fallbackId = 'P'): PointEntity {
  if (Array.isArray(input)) {
    const x = validateFinite(input[0], operation, 'x');
    const y = validateFinite(input[1], operation, 'y');
    const z = input.length >= 3 && input[2] !== undefined ? validateFinite(input[2], operation, 'z') : undefined;
    return z !== undefined ? createPoint(fallbackId, x, y, z) : createPoint(fallbackId, x, y);
  }
  validateEntityKind(input, ['point'], operation);
  return input as PointEntity;
}

function isEntityKind<T extends GeoEntity>(val: unknown, kind: T['kind']): val is T {
  return val !== null && typeof val === 'object' && !Array.isArray(val) && 'kind' in val && (val as { kind: unknown }).kind === kind;
}

function isPointInput(val: unknown): val is PointInput {
  return Array.isArray(val) || isEntityKind<PointEntity>(val, 'point');
}

// ============================================================================
// 3a: 10 Measurement, Evaluation & Inspection Functions
// ============================================================================

export function computeDistance(
  a: PointInput | LineEntity | PlaneEntity,
  b: PointInput | LineEntity | PlaneEntity,
): MathValue {
  const op = 'computeDistance';
  if (isPointInput(a) && isPointInput(b)) {
    const p1 = asPoint(a, op, 'p1');
    const p2 = asPoint(b, op, 'p2');
    const d = Math.hypot(p2.x - p1.x, p2.y - p1.y, (p2.z ?? 0) - (p1.z ?? 0));
    return toMathValue(d);
  }
  if (isPointInput(a) && isEntityKind<LineEntity>(b, 'line')) {
    const p = asPoint(a, op, 'p');
    const d = Math.abs(b.a * p.x + b.b * p.y + b.c);
    return toMathValue(d);
  }
  if (isEntityKind<LineEntity>(a, 'line') && isPointInput(b)) {
    const p = asPoint(b, op, 'p');
    const d = Math.abs(a.a * p.x + a.b * p.y + a.c);
    return toMathValue(d);
  }
  if (isPointInput(a) && isEntityKind<PlaneEntity>(b, 'plane')) {
    const p = asPoint(a, op, 'p');
    const d = Math.abs(b.normal[0] * p.x + b.normal[1] * p.y + b.normal[2] * (p.z ?? 0) + b.d);
    return toMathValue(d);
  }
  if (isEntityKind<PlaneEntity>(a, 'plane') && isPointInput(b)) {
    const p = asPoint(b, op, 'p');
    const d = Math.abs(a.normal[0] * p.x + a.normal[1] * p.y + a.normal[2] * (p.z ?? 0) + a.d);
    return toMathValue(d);
  }
  if (isEntityKind<LineEntity>(a, 'line') && isEntityKind<LineEntity>(b, 'line')) {
    const cross = a.a * b.b - a.b * b.a;
    if (Math.abs(cross) > EPSILON) return toMathValue(0);
    const dot = a.a * b.a + a.b * b.b;
    const sign = dot >= 0 ? 1 : -1;
    return toMathValue(Math.abs(a.c - sign * b.c));
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.WRONG_KIND,
    op,
    'Unsupported entity combination for computeDistance.',
  );
}

export function computeAngle(
  a: PointInput | VectorEntity | LineEntity,
  b: PointInput | VectorEntity | LineEntity,
  c?: PointInput,
): MathValue {
  const op = 'computeAngle';
  if (c !== undefined) {
    const pA = asPoint(a as PointInput, op, 'A');
    const pB = asPoint(b as PointInput, op, 'B');
    const pC = asPoint(c, op, 'C');
    const ux = pA.x - pB.x;
    const uy = pA.y - pB.y;
    const uz = (pA.z ?? 0) - (pB.z ?? 0);
    const vx = pC.x - pB.x;
    const vy = pC.y - pB.y;
    const vz = (pC.z ?? 0) - (pB.z ?? 0);
    const lu = Math.hypot(ux, uy, uz);
    const lv = Math.hypot(vx, vy, vz);
    if (lu <= EPSILON || lv <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Zero-length ray in angle computation.');
    }
    const cos = Math.max(-1, Math.min(1, (ux * vx + uy * vy + uz * vz) / (lu * lv)));
    return toMathValue(Math.acos(cos));
  }

  if (isEntityKind<VectorEntity>(a, 'vector') && isEntityKind<VectorEntity>(b, 'vector')) {
    const la = Math.hypot(a.dx, a.dy, a.dz ?? 0);
    const lb = Math.hypot(b.dx, b.dy, b.dz ?? 0);
    if (la <= EPSILON || lb <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Zero-length vector in angle computation.');
    }
    const cos = Math.max(-1, Math.min(1, (a.dx * b.dx + a.dy * b.dy + (a.dz ?? 0) * (b.dz ?? 0)) / (la * lb)));
    return toMathValue(Math.acos(cos));
  }

  if (isEntityKind<LineEntity>(a, 'line') && isEntityKind<LineEntity>(b, 'line')) {
    const cos = Math.max(-1, Math.min(1, Math.abs(a.a * b.a + a.b * b.b)));
    return toMathValue(Math.acos(cos));
  }

  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_INPUT,
    op,
    'computeAngle requires 3 points, 2 vectors, or 2 lines.',
  );
}

export function computeArea(
  entity: TriangleEntity | CircleEntity | SectorEntity | ConicEntity,
): MathValue {
  const op = 'computeArea';
  validateEntityKind(entity, ['triangle', 'circle', 'sector', 'conic'], op);
  switch (entity.kind) {
    case 'triangle': {
      const [A, B, C] = entity.vertices;
      const area = Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x)) / 2;
      return toMathValue(area);
    }
    case 'circle':
      return toMathValue(Math.PI * entity.radius * entity.radius);
    case 'sector': {
      let sweep = entity.endAngle - entity.startAngle;
      if (entity.anticlockwise) sweep = -sweep;
      const norm = ((sweep % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const angle = norm === 0 && Math.abs(sweep) > EPSILON ? 2 * Math.PI : norm;
      return toMathValue(0.5 * entity.radius * entity.radius * angle);
    }
    case 'conic': {
      if (entity.conicType === 'ellipse' && entity.semiMajor !== undefined && entity.semiMinor !== undefined) {
        return toMathValue(Math.PI * entity.semiMajor * entity.semiMinor);
      }
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        `Area is only defined for bounded ellipse conics with semiMajor and semiMinor.`,
      );
    }
  }
}

export function computePolygonArea(points: readonly PointInput[]): MathValue {
  const op = 'computePolygonArea';
  if (!Array.isArray(points) || points.length < 3) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Polygon requires at least 3 vertices.');
  }
  const pts = points.map((p, i) => asPoint(p, op, `P${i}`));
  const terms: number[] = [];
  for (let i = 0; i < pts.length; i += 1) {
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % pts.length]!;
    terms.push(p1.x * p2.y - p2.x * p1.y);
  }
  return toMathValue(Math.abs(kahanSum(terms)) / 2);
}

export function computePower(point: PointInput, circle: CircleEntity): MathValue {
  const op = 'computePower';
  validateEntityKind(circle, ['circle'], op);
  const p = asPoint(point, op, 'point');
  const dx = p.x - circle.center.x;
  const dy = p.y - circle.center.y;
  return toMathValue(dx * dx + dy * dy - circle.radius * circle.radius);
}

export function computeTangentLength(point: PointInput, circle: CircleEntity): MathValue {
  const op = 'computeTangentLength';
  const power = computePower(point, circle).value ?? -1;
  if (power < -EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Point lies strictly inside the circle; real tangent does not exist.',
      { reason: 'point-inside-circle', power },
    );
  }
  return toMathValue(Math.sqrt(Math.max(0, power)));
}

// Safe recursive-descent expression parser (no eval / new Function)
type Token =
  | { readonly type: 'num'; readonly value: number }
  | { readonly type: 'ident'; readonly value: string }
  | { readonly type: 'op'; readonly value: string }
  | { readonly type: 'lparen' }
  | { readonly type: 'rparen' }
  | { readonly type: 'comma' };

const EXPR_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  PI: Math.PI,
  e: Math.E,
  E: Math.E,
  tau: 2 * Math.PI,
  TAU: 2 * Math.PI,
};

const EXPR_FUNCS: Record<string, (...args: number[]) => number> = {
  sin: (x) => Math.sin(x ?? NaN),
  cos: (x) => Math.cos(x ?? NaN),
  tan: (x) => Math.tan(x ?? NaN),
  asin: (x) => Math.asin(x ?? NaN),
  acos: (x) => Math.acos(x ?? NaN),
  atan: (x) => Math.atan(x ?? NaN),
  atan2: (y, x) => Math.atan2(y ?? NaN, x ?? NaN),
  sqrt: (x) => Math.sqrt(x ?? NaN),
  abs: (x) => Math.abs(x ?? NaN),
  ln: (x) => Math.log(x ?? NaN),
  log: (x) => Math.log10(x ?? NaN),
  exp: (x) => Math.exp(x ?? NaN),
  floor: (x) => Math.floor(x ?? NaN),
  ceil: (x) => Math.ceil(x ?? NaN),
  round: (x) => Math.round(x ?? NaN),
  min: (...xs) => Math.min(...xs),
  max: (...xs) => Math.max(...xs),
  hypot: (...xs) => Math.hypot(...xs),
};

function tokenizeExpr(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i]!;
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i += 1;
      continue;
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let j = i;
      let hasDot = false;
      while (j < expr.length) {
        const c = expr[j]!;
        if (c >= '0' && c <= '9') {
          j += 1;
        } else if (c === '.' && !hasDot) {
          hasDot = true;
          j += 1;
        } else if ((c === 'e' || c === 'E') && j > i) {
          j += 1;
          if (expr[j] === '+' || expr[j] === '-') j += 1;
        } else {
          break;
        }
      }
      const num = Number(expr.slice(i, j));
      if (!Number.isFinite(num)) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, 'evalExpr', `Invalid number "${expr.slice(i, j)}".`);
      }
      tokens.push({ type: 'num', value: num });
      i = j;
      continue;
    }
    if ((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || ch === '_') {
      let j = i + 1;
      while (j < expr.length) {
        const c = expr[j]!;
        if ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c === '_') {
          j += 1;
        } else {
          break;
        }
      }
      tokens.push({ type: 'ident', value: expr.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i += 1;
      continue;
    }
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.PARSE_ERROR,
      'evalExpr',
      `Unexpected character "${ch}" at index ${i}.`,
    );
  }
  return tokens;
}

export function evalExpr(
  expr: string,
  scope: Readonly<Record<string, number>> = {},
): MathValue {
  const op = 'evalExpr';
  if (typeof expr !== 'string' || expr.trim().length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, 'Expression must be a non-empty string.');
  }
  assertPlainObject(scope, op);
  const tokens = tokenizeExpr(expr);
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token | undefined => {
    const t = tokens[pos];
    pos += 1;
    return t;
  };

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
        consume();
        const right = parseMulDiv();
        left = t.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '*' || t.value === '/')) {
        consume();
        const right = parseUnary();
        if (t.value === '/') {
          if (right === 0) {
            throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Division by zero in expression.');
          }
          left /= right;
        } else {
          left *= right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const t = peek();
    if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
      consume();
      const val = parseUnary();
      return t.value === '-' ? -val : val;
    }
    return parsePow();
  }

  function parsePow(): number {
    const base = parsePrimary();
    const t = peek();
    if (t?.type === 'op' && t.value === '^') {
      consume();
      const exp = parseUnary();
      return base ** exp;
    }
    return base;
  }

  function parsePrimary(): number {
    const t = consume();
    if (!t) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, 'Unexpected end of expression.');
    }
    if (t.type === 'num') return t.value;
    if (t.type === 'lparen') {
      const val = parseAddSub();
      const close = consume();
      if (close?.type !== 'rparen') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, 'Mismatched parentheses in expression.');
      }
      return val;
    }
    if (t.type === 'ident') {
      if (peek()?.type === 'lparen') {
        consume();
        const args: number[] = [];
        if (peek()?.type !== 'rparen') {
          args.push(parseAddSub());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseAddSub());
          }
        }
        const close = consume();
        if (close?.type !== 'rparen') {
          throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, `Mismatched parentheses in call to ${t.value}.`);
        }
        const fn = EXPR_FUNCS[t.value];
        if (!fn || args.length === 0) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, `Unknown or invalid function "${t.value}".`);
        }
        return fn(...args);
      }
      if (Object.prototype.hasOwnProperty.call(scope, t.value)) {
        return validateFinite(scope[t.value], op, t.value);
      }
      if (Object.prototype.hasOwnProperty.call(EXPR_CONSTANTS, t.value)) {
        return EXPR_CONSTANTS[t.value]!;
      }
      throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, `Unknown identifier "${t.value}".`);
    }
    throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, 'Unexpected token in expression.');
  }

  const result = parseAddSub();
  if (pos < tokens.length) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.PARSE_ERROR, op, 'Unexpected trailing tokens in expression.');
  }
  if (!Number.isFinite(result)) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Expression evaluated to a non-finite number.');
  }
  return toMathValue(result);
}

export function getValue(entity: GeoEntity, property: string): MathValue {
  const op = 'getValue';
  if (typeof property !== 'string' || property.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Property name must be a non-empty string.');
  }
  switch (entity.kind) {
    case 'point':
      if (property === 'x') return toMathValue(entity.x);
      if (property === 'y') return toMathValue(entity.y);
      if (property === 'z') return toMathValue(entity.z ?? 0);
      break;
    case 'line':
      if (property === 'length') return computeDistance(entity.p1, entity.p2);
      if (property === 'slope') {
        if (Math.abs(entity.b) <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Vertical line has undefined slope.');
        }
        return toMathValue(-entity.a / entity.b);
      }
      break;
    case 'circle':
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'diameter') return toMathValue(2 * entity.radius);
      if (property === 'circumference' || property === 'perimeter') return toMathValue(2 * Math.PI * entity.radius);
      if (property === 'area') return computeArea(entity);
      break;
    case 'arc':
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'length') return toMathValue(entity.radius * Math.abs(entity.endAngle - entity.startAngle));
      break;
    case 'sector':
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'area') return computeArea(entity);
      break;
    case 'triangle': {
      const [A, B, C] = entity.vertices;
      if (property === 'area') return computeArea(entity);
      if (property === 'perimeter') {
        const a = Math.hypot(B.x - C.x, B.y - C.y);
        const b = Math.hypot(A.x - C.x, A.y - C.y);
        const c = Math.hypot(A.x - B.x, A.y - B.y);
        return toMathValue(a + b + c);
      }
      break;
    }
    case 'vector':
      if (property === 'dx') return toMathValue(entity.dx);
      if (property === 'dy') return toMathValue(entity.dy);
      if (property === 'dz') return toMathValue(entity.dz ?? 0);
      if (property === 'length' || property === 'magnitude') {
        return toMathValue(Math.hypot(entity.dx, entity.dy, entity.dz ?? 0));
      }
      break;
    case 'conic':
      if (property === 'area') return computeArea(entity);
      if (property === 'eccentricity' && entity.conicType === 'ellipse' && entity.semiMajor && entity.semiMinor) {
        const a = Math.max(entity.semiMajor, entity.semiMinor);
        const b = Math.min(entity.semiMajor, entity.semiMinor);
        return toMathValue(Math.sqrt(1 - (b * b) / (a * a)));
      }
      break;
    case 'sphere':
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'volume') return toMathValue((4 / 3) * Math.PI * entity.radius ** 3);
      if (property === 'surfaceArea') return toMathValue(4 * Math.PI * entity.radius ** 2);
      break;
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.NOT_FOUND,
    op,
    `Property "${property}" is not available on entity kind "${entity.kind}".`,
  );
}

export function getTypeOf(entity: unknown): CoreEntityKind | 'unknown' {
  if (entity !== null && typeof entity === 'object' && 'kind' in entity) {
    const k = (entity as { kind: unknown }).kind;
    if (typeof k === 'string') return k as CoreEntityKind;
  }
  return 'unknown';
}

export function toBarycentric(
  triangle: TriangleEntity,
  point: PointInput,
): readonly [number, number, number] {
  const op = 'toBarycentric';
  validateEntityKind(triangle, ['triangle'], op);
  const P = asPoint(point, op, 'point');
  const [A, B, C] = triangle.vertices;
  const area2 = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
  if (Math.abs(area2) <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle.');
  }
  const u = ((B.x - P.x) * (C.y - P.y) - (B.y - P.y) * (C.x - P.x)) / area2;
  const v = ((C.x - P.x) * (A.y - P.y) - (C.y - P.y) * (A.x - P.x)) / area2;
  const w = ((A.x - P.x) * (B.y - P.y) - (A.y - P.y) * (B.x - P.x)) / area2;
  return Object.freeze([u, v, w] as const);
}

/** Lengths `[a, b, c]` = `[|BC|, |CA|, |AB|]` of a triangle. */
export function computeTriangleSides(
  triangle: TriangleEntity,
): readonly [MathValue, MathValue, MathValue] {
  const op = 'computeTriangleSides';
  validateEntityKind(triangle, ['triangle'], op);
  const [A, B, C] = triangle.vertices;
  const len = (P: PointEntity, Q: PointEntity): MathValue =>
    toMathValue(Math.hypot(P.x - Q.x, P.y - Q.y, (P.z ?? 0) - (Q.z ?? 0)));
  return Object.freeze([len(B, C), len(C, A), len(A, B)] as const);
}

function closestOnSegment(
  P: PointEntity,
  A: PointEntity,
  B: PointEntity,
): { readonly dist: number; readonly t: number } {
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const dz = (B.z ?? 0) - (A.z ?? 0);
  const lenSq = dx * dx + dy * dy + dz * dz;
  const rawT =
    lenSq <= 0
      ? 0
      : ((P.x - A.x) * dx + (P.y - A.y) * dy + ((P.z ?? 0) - (A.z ?? 0)) * dz) / lenSq;
  const t = Math.max(0, Math.min(1, rawT));
  const dist = Math.hypot(
    P.x - (A.x + t * dx),
    P.y - (A.y + t * dy),
    (P.z ?? 0) - ((A.z ?? 0) + t * dz),
  );
  return { dist, t };
}

/** Euclidean distance from a point to the finite segment `ab` (unlike `computeDistance(point, line)`). */
export function computePointToSegmentDistance(
  point: PointInput,
  a: PointInput,
  b: PointInput,
): MathValue {
  const op = 'computePointToSegmentDistance';
  const P = asPoint(point, op, 'point');
  const A = asPoint(a, op, 'a');
  const B = asPoint(b, op, 'b');
  return toMathValue(closestOnSegment(P, A, B).dist);
}

/** True if `point` lies on the finite segment `ab` within `tolerance` (default 1e-9). */
export function isPointOnSegment(
  point: PointInput,
  a: PointInput,
  b: PointInput,
  tolerance: number = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isPointOnSegment';
  validateFinite(tolerance, op, 'tolerance');
  const P = asPoint(point, op, 'point');
  const A = asPoint(a, op, 'a');
  const B = asPoint(b, op, 'b');
  return closestOnSegment(P, A, B).dist <= tolerance;
}

// ============================================================================
// 3b: 7 Advanced Algorithms & Solvers
// ============================================================================

export function computeBitangents(c1: CircleEntity, c2: CircleEntity): readonly LineEntity[] {
  const op = 'computeBitangents';
  validateEntityKind(c1, ['circle'], op);
  validateEntityKind(c2, ['circle'], op);
  const dx = c2.center.x - c1.center.x;
  const dy = c2.center.y - c1.center.y;
  const d = Math.hypot(dx, dy);
  if (d <= EPSILON) {
    if (Math.abs(c1.radius - c2.radius) <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Coincident circles have infinitely many bitangents.');
    }
    return Object.freeze([]);
  }
  const ux = dx / d;
  const uy = dy / d;
  const px = -uy;
  const py = ux;
  const lines: LineEntity[] = [];

  const addTangentPair = (rDiff: number, isInternal: boolean, prefix: string): void => {
    if (d < Math.abs(rDiff) - EPSILON) return;
    const cosA = Math.max(-1, Math.min(1, rDiff / d));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const signs = sinA <= EPSILON ? [1] : [1, -1];
    for (let i = 0; i < signs.length; i += 1) {
      const s = signs[i]!;
      const nx = cosA * ux + s * sinA * px;
      const ny = cosA * uy + s * sinA * py;
      const p1 = createPoint(`${prefix}_p1_${i}`, c1.center.x + c1.radius * nx, c1.center.y + c1.radius * ny);
      const r2Signed = isInternal ? -c2.radius : c2.radius;
      const p2 = createPoint(`${prefix}_p2_${i}`, c2.center.x + r2Signed * nx, c2.center.y + r2Signed * ny);
      if (Math.hypot(p2.x - p1.x, p2.y - p1.y) > EPSILON) {
        lines.push(createLine(`${prefix}_${i}`, p1, p2));
      } else {
        const dir = createPoint(`${prefix}_dir_${i}`, p1.x - ny, p1.y + nx);
        lines.push(createLine(`${prefix}_${i}`, p1, dir));
      }
    }
  };

  addTangentPair(c1.radius - c2.radius, false, `${c1.id}_${c2.id}_ext`);
  addTangentPair(c1.radius + c2.radius, true, `${c1.id}_${c2.id}_int`);
  return Object.freeze(lines);
}

export interface LocusOptions {
  readonly signal?: AbortSignalLike | undefined;
  readonly idPrefix?: string | undefined;
}

export function computeLocusSamples(
  fn: (t: number) => PointInput,
  range: readonly [number, number],
  steps = 64,
  options: LocusOptions = {},
): readonly PointEntity[] {
  const op = 'computeLocusSamples';
  const [min, max] = validateRange(range, op);
  const count = Math.floor(validateFinite(steps, op, 'steps'));
  if (count < 2) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'steps must be >= 2.');
  }
  enforceLimit(count, 10000, op, 'steps');
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['signal', 'idPrefix'], op);
  const prefix = options.idPrefix ?? 'L';
  const result: PointEntity[] = [];
  for (let i = 0; i <= count; i += 1) {
    checkAborted(options.signal, op);
    const t = min + (i / count) * (max - min);
    const pt = asPoint(fn(t), op, `${prefix}_${i}`);
    result.push(createPoint(`${prefix}_${i}`, pt.x, pt.y, pt.z));
  }
  return Object.freeze(result);
}

export function computeRadicalAxis(c1: CircleEntity, c2: CircleEntity): LineEntity {
  return createTheoremLine(`${c1.id}_${c2.id}_rad`, { c1, c2 }, 'radical-axis');
}

export function computeRadicalCenter(c1: CircleEntity, c2: CircleEntity, c3: CircleEntity): PointEntity {
  const op = 'computeRadicalCenter';
  const l12 = computeRadicalAxis(c1, c2);
  const l23 = computeRadicalAxis(c2, c3);
  const det = l12.a * l23.b - l12.b * l23.a;
  if (Math.abs(det) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Circle centers are collinear; radical center does not exist.',
      { reason: 'collinear-centers' },
    );
  }
  const x = (l12.b * l23.c - l23.b * l12.c) / det;
  const y = (l23.a * l12.c - l12.a * l23.c) / det;
  return createPoint(`${c1.id}_${c2.id}_${c3.id}_rc`, x, y);
}

export interface SweepOptions {
  readonly signal?: AbortSignalLike | undefined;
}

export function computeSweep<T>(
  fn: (t: number) => T,
  range: readonly [number, number],
  steps = 32,
  options: SweepOptions = {},
): readonly Readonly<{ t: number; value: T }>[] {
  const op = 'computeSweep';
  const [min, max] = validateRange(range, op);
  const count = Math.floor(validateFinite(steps, op, 'steps'));
  if (count < 1) throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'steps must be >= 1.');
  enforceLimit(count, 10000, op, 'steps');
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['signal'], op);
  const out: Readonly<{ t: number; value: T }>[] = [];
  for (let i = 0; i <= count; i += 1) {
    checkAborted(options.signal, op);
    const t = min + (i / count) * (max - min);
    out.push(deepFreeze({ t, value: fn(t) }));
  }
  return Object.freeze(out);
}

export interface SolveOptions {
  readonly tolerance?: number | undefined;
  readonly maxIterations?: number | undefined;
  readonly signal?: AbortSignalLike | undefined;
}

export interface SolveResult {
  readonly params: readonly number[];
  readonly residual: number;
  readonly iterations: number;
  readonly converged: boolean;
}

export function solveGeo(
  objective: (params: readonly number[]) => number,
  initialGuess: readonly number[],
  options: SolveOptions = {},
): SolveResult {
  const op = 'solveGeo';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance', 'maxIterations', 'signal'], op);
  if (!Array.isArray(initialGuess) || initialGuess.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'initialGuess must be a non-empty number array.');
  }
  const tol = options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : 1e-8;
  const maxIter =
    options.maxIterations !== undefined ? Math.floor(validateFinite(options.maxIterations, op, 'maxIterations')) : 500;
  enforceLimit(maxIter, 50000, op, 'maxIterations');

  const x = initialGuess.map((v, i) => validateFinite(v, op, `initialGuess[${i}]`));
  const evalSq = (p: readonly number[]): number => {
    const r = objective(p);
    return r * r;
  };

  let bestErr = evalSq(x);
  let step = 0.5;
  let iterations = 0;

  while (iterations < maxIter && Math.sqrt(bestErr) > tol) {
    checkAborted(options.signal, op);
    iterations += 1;
    let improved = false;
    for (let i = 0; i < x.length; i += 1) {
      const orig = x[i]!;
      for (const dir of [1, -1]) {
        x[i] = orig + dir * step;
        const err = evalSq(x);
        if (err < bestErr) {
          bestErr = err;
          improved = true;
          break;
        }
      }
      if (!improved) x[i] = orig;
    }
    if (!improved) step *= 0.5;
    if (step < 1e-14) break;
  }

  const residual = Math.sqrt(bestErr);
  return deepFreeze({
    params: [...x],
    residual,
    iterations,
    converged: residual <= tol,
  });
}

export interface OptimizeResult {
  readonly params: readonly number[];
  readonly value: number;
  readonly iterations: number;
}

export function solveOptimization(
  objective: (params: readonly number[]) => number,
  bounds: readonly (readonly [number, number])[],
  options: SolveOptions = {},
): OptimizeResult {
  const op = 'solveOptimization';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance', 'maxIterations', 'signal'], op);
  if (!Array.isArray(bounds) || bounds.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'bounds must be a non-empty array of [min, max].');
  }
  const validatedBounds = bounds.map((b) => validateRange(b, op));
  const tol = options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : 1e-7;
  const maxIter =
    options.maxIterations !== undefined ? Math.floor(validateFinite(options.maxIterations, op, 'maxIterations')) : 200;
  enforceLimit(maxIter, 50000, op, 'maxIterations');

  const x = validatedBounds.map(([lo, hi]) => (lo + hi) / 2);
  let bestVal = objective(x);
  let iterations = 0;

  // Coordinate-wise golden-section search
  const phi = (Math.sqrt(5) - 1) / 2;
  for (let iter = 0; iter < maxIter; iter += 1) {
    checkAborted(options.signal, op);
    iterations += 1;
    let maxMove = 0;
    for (let d = 0; d < x.length; d += 1) {
      let [a, b] = validatedBounds[d]!;
      let x1 = b - phi * (b - a);
      let x2 = a + phi * (b - a);
      const saved = x[d]!;
      x[d] = x1;
      let f1 = objective(x);
      x[d] = x2;
      let f2 = objective(x);
      for (let k = 0; k < 30 && b - a > tol; k += 1) {
        if (f1 < f2) {
          b = x2;
          x2 = x1;
          f2 = f1;
          x1 = b - phi * (b - a);
          x[d] = x1;
          f1 = objective(x);
        } else {
          a = x1;
          x1 = x2;
          f1 = f2;
          x2 = a + phi * (b - a);
          x[d] = x2;
          f2 = objective(x);
        }
      }
      const bestCoord = (a + b) / 2;
      x[d] = bestCoord;
      const val = objective(x);
      if (val < bestVal) bestVal = val;
      maxMove = Math.max(maxMove, Math.abs(bestCoord - saved));
    }
    if (maxMove <= tol) break;
  }

  return deepFreeze({
    params: [...x],
    value: bestVal,
    iterations,
  });
}

// ============================================================================
// 3c: 11 Predicates & Theorem Assertions
// ============================================================================

export function isCollinear(
  p1: PointInput,
  p2: PointInput,
  p3: PointInput,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isCollinear';
  const tol = validateFinite(tolerance, op, 'tolerance');
  const a = asPoint(p1, op, 'p1');
  const b = asPoint(p2, op, 'p2');
  const c = asPoint(p3, op, 'p3');
  const area2 = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  const scale = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y), Math.hypot(c.x - a.x, c.y - a.y));
  return area2 <= tol * scale;
}

export function isConcurrent(
  l1: LineEntity,
  l2: LineEntity,
  l3: LineEntity,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isConcurrent';
  validateEntityKind(l1, ['line'], op);
  validateEntityKind(l2, ['line'], op);
  validateEntityKind(l3, ['line'], op);
  const tol = validateFinite(tolerance, op, 'tolerance');
  const det =
    l1.a * (l2.b * l3.c - l2.c * l3.b) -
    l1.b * (l2.a * l3.c - l2.c * l3.a) +
    l1.c * (l2.a * l3.b - l2.b * l3.a);
  return Math.abs(det) <= tol;
}

export function isConcyclic(
  p1: PointInput,
  p2: PointInput,
  p3: PointInput,
  p4: PointInput,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isConcyclic';
  const tol = validateFinite(tolerance, op, 'tolerance');
  const pts = [
    asPoint(p1, op, 'p1'),
    asPoint(p2, op, 'p2'),
    asPoint(p3, op, 'p3'),
    asPoint(p4, op, 'p4'),
  ] as const;
  // 4x4 determinant [x, y, x^2+y^2, 1] via expansion
  const m = pts.map((p) => [p.x, p.y, p.x * p.x + p.y * p.y, 1] as const);
  const det3 = (
    r0: readonly [number, number, number],
    r1: readonly [number, number, number],
    r2: readonly [number, number, number],
  ): number =>
    r0[0] * (r1[1] * r2[2] - r1[2] * r2[1]) -
    r0[1] * (r1[0] * r2[2] - r1[2] * r2[0]) +
    r0[2] * (r1[0] * r2[1] - r1[1] * r2[0]);
  const d0 = m[0]![0] * det3([m[1]![1], m[1]![2], m[1]![3]], [m[2]![1], m[2]![2], m[2]![3]], [m[3]![1], m[3]![2], m[3]![3]]);
  const d1 = m[0]![1] * det3([m[1]![0], m[1]![2], m[1]![3]], [m[2]![0], m[2]![2], m[2]![3]], [m[3]![0], m[3]![2], m[3]![3]]);
  const d2 = m[0]![2] * det3([m[1]![0], m[1]![1], m[1]![3]], [m[2]![0], m[2]![1], m[2]![3]], [m[3]![0], m[3]![1], m[3]![3]]);
  const d3 = m[0]![3] * det3([m[1]![0], m[1]![1], m[1]![2]], [m[2]![0], m[2]![1], m[2]![2]], [m[3]![0], m[3]![1], m[3]![2]]);
  const det = d0 - d1 + d2 - d3;
  return Math.abs(det) <= tol * 100;
}

export function isDefined(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'object' && 'value' in value) {
    const v = (value as { value: unknown }).value;
    return typeof v === 'number' && Number.isFinite(v);
  }
  return getTypeOf(value) !== 'unknown';
}

export function isInside(
  point: PointInput,
  region: CircleEntity | TriangleEntity | SphereEntity,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isInside';
  const tol = validateFinite(tolerance, op, 'tolerance');
  const P = asPoint(point, op, 'point');
  validateEntityKind(region, ['circle', 'triangle', 'sphere'], op);
  if (region.kind === 'circle') {
    return Math.hypot(P.x - region.center.x, P.y - region.center.y) <= region.radius + tol;
  }
  if (region.kind === 'sphere') {
    return (
      Math.hypot(
        P.x - region.center.x,
        P.y - region.center.y,
        (P.z ?? 0) - (region.center.z ?? 0),
      ) <=
      region.radius + tol
    );
  }
  const [u, v, w] = toBarycentric(region, P);
  return u >= -tol && v >= -tol && w >= -tol;
}

export function isParallel(
  a: LineEntity | VectorEntity | PlaneEntity,
  b: LineEntity | VectorEntity | PlaneEntity,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isParallel';
  const tol = validateFinite(tolerance, op, 'tolerance');
  if (a.kind === 'line' && b.kind === 'line') {
    return Math.abs(a.a * b.b - a.b * b.a) <= tol;
  }
  if (a.kind === 'vector' && b.kind === 'vector') {
    const cx = a.dy * (b.dz ?? 0) - (a.dz ?? 0) * b.dy;
    const cy = (a.dz ?? 0) * b.dx - a.dx * (b.dz ?? 0);
    const cz = a.dx * b.dy - a.dy * b.dx;
    return Math.hypot(cx, cy, cz) <= tol;
  }
  if (a.kind === 'plane' && b.kind === 'plane') {
    const cx = a.normal[1] * b.normal[2] - a.normal[2] * b.normal[1];
    const cy = a.normal[2] * b.normal[0] - a.normal[0] * b.normal[2];
    const cz = a.normal[0] * b.normal[1] - a.normal[1] * b.normal[0];
    return Math.hypot(cx, cy, cz) <= tol;
  }
  throw new FastGeoError(FASTGEO_ERROR_CODES.WRONG_KIND, op, 'Mismatched or unsupported entity kinds for isParallel.');
}

export function isPerpendicular(
  a: LineEntity | VectorEntity | PlaneEntity,
  b: LineEntity | VectorEntity | PlaneEntity,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isPerpendicular';
  const tol = validateFinite(tolerance, op, 'tolerance');
  if (a.kind === 'line' && b.kind === 'line') {
    return Math.abs(a.a * b.a + a.b * b.b) <= tol;
  }
  if (a.kind === 'vector' && b.kind === 'vector') {
    return Math.abs(a.dx * b.dx + a.dy * b.dy + (a.dz ?? 0) * (b.dz ?? 0)) <= tol;
  }
  if (a.kind === 'plane' && b.kind === 'plane') {
    return (
      Math.abs(
        a.normal[0] * b.normal[0] + a.normal[1] * b.normal[1] + a.normal[2] * b.normal[2],
      ) <= tol
    );
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.WRONG_KIND,
    op,
    'Mismatched or unsupported entity kinds for isPerpendicular.',
  );
}

export function isTangent(
  a: LineEntity | CircleEntity,
  b: CircleEntity,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isTangent';
  const tol = validateFinite(tolerance, op, 'tolerance');
  validateEntityKind(b, ['circle'], op);
  if (a.kind === 'line') {
    const d = Math.abs(a.a * b.center.x + a.b * b.center.y + a.c);
    return Math.abs(d - b.radius) <= tol;
  }
  if (a.kind === 'circle') {
    const d = Math.hypot(a.center.x - b.center.x, a.center.y - b.center.y);
    return Math.abs(d - (a.radius + b.radius)) <= tol || Math.abs(d - Math.abs(a.radius - b.radius)) <= tol;
  }
  throw new FastGeoError(FASTGEO_ERROR_CODES.WRONG_KIND, op, 'Expected line or circle for isTangent.');
}

export function isType(entity: unknown, kind: CoreEntityKind): boolean {
  return getTypeOf(entity) === kind;
}

export function checkValue(
  actual: number | MathValue,
  expected: number | MathValue,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'checkValue';
  const tol = validateFinite(tolerance, op, 'tolerance');
  const a = typeof actual === 'number' ? actual : actual.value;
  const e = typeof expected === 'number' ? expected : expected.value;
  if (a === null || e === null || !Number.isFinite(a) || !Number.isFinite(e)) return false;
  return Math.abs(a - e) <= tol;
}

export type RelationKind =
  | 'collinear'
  | 'concurrent'
  | 'concyclic'
  | 'parallel'
  | 'perpendicular'
  | 'tangent'
  | 'inside'
  | 'equal';

export function assertRelation(
  relation: RelationKind,
  args: readonly unknown[],
  options: { readonly tolerance?: number | undefined } = {},
): AssertResult {
  const op = 'assertRelation';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance'], op);
  const tol = options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : DEFAULT_TOLERANCE;
  let passed = false;
  let residual = 0;

  switch (relation) {
    case 'collinear': {
      passed = isCollinear(args[0] as PointInput, args[1] as PointInput, args[2] as PointInput, tol);
      residual = passed ? 0 : 1;
      break;
    }
    case 'concurrent': {
      passed = isConcurrent(args[0] as LineEntity, args[1] as LineEntity, args[2] as LineEntity, tol);
      residual = passed ? 0 : 1;
      break;
    }
    case 'concyclic': {
      passed = isConcyclic(
        args[0] as PointInput,
        args[1] as PointInput,
        args[2] as PointInput,
        args[3] as PointInput,
        tol,
      );
      residual = passed ? 0 : 1;
      break;
    }
    case 'parallel': {
      passed = isParallel(args[0] as LineEntity, args[1] as LineEntity, tol);
      residual = passed ? 0 : 1;
      break;
    }
    case 'perpendicular': {
      passed = isPerpendicular(args[0] as LineEntity, args[1] as LineEntity, tol);
      residual = passed ? 0 : 1;
      break;
    }
    case 'tangent': {
      passed = isTangent(args[0] as LineEntity | CircleEntity, args[1] as CircleEntity, tol);
      residual = passed ? 0 : 1;
      break;
    }
    case 'inside': {
      passed = isInside(args[0] as PointInput, args[1] as CircleEntity | TriangleEntity | SphereEntity, tol);
      residual = passed ? 0 : 1;
      break;
    }
    case 'equal': {
      const a = typeof args[0] === 'number' ? args[0] : (args[0] as MathValue)?.value ?? NaN;
      const b = typeof args[1] === 'number' ? args[1] : (args[1] as MathValue)?.value ?? NaN;
      residual = Math.abs(a - b);
      passed = Number.isFinite(residual) && residual <= tol;
      break;
    }
    default:
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `Unsupported relation "${String(relation)}".`);
  }

  return deepFreeze({
    kind: 'assert-result',
    relation,
    passed,
    residual,
    tolerance: tol,
    message: passed
      ? `Relation "${relation}" holds within tolerance ${tol}.`
      : `Relation "${relation}" failed (residual=${residual}, tolerance=${tol}).`,
  });
}
