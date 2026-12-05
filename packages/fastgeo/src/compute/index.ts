import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import {
  EPSILON,
  formatNumericValue,
  kahanSum,
  ratToNumber,
  toMathValue,
} from '../internal/math/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  checkAborted,
  enforceLimit,
  rejectUnknownKeys,
  validateEntityKind,
  validateFinite,
  validateId,
  validateRange,
} from '../internal/validation/index.js';
import {
  createCircle,
  createLine,
  createLine3D,
  createPoint,
  createTheoremLine,
  createVector,
  generateRandomPointsInternal,
  solveTangentCircleSystemInternal,
  type ApolloniusContactSpec,
  type PointInput,
  type TangentCircleInternalSpec,
} from '../core/entities.js';
import type {
  AbortSignalLike,
  AngleUnit,
  ArcEntity,
  AreaOptions,
  AssertResult,
  BigRat,
  BitangentBranch,
  CircleEntity,
  ComputeAngleOptions,
  ConicEntity,
  CoreEntityKind,
  DistanceExtremaResult,
  ExprScopeValue,
  GeoEntity,
  GeoSolveSpec,
  GetValueOptions,
  Identifier,
  IntersectionDomain,
  IntersectionSelector,
  LineEntity,
  LinePlaneExtremaObjective,
  LinePlaneExtremaOptions,
  LinePlaneExtremaResult,
  MathValue,
  OptimizeOptions,
  PlaneEntity,
  Point2D,
  PointEntity,
  QuadrilateralMetrics,
  RandomPointsSpec,
  RegularPolygonMetrics,
  RegularPolygonSpec,
  RightTriangleInput,
  RightTriangleMetrics,
  SectorEntity,
  SegmentRatioOptions,
  SolidKind,
  SolidMetrics,
  SolidSpec,
  SpecialQuadrilateralKind,
  SpecialQuadrilateralSpec,
  SphereEntity,
  TangentCircleProblemKind,
  TriangleEntity,
  TriangleLengthKind,
  TrigRatiosResult,
  VectorEntity,
  VectorInput,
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

function isLine3D(line: LineEntity): boolean {
  return Boolean(line.is3D || line.p1.z !== undefined || line.p2.z !== undefined);
}

function cross3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): readonly [number, number, number] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ] as const;
}

function dot3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function lineDirection3D(line: LineEntity, op: string): readonly [number, number, number] {
  if (line.direction) {
    const len = Math.hypot(line.direction[0], line.direction[1], line.direction[2]);
    if (len <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 3D line direction.');
    }
    return [line.direction[0] / len, line.direction[1] / len, line.direction[2] / len] as const;
  }
  if (isLine3D(line)) {
    const dx = line.p2.x - line.p1.x;
    const dy = line.p2.y - line.p1.y;
    const dz = (line.p2.z ?? 0) - (line.p1.z ?? 0);
    const len = Math.hypot(dx, dy, dz);
    if (len <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 3D line direction.');
    }
    return [dx / len, dy / len, dz / len] as const;
  }
  const len = Math.hypot(line.a, line.b);
  if (len <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 2D line direction.');
  }
  return [-line.b / len, line.a / len, 0] as const;
}

function planeNormalUnit(
  plane: PlaneEntity,
  op: string,
): { readonly n: readonly [number, number, number]; readonly d: number } {
  const len = Math.hypot(plane.normal[0], plane.normal[1], plane.normal[2]);
  if (len <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Plane normal cannot be zero.');
  }
  return {
    n: [plane.normal[0] / len, plane.normal[1] / len, plane.normal[2] / len] as const,
    d: plane.d / len,
  };
}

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
    if (isLine3D(b)) {
      const u = lineDirection3D(b, op);
      const ap: readonly [number, number, number] = [p.x - b.p1.x, p.y - b.p1.y, (p.z ?? 0) - (b.p1.z ?? 0)];
      const c = cross3(ap, u);
      return toMathValue(Math.hypot(c[0], c[1], c[2]));
    }
    const d = Math.abs(b.a * p.x + b.b * p.y + b.c);
    return toMathValue(d);
  }
  if (isEntityKind<LineEntity>(a, 'line') && isPointInput(b)) {
    const p = asPoint(b, op, 'p');
    if (isLine3D(a)) {
      const u = lineDirection3D(a, op);
      const ap: readonly [number, number, number] = [p.x - a.p1.x, p.y - a.p1.y, (p.z ?? 0) - (a.p1.z ?? 0)];
      const c = cross3(ap, u);
      return toMathValue(Math.hypot(c[0], c[1], c[2]));
    }
    const d = Math.abs(a.a * p.x + a.b * p.y + a.c);
    return toMathValue(d);
  }
  if (isPointInput(a) && isEntityKind<PlaneEntity>(b, 'plane')) {
    const p = asPoint(a, op, 'p');
    const { n, d } = planeNormalUnit(b, op);
    return toMathValue(Math.abs(n[0] * p.x + n[1] * p.y + n[2] * (p.z ?? 0) + d));
  }
  if (isEntityKind<PlaneEntity>(a, 'plane') && isPointInput(b)) {
    const p = asPoint(b, op, 'p');
    const { n, d } = planeNormalUnit(a, op);
    return toMathValue(Math.abs(n[0] * p.x + n[1] * p.y + n[2] * (p.z ?? 0) + d));
  }
  if (isEntityKind<LineEntity>(a, 'line') && isEntityKind<LineEntity>(b, 'line')) {
    if (isLine3D(a) || isLine3D(b)) {
      const u1 = lineDirection3D(a, op);
      const u2 = lineDirection3D(b, op);
      const w = cross3(u1, u2);
      const wNorm = Math.hypot(w[0], w[1], w[2]);
      const dp: readonly [number, number, number] = [
        b.p1.x - a.p1.x,
        b.p1.y - a.p1.y,
        (b.p1.z ?? 0) - (a.p1.z ?? 0),
      ];
      if (wNorm <= EPSILON) {
        const c = cross3(dp, u1);
        return toMathValue(Math.hypot(c[0], c[1], c[2]));
      }
      return toMathValue(Math.abs(dot3(dp, w)) / wNorm);
    }
    const cross = a.a * b.b - a.b * b.a;
    if (Math.abs(cross) > EPSILON) return toMathValue(0);
    const dot = a.a * b.a + a.b * b.b;
    const sign = dot >= 0 ? 1 : -1;
    return toMathValue(Math.abs(a.c - sign * b.c));
  }
  if (isEntityKind<PlaneEntity>(a, 'plane') && isEntityKind<PlaneEntity>(b, 'plane')) {
    const p1 = planeNormalUnit(a, op);
    const p2 = planeNormalUnit(b, op);
    const w = cross3(p1.n, p2.n);
    if (Math.hypot(w[0], w[1], w[2]) > EPSILON) return toMathValue(0);
    const sign = dot3(p1.n, p2.n) >= 0 ? 1 : -1;
    return toMathValue(Math.abs(p1.d - sign * p2.d));
  }
  if (isEntityKind<LineEntity>(a, 'line') && isEntityKind<PlaneEntity>(b, 'plane')) {
    const u = lineDirection3D(a, op);
    const { n, d } = planeNormalUnit(b, op);
    if (Math.abs(dot3(u, n)) > EPSILON) return toMathValue(0);
    return toMathValue(Math.abs(n[0] * a.p1.x + n[1] * a.p1.y + n[2] * (a.p1.z ?? 0) + d));
  }
  if (isEntityKind<PlaneEntity>(a, 'plane') && isEntityKind<LineEntity>(b, 'line')) {
    const u = lineDirection3D(b, op);
    const { n, d } = planeNormalUnit(a, op);
    if (Math.abs(dot3(u, n)) > EPSILON) return toMathValue(0);
    return toMathValue(Math.abs(n[0] * b.p1.x + n[1] * b.p1.y + n[2] * (b.p1.z ?? 0) + d));
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.WRONG_KIND,
    op,
    'Unsupported entity combination for computeDistance.',
  );
}

function extractUnitVec3(
  input: VectorInput,
  op: string,
  label: string,
): readonly [number, number, number] {
  const v = extractVec3(input, op, label);
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, `${label} vector cannot be zero.`);
  }
  return [v[0] / len, v[1] / len, v[2] / len] as const;
}

function isComputeOptionsArg(val: unknown): val is Record<string, unknown> {
  return (
    val !== undefined &&
    val !== null &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    !('kind' in val)
  );
}

function normalizeAngleRad(rad: number, unit: AngleUnit): number {
  const val = unit === 'deg' ? (rad * 180) / Math.PI : rad;
  return Object.is(val, -0) ? 0 : val;
}

export function computeAngle(
  a: PointInput,
  b: PointInput,
  c: PointInput,
  options?: ComputeAngleOptions,
): MathValue;
export function computeAngle(
  a: VectorEntity | LineEntity | PlaneEntity,
  b: VectorEntity | LineEntity | PlaneEntity,
  options?: ComputeAngleOptions,
): MathValue;
export function computeAngle(
  a: PointInput | VectorEntity | LineEntity | PlaneEntity,
  b: PointInput | VectorEntity | LineEntity | PlaneEntity,
  cOrOptions?: PointInput | ComputeAngleOptions,
  maybeOptions?: ComputeAngleOptions,
): MathValue {
  const op = 'computeAngle';
  let c: PointInput | undefined;
  let options: ComputeAngleOptions = {};
  if (isComputeOptionsArg(cOrOptions)) {
    if (maybeOptions !== undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Unexpected fourth argument when options object was provided as third argument.',
      );
    }
    options = cOrOptions as ComputeAngleOptions;
  } else {
    c = cOrOptions as PointInput | undefined;
    if (maybeOptions !== undefined) options = maybeOptions;
  }

  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['unit', 'signed', 'directed', 'normal'], op);
  const unit: AngleUnit = options.unit ?? 'rad';
  if (unit !== 'rad' && unit !== 'deg') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `unit must be "rad" or "deg".`);
  }
  const directed = Boolean(options.directed ?? options.signed);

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
    if (directed) {
      const dot = ux * vx + uy * vy + uz * vz;
      let rad: number;
      if (options.normal !== undefined) {
        const n = extractUnitVec3(options.normal, op, 'normal');
        const cr = cross3([ux, uy, uz], [vx, vy, vz]);
        rad = Math.atan2(dot3(cr, n), dot);
      } else if (Math.abs(uz) <= EPSILON && Math.abs(vz) <= EPSILON) {
        rad = Math.atan2(ux * vy - uy * vx, dot);
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Directed 3D angle requires options.normal reference vector.',
        );
      }
      if (Math.abs(rad + Math.PI) <= 1e-15) rad = Math.PI;
      return toMathValue(normalizeAngleRad(rad, unit));
    }
    const cos = Math.max(-1, Math.min(1, (ux * vx + uy * vy + uz * vz) / (lu * lv)));
    return toMathValue(normalizeAngleRad(Math.acos(cos), unit));
  }

  if (isEntityKind<VectorEntity>(a, 'vector') && isEntityKind<VectorEntity>(b, 'vector')) {
    const la = Math.hypot(a.dx, a.dy, a.dz ?? 0);
    const lb = Math.hypot(b.dx, b.dy, b.dz ?? 0);
    if (la <= EPSILON || lb <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Zero-length vector in angle computation.');
    }
    const az = a.dz ?? 0;
    const bz = b.dz ?? 0;
    const dot = a.dx * b.dx + a.dy * b.dy + az * bz;
    if (directed) {
      let rad: number;
      if (options.normal !== undefined) {
        const n = extractUnitVec3(options.normal, op, 'normal');
        const cr = cross3([a.dx, a.dy, az], [b.dx, b.dy, bz]);
        rad = Math.atan2(dot3(cr, n), dot);
      } else if (Math.abs(az) <= EPSILON && Math.abs(bz) <= EPSILON) {
        rad = Math.atan2(a.dx * b.dy - a.dy * b.dx, dot);
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Directed 3D vector angle requires options.normal reference vector.',
        );
      }
      if (Math.abs(rad + Math.PI) <= 1e-15) rad = Math.PI;
      return toMathValue(normalizeAngleRad(rad, unit));
    }
    const cos = Math.max(-1, Math.min(1, dot / (la * lb)));
    return toMathValue(normalizeAngleRad(Math.acos(cos), unit));
  }

  if (isEntityKind<LineEntity>(a, 'line') && isEntityKind<LineEntity>(b, 'line')) {
    if (directed) {
      const u1 = lineDirection3D(a, op);
      const u2 = lineDirection3D(b, op);
      let rad: number;
      if (!isLine3D(a) && !isLine3D(b) && options.normal === undefined) {
        rad = Math.atan2(u1[0] * u2[1] - u1[1] * u2[0], u1[0] * u2[0] + u1[1] * u2[1]);
      } else if (options.normal !== undefined) {
        const n = extractUnitVec3(options.normal, op, 'normal');
        rad = Math.atan2(dot3(cross3(u1, u2), n), dot3(u1, u2));
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Directed 3D line angle requires options.normal reference vector.',
        );
      }
      while (rad > Math.PI / 2 + 1e-15) rad -= Math.PI;
      while (rad <= -Math.PI / 2 + 1e-15) rad += Math.PI;
      return toMathValue(normalizeAngleRad(rad, unit));
    }
    if (isLine3D(a) || isLine3D(b)) {
      const u1 = lineDirection3D(a, op);
      const u2 = lineDirection3D(b, op);
      const cos = Math.max(0, Math.min(1, Math.abs(dot3(u1, u2))));
      return toMathValue(normalizeAngleRad(Math.acos(cos), unit));
    }
    const cos = Math.max(-1, Math.min(1, Math.abs(a.a * b.a + a.b * b.b)));
    return toMathValue(normalizeAngleRad(Math.acos(cos), unit));
  }

  if (isEntityKind<PlaneEntity>(a, 'plane') && isEntityKind<PlaneEntity>(b, 'plane')) {
    if (directed) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        'Directed angle is not supported for unoriented plane pairs.',
      );
    }
    const p1 = planeNormalUnit(a, op);
    const p2 = planeNormalUnit(b, op);
    const cos = Math.max(0, Math.min(1, Math.abs(dot3(p1.n, p2.n))));
    return toMathValue(normalizeAngleRad(Math.acos(cos), unit));
  }

  if (isEntityKind<LineEntity>(a, 'line') && isEntityKind<PlaneEntity>(b, 'plane')) {
    const u = lineDirection3D(a, op);
    const { n } = planeNormalUnit(b, op);
    if (directed) {
      const sin = Math.max(-1, Math.min(1, dot3(u, n)));
      return toMathValue(normalizeAngleRad(Math.asin(sin), unit));
    }
    const sin = Math.max(0, Math.min(1, Math.abs(dot3(u, n))));
    return toMathValue(normalizeAngleRad(Math.asin(sin), unit));
  }

  if (isEntityKind<PlaneEntity>(a, 'plane') && isEntityKind<LineEntity>(b, 'line')) {
    const { n } = planeNormalUnit(a, op);
    const u = lineDirection3D(b, op);
    if (directed) {
      const sin = Math.max(-1, Math.min(1, dot3(u, n)));
      return toMathValue(normalizeAngleRad(Math.asin(sin), unit));
    }
    const sin = Math.max(0, Math.min(1, Math.abs(dot3(u, n))));
    return toMathValue(normalizeAngleRad(Math.asin(sin), unit));
  }

  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_INPUT,
    op,
    'computeAngle requires 3 points, 2 vectors, 2 lines, 2 planes, or a line and plane.',
  );
}

export function computeArea(
  entity: TriangleEntity | CircleEntity | SectorEntity | ConicEntity,
  options: AreaOptions = {},
): MathValue {
  const op = 'computeArea';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['signed', 'normal'], op);
  const signed = Boolean(options.signed);
  validateEntityKind(entity, ['triangle', 'circle', 'sector', 'conic'], op);
  switch (entity.kind) {
    case 'triangle': {
      const [A, B, C] = entity.vertices;
      const ab: readonly [number, number, number] = [
        B.x - A.x,
        B.y - A.y,
        (B.z ?? 0) - (A.z ?? 0),
      ];
      const ac: readonly [number, number, number] = [
        C.x - A.x,
        C.y - A.y,
        (C.z ?? 0) - (A.z ?? 0),
      ];
      if (signed) {
        if (options.normal !== undefined) {
          const n = extractUnitVec3(options.normal, op, 'normal');
          const cr = cross3(ab, ac);
          const s = 0.5 * dot3(cr, n);
          return toMathValue(Object.is(s, -0) ? 0 : s);
        }
        const s = (ab[0] * ac[1] - ab[1] * ac[0]) / 2;
        return toMathValue(Object.is(s, -0) ? 0 : s);
      }
      if (A.z !== undefined || B.z !== undefined || C.z !== undefined) {
        const cr = cross3(ab, ac);
        return toMathValue(0.5 * Math.hypot(cr[0], cr[1], cr[2]));
      }
      const area = Math.abs(ab[0] * ac[1] - ab[1] * ac[0]) / 2;
      return toMathValue(area);
    }
    case 'circle':
      return toMathValue(Math.PI * entity.radius * entity.radius);
    case 'sector': {
      const angle = normalizedSectorAngle(entity);
      if (entity.sectorType === 'segment') {
        return toMathValue(0.5 * entity.radius * entity.radius * (angle - Math.sin(angle)));
      }
      if (entity.sectorType === 'annulus') {
        const r = entity.innerRadius ?? 0;
        return toMathValue(0.5 * (entity.radius * entity.radius - r * r) * angle);
      }
      return toMathValue(0.5 * entity.radius * entity.radius * angle);
    }
    case 'conic': {
      if (entity.conicType === 'ellipse' && entity.semiMajor !== undefined && entity.semiMinor !== undefined) {
        return toMathValue(Math.PI * entity.semiMajor * entity.semiMinor);
      }
      if (entity.coefficients !== undefined) {
        const dec = decomposeConic(entity, DEFAULT_TOLERANCE, op);
        if (dec.kind === 'ellipse') {
          return toMathValue(Math.PI * dec.a * dec.b);
        }
      }
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        `Area is only defined for bounded ellipse conics.`,
      );
    }
  }
}

export function computePolygonArea(
  points: readonly PointInput[],
  options: AreaOptions = {},
): MathValue {
  const op = 'computePolygonArea';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['signed', 'normal'], op);
  const signed = Boolean(options.signed);
  if (!Array.isArray(points) || points.length < 3) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Polygon requires at least 3 vertices.');
  }
  const pts = points.map((p, i) => asPoint(p, op, `P${i}`));
  const hasZ = pts.some((p) => p.z !== undefined);
  if (hasZ || options.normal !== undefined) {
    const p0 = pts[0]!;
    const cxTerms: number[] = [];
    const cyTerms: number[] = [];
    const czTerms: number[] = [];
    for (let i = 1; i < pts.length - 1; i += 1) {
      const p1 = pts[i]!;
      const p2 = pts[i + 1]!;
      const ax = p1.x - p0.x;
      const ay = p1.y - p0.y;
      const az = (p1.z ?? 0) - (p0.z ?? 0);
      const bx = p2.x - p0.x;
      const by = p2.y - p0.y;
      const bz = (p2.z ?? 0) - (p0.z ?? 0);
      cxTerms.push(ay * bz - az * by);
      cyTerms.push(az * bx - ax * bz);
      czTerms.push(ax * by - ay * bx);
    }
    const sx = kahanSum(cxTerms);
    const sy = kahanSum(cyTerms);
    const sz = kahanSum(czTerms);
    if (signed) {
      if (options.normal !== undefined) {
        const n = extractUnitVec3(options.normal, op, 'normal');
        const val = 0.5 * (sx * n[0] + sy * n[1] + sz * n[2]);
        return toMathValue(Object.is(val, -0) ? 0 : val);
      }
      const val = 0.5 * sz;
      return toMathValue(Object.is(val, -0) ? 0 : val);
    }
    return toMathValue(0.5 * Math.hypot(sx, sy, sz));
  }
  const terms: number[] = [];
  for (let i = 0; i < pts.length; i += 1) {
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % pts.length]!;
    terms.push(p1.x * p2.y - p2.x * p1.y);
  }
  const rawSigned = kahanSum(terms) / 2;
  if (signed) return toMathValue(Object.is(rawSigned, -0) ? 0 : rawSigned);
  return toMathValue(Math.abs(rawSigned));
}

export function computePower(
  point: PointInput,
  circleOrSphere: CircleEntity | SphereEntity,
): MathValue {
  const op = 'computePower';
  validateEntityKind(circleOrSphere, ['circle', 'sphere'], op);
  const p = asPoint(point, op, 'point');
  const dx = p.x - circleOrSphere.center.x;
  const dy = p.y - circleOrSphere.center.y;
  const dz =
    circleOrSphere.kind === 'sphere' || circleOrSphere.center.z !== undefined || p.z !== undefined
      ? (p.z ?? 0) - (circleOrSphere.center.z ?? 0)
      : 0;
  return toMathValue(dx * dx + dy * dy + dz * dz - circleOrSphere.radius * circleOrSphere.radius);
}

export function computeTangentLength(
  point: PointInput,
  circleOrSphere: CircleEntity | SphereEntity,
): MathValue {
  const op = 'computeTangentLength';
  const power = computePower(point, circleOrSphere).value ?? -1;
  if (power < -EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      `Point lies strictly inside the ${circleOrSphere.kind}; real tangent does not exist.`,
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
  cot: (x) => {
    const s = Math.sin(x ?? NaN);
    if (Math.abs(s) <= EPSILON) return NaN;
    return Math.cos(x ?? NaN) / s;
  },
  sec: (x) => {
    const c = Math.cos(x ?? NaN);
    if (Math.abs(c) <= EPSILON) return NaN;
    return 1 / c;
  },
  csc: (x) => {
    const s = Math.sin(x ?? NaN);
    if (Math.abs(s) <= EPSILON) return NaN;
    return 1 / s;
  },
  asin: (x) => Math.asin(x ?? NaN),
  acos: (x) => Math.acos(x ?? NaN),
  atan: (x) => Math.atan(x ?? NaN),
  atan2: (y, x) => Math.atan2(y ?? NaN, x ?? NaN),
  rad: (degVal) => ((degVal ?? NaN) * Math.PI) / 180,
  deg: (radVal) => ((radVal ?? NaN) * 180) / Math.PI,
  sqrt: (x) => Math.sqrt(x ?? NaN),
  cbrt: (x) => Math.cbrt(x ?? NaN),
  abs: (x) => Math.abs(x ?? NaN),
  sign: (x) => Math.sign(x ?? NaN),
  pow: (a, b) => (a ?? NaN) ** (b ?? NaN),
  ln: (x) => Math.log(x ?? NaN),
  log: (x) => Math.log10(x ?? NaN),
  exp: (x) => Math.exp(x ?? NaN),
  sinh: (x) => Math.sinh(x ?? NaN),
  cosh: (x) => Math.cosh(x ?? NaN),
  tanh: (x) => Math.tanh(x ?? NaN),
  floor: (x) => Math.floor(x ?? NaN),
  ceil: (x) => Math.ceil(x ?? NaN),
  round: (x) => Math.round(x ?? NaN),
  min: (...xs) => Math.min(...xs),
  max: (...xs) => Math.max(...xs),
  hypot: (...xs) => Math.hypot(...xs),
  clamp: (x, lo, hi) => Math.max(lo ?? NaN, Math.min(hi ?? NaN, x ?? NaN)),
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
        const next = expr[j + 1];
        if (
          (c >= 'A' && c <= 'Z') ||
          (c >= 'a' && c <= 'z') ||
          (c >= '0' && c <= '9') ||
          c === '_' ||
          c === '-'
        ) {
          j += 1;
        } else if (
          c === '.' &&
          next !== undefined &&
          ((next >= 'A' && next <= 'Z') || (next >= 'a' && next <= 'z') || next === '_')
        ) {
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

function resolveExprScopeIdentifier(
  ident: string,
  scope: Readonly<Record<string, ExprScopeValue>>,
  op: string,
): number | undefined {
  if (Object.prototype.hasOwnProperty.call(scope, ident)) {
    const raw = scope[ident];
    if (typeof raw === 'number') return validateFinite(raw, op, ident);
    if (raw !== null && typeof raw === 'object' && 'value' in raw && 'display' in raw) {
      return validateFinite((raw as MathValue).value, op, ident);
    }
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      `Identifier "${ident}" is a geometry entity; specify a property like "${ident}.x" or "${ident}.area".`,
    );
  }
  const dotIdx = ident.indexOf('.');
  if (dotIdx > 0) {
    const root = ident.slice(0, dotIdx);
    const prop = ident.slice(dotIdx + 1);
    if (Object.prototype.hasOwnProperty.call(scope, root)) {
      const target = scope[root];
      if (target !== null && typeof target === 'object' && 'kind' in target) {
        const mv = getValue(target as GeoEntity, prop);
        return validateFinite(mv.value, op, ident);
      }
      if (target !== null && typeof target === 'object' && 'value' in target && prop === 'value') {
        return validateFinite((target as MathValue).value, op, ident);
      }
    }
  }
  return undefined;
}

export function evalExpr(
  expr: string,
  scope: Readonly<Record<string, ExprScopeValue>> = {},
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
      const resolved = resolveExprScopeIdentifier(t.value, scope, op);
      if (resolved !== undefined) {
        return resolved;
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

const ANGULAR_PROPERTIES = new Set([
  'angle',
  'angleA',
  'angleB',
  'angleC',
  'asymptoteAngle',
  'rotation',
]);

function readRawEntityValue(entity: GeoEntity, property: string, op: string): MathValue {
  if (property.includes('.')) {
    const dotIdx = property.indexOf('.');
    const head = property.slice(0, dotIdx);
    const tail = property.slice(dotIdx + 1);
    if (head === 'center' && 'center' in entity && entity.center) {
      return readRawEntityValue(entity.center, tail, op);
    }
    if (head === 'p1' && entity.kind === 'line') {
      return readRawEntityValue(entity.p1, tail, op);
    }
    if (head === 'p2' && entity.kind === 'line') {
      return readRawEntityValue(entity.p2, tail, op);
    }
    if (head === 'point' && entity.kind === 'plane') {
      return readRawEntityValue(entity.point, tail, op);
    }
    if (head === 'origin' && entity.kind === 'vector' && entity.origin) {
      return readRawEntityValue(entity.origin, tail, op);
    }
  }

  switch (entity.kind) {
    case 'point':
      if (property === 'x') return toMathValue(entity.x);
      if (property === 'y') return toMathValue(entity.y);
      if (property === 'z') return toMathValue(entity.z ?? 0);
      if (property === 'norm' || property === 'distanceFromOrigin') {
        return toMathValue(Math.hypot(entity.x, entity.y, entity.z ?? 0));
      }
      break;
    case 'line':
      if (property === 'length') return computeDistance(entity.p1, entity.p2);
      if (property === 'a') return toMathValue(entity.a);
      if (property === 'b') return toMathValue(entity.b);
      if (property === 'c') return toMathValue(entity.c);
      if (property === 'slope') {
        if (Math.abs(entity.b) <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Vertical line has undefined slope.');
        }
        return toMathValue(-entity.a / entity.b);
      }
      if (property === 'yIntercept') {
        if (Math.abs(entity.b) <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Vertical line has undefined yIntercept.');
        }
        return toMathValue(-entity.c / entity.b);
      }
      if (property === 'xIntercept') {
        if (Math.abs(entity.a) <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Horizontal line has undefined xIntercept.');
        }
        return toMathValue(-entity.c / entity.a);
      }
      if (property === 'angle') {
        return toMathValue(Math.atan2(entity.a, -entity.b));
      }
      break;
    case 'circle':
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'diameter') return toMathValue(2 * entity.radius);
      if (property === 'circumference' || property === 'perimeter') return toMathValue(2 * Math.PI * entity.radius);
      if (property === 'area') return computeArea(entity);
      if (property === 'cx') return toMathValue(entity.center.x);
      if (property === 'cy') return toMathValue(entity.center.y);
      if (property === 'cz') return toMathValue(entity.center.z ?? 0);
      break;
    case 'arc': {
      const angle = Math.abs(entity.endAngle - entity.startAngle);
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'length') return toMathValue(entity.radius * angle);
      if (property === 'angle') return toMathValue(angle);
      if (property === 'chordLength') {
        const eff = normalizedSectorAngle(entity);
        return toMathValue(2 * entity.radius * Math.sin(eff / 2));
      }
      break;
    }
    case 'sector': {
      const angle = normalizedSectorAngle(entity);
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'innerRadius' && entity.sectorType === 'annulus') {
        return toMathValue(entity.innerRadius ?? 0);
      }
      if (property === 'area') return computeArea(entity);
      if (property === 'angle') return toMathValue(angle);
      if (property === 'arcLength') return toMathValue(entity.radius * angle);
      if (property === 'chordLength') return toMathValue(2 * entity.radius * Math.sin(angle / 2));
      if (property === 'perimeter' || property === 'circumference') {
        if (angle <= EPSILON) return toMathValue(0);
        if (entity.sectorType === 'segment') {
          if (angle >= 2 * Math.PI - EPSILON) return toMathValue(2 * Math.PI * entity.radius);
          return toMathValue(entity.radius * angle + 2 * entity.radius * Math.sin(angle / 2));
        }
        if (entity.sectorType === 'annulus') {
          const r = entity.innerRadius ?? 0;
          if (angle >= 2 * Math.PI - EPSILON) return toMathValue(2 * Math.PI * (entity.radius + r));
          return toMathValue(2 * (entity.radius - r) + angle * (entity.radius + r));
        }
        if (angle >= 2 * Math.PI - EPSILON) return toMathValue(2 * Math.PI * entity.radius);
        return toMathValue(2 * entity.radius + entity.radius * angle);
      }
      break;
    }
    case 'triangle': {
      const [A, B, C] = entity.vertices;
      const a = Math.hypot(B.x - C.x, B.y - C.y, (B.z ?? 0) - (C.z ?? 0));
      const b = Math.hypot(A.x - C.x, A.y - C.y, (A.z ?? 0) - (C.z ?? 0));
      const c = Math.hypot(A.x - B.x, A.y - B.y, (A.z ?? 0) - (B.z ?? 0));
      if (property === 'area') return computeArea(entity);
      if (property === 'signedArea' || property === 'signed-area') return computeArea(entity, { signed: true });
      if (property === 'a') return toMathValue(a);
      if (property === 'b') return toMathValue(b);
      if (property === 'c') return toMathValue(c);
      if (property === 'angleA') return computeAngle(B, A, C);
      if (property === 'angleB') return computeAngle(A, B, C);
      if (property === 'angleC') return computeAngle(A, C, B);
      if (property === 'perimeter') return toMathValue(a + b + c);
      if (property === 'semiperimeter') return toMathValue((a + b + c) / 2);
      if (property === 'ha' || property === 'hb' || property === 'hc') {
        const [ha, hb, hc] = computeTriangleLengths(entity, 'altitude');
        return property === 'ha' ? ha : property === 'hb' ? hb : hc;
      }
      if (property === 'ma' || property === 'mb' || property === 'mc') {
        const [ma, mb, mc] = computeTriangleLengths(entity, 'median');
        return property === 'ma' ? ma : property === 'mb' ? mb : mc;
      }
      if (property === 'la' || property === 'lb' || property === 'lc') {
        const [la, lb, lc] = computeTriangleLengths(entity, 'bisector');
        return property === 'la' ? la : property === 'lb' ? lb : lc;
      }
      if (
        property === 'circumradius' ||
        property === 'inradius' ||
        property === 'ninePointRadius' ||
        property === 'exradiusA' ||
        property === 'exradiusB' ||
        property === 'exradiusC'
      ) {
        const area = computeArea(entity).value ?? 0;
        const p = 0.5 * (a + b + c);
        if (area <= EPSILON || a <= EPSILON || b <= EPSILON || c <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            `Degenerate triangle has no finite "${property}".`,
            { reason: 'degenerate-triangle' },
          );
        }
        if (property === 'circumradius') return toMathValue((a * b * c) / (4 * area));
        if (property === 'inradius') return toMathValue(area / p);
        if (property === 'ninePointRadius') return toMathValue((a * b * c) / (8 * area));
        const opp = property === 'exradiusA' ? a : property === 'exradiusB' ? b : c;
        if (p - opp <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, `Degenerate exradius "${property}".`);
        }
        return toMathValue(area / (p - opp));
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
      if (property === 'angle') {
        return toMathValue(Math.atan2(entity.dy, entity.dx));
      }
      break;
    case 'conic': {
      if (property === 'area') return computeArea(entity);
      if (property === 'cx') return toMathValue(entity.center.x);
      if (property === 'cy') return toMathValue(entity.center.y);
      if (property === 'rotation') return toMathValue(entity.rotation ?? 0);
      if (
        property === 'eccentricity' ||
        property === 'semiMajor' ||
        property === 'semiMinor' ||
        property === 'focalLength' ||
        property === 'perimeter' ||
        property === 'circumference' ||
        property === 'latusRectum' ||
        property === 'focalParameter' ||
        property === 'directrixDistance' ||
        property === 'asymptoteAngle'
      ) {
        const dec = decomposeConic(entity, DEFAULT_TOLERANCE, op);
        if (property === 'eccentricity') {
          if (dec.kind === 'ellipse') {
            return toMathValue(Math.sqrt(Math.max(0, 1 - (dec.b * dec.b) / (dec.a * dec.a))));
          }
          if (dec.kind === 'hyperbola') {
            return toMathValue(Math.hypot(dec.a, dec.b) / dec.a);
          }
          return toMathValue(1);
        }
        if (property === 'perimeter' || property === 'circumference') {
          if (dec.kind !== 'ellipse') {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
              op,
              `Conic of type "${dec.kind}" is unbounded and has no finite perimeter.`,
              { reason: 'unbounded-conic', conicType: dec.kind },
            );
          }
          return toMathValue(computeEllipsePerimeterAGM(dec.a, dec.b));
        }
        if (property === 'latusRectum') {
          if (dec.kind === 'parabola') return toMathValue(4 * Math.abs(dec.f));
          return toMathValue((2 * dec.b * dec.b) / dec.a);
        }
        if (property === 'focalParameter') {
          if (dec.kind === 'parabola') return toMathValue(2 * Math.abs(dec.f));
          const c =
            dec.kind === 'ellipse'
              ? Math.sqrt(Math.max(0, dec.a * dec.a - dec.b * dec.b))
              : Math.hypot(dec.a, dec.b);
          if (c <= DEFAULT_TOLERANCE) {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
              op,
              'Circle has zero eccentricity and no finite focal parameter.',
              { reason: 'zero-eccentricity' },
            );
          }
          return toMathValue((dec.b * dec.b) / c);
        }
        if (property === 'directrixDistance') {
          if (dec.kind === 'parabola') return toMathValue(Math.abs(dec.f));
          const c =
            dec.kind === 'ellipse'
              ? Math.sqrt(Math.max(0, dec.a * dec.a - dec.b * dec.b))
              : Math.hypot(dec.a, dec.b);
          if (c <= DEFAULT_TOLERANCE) {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
              op,
              'Circle has zero eccentricity and no finite directrix distance.',
              { reason: 'zero-eccentricity' },
            );
          }
          return toMathValue((dec.a * dec.a) / c);
        }
        if (property === 'asymptoteAngle') {
          if (dec.kind !== 'hyperbola') {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
              op,
              'Only hyperbola conics have an asymptote angle.',
              { reason: 'no-real-asymptotes', conicType: dec.kind },
            );
          }
          const a2 = dec.a * dec.a;
          const b2 = dec.b * dec.b;
          return toMathValue(Math.acos(Math.max(0, Math.min(1, Math.abs(a2 - b2) / (a2 + b2)))));
        }
        if (dec.kind === 'ellipse' || dec.kind === 'hyperbola') {
          if (property === 'semiMajor') return toMathValue(dec.a);
          if (property === 'semiMinor') return toMathValue(dec.b);
          if (property === 'focalLength') {
            const c =
              dec.kind === 'ellipse'
                ? Math.sqrt(Math.max(0, dec.a * dec.a - dec.b * dec.b))
                : Math.hypot(dec.a, dec.b);
            return toMathValue(c);
          }
        }
        if (dec.kind === 'parabola' && property === 'focalLength') {
          return toMathValue(dec.f);
        }
      }
      break;
    }
    case 'plane':
      if (property === 'nx') return toMathValue(entity.normal[0]);
      if (property === 'ny') return toMathValue(entity.normal[1]);
      if (property === 'nz') return toMathValue(entity.normal[2]);
      if (property === 'd') return toMathValue(entity.d);
      break;
    case 'sphere':
      if (property === 'radius') return toMathValue(entity.radius);
      if (property === 'diameter') return toMathValue(2 * entity.radius);
      if (property === 'circumference' || property === 'perimeter') return toMathValue(2 * Math.PI * entity.radius);
      if (property === 'volume') return toMathValue((4 / 3) * Math.PI * entity.radius ** 3);
      if (property === 'surfaceArea') return toMathValue(4 * Math.PI * entity.radius ** 2);
      if (property === 'cx') return toMathValue(entity.center.x);
      if (property === 'cy') return toMathValue(entity.center.y);
      if (property === 'cz') return toMathValue(entity.center.z ?? 0);
      break;
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.NOT_FOUND,
    op,
    `Property "${property}" is not available on entity kind "${entity.kind}".`,
  );
}

export function getValue(
  entity: GeoEntity,
  property: string,
  options: GetValueOptions = {},
): MathValue {
  const op = 'getValue';
  if (typeof property !== 'string' || property.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Property name must be a non-empty string.');
  }
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['strict', 'unit', 'format', 'precision', 'parenthesized', 'maxDenominator'], op);
  const strict = options.strict ?? true;
  const unit: AngleUnit = options.unit ?? 'rad';
  if (unit !== 'rad' && unit !== 'deg') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `unit must be "rad" or "deg".`);
  }
  if (
    options.format !== undefined &&
    options.format !== 'dec' &&
    options.format !== 'frac' &&
    options.format !== 'surd' &&
    options.format !== 'raw'
  ) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `format must be one of "dec", "frac", "surd", or "raw".`,
    );
  }
  const precision =
    options.precision !== undefined
      ? Math.max(0, Math.min(12, Math.floor(validateFinite(options.precision, op, 'precision'))))
      : undefined;
  const maxDenominator =
    options.maxDenominator !== undefined
      ? Math.max(1, Math.floor(validateFinite(options.maxDenominator, op, 'maxDenominator')))
      : undefined;

  let mv: MathValue;
  try {
    mv = readRawEntityValue(entity, property, op);
  } catch (err) {
    if (
      !strict &&
      err instanceof FastGeoError &&
      (err.code === FASTGEO_ERROR_CODES.NOT_FOUND || err.code === FASTGEO_ERROR_CODES.COMPUTATION_FAILED)
    ) {
      return toMathValue(NaN, undefined, 'nan');
    }
    throw err;
  }

  let val = mv.value;
  if (val !== null && unit === 'deg' && ANGULAR_PROPERTIES.has(property)) {
    val = (val * 180) / Math.PI;
  }

  if (
    options.format !== undefined ||
    precision !== undefined ||
    options.parenthesized ||
    (unit === 'deg' && ANGULAR_PROPERTIES.has(property))
  ) {
    const num = val ?? NaN;
    const display =
      options.format !== undefined || precision !== undefined || options.parenthesized
        ? formatNumericValue(num, {
            format: options.format ?? 'dec',
            precision: precision ?? 3,
            parenthesized: options.parenthesized,
            maxDenominator,
            exact: mv.exact,
          })
        : String(num);
    return toMathValue(num, mv.exact, display);
  }
  return mv;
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
  const hasZ =
    A.z !== undefined ||
    B.z !== undefined ||
    C.z !== undefined ||
    P.z !== undefined;
  if (hasZ) {
    const ab: readonly [number, number, number] = [
      B.x - A.x,
      B.y - A.y,
      (B.z ?? 0) - (A.z ?? 0),
    ];
    const ac: readonly [number, number, number] = [
      C.x - A.x,
      C.y - A.y,
      (C.z ?? 0) - (A.z ?? 0),
    ];
    const n = cross3(ab, ac);
    const n2 = dot3(n, n);
    if (Math.sqrt(n2) <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle.');
    }
    const pa: readonly [number, number, number] = [A.x - P.x, A.y - P.y, (A.z ?? 0) - (P.z ?? 0)];
    const pb: readonly [number, number, number] = [B.x - P.x, B.y - P.y, (B.z ?? 0) - (P.z ?? 0)];
    const pc: readonly [number, number, number] = [C.x - P.x, C.y - P.y, (C.z ?? 0) - (P.z ?? 0)];
    const u = dot3(cross3(pb, pc), n) / n2;
    const v = dot3(cross3(pc, pa), n) / n2;
    const w = dot3(cross3(pa, pb), n) / n2;
    return Object.freeze([u, v, w] as const);
  }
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

function normalizedSectorAngle(entity: ArcEntity | SectorEntity): number {
  let sweep = entity.endAngle - entity.startAngle;
  if (entity.anticlockwise) sweep = -sweep;
  const norm = ((sweep % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return norm === 0 && Math.abs(sweep) > EPSILON ? 2 * Math.PI : norm;
}

/** Perimeter of a closed polygon defined by its vertices (`length >= 3`). Supports 2D and 3D points. */
export function computePolygonPerimeter(points: readonly PointInput[]): MathValue {
  const op = 'computePolygonPerimeter';
  if (!Array.isArray(points) || points.length < 3) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Polygon requires at least 3 vertices.');
  }
  const pts = points.map((p, i) => asPoint(p, op, `P${i}`));
  const edges: number[] = [];
  for (let i = 0; i < pts.length; i += 1) {
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % pts.length]!;
    edges.push(Math.hypot(p2.x - p1.x, p2.y - p1.y, (p2.z ?? 0) - (p1.z ?? 0)));
  }
  return toMathValue(kahanSum(edges));
}

/**
 * Computes `[v_a, v_b, v_c]` for triangle `ABC`:
 * - `'side'`: `[|BC|, |CA|, |AB|]`
 * - `'altitude'`: `[h_a, h_b, h_c]`
 * - `'median'`: `[m_a, m_b, m_c]`
 * - `'bisector'`: internal angle bisector lengths `[l_a, l_b, l_c]`
 * - `'external-bisector'`: external angle bisector lengths `[l'_a, l'_b, l'_c]`
 */
export function computeTriangleLengths(
  triangle: TriangleEntity,
  kind: TriangleLengthKind,
): readonly [MathValue, MathValue, MathValue] {
  const op = 'computeTriangleLengths';
  validateEntityKind(triangle, ['triangle'], op);
  const [A, B, C] = triangle.vertices;
  const dist = (P: PointEntity, Q: PointEntity): number =>
    Math.hypot(P.x - Q.x, P.y - Q.y, (P.z ?? 0) - (Q.z ?? 0));
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);

  switch (kind) {
    case 'side':
      return Object.freeze([toMathValue(a), toMathValue(b), toMathValue(c)] as const);
    case 'altitude': {
      const area = computeArea(triangle).value ?? 0;
      if (area <= EPSILON || a <= EPSILON || b <= EPSILON || c <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Degenerate triangle has no well-defined altitudes.',
          { reason: 'degenerate-triangle' },
        );
      }
      return Object.freeze([
        toMathValue((2 * area) / a),
        toMathValue((2 * area) / b),
        toMathValue((2 * area) / c),
      ] as const);
    }
    case 'median': {
      const m = (x: number, y: number, opp: number): number =>
        0.5 * Math.sqrt(Math.max(0, 2 * x * x + 2 * y * y - opp * opp));
      return Object.freeze([
        toMathValue(m(b, c, a)),
        toMathValue(m(c, a, b)),
        toMathValue(m(a, b, c)),
      ] as const);
    }
    case 'bisector': {
      const area = computeArea(triangle).value ?? 0;
      if (area <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Degenerate triangle has no well-defined angle bisectors.',
          { reason: 'degenerate-triangle' },
        );
      }
      const l = (x: number, y: number, opp: number): number =>
        Math.sqrt(Math.max(0, x * y * ((x + y) * (x + y) - opp * opp))) / (x + y);
      return Object.freeze([
        toMathValue(l(b, c, a)),
        toMathValue(l(c, a, b)),
        toMathValue(l(a, b, c)),
      ] as const);
    }
    case 'external-bisector': {
      const area = computeArea(triangle).value ?? 0;
      if (area <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Degenerate triangle has no well-defined external angle bisectors.',
          { reason: 'degenerate-triangle' },
        );
      }
      const ext = (x: number, y: number, opp: number, label: string): number => {
        const diff = Math.abs(x - y);
        if (diff <= EPSILON * Math.max(1, x, y)) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            `External bisector from vertex ${label} is parallel to opposite side.`,
            { reason: 'parallel-external-bisector', vertex: label },
          );
        }
        return Math.sqrt(Math.max(0, x * y * (opp * opp - (x - y) * (x - y)))) / diff;
      };
      return Object.freeze([
        toMathValue(ext(b, c, a, 'A')),
        toMathValue(ext(c, a, b, 'B')),
        toMathValue(ext(a, b, c, 'C')),
      ] as const);
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported triangle length kind "${String(kind)}".`,
      );
  }
}

export interface ChordLengthLineOptions {
  readonly tolerance?: number | undefined;
}

export interface ChordLengthNumericOptions {
  readonly mode?: 'distance' | 'angle' | undefined;
}

/**
 * Chord length of a circle/sphere/arc/sector:
 * - `(arcOrSector)` -> `2 R sin(angle / 2)`
 * - `(circle | sphere, line, options?)` -> `2 sqrt(R^2 - d^2)` (`0` when tangent; throws if disjoint)
 * - `(circle | sphere | radius, distanceOrAngle, { mode?: 'distance' | 'angle' })`
 */
export function computeChordLength(arcOrSector: ArcEntity | SectorEntity): MathValue;
export function computeChordLength(
  circleOrSphere: CircleEntity | SphereEntity,
  line: LineEntity,
  options?: ChordLengthLineOptions,
): MathValue;
export function computeChordLength(
  circleOrRadius: CircleEntity | SphereEntity | number,
  distanceOrAngle: number,
  options?: ChordLengthNumericOptions,
): MathValue;
export function computeChordLength(
  first: ArcEntity | SectorEntity | CircleEntity | SphereEntity | number,
  second?: LineEntity | number,
  options: ChordLengthLineOptions & ChordLengthNumericOptions = {},
): MathValue {
  const op = 'computeChordLength';
  if (typeof first === 'object' && first !== null && (first.kind === 'arc' || first.kind === 'sector')) {
    const angle = normalizedSectorAngle(first);
    return toMathValue(2 * first.radius * Math.sin(angle / 2));
  }

  let radius: number;
  let roundEntity: CircleEntity | SphereEntity | undefined;
  if (typeof first === 'number') {
    radius = validateFinite(first, op, 'radius');
    if (radius <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Radius must be > 0.', { radius });
    }
  } else {
    validateEntityKind(first, ['circle', 'sphere'], op);
    roundEntity = first as CircleEntity | SphereEntity;
    radius = roundEntity.radius;
  }

  if (typeof second === 'object' && second !== null) {
    validateEntityKind(second, ['line'], op);
    if (!roundEntity) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Line overload requires a CircleEntity or SphereEntity.',
      );
    }
    assertPlainObject(options, op);
    rejectUnknownKeys(options, ['tolerance'], op);
    const tol = validateTolerance(options.tolerance, op);
    const d = computeDistance(roundEntity.center, second).value ?? Infinity;
    if (d > radius + tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        `Line does not intersect the ${roundEntity.kind}.`,
        { reason: `disjoint-line-${roundEntity.kind}`, distance: d, radius },
      );
    }
    if (Math.abs(d - radius) <= tol) {
      return toMathValue(0);
    }
    return toMathValue(2 * Math.sqrt(Math.max(0, radius * radius - d * d)));
  }

  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['mode'], op);
  const mode = options.mode ?? 'distance';
  const param = validateFinite(second, op, mode === 'angle' ? 'angle' : 'distance');
  if (mode === 'angle') {
    if (param < 0 || param > 2 * Math.PI + EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Central angle must be in [0, 2*pi].',
        { angle: param },
      );
    }
    const clamped = Math.min(2 * Math.PI, param);
    return toMathValue(2 * radius * Math.sin(clamped / 2));
  }
  if (mode === 'distance') {
    if (param < 0 || param > radius + EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Distance from center to chord must be in [0, radius].',
        { distance: param, radius },
      );
    }
    return toMathValue(2 * Math.sqrt(Math.max(0, radius * radius - param * param)));
  }
  throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `Unsupported chord mode "${String(mode)}".`);
}

export interface CircularSegmentOptions {
  readonly major?: boolean | undefined;
  readonly tolerance?: number | undefined;
}

/**
 * Area of a circular segment (hình viên phân):
 * - `(arcOrSector)` -> `0.5 * R^2 * (theta - sin(theta))`
 * - `(circle, line, { major?, tolerance? })`
 * - `(radius, centralAngle)` -> `0.5 * R^2 * (theta - sin(theta))`
 */
export function computeCircularSegmentArea(arcOrSector: ArcEntity | SectorEntity): MathValue;
export function computeCircularSegmentArea(
  circle: CircleEntity,
  line: LineEntity,
  options?: CircularSegmentOptions,
): MathValue;
export function computeCircularSegmentArea(radius: number, centralAngle: number): MathValue;
export function computeCircularSegmentArea(
  first: ArcEntity | SectorEntity | CircleEntity | number,
  second?: LineEntity | number,
  options: CircularSegmentOptions = {},
): MathValue {
  const op = 'computeCircularSegmentArea';
  if (typeof first === 'object' && first !== null && (first.kind === 'arc' || first.kind === 'sector')) {
    const theta = normalizedSectorAngle(first);
    return toMathValue(0.5 * first.radius * first.radius * (theta - Math.sin(theta)));
  }
  if (typeof first === 'number') {
    const r = validateFinite(first, op, 'radius');
    const theta = validateFinite(second, op, 'centralAngle');
    if (r <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Radius must be > 0.', { radius: r });
    }
    if (theta < 0 || theta > 2 * Math.PI + EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Central angle must be in [0, 2*pi].',
        { centralAngle: theta },
      );
    }
    const clamped = Math.min(2 * Math.PI, theta);
    return toMathValue(0.5 * r * r * (clamped - Math.sin(clamped)));
  }

  validateEntityKind(first, ['circle'], op);
  validateEntityKind(second, ['line'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['major', 'tolerance'], op);
  const tol = validateTolerance(options.tolerance, op);
  const r = first.radius;
  const d = computeDistance(first.center, second as LineEntity).value ?? Infinity;
  if (d > r + tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Line does not intersect the circle.',
      { reason: 'disjoint-line-circle', distance: d, radius: r },
    );
  }
  const fullArea = Math.PI * r * r;
  if (Math.abs(d - r) <= tol) {
    return toMathValue(options.major ? fullArea : 0);
  }
  const cosHalf = Math.max(-1, Math.min(1, d / r));
  const theta = 2 * Math.acos(cosHalf);
  const minorArea = 0.5 * r * r * (theta - Math.sin(theta));
  return toMathValue(options.major ? fullArea - minorArea : minorArea);
}

/**
 * Area of an annulus / ring (hình vành khăn): `pi * (R^2 - r^2)`.
 * Supports `(outerRadius, innerRadius)` or two concentric `CircleEntity` values.
 */
export function computeAnnulusArea(outerRadius: number, innerRadius: number): MathValue;
export function computeAnnulusArea(
  outerCircle: CircleEntity,
  innerCircle: CircleEntity,
  options?: ChordLengthLineOptions,
): MathValue;
export function computeAnnulusArea(
  outer: CircleEntity | number,
  inner: CircleEntity | number,
  options: ChordLengthLineOptions = {},
): MathValue {
  const op = 'computeAnnulusArea';
  if (typeof outer === 'number' && typeof inner === 'number') {
    const R = validateFinite(outer, op, 'outerRadius');
    const r = validateFinite(inner, op, 'innerRadius');
    if (R <= 0 || r < 0 || R < r) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Requires outerRadius > 0, innerRadius >= 0, and outerRadius >= innerRadius.',
        { outerRadius: R, innerRadius: r },
      );
    }
    return toMathValue(Math.PI * (R * R - r * r));
  }
  validateEntityKind(outer, ['circle'], op);
  validateEntityKind(inner, ['circle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance'], op);
  const tol = validateTolerance(options.tolerance, op);
  const c1 = outer as CircleEntity;
  const c2 = inner as CircleEntity;
  const centerDist = Math.hypot(
    c1.center.x - c2.center.x,
    c1.center.y - c2.center.y,
    (c1.center.z ?? 0) - (c2.center.z ?? 0),
  );
  if (centerDist > tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Annulus circles must be concentric.',
      { reason: 'non-concentric-circles', centerDistance: centerDist },
    );
  }
  if (c1.radius < c2.radius - tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'outerCircle.radius must be >= innerCircle.radius.',
      { outerRadius: c1.radius, innerRadius: c2.radius },
    );
  }
  const R = c1.radius;
  const r = Math.min(R, c2.radius);
  return toMathValue(Math.PI * (R * R - r * r));
}

/**
 * Ratio of two segments (`|AB| / |CD|` or `|seg1| / |seg2|`), directed simple ratio `(A, B; C)`,
 * or projective cross-ratio `(A, B; C, D) = (\overline{CA}/\overline{CB}) / (\overline{DA}/\overline{DB})`.
 */
export function computeSegmentRatio(
  seg1: LineEntity,
  seg2: LineEntity,
  options?: SegmentRatioOptions,
): MathValue;
export function computeSegmentRatio(
  a: PointInput,
  b: PointInput,
  c: PointInput,
  options?: SegmentRatioOptions,
): MathValue;
export function computeSegmentRatio(
  a: PointInput,
  b: PointInput,
  c: PointInput,
  d: PointInput,
  options?: SegmentRatioOptions,
): MathValue;
export function computeSegmentRatio(
  l1: LineEntity,
  l2: LineEntity,
  l3: LineEntity,
  l4: LineEntity,
  options?: SegmentRatioOptions,
): MathValue;
export function computeSegmentRatio(
  aOrSeg1: PointInput | LineEntity,
  bOrSeg2: PointInput | LineEntity,
  cOrOptions?: PointInput | LineEntity | SegmentRatioOptions,
  dOrL4?: PointInput | LineEntity | SegmentRatioOptions,
  maybeOptions?: SegmentRatioOptions,
): MathValue {
  const op = 'computeSegmentRatio';
  let c: PointInput | LineEntity | undefined;
  let d: PointInput | LineEntity | undefined;
  let options: SegmentRatioOptions = {};
  if (isComputeOptionsArg(cOrOptions)) {
    options = cOrOptions as SegmentRatioOptions;
  } else if (isComputeOptionsArg(dOrL4)) {
    c = cOrOptions as PointInput | LineEntity;
    options = dOrL4 as SegmentRatioOptions;
  } else {
    c = cOrOptions as PointInput | LineEntity | undefined;
    d = dOrL4 as PointInput | LineEntity | undefined;
    if (maybeOptions !== undefined) options = maybeOptions;
  }

  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['mode', 'signed', 'tolerance'], op);
  const tol =
    options.tolerance !== undefined
      ? validateFinite(options.tolerance, op, 'tolerance')
      : DEFAULT_TOLERANCE;
  const mode = options.mode ?? (options.signed ? 'signed' : 'ratio');
  if (mode !== 'ratio' && mode !== 'signed' && mode !== 'cross-ratio' && mode !== 'simple-ratio') {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `mode must be "ratio", "signed", "cross-ratio", or "simple-ratio".`,
    );
  }

  // Pencil cross-ratio of 4 lines in 2D
  if (
    c !== undefined &&
    d !== undefined &&
    isEntityKind<LineEntity>(aOrSeg1, 'line') &&
    isEntityKind<LineEntity>(bOrSeg2, 'line') &&
    isEntityKind<LineEntity>(c, 'line') &&
    isEntityKind<LineEntity>(d, 'line')
  ) {
    const dir2 = (l: LineEntity): readonly [number, number] => [-l.b, l.a];
    const [u1x, u1y] = dir2(aOrSeg1);
    const [u2x, u2y] = dir2(bOrSeg2);
    const [u3x, u3y] = dir2(c);
    const [u4x, u4y] = dir2(d);
    const sin = (ax: number, ay: number, bx: number, by: number): number => ax * by - ay * bx;
    const num = sin(u3x, u3y, u1x, u1y) * sin(u4x, u4y, u2x, u2y);
    const den = sin(u3x, u3y, u2x, u2y) * sin(u4x, u4y, u1x, u1y);
    if (Math.abs(den) <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Cross-ratio denominator is zero for line pencil.',
        { reason: 'zero-denominator-cross-ratio' },
      );
    }
    const val = num / den;
    return toMathValue(Object.is(val, -0) ? 0 : val);
  }

  // Two LineEntity segments
  if (c === undefined && d === undefined) {
    validateEntityKind(aOrSeg1, ['line'], op);
    validateEntityKind(bOrSeg2, ['line'], op);
    const l1 = aOrSeg1 as LineEntity;
    const l2 = bOrSeg2 as LineEntity;
    if (mode === 'signed') {
      const dx1 = l1.p2.x - l1.p1.x;
      const dy1 = l1.p2.y - l1.p1.y;
      const dz1 = (l1.p2.z ?? 0) - (l1.p1.z ?? 0);
      const dx2 = l2.p2.x - l2.p1.x;
      const dy2 = l2.p2.y - l2.p1.y;
      const dz2 = (l2.p2.z ?? 0) - (l2.p1.z ?? 0);
      const len2Sq = dx2 * dx2 + dy2 * dy2 + dz2 * dz2;
      if (len2Sq <= EPSILON * EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Denominator segment cannot have zero length.',
          { reason: 'zero-denominator-segment' },
        );
      }
      const cr = cross3([dx1, dy1, dz1], [dx2, dy2, dz2]);
      if (Math.hypot(cr[0], cr[1], cr[2]) > tol * Math.max(1, Math.hypot(dx1, dy1, dz1) * Math.hypot(dx2, dy2, dz2))) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Signed segment ratio requires parallel segments.',
          { reason: 'not-parallel' },
        );
      }
      const val = (dx1 * dx2 + dy1 * dy2 + dz1 * dz2) / len2Sq;
      return toMathValue(Object.is(val, -0) ? 0 : val);
    }
    const len1 = computeDistance(l1.p1, l1.p2).value ?? 0;
    const len2 = computeDistance(l2.p1, l2.p2).value ?? 0;
    if (len2 <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Denominator segment cannot have zero length.',
        { reason: 'zero-denominator-segment' },
      );
    }
    return toMathValue(len1 / len2);
  }

  // 3-point simple ratio (A, B, C): \overline{CA} / \overline{CB} along line AB
  if (c !== undefined && d === undefined) {
    const pA = asPoint(aOrSeg1 as PointInput, op, 'a');
    const pB = asPoint(bOrSeg2 as PointInput, op, 'b');
    const pC = asPoint(c as PointInput, op, 'c');
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const dz = (pB.z ?? 0) - (pA.z ?? 0);
    const len = Math.hypot(dx, dy, dz);
    if (len <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Base points A and B cannot coincide.');
    }
    const u: readonly [number, number, number] = [dx / len, dy / len, dz / len];
    const ac: readonly [number, number, number] = [pC.x - pA.x, pC.y - pA.y, (pC.z ?? 0) - (pA.z ?? 0)];
    const cr = cross3(u, ac);
    if (Math.hypot(cr[0], cr[1], cr[2]) > tol * Math.max(1, len, Math.hypot(ac[0], ac[1], ac[2]))) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Points A, B, C must be collinear for simple-ratio.',
        { reason: 'not-collinear' },
      );
    }
    const sC = dot3(ac, u);
    const den = len - sC;
    if (Math.abs(den) <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Point C coincides with B; simple ratio denominator is zero.',
        { reason: 'zero-denominator-segment' },
      );
    }
    const signedVal = -sC / den;
    return toMathValue(mode === 'ratio' ? Math.abs(signedVal) : Object.is(signedVal, -0) ? 0 : signedVal);
  }

  // 4-point ratio, signed ratio, or projective cross-ratio (A, B; C, D)
  const pA = asPoint(aOrSeg1 as PointInput, op, 'a');
  const pB = asPoint(bOrSeg2 as PointInput, op, 'b');
  const pC = asPoint(c as PointInput, op, 'c');
  const pD = asPoint(d as PointInput, op, 'd');

  if (mode === 'cross-ratio') {
    const pts = [pA, pB, pC, pD] as const;
    // Choose longest pair to define stable line direction
    let bestU: readonly [number, number, number] = [1, 0, 0];
    let bestSpan = 0;
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) {
        const pi = pts[i]!;
        const pj = pts[j]!;
        const span = Math.hypot(pj.x - pi.x, pj.y - pi.y, (pj.z ?? 0) - (pi.z ?? 0));
        if (span > bestSpan) {
          bestSpan = span;
          bestU = [
            (pj.x - pi.x) / span,
            (pj.y - pi.y) / span,
            ((pj.z ?? 0) - (pi.z ?? 0)) / span,
          ];
        }
      }
    }
    if (bestSpan <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'All 4 points coincide.');
    }
    for (const p of [pB, pC, pD]) {
      const ap: readonly [number, number, number] = [p.x - pA.x, p.y - pA.y, (p.z ?? 0) - (pA.z ?? 0)];
      const cr = cross3(bestU, ap);
      if (Math.hypot(cr[0], cr[1], cr[2]) > tol * Math.max(1, bestSpan)) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Cross-ratio requires 4 collinear points.',
          { reason: 'not-collinear' },
        );
      }
    }
    const coord = (p: PointEntity): number =>
      dot3([p.x - pA.x, p.y - pA.y, (p.z ?? 0) - (pA.z ?? 0)], bestU);
    const sA = coord(pA);
    const sB = coord(pB);
    const sC = coord(pC);
    const sD = coord(pD);
    const den = (sC - sB) * (sD - sA);
    if (Math.abs(den) <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Cross-ratio denominator is zero.',
        { reason: 'zero-denominator-cross-ratio' },
      );
    }
    const val = ((sC - sA) * (sD - sB)) / den;
    return toMathValue(Object.is(val, -0) ? 0 : val);
  }

  if (mode === 'signed') {
    const ab: readonly [number, number, number] = [pB.x - pA.x, pB.y - pA.y, (pB.z ?? 0) - (pA.z ?? 0)];
    const cd: readonly [number, number, number] = [pD.x - pC.x, pD.y - pC.y, (pD.z ?? 0) - (pC.z ?? 0)];
    const cdSq = dot3(cd, cd);
    if (cdSq <= EPSILON * EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Denominator segment cannot have zero length.',
        { reason: 'zero-denominator-segment' },
      );
    }
    const cr = cross3(ab, cd);
    if (Math.hypot(cr[0], cr[1], cr[2]) > tol * Math.max(1, Math.hypot(ab[0], ab[1], ab[2]) * Math.hypot(cd[0], cd[1], cd[2]))) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Signed segment ratio requires parallel segments AB and CD.',
        { reason: 'not-parallel' },
      );
    }
    const val = dot3(ab, cd) / cdSq;
    return toMathValue(Object.is(val, -0) ? 0 : val);
  }

  const len1 = computeDistance(pA, pB).value ?? 0;
  const len2 = computeDistance(pC, pD).value ?? 0;
  if (len2 <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Denominator segment cannot have zero length.',
      { reason: 'zero-denominator-segment' },
    );
  }
  return toMathValue(len1 / len2);
}

/**
 * Computes `[sin, cos, tan, cot]` of an angle (radians/degrees, `MathValue`, 3 points `A-B-C`, or entity pairs).
 */
export function computeTrigRatios(
  angle: number | MathValue,
  options?: { readonly unit?: AngleUnit | undefined },
): TrigRatiosResult;
export function computeTrigRatios(
  a: PointInput,
  vertex: PointInput,
  c: PointInput,
  options?: ComputeAngleOptions,
): TrigRatiosResult;
export function computeTrigRatios(
  a: VectorEntity | LineEntity | PlaneEntity,
  b: VectorEntity | LineEntity | PlaneEntity,
  options?: ComputeAngleOptions,
): TrigRatiosResult;
export function computeTrigRatios(
  angleOrA: number | MathValue | PointInput | VectorEntity | LineEntity | PlaneEntity,
  vertexOrB?: PointInput | VectorEntity | LineEntity | PlaneEntity | { readonly unit?: AngleUnit | undefined },
  cOrOptions?: PointInput | ComputeAngleOptions,
  maybeOptions?: ComputeAngleOptions,
): TrigRatiosResult {
  const op = 'computeTrigRatios';
  let thetaRad: number;
  let outUnit: AngleUnit = 'rad';

  if (
    typeof angleOrA === 'number' ||
    (angleOrA !== null && typeof angleOrA === 'object' && 'value' in angleOrA && 'display' in angleOrA)
  ) {
    if (isComputeOptionsArg(vertexOrB)) {
      assertPlainObject(vertexOrB, op);
      rejectUnknownKeys(vertexOrB, ['unit'], op);
      outUnit = (vertexOrB.unit as AngleUnit | undefined) ?? 'rad';
      if (outUnit !== 'rad' && outUnit !== 'deg') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `unit must be "rad" or "deg".`);
      }
    } else if (vertexOrB !== undefined) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Unexpected second argument for numeric angle.');
    }
    const raw =
      typeof angleOrA === 'number'
        ? validateFinite(angleOrA, op, 'angle')
        : validateFinite((angleOrA as MathValue).value, op, 'angle');
    thetaRad = outUnit === 'deg' ? (raw * Math.PI) / 180 : raw;
  } else if (
    (isEntityKind<VectorEntity>(angleOrA, 'vector') && isEntityKind<VectorEntity>(vertexOrB, 'vector')) ||
    (isEntityKind<LineEntity>(angleOrA, 'line') && isEntityKind<LineEntity>(vertexOrB, 'line')) ||
    (isEntityKind<PlaneEntity>(angleOrA, 'plane') && isEntityKind<PlaneEntity>(vertexOrB, 'plane')) ||
    (isEntityKind<LineEntity>(angleOrA, 'line') && isEntityKind<PlaneEntity>(vertexOrB, 'plane')) ||
    (isEntityKind<PlaneEntity>(angleOrA, 'plane') && isEntityKind<LineEntity>(vertexOrB, 'line'))
  ) {
    const opts = (isComputeOptionsArg(cOrOptions) ? cOrOptions : {}) as ComputeAngleOptions;
    outUnit = opts.unit ?? 'rad';
    thetaRad = computeAngle(
      angleOrA as VectorEntity,
      vertexOrB as VectorEntity,
      { ...opts, unit: 'rad' },
    ).value ?? 0;
  } else if (vertexOrB !== undefined && cOrOptions !== undefined && !isComputeOptionsArg(cOrOptions)) {
    const opts = maybeOptions ?? {};
    outUnit = opts.unit ?? 'rad';
    thetaRad = computeAngle(
      angleOrA as PointInput,
      vertexOrB as PointInput,
      cOrOptions as PointInput,
      { ...opts, unit: 'rad' },
    ).value ?? 0;
  } else {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'computeTrigRatios requires an angle, MathValue, 3 points (a, vertex, c), or 2 compatible geometric entities.',
    );
  }

  const snap = (v: number): number => {
    if (Math.abs(v) <= 1e-12) return 0;
    if (Math.abs(v - 1) <= 1e-12) return 1;
    if (Math.abs(v + 1) <= 1e-12) return -1;
    return v;
  };
  const s = snap(Math.sin(thetaRad));
  const cs = snap(Math.cos(thetaRad));
  const tanVal = Math.abs(cs) <= EPSILON ? toMathValue(NaN, undefined, 'undefined') : toMathValue(snap(s / cs));
  const cotVal = Math.abs(s) <= EPSILON ? toMathValue(NaN, undefined, 'undefined') : toMathValue(snap(cs / s));

  return deepFreeze({
    kind: 'trig-ratios',
    angle: toMathValue(normalizeAngleRad(thetaRad, outUnit)),
    sin: toMathValue(s),
    cos: toMathValue(cs),
    tan: tanVal,
    cot: cotVal,
  });
}

function solveRightTriangleFromEntity(tri: TriangleEntity, tol: number, op: string): RightTriangleMetrics {
  const [A, B, C] = tri.vertices;
  const d = (P: PointEntity, Q: PointEntity): number =>
    Math.hypot(P.x - Q.x, P.y - Q.y, (P.z ?? 0) - (Q.z ?? 0));
  const sA = d(B, C);
  const sB = d(C, A);
  const sC = d(A, B);
  const sorted = [
    { side: sA, idx: 0 },
    { side: sB, idx: 1 },
    { side: sC, idx: 2 },
  ].sort((u, v) => v.side - u.side);
  const hyp = sorted[0]!.side;
  const leg1 = sorted[1]!.side;
  const leg2 = sorted[2]!.side;
  if (hyp <= EPSILON || leg1 <= EPSILON || leg2 <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle cannot be solved.');
  }
  if (Math.abs(leg1 * leg1 + leg2 * leg2 - hyp * hyp) > tol * Math.max(1, hyp * hyp)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Triangle is not right-angled within tolerance.',
      { reason: 'not-right-triangle', sides: [sA, sB, sC] },
    );
  }
  let bVal: number;
  let cVal: number;
  if (sorted[0]!.idx === 0) {
    bVal = sB;
    cVal = sC;
  } else if (sorted[0]!.idx === 1) {
    bVal = sA;
    cVal = sC;
  } else {
    bVal = sA;
    cVal = sB;
  }
  const aVal = hyp;
  const hVal = (bVal * cVal) / aVal;
  const bPrimeVal = (bVal * bVal) / aVal;
  const cPrimeVal = (cVal * cVal) / aVal;
  const angleBVal = Math.atan2(bVal, cVal);
  const angleCVal = Math.atan2(cVal, bVal);
  return deepFreeze({
    kind: 'right-triangle-metrics',
    a: toMathValue(aVal),
    b: toMathValue(bVal),
    c: toMathValue(cVal),
    h: toMathValue(hVal),
    bPrime: toMathValue(bPrimeVal),
    cPrime: toMathValue(cPrimeVal),
    angleB: toMathValue(angleBVal),
    angleC: toMathValue(angleCVal),
    area: toMathValue(0.5 * bVal * cVal),
    perimeter: toMathValue(aVal + bVal + cVal),
  });
}

/**
 * Solves all right-triangle metric relations ("Hệ thức lượng trong tam giác vuông"):
 * `a^2 = b^2 + c^2`, `b^2 = a*b'`, `c^2 = a*c'`, `h^2 = b'*c'`, `a*h = b*c`, `1/h^2 = 1/b^2 + 1/c^2`,
 * plus acute angles `angleB, angleC`, `area`, and `perimeter`.
 * Accepts either a right `TriangleEntity` or any sufficient set of parameters in `RightTriangleInput`.
 */
export function solveRightTriangle(input: TriangleEntity | RightTriangleInput): RightTriangleMetrics {
  const op = 'solveRightTriangle';
  if (isEntityKind<TriangleEntity>(input, 'triangle')) {
    return solveRightTriangleFromEntity(input, DEFAULT_TOLERANCE, op);
  }
  assertPlainObject(input, op);
  rejectUnknownKeys(
    input,
    ['a', 'b', 'c', 'h', 'bPrime', 'cPrime', 'angleB', 'angleC', 'triangle', 'tolerance'],
    op,
  );
  const tol = validateTolerance(input.tolerance, op);
  if (input.triangle !== undefined) {
    validateEntityKind(input.triangle, ['triangle'], op);
    return solveRightTriangleFromEntity(input.triangle, tol, op);
  }

  const posOpt = (v: number | undefined, name: string): number | undefined => {
    if (v === undefined) return undefined;
    const x = validateFinite(v, op, name);
    if (x <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, `${name} must be > 0.`, { [name]: x });
    }
    return x;
  };
  const angOpt = (v: number | undefined, name: string): number | undefined => {
    if (v === undefined) return undefined;
    const x = validateFinite(v, op, name);
    if (x <= 0 || x >= Math.PI / 2) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        `${name} must be strictly between 0 and pi/2 radians.`,
        { [name]: x },
      );
    }
    return x;
  };

  const a = posOpt(input.a, 'a');
  const b = posOpt(input.b, 'b');
  const c = posOpt(input.c, 'c');
  const h = posOpt(input.h, 'h');
  const bP = posOpt(input.bPrime, 'bPrime');
  const cP = posOpt(input.cPrime, 'cPrime');
  const angB = angOpt(input.angleB, 'angleB');
  const angC = angOpt(input.angleC, 'angleC');

  let aVal: number;
  let bVal: number;
  let cVal: number;

  const angleTarget = angB ?? (angC !== undefined ? Math.PI / 2 - angC : undefined);

  if (b !== undefined && c !== undefined) {
    bVal = b;
    cVal = c;
    aVal = Math.hypot(b, c);
  } else if (a !== undefined && b !== undefined) {
    if (a <= b + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Hypotenuse a must be > leg b.');
    }
    aVal = a;
    bVal = b;
    cVal = Math.sqrt(Math.max(0, a * a - b * b));
  } else if (a !== undefined && c !== undefined) {
    if (a <= c + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Hypotenuse a must be > leg c.');
    }
    aVal = a;
    cVal = c;
    bVal = Math.sqrt(Math.max(0, a * a - c * c));
  } else if (bP !== undefined && cP !== undefined) {
    aVal = bP + cP;
    bVal = Math.sqrt(aVal * bP);
    cVal = Math.sqrt(aVal * cP);
  } else if (a !== undefined && bP !== undefined) {
    if (a <= bP + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Hypotenuse a must be > projection bPrime.');
    }
    aVal = a;
    bVal = Math.sqrt(a * bP);
    cVal = Math.sqrt(a * (a - bP));
  } else if (a !== undefined && cP !== undefined) {
    if (a <= cP + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Hypotenuse a must be > projection cPrime.');
    }
    aVal = a;
    cVal = Math.sqrt(a * cP);
    bVal = Math.sqrt(a * (a - cP));
  } else if (b !== undefined && bP !== undefined) {
    if (b <= bP + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Leg b must be > projection bPrime.');
    }
    aVal = (b * b) / bP;
    bVal = b;
    cVal = Math.sqrt(Math.max(0, aVal * aVal - b * b));
  } else if (c !== undefined && cP !== undefined) {
    if (c <= cP + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Leg c must be > projection cPrime.');
    }
    aVal = (c * c) / cP;
    cVal = c;
    bVal = Math.sqrt(Math.max(0, aVal * aVal - c * c));
  } else if (b !== undefined && cP !== undefined) {
    const bp = (-cP + Math.sqrt(cP * cP + 4 * b * b)) / 2;
    aVal = bp + cP;
    bVal = b;
    cVal = Math.sqrt(aVal * cP);
  } else if (c !== undefined && bP !== undefined) {
    const cp = (-bP + Math.sqrt(bP * bP + 4 * c * c)) / 2;
    aVal = bP + cp;
    cVal = c;
    bVal = Math.sqrt(aVal * bP);
  } else if (b !== undefined && h !== undefined) {
    if (b <= h + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Leg b must be > altitude h.');
    }
    const bp = Math.sqrt(Math.max(0, b * b - h * h));
    aVal = (b * b) / bp;
    bVal = b;
    cVal = Math.sqrt(Math.max(0, aVal * aVal - b * b));
  } else if (c !== undefined && h !== undefined) {
    if (c <= h + tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Leg c must be > altitude h.');
    }
    const cp = Math.sqrt(Math.max(0, c * c - h * h));
    aVal = (c * c) / cp;
    cVal = c;
    bVal = Math.sqrt(Math.max(0, aVal * aVal - c * c));
  } else if (h !== undefined && bP !== undefined) {
    const cp = (h * h) / bP;
    aVal = bP + cp;
    bVal = Math.sqrt(aVal * bP);
    cVal = Math.sqrt(aVal * cp);
  } else if (h !== undefined && cP !== undefined) {
    const bp = (h * h) / cP;
    aVal = bp + cP;
    bVal = Math.sqrt(aVal * bp);
    cVal = Math.sqrt(aVal * cP);
  } else if (a !== undefined && h !== undefined) {
    if (a < 2 * h - tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'No real right triangle exists with hypotenuse a < 2h.',
        { a, h },
      );
    }
    const disc = Math.sqrt(Math.max(0, a * a - 4 * h * h));
    const bp = (a + disc) / 2;
    const cp = (a - disc) / 2;
    aVal = a;
    bVal = Math.sqrt(a * bp);
    cVal = Math.sqrt(a * cp);
  } else if (angleTarget !== undefined) {
    const sinB = Math.sin(angleTarget);
    const cosB = Math.cos(angleTarget);
    if (a !== undefined) {
      aVal = a;
      bVal = a * sinB;
      cVal = a * cosB;
    } else if (b !== undefined) {
      bVal = b;
      aVal = b / sinB;
      cVal = (b * cosB) / sinB;
    } else if (c !== undefined) {
      cVal = c;
      aVal = c / cosB;
      bVal = (c * sinB) / cosB;
    } else if (h !== undefined) {
      bVal = h / cosB;
      cVal = h / sinB;
      aVal = Math.hypot(bVal, cVal);
    } else if (bP !== undefined) {
      bVal = bP / sinB;
      aVal = bVal / sinB;
      cVal = aVal * cosB;
    } else if (cP !== undefined) {
      cVal = cP / cosB;
      aVal = cVal / cosB;
      bVal = aVal * sinB;
    } else {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'An angle alone is insufficient; provide at least one length parameter.',
      );
    }
  } else {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'Provide at least 2 independent parameters (or a right TriangleEntity) to solve the right triangle.',
    );
  }

  const hVal = (bVal * cVal) / aVal;
  const bPrimeVal = (bVal * bVal) / aVal;
  const cPrimeVal = (cVal * cVal) / aVal;
  const angleBVal = Math.atan2(bVal, cVal);
  const angleCVal = Math.atan2(cVal, bVal);

  const checkMatch = (given: number | undefined, computed: number, label: string): void => {
    if (given !== undefined && Math.abs(given - computed) > tol * Math.max(1, computed)) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        `Provided ${label}=${given} conflicts with computed ${label}=${computed}.`,
        { reason: 'contradictory-parameters', field: label, given, computed },
      );
    }
  };
  checkMatch(a, aVal, 'a');
  checkMatch(b, bVal, 'b');
  checkMatch(c, cVal, 'c');
  checkMatch(h, hVal, 'h');
  checkMatch(bP, bPrimeVal, 'bPrime');
  checkMatch(cP, cPrimeVal, 'cPrime');
  checkMatch(angB, angleBVal, 'angleB');
  checkMatch(angC, angleCVal, 'angleC');

  return deepFreeze({
    kind: 'right-triangle-metrics',
    a: toMathValue(aVal),
    b: toMathValue(bVal),
    c: toMathValue(cVal),
    h: toMathValue(hVal),
    bPrime: toMathValue(bPrimeVal),
    cPrime: toMathValue(cPrimeVal),
    angleB: toMathValue(angleBVal),
    angleC: toMathValue(angleCVal),
    area: toMathValue(0.5 * bVal * cVal),
    perimeter: toMathValue(aVal + bVal + cVal),
  });
}

/**
 * Computes metrics of a regular `n`-gon (`n >= 3`) given one of `{ side, circumradius, inradius }`:
 * `sideLength`, `circumradius`, `inradius`, `perimeter`, `area`, `interiorAngle`, `exteriorAngle`.
 */
export function computeRegularPolygon(
  sides: number,
  spec: RegularPolygonSpec,
): RegularPolygonMetrics {
  const op = 'computeRegularPolygon';
  const nRaw = validateFinite(sides, op, 'sides');
  const n = Math.floor(nRaw);
  if (n !== nRaw || n < 3) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'sides must be an integer >= 3.', { sides });
  }
  assertPlainObject(spec, op);
  rejectUnknownKeys(spec, ['side', 'circumradius', 'inradius'], op);

  const countSpecified =
    (spec.side !== undefined ? 1 : 0) +
    (spec.circumradius !== undefined ? 1 : 0) +
    (spec.inradius !== undefined ? 1 : 0);
  if (countSpecified === 0) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'Specify one of "side", "circumradius", or "inradius".',
    );
  }
  if (countSpecified > 1) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      'Specify exactly one of "side", "circumradius", or "inradius".',
    );
  }

  const halfCentral = Math.PI / n;
  const sinH = Math.sin(halfCentral);
  const cosH = Math.cos(halfCentral);
  const tanH = Math.tan(halfCentral);

  let sideLength: number;
  if (spec.side !== undefined) {
    sideLength = validateFinite(spec.side, op, 'side');
    if (sideLength <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'side must be > 0.');
    }
  } else if (spec.circumradius !== undefined) {
    const R = validateFinite(spec.circumradius, op, 'circumradius');
    if (R <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'circumradius must be > 0.');
    }
    sideLength = 2 * R * sinH;
  } else {
    const r = validateFinite(spec.inradius, op, 'inradius');
    if (r <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'inradius must be > 0.');
    }
    sideLength = 2 * r * tanH;
  }

  const circumradius = sideLength / (2 * sinH);
  const inradius = circumradius * cosH;
  const perimeter = n * sideLength;
  const area = 0.5 * perimeter * inradius;
  const exteriorAngle = (2 * Math.PI) / n;
  const interiorAngle = Math.PI - exteriorAngle;

  return deepFreeze({
    kind: 'regular-polygon-metrics',
    sides: n,
    sideLength: toMathValue(sideLength),
    circumradius: toMathValue(circumradius),
    inradius: toMathValue(inradius),
    perimeter: toMathValue(perimeter),
    area: toMathValue(area),
    interiorAngle: toMathValue(interiorAngle),
    exteriorAngle: toMathValue(exteriorAngle),
  });
}

/**
 * Computes area, perimeter, and auxiliary dimensions of classic THCS special quadrilaterals:
 * `'square'`, `'rectangle'`, `'parallelogram'`, `'rhombus'`, `'trapezoid'`.
 */
export function computeQuadrilateralMetrics(
  kind: SpecialQuadrilateralKind,
  spec: SpecialQuadrilateralSpec,
): QuadrilateralMetrics {
  const op = 'computeQuadrilateralMetrics';
  assertPlainObject(spec, op);
  rejectUnknownKeys(
    spec,
    [
      'side',
      'diagonal',
      'width',
      'height',
      'length',
      'base',
      'a',
      'b',
      'angle',
      'd1',
      'd2',
      'base1',
      'base2',
      'leg1',
      'leg2',
      'isosceles',
      'tolerance',
    ],
    op,
  );
  const tol = validateTolerance(spec.tolerance, op);
  const pos = (v: number | undefined, name: string): number | undefined => {
    if (v === undefined) return undefined;
    const x = validateFinite(v, op, name);
    if (x <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, `${name} must be > 0.`);
    }
    return x;
  };
  const undefVal = (): MathValue => toMathValue(NaN, undefined, 'undefined');

  switch (kind) {
    case 'square': {
      const sIn = pos(spec.side, 'side');
      const dIn = pos(spec.diagonal, 'diagonal');
      let s: number;
      if (sIn !== undefined) {
        s = sIn;
        if (dIn !== undefined && Math.abs(dIn - s * Math.SQRT2) > tol * Math.max(1, dIn)) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Conflicting square side and diagonal.');
        }
      } else if (dIn !== undefined) {
        s = dIn / Math.SQRT2;
      } else {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Square requires "side" or "diagonal".');
      }
      return deepFreeze({
        kind: 'quadrilateral-metrics',
        shape: 'square',
        area: toMathValue(s * s),
        perimeter: toMathValue(4 * s),
        diagonal: toMathValue(s * Math.SQRT2),
        side: toMathValue(s),
      });
    }
    case 'rectangle': {
      const wIn = pos(spec.width ?? spec.a, 'width');
      const hIn = pos(spec.height ?? spec.length ?? spec.b, 'height');
      const dIn = pos(spec.diagonal, 'diagonal');
      let w: number;
      let h: number;
      if (wIn !== undefined && hIn !== undefined) {
        w = wIn;
        h = hIn;
        if (dIn !== undefined && Math.abs(dIn - Math.hypot(w, h)) > tol * Math.max(1, dIn)) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Conflicting rectangle sides and diagonal.');
        }
      } else if (dIn !== undefined && (wIn !== undefined || hIn !== undefined)) {
        const known = (wIn ?? hIn)!;
        if (dIn <= known + tol) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Rectangle diagonal must exceed side.');
        }
        const other = Math.sqrt(Math.max(0, dIn * dIn - known * known));
        w = wIn ?? other;
        h = hIn ?? other;
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Rectangle requires (width, height/length) or one side with diagonal.',
        );
      }
      return deepFreeze({
        kind: 'quadrilateral-metrics',
        shape: 'rectangle',
        area: toMathValue(w * h),
        perimeter: toMathValue(2 * (w + h)),
        diagonal: toMathValue(Math.hypot(w, h)),
      });
    }
    case 'parallelogram': {
      const base = pos(spec.base ?? spec.a, 'base');
      const side = pos(spec.side ?? spec.b, 'side');
      const hIn = pos(spec.height, 'height');
      const ang = pos(spec.angle, 'angle');
      if (ang !== undefined && ang >= Math.PI) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'angle must be in (0, pi).');
      }
      if (base === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Parallelogram requires "base" (or "a").');
      }
      let h: number;
      let sideResolved: number | undefined = side;
      if (hIn !== undefined) {
        h = hIn;
        if (sideResolved !== undefined && h > sideResolved + tol) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Parallelogram height cannot exceed side.');
        }
        if (sideResolved === undefined && ang !== undefined) {
          sideResolved = h / Math.sin(ang);
        }
      } else if (sideResolved !== undefined && ang !== undefined) {
        h = sideResolved * Math.sin(ang);
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Parallelogram requires (base, height) or (base, side, angle).',
        );
      }
      return deepFreeze({
        kind: 'quadrilateral-metrics',
        shape: 'parallelogram',
        area: toMathValue(base * h),
        perimeter: sideResolved !== undefined ? toMathValue(2 * (base + sideResolved)) : undefVal(),
        height: toMathValue(h),
        ...(sideResolved !== undefined ? { side: toMathValue(sideResolved) } : {}),
      });
    }
    case 'rhombus': {
      const d1 = pos(spec.d1, 'd1');
      const d2 = pos(spec.d2, 'd2');
      const sIn = pos(spec.side, 'side');
      const hIn = pos(spec.height, 'height');
      const ang = pos(spec.angle, 'angle');
      if (ang !== undefined && ang >= Math.PI) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'angle must be in (0, pi).');
      }
      let area: number;
      let side: number;
      if (d1 !== undefined && d2 !== undefined) {
        area = 0.5 * d1 * d2;
        side = Math.hypot(d1 / 2, d2 / 2);
      } else if (sIn !== undefined && ang !== undefined) {
        side = sIn;
        area = side * side * Math.sin(ang);
      } else if (sIn !== undefined && hIn !== undefined) {
        if (hIn > sIn + tol) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Rhombus height cannot exceed side.');
        }
        side = sIn;
        area = side * hIn;
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Rhombus requires (d1, d2), (side, angle), or (side, height).',
        );
      }
      return deepFreeze({
        kind: 'quadrilateral-metrics',
        shape: 'rhombus',
        area: toMathValue(area),
        perimeter: toMathValue(4 * side),
        side: toMathValue(side),
        height: toMathValue(area / side),
      });
    }
    case 'trapezoid': {
      const b1 = pos(spec.base1 ?? spec.a, 'base1');
      const b2 = pos(spec.base2 ?? spec.b, 'base2');
      const h = pos(spec.height, 'height');
      if (b1 === undefined || b2 === undefined || h === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Trapezoid requires base1, base2, and height.',
        );
      }
      const leg1 = pos(spec.leg1, 'leg1');
      const leg2 = pos(spec.leg2, 'leg2');
      if (leg1 !== undefined && leg1 < h - tol) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'leg1 cannot be less than height.');
      }
      if (leg2 !== undefined && leg2 < h - tol) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'leg2 cannot be less than height.');
      }
      const midsegment = 0.5 * (b1 + b2);
      const area = midsegment * h;
      let perimeter: MathValue;
      if (spec.isosceles) {
        const leg = Math.hypot(0.5 * Math.abs(b1 - b2), h);
        perimeter = toMathValue(b1 + b2 + 2 * leg);
      } else if (leg1 !== undefined && leg2 !== undefined) {
        perimeter = toMathValue(b1 + b2 + leg1 + leg2);
      } else {
        perimeter = undefVal();
      }
      return deepFreeze({
        kind: 'quadrilateral-metrics',
        shape: 'trapezoid',
        area: toMathValue(area),
        perimeter,
        midsegment: toMathValue(midsegment),
        height: toMathValue(h),
      });
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported quadrilateral kind "${String(kind)}".`,
      );
  }
}

// ============================================================================
// 3a-THPT: Analytics, Conics, 3D Vector Algebra, Solids & Extrema
// ============================================================================

function computeEllipsePerimeterAGM(semiA: number, semiB: number): number {
  const aOrig = Math.max(semiA, semiB);
  const bOrig = Math.min(semiA, semiB);
  if (Math.abs(aOrig - bOrig) <= 1e-14 * aOrig) {
    return 2 * Math.PI * aOrig;
  }
  let a = aOrig;
  let b = bOrig;
  let sum = 0.5 * (aOrig * aOrig - bOrig * bOrig);
  let pow2 = 1;
  for (let i = 0; i < 32 && Math.abs(a - b) > 1e-15 * a; i += 1) {
    const nextA = 0.5 * (a + b);
    const nextB = Math.sqrt(a * b);
    const c = 0.5 * (a - b);
    sum += pow2 * c * c;
    pow2 *= 2;
    a = nextA;
    b = nextB;
  }
  return ((2 * Math.PI) / a) * (aOrig * aOrig - sum);
}

function extractVec3(input: VectorInput, op: string, label: string): readonly [number, number, number] {
  if (Array.isArray(input)) {
    if (input.length !== 2 && input.length !== 3) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        `${label} vector tuple must have 2 or 3 components.`,
      );
    }
    const x = validateFinite(input[0], op, `${label}[0]`);
    const y = validateFinite(input[1], op, `${label}[1]`);
    const z = input.length >= 3 && input[2] !== undefined ? validateFinite(input[2], op, `${label}[2]`) : 0;
    return [x, y, z] as const;
  }
  validateEntityKind(input, ['vector'], op);
  const v = input as VectorEntity;
  return [
    validateFinite(v.dx, op, `${label}.dx`),
    validateFinite(v.dy, op, `${label}.dy`),
    v.dz !== undefined ? validateFinite(v.dz, op, `${label}.dz`) : 0,
  ] as const;
}

/**
 * Dot product `u . v` of two 2D or 3D vectors (`VectorEntity` or `[x, y]` / `[x, y, z]`).
 */
export function computeDotProduct(u: VectorInput, v: VectorInput): MathValue {
  const op = 'computeDotProduct';
  const vu = extractVec3(u, op, 'u');
  const vv = extractVec3(v, op, 'v');
  return toMathValue(dot3(vu, vv));
}

export interface CrossProductOptions {
  readonly id?: Identifier | undefined;
  readonly origin?: PointInput | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

/**
 * Cross product `[u, v]` = `u x v` returning a 3D `VectorEntity`.
 */
export function computeCrossProduct(
  u: VectorInput,
  v: VectorInput,
  options: CrossProductOptions = {},
): VectorEntity {
  const op = 'computeCrossProduct';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['id', 'origin', 'meta'], op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);
  const vu = extractVec3(u, op, 'u');
  const vv = extractVec3(v, op, 'v');
  const c = cross3(vu, vv);
  const defaultId =
    !Array.isArray(u) && !Array.isArray(v)
      ? `${(u as VectorEntity).id}_cross_${(v as VectorEntity).id}`
      : 'cross';
  const validId = validateId(options.id ?? defaultId, op);
  return createVector(validId, c[0], c[1], c[2], {
    ...(options.origin !== undefined ? { origin: options.origin } : {}),
    ...(metaOpts?.meta !== undefined ? { meta: metaOpts.meta } : {}),
  });
}

/**
 * Scalar triple product `[u, v] . w` in 3D space.
 */
export function computeTripleProduct(u: VectorInput, v: VectorInput, w: VectorInput): MathValue {
  const op = 'computeTripleProduct';
  const vu = extractVec3(u, op, 'u');
  const vv = extractVec3(v, op, 'v');
  const vw = extractVec3(w, op, 'w');
  return toMathValue(dot3(cross3(vu, vv), vw));
}

/**
 * Volume of tetrahedron `ABCD` in `Oxyz`: `V = (1 / 6) * |([AB, AC] . AD)|` (or signed when `options.signed = true`).
 */
export function computeTetrahedronVolume(
  a: PointInput,
  b: PointInput,
  c: PointInput,
  d: PointInput,
  options: { readonly signed?: boolean | undefined } = {},
): MathValue {
  const op = 'computeTetrahedronVolume';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['signed'], op);
  const pA = asPoint(a, op, 'a');
  const pB = asPoint(b, op, 'b');
  const pC = asPoint(c, op, 'c');
  const pD = asPoint(d, op, 'd');
  const ab: readonly [number, number, number] = [pB.x - pA.x, pB.y - pA.y, (pB.z ?? 0) - (pA.z ?? 0)];
  const ac: readonly [number, number, number] = [pC.x - pA.x, pC.y - pA.y, (pC.z ?? 0) - (pA.z ?? 0)];
  const ad: readonly [number, number, number] = [pD.x - pA.x, pD.y - pA.y, (pD.z ?? 0) - (pA.z ?? 0)];
  const raw = dot3(cross3(ab, ac), ad) / 6;
  return toMathValue(options.signed ? (Object.is(raw, -0) ? 0 : raw) : Math.abs(raw));
}

/**
 * Volume of a parallelepiped determined either by 3 coterminous edge vectors `(u, v, w)`
 * or by 4 vertices `(A, B, C, D)` representing edges `AB, AC, AD`.
 */
export function computeParallelepipedVolume(u: VectorInput, v: VectorInput, w: VectorInput): MathValue;
export function computeParallelepipedVolume(
  a: PointInput,
  b: PointInput,
  c: PointInput,
  d: PointInput,
): MathValue;
export function computeParallelepipedVolume(
  aOrU: PointInput | VectorInput,
  bOrV: PointInput | VectorInput,
  cOrW: PointInput | VectorInput,
  d?: PointInput,
): MathValue {
  const op = 'computeParallelepipedVolume';
  if (d !== undefined) {
    const pA = asPoint(aOrU as PointInput, op, 'a');
    const pB = asPoint(bOrV as PointInput, op, 'b');
    const pC = asPoint(cOrW as PointInput, op, 'c');
    const pD = asPoint(d, op, 'd');
    const ab: readonly [number, number, number] = [pB.x - pA.x, pB.y - pA.y, (pB.z ?? 0) - (pA.z ?? 0)];
    const ac: readonly [number, number, number] = [pC.x - pA.x, pC.y - pA.y, (pC.z ?? 0) - (pA.z ?? 0)];
    const ad: readonly [number, number, number] = [pD.x - pA.x, pD.y - pA.y, (pD.z ?? 0) - (pA.z ?? 0)];
    return toMathValue(Math.abs(dot3(cross3(ab, ac), ad)));
  }
  const vu = extractVec3(aOrU as VectorInput, op, 'u');
  const vv = extractVec3(bOrV as VectorInput, op, 'v');
  const vw = extractVec3(cOrW as VectorInput, op, 'w');
  return toMathValue(Math.abs(dot3(cross3(vu, vv), vw)));
}

/**
 * Radius `r = sqrt(R^2 - d(I, P)^2)` of the intersection circle between a sphere and a plane.
 * Returns `0` when tangent; throws `COMPUTATION_FAILED` if disjoint.
 */
export function computeSphereSectionRadius(
  sphere: SphereEntity,
  plane: PlaneEntity,
  options: ChordLengthLineOptions = {},
): MathValue {
  const op = 'computeSphereSectionRadius';
  validateEntityKind(sphere, ['sphere'], op);
  validateEntityKind(plane, ['plane'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance'], op);
  const tol = validateTolerance(options.tolerance, op);
  const dist = computeDistance(sphere.center, plane).value ?? Infinity;
  const R = sphere.radius;
  if (dist > R + tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Plane does not intersect the sphere.',
      { reason: 'disjoint-sphere-plane', distance: dist, radius: R },
    );
  }
  if (Math.abs(dist - R) <= tol) {
    return toMathValue(0);
  }
  return toMathValue(Math.sqrt(Math.max(0, R * R - dist * dist)));
}

export interface FocalRadiiOptions {
  readonly requireOnConic?: boolean | undefined;
  readonly tolerance?: number | undefined;
}

/**
 * Focal radii (`MF_1`, `MF_2` for ellipse/hyperbola, or `MF` for parabola) from `point` to foci of `conic`.
 */
export function computeFocalRadii(
  conic: ConicEntity,
  point: PointInput,
  options: FocalRadiiOptions = {},
): readonly MathValue[] {
  const op = 'computeFocalRadii';
  validateEntityKind(conic, ['conic'], op);
  const P = asPoint(point, op, 'point');
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['requireOnConic', 'tolerance'], op);
  const tol = validateTolerance(options.tolerance, op);

  if (options.requireOnConic) {
    const dec = decomposeConic(conic, tol, op);
    const cos = Math.cos(dec.angle);
    const sin = Math.sin(dec.angle);
    const dx = P.x - dec.cx;
    const dy = P.y - dec.cy;
    const u = dx * cos + dy * sin;
    const v = -dx * sin + dy * cos;
    let onConic = false;
    if (dec.kind === 'ellipse') {
      const tolNorm = tol / Math.min(dec.a, dec.b);
      onConic = Math.abs((u / dec.a) ** 2 + (v / dec.b) ** 2 - 1) <= tolNorm;
    } else if (dec.kind === 'hyperbola') {
      const tolNorm = tol / Math.min(dec.a, dec.b);
      onConic = Math.abs((u / dec.a) ** 2 - (v / dec.b) ** 2 - 1) <= tolNorm;
    } else {
      const scale = Math.max(1, 4 * Math.abs(dec.f));
      onConic = Math.abs(v * v - 4 * dec.f * u) <= tol * scale;
    }
    if (!onConic) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Point does not lie on the conic within tolerance.',
        { reason: 'point-not-on-conic' },
      );
    }
  }

  const foci = computeConicFoci(conic, { tolerance: tol });
  return Object.freeze(foci.map((f) => computeDistance(P, f)));
}

/**
 * Computes lateral area, total surface area, volume, and derived dimensions for THPT 3D solids:
 * `'cone'`, `'cylinder'`, `'frustum'`, `'sphere'`, `'cube'`, `'cuboid'`, `'prism'`, `'pyramid'`, `'tetrahedron'`.
 */
export function computeSolidMetrics(kind: SolidKind, spec: SolidSpec): SolidMetrics {
  const op = 'computeSolidMetrics';
  assertPlainObject(spec, op);
  rejectUnknownKeys(
    spec,
    [
      'radius',
      'diameter',
      'radius1',
      'radius2',
      'r1',
      'r2',
      'height',
      'slantHeight',
      'apexAngle',
      'halfAngle',
      'side',
      'a',
      'b',
      'c',
      'length',
      'width',
      'diagonal',
      'volume',
      'surfaceArea',
      'totalArea',
      'lateralArea',
      'baseArea',
      'basePerimeter',
      'basePoints',
      'topOffset',
      'apex',
      'vertices',
      'tolerance',
    ],
    op,
  );
  const tol = validateTolerance(spec.tolerance, op);
  const pos = (v: number | undefined, name: string): number | undefined => {
    if (v === undefined) return undefined;
    const x = validateFinite(v, op, name);
    if (x <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, `${name} must be > 0.`, { [name]: x });
    }
    return x;
  };
  const nonNeg = (v: number | undefined, name: string): number | undefined => {
    if (v === undefined) return undefined;
    const x = validateFinite(v, op, name);
    if (x < 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, `${name} must be >= 0.`, { [name]: x });
    }
    return x;
  };
  const checkConflict = (given: number | undefined, computed: number, name: string): void => {
    if (given !== undefined && Math.abs(given - computed) > tol * Math.max(1, computed)) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        `Provided ${name}=${given} conflicts with computed ${name}=${computed}.`,
        { reason: 'contradictory-parameters', field: name, given, computed },
      );
    }
  };

  switch (kind) {
    case 'cone': {
      const rFromD = pos(spec.diameter, 'diameter');
      const rIn = pos(spec.radius, 'radius') ?? (rFromD !== undefined ? rFromD / 2 : undefined);
      const hIn = pos(spec.height, 'height');
      const lIn = pos(spec.slantHeight, 'slantHeight');
      const halfAng =
        pos(spec.halfAngle, 'halfAngle') ??
        (spec.apexAngle !== undefined ? pos(spec.apexAngle, 'apexAngle')! / 2 : undefined);
      if (halfAng !== undefined && halfAng >= Math.PI / 2) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Cone halfAngle must be in (0, pi/2).');
      }

      let r: number;
      let h: number;
      let l: number;
      if (rIn !== undefined && hIn !== undefined) {
        r = rIn;
        h = hIn;
        l = Math.hypot(r, h);
      } else if (rIn !== undefined && lIn !== undefined) {
        if (lIn <= rIn + tol) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Cone slantHeight must be > radius.');
        }
        r = rIn;
        l = lIn;
        h = Math.sqrt(Math.max(0, l * l - r * r));
      } else if (hIn !== undefined && lIn !== undefined) {
        if (lIn <= hIn + tol) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Cone slantHeight must be > height.');
        }
        h = hIn;
        l = lIn;
        r = Math.sqrt(Math.max(0, l * l - h * h));
      } else if (halfAng !== undefined && (rIn !== undefined || hIn !== undefined || lIn !== undefined)) {
        const s = Math.sin(halfAng);
        const c = Math.cos(halfAng);
        const t = Math.tan(halfAng);
        if (lIn !== undefined) {
          l = lIn;
          r = l * s;
          h = l * c;
        } else if (rIn !== undefined) {
          r = rIn;
          h = r / t;
          l = r / s;
        } else {
          h = hIn!;
          r = h * t;
          l = h / c;
        }
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Cone requires at least 2 independent parameters among radius/diameter, height, slantHeight, apexAngle/halfAngle.',
        );
      }
      checkConflict(rIn, r, 'radius');
      checkConflict(hIn, h, 'height');
      checkConflict(lIn, l, 'slantHeight');

      const baseArea = Math.PI * r * r;
      const lateralArea = Math.PI * r * l;
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'cone',
        radius: toMathValue(r),
        height: toMathValue(h),
        slantHeight: toMathValue(l),
        baseArea: toMathValue(baseArea),
        lateralArea: toMathValue(lateralArea),
        totalArea: toMathValue(lateralArea + baseArea),
        volume: toMathValue((baseArea * h) / 3),
      });
    }
    case 'cylinder': {
      const rFromD = pos(spec.diameter, 'diameter');
      const r = pos(spec.radius, 'radius') ?? (rFromD !== undefined ? rFromD / 2 : undefined);
      const h = pos(spec.height, 'height');
      if (r === undefined || h === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Cylinder requires radius (or diameter) and height.',
        );
      }
      const baseArea = Math.PI * r * r;
      const lateralArea = 2 * Math.PI * r * h;
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'cylinder',
        radius: toMathValue(r),
        height: toMathValue(h),
        baseArea: toMathValue(baseArea),
        lateralArea: toMathValue(lateralArea),
        totalArea: toMathValue(lateralArea + 2 * baseArea),
        volume: toMathValue(baseArea * h),
      });
    }
    case 'frustum': {
      const r1 = pos(spec.radius1 ?? spec.r1 ?? spec.radius, 'radius1');
      const r2 = nonNeg(spec.radius2 ?? spec.r2, 'radius2');
      if (r1 === undefined || r2 === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Frustum requires radius1 (or r1) and radius2 (or r2).',
        );
      }
      const hIn = pos(spec.height, 'height');
      const lIn = pos(spec.slantHeight, 'slantHeight');
      let h: number;
      let l: number;
      if (hIn !== undefined) {
        h = hIn;
        l = Math.hypot(Math.abs(r1 - r2), h);
        checkConflict(lIn, l, 'slantHeight');
      } else if (lIn !== undefined) {
        if (lIn <= Math.abs(r1 - r2) + tol) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Frustum slantHeight must exceed |r1 - r2|.',
          );
        }
        l = lIn;
        h = Math.sqrt(Math.max(0, l * l - (r1 - r2) * (r1 - r2)));
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Frustum requires height or slantHeight.',
        );
      }
      const baseArea = Math.PI * r1 * r1;
      const topArea = Math.PI * r2 * r2;
      const lateralArea = Math.PI * (r1 + r2) * l;
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'frustum',
        radius: toMathValue(r1),
        radius2: toMathValue(r2),
        height: toMathValue(h),
        slantHeight: toMathValue(l),
        baseArea: toMathValue(baseArea),
        topArea: toMathValue(topArea),
        lateralArea: toMathValue(lateralArea),
        totalArea: toMathValue(lateralArea + baseArea + topArea),
        volume: toMathValue(((Math.PI * h) / 3) * (r1 * r1 + r1 * r2 + r2 * r2)),
      });
    }
    case 'sphere': {
      const rFromD = pos(spec.diameter, 'diameter');
      const rIn = pos(spec.radius, 'radius') ?? (rFromD !== undefined ? rFromD / 2 : undefined);
      const areaIn = pos(spec.surfaceArea ?? spec.totalArea, 'surfaceArea');
      const volIn = pos(spec.volume, 'volume');
      let r: number;
      if (rIn !== undefined) {
        r = rIn;
      } else if (areaIn !== undefined) {
        r = Math.sqrt(areaIn / (4 * Math.PI));
      } else if (volIn !== undefined) {
        r = Math.cbrt((3 * volIn) / (4 * Math.PI));
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Sphere requires radius, diameter, surfaceArea, or volume.',
        );
      }
      checkConflict(areaIn, 4 * Math.PI * r * r, 'surfaceArea');
      checkConflict(volIn, (4 / 3) * Math.PI * r * r * r, 'volume');
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'sphere',
        radius: toMathValue(r),
        totalArea: toMathValue(4 * Math.PI * r * r),
        volume: toMathValue((4 / 3) * Math.PI * r * r * r),
      });
    }
    case 'cube': {
      const sIn = pos(spec.side ?? spec.a, 'side');
      const dIn = pos(spec.diagonal, 'diagonal');
      const aIn = pos(spec.totalArea ?? spec.surfaceArea, 'totalArea');
      const vIn = pos(spec.volume, 'volume');
      let s: number;
      if (sIn !== undefined) {
        s = sIn;
      } else if (dIn !== undefined) {
        s = dIn / Math.sqrt(3);
      } else if (aIn !== undefined) {
        s = Math.sqrt(aIn / 6);
      } else if (vIn !== undefined) {
        s = Math.cbrt(vIn);
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Cube requires side/a, diagonal, totalArea, or volume.',
        );
      }
      checkConflict(dIn, s * Math.sqrt(3), 'diagonal');
      checkConflict(aIn, 6 * s * s, 'totalArea');
      checkConflict(vIn, s * s * s, 'volume');
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'cube',
        height: toMathValue(s),
        baseArea: toMathValue(s * s),
        lateralArea: toMathValue(4 * s * s),
        totalArea: toMathValue(6 * s * s),
        volume: toMathValue(s * s * s),
        diagonal: toMathValue(s * Math.sqrt(3)),
      });
    }
    case 'cuboid': {
      const a = pos(spec.a ?? spec.length, 'a');
      const b = pos(spec.b ?? spec.width, 'b');
      const c = pos(spec.c ?? spec.height, 'c');
      if (a === undefined || b === undefined || c === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Cuboid requires three positive dimensions (a/length, b/width, c/height).',
        );
      }
      const baseArea = a * b;
      const lateralArea = 2 * (a + b) * c;
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'cuboid',
        height: toMathValue(c),
        baseArea: toMathValue(baseArea),
        lateralArea: toMathValue(lateralArea),
        totalArea: toMathValue(lateralArea + 2 * baseArea),
        volume: toMathValue(a * b * c),
        diagonal: toMathValue(Math.hypot(a, b, c)),
      });
    }
    case 'prism': {
      if (spec.basePoints !== undefined) {
        if (!Array.isArray(spec.basePoints) || spec.basePoints.length < 3) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'basePoints requires at least 3 vertices.');
        }
        const pts = spec.basePoints.map((p, i) => asPoint(p, op, `B${i}`));
        const baseArea = computePolygonArea(pts).value ?? 0;
        if (baseArea <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate prism base polygon.');
        }
        if (spec.topOffset !== undefined) {
          const offset = extractVec3(spec.topOffset, op, 'topOffset');
          // Compute base unit normal via summed Newell/fan cross product
          const p0 = pts[0]!;
          let nx = 0;
          let ny = 0;
          let nz = 0;
          for (let i = 1; i < pts.length - 1; i += 1) {
            const p1 = pts[i]!;
            const p2 = pts[i + 1]!;
            const ax = p1.x - p0.x;
            const ay = p1.y - p0.y;
            const az = (p1.z ?? 0) - (p0.z ?? 0);
            const bx = p2.x - p0.x;
            const by = p2.y - p0.y;
            const bz = (p2.z ?? 0) - (p0.z ?? 0);
            const c = cross3([ax, ay, az], [bx, by, bz]);
            nx += c[0];
            ny += c[1];
            nz += c[2];
          }
          const nLen = Math.hypot(nx, ny, nz);
          if (nLen <= EPSILON) {
            throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate prism base normal.');
          }
          const h = Math.abs(dot3(offset, [nx / nLen, ny / nLen, nz / nLen]));
          const faceAreas: number[] = [];
          for (let i = 0; i < pts.length; i += 1) {
            const u = pts[i]!;
            const v = pts[(i + 1) % pts.length]!;
            const edge: readonly [number, number, number] = [v.x - u.x, v.y - u.y, (v.z ?? 0) - (u.z ?? 0)];
            const cr = cross3(edge, offset);
            faceAreas.push(Math.hypot(cr[0], cr[1], cr[2]));
          }
          const lateralArea = kahanSum(faceAreas);
          return deepFreeze({
            kind: 'solid-metrics',
            shape: 'prism',
            height: toMathValue(h),
            baseArea: toMathValue(baseArea),
            lateralArea: toMathValue(lateralArea),
            totalArea: toMathValue(lateralArea + 2 * baseArea),
            volume: toMathValue(baseArea * h),
          });
        }
        const h = pos(spec.height, 'height');
        if (h === undefined) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.MISSING_FIELD,
            op,
            'Prism with basePoints requires height or topOffset.',
          );
        }
        const basePerim = computePolygonPerimeter(pts).value ?? 0;
        const lateralArea = basePerim * h;
        return deepFreeze({
          kind: 'solid-metrics',
          shape: 'prism',
          height: toMathValue(h),
          baseArea: toMathValue(baseArea),
          lateralArea: toMathValue(lateralArea),
          totalArea: toMathValue(lateralArea + 2 * baseArea),
          volume: toMathValue(baseArea * h),
        });
      }
      const baseArea = pos(spec.baseArea, 'baseArea');
      const h = pos(spec.height, 'height');
      if (baseArea === undefined || h === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Prism requires (basePoints, height/topOffset) or (baseArea, height).',
        );
      }
      const basePerim = pos(spec.basePerimeter, 'basePerimeter');
      const lat = pos(spec.lateralArea, 'lateralArea') ?? (basePerim !== undefined ? basePerim * h : undefined);
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'prism',
        height: toMathValue(h),
        baseArea: toMathValue(baseArea),
        ...(lat !== undefined
          ? { lateralArea: toMathValue(lat), totalArea: toMathValue(lat + 2 * baseArea) }
          : {}),
        volume: toMathValue(baseArea * h),
      });
    }
    case 'pyramid': {
      if (spec.basePoints !== undefined && spec.apex !== undefined) {
        if (!Array.isArray(spec.basePoints) || spec.basePoints.length < 3) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'basePoints requires at least 3 vertices.');
        }
        const pts = spec.basePoints.map((p, i) => asPoint(p, op, `B${i}`));
        const S = asPoint(spec.apex, op, 'S');
        const baseArea = computePolygonArea(pts).value ?? 0;
        if (baseArea <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate pyramid base polygon.');
        }
        const p0 = pts[0]!;
        let nx = 0;
        let ny = 0;
        let nz = 0;
        for (let i = 1; i < pts.length - 1; i += 1) {
          const p1 = pts[i]!;
          const p2 = pts[i + 1]!;
          const c = cross3(
            [p1.x - p0.x, p1.y - p0.y, (p1.z ?? 0) - (p0.z ?? 0)],
            [p2.x - p0.x, p2.y - p0.y, (p2.z ?? 0) - (p0.z ?? 0)],
          );
          nx += c[0];
          ny += c[1];
          nz += c[2];
        }
        const nLen = Math.hypot(nx, ny, nz);
        if (nLen <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate pyramid base plane.');
        }
        const h = Math.abs(
          dot3([S.x - p0.x, S.y - p0.y, (S.z ?? 0) - (p0.z ?? 0)], [nx / nLen, ny / nLen, nz / nLen]),
        );
        const faceAreas: number[] = [];
        for (let i = 0; i < pts.length; i += 1) {
          const u = pts[i]!;
          const v = pts[(i + 1) % pts.length]!;
          const su: readonly [number, number, number] = [u.x - S.x, u.y - S.y, (u.z ?? 0) - (S.z ?? 0)];
          const sv: readonly [number, number, number] = [v.x - S.x, v.y - S.y, (v.z ?? 0) - (S.z ?? 0)];
          const cr = cross3(su, sv);
          faceAreas.push(0.5 * Math.hypot(cr[0], cr[1], cr[2]));
        }
        const lateralArea = kahanSum(faceAreas);
        return deepFreeze({
          kind: 'solid-metrics',
          shape: 'pyramid',
          height: toMathValue(h),
          baseArea: toMathValue(baseArea),
          lateralArea: toMathValue(lateralArea),
          totalArea: toMathValue(lateralArea + baseArea),
          volume: toMathValue((baseArea * h) / 3),
        });
      }
      const baseArea = pos(spec.baseArea, 'baseArea');
      const h = pos(spec.height, 'height');
      if (baseArea === undefined || h === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Pyramid requires (basePoints, apex) or (baseArea, height).',
        );
      }
      const lat = pos(spec.lateralArea, 'lateralArea');
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'pyramid',
        height: toMathValue(h),
        baseArea: toMathValue(baseArea),
        ...(lat !== undefined
          ? { lateralArea: toMathValue(lat), totalArea: toMathValue(lat + baseArea) }
          : {}),
        volume: toMathValue((baseArea * h) / 3),
      });
    }
    case 'tetrahedron': {
      if (spec.vertices !== undefined) {
        if (!Array.isArray(spec.vertices) || spec.vertices.length !== 4) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Tetrahedron vertices requires 4 points.');
        }
        const [A, B, C, D] = spec.vertices.map((p, i) => asPoint(p, op, `V${i}`)) as [
          PointEntity,
          PointEntity,
          PointEntity,
          PointEntity,
        ];
        const triArea = (P: PointEntity, Q: PointEntity, R: PointEntity): number => {
          const cr = cross3(
            [Q.x - P.x, Q.y - P.y, (Q.z ?? 0) - (P.z ?? 0)],
            [R.x - P.x, R.y - P.y, (R.z ?? 0) - (P.z ?? 0)],
          );
          return 0.5 * Math.hypot(cr[0], cr[1], cr[2]);
        };
        const baseArea = triArea(A, B, C);
        const latArea = triArea(D, A, B) + triArea(D, B, C) + triArea(D, C, A);
        const volume = computeTetrahedronVolume(A, B, C, D).value ?? 0;
        const h = baseArea > EPSILON ? (3 * volume) / baseArea : 0;
        return deepFreeze({
          kind: 'solid-metrics',
          shape: 'tetrahedron',
          height: toMathValue(h),
          baseArea: toMathValue(baseArea),
          lateralArea: toMathValue(latArea),
          totalArea: toMathValue(baseArea + latArea),
          volume: toMathValue(volume),
        });
      }
      const a = pos(spec.side ?? spec.a, 'side');
      if (a === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'Tetrahedron requires vertices [A, B, C, D] or regular side/a.',
        );
      }
      const baseArea = (a * a * Math.sqrt(3)) / 4;
      const totalArea = a * a * Math.sqrt(3);
      return deepFreeze({
        kind: 'solid-metrics',
        shape: 'tetrahedron',
        height: toMathValue(a * Math.sqrt(2 / 3)),
        baseArea: toMathValue(baseArea),
        lateralArea: toMathValue(totalArea - baseArea),
        totalArea: toMathValue(totalArea),
        volume: toMathValue((a * a * a * Math.SQRT2) / 12),
      });
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported solid kind "${String(kind)}".`,
      );
  }
}

function goldenSection1D(
  fn: (t: number) => number,
  loIn: number,
  hiIn: number,
  mode: 'min' | 'max',
  tol: number,
): { readonly t: number; readonly val: number } {
  const phi = (Math.sqrt(5) - 1) / 2;
  let a = loIn;
  let b = hiIn;
  const evalObj = (t: number): number => (mode === 'min' ? fn(t) : -fn(t));
  let x1 = b - phi * (b - a);
  let x2 = a + phi * (b - a);
  let f1 = evalObj(x1);
  let f2 = evalObj(x2);
  for (let k = 0; k < 64 && b - a > tol; k += 1) {
    if (f1 < f2) {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = b - phi * (b - a);
      f1 = evalObj(x1);
    } else {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = a + phi * (b - a);
      f2 = evalObj(x2);
    }
  }
  const tBest = (a + b) / 2;
  return { t: tBest, val: fn(tBest) };
}

function solveDepressedCubicRealRoots(p: number, q: number): number[] {
  // Solve t^3 + p t + q = 0
  const disc = (q * q) / 4 + (p * p * p) / 27;
  if (disc > 1e-12) {
    const s = Math.sqrt(disc);
    return [Math.cbrt(-q / 2 + s) + Math.cbrt(-q / 2 - s)];
  }
  if (Math.abs(p) <= 1e-14) {
    return [Math.cbrt(-q)];
  }
  const r = 2 * Math.sqrt(-p / 3);
  const cosArg = Math.max(-1, Math.min(1, (3 * q) / (p * r)));
  const phi = Math.acos(cosArg);
  return [
    r * Math.cos(phi / 3),
    r * Math.cos((phi - 2 * Math.PI) / 3),
    r * Math.cos((phi - 4 * Math.PI) / 3),
  ];
}

/**
 * Computes minimum (and maximum on bounded circles, spheres, and ellipses) Euclidean distance
 * from `point` to a `CircleEntity` (2D or 3D), `SphereEntity`, or `ConicEntity`.
 */
export function computeDistanceExtrema(
  point: PointInput,
  target: CircleEntity | SphereEntity | ConicEntity,
  options: IntersectionPointsOptions = {},
): DistanceExtremaResult {
  const op = 'computeDistanceExtrema';
  const P = asPoint(point, op, 'point');
  validateEntityKind(target, ['circle', 'sphere', 'conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'tolerance', 'meta'], op);
  const prefix = options.idPrefix ?? `${P.id}_${target.id}_ext`;
  validateId(`${prefix}_min`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  if (target.kind === 'sphere') {
    const ix = target.center.x;
    const iy = target.center.y;
    const iz = target.center.z ?? 0;
    const pz = P.z ?? 0;
    const dx = P.x - ix;
    const dy = P.y - iy;
    const dz = pz - iz;
    const d = Math.hypot(dx, dy, dz);
    const ux = d > EPSILON ? dx / d : 1;
    const uy = d > EPSILON ? dy / d : 0;
    const uz = d > EPSILON ? dz / d : 0;
    const R = target.radius;
    const closestPoint = createPoint(`${prefix}_min`, ix + R * ux, iy + R * uy, iz + R * uz, metaOpts);
    const farthestPoint = createPoint(`${prefix}_max`, ix - R * ux, iy - R * uy, iz - R * uz, metaOpts);
    return deepFreeze({
      kind: 'distance-extrema',
      minDistance: toMathValue(Math.abs(d - R)),
      closestPoint,
      maxDistance: toMathValue(d + R),
      farthestPoint,
    });
  }

  if (target.kind === 'circle') {
    const cx = target.center.x;
    const cy = target.center.y;
    const cz = target.center.z ?? 0;
    const pz = P.z ?? 0;
    const R = target.radius;
    const is3D = Boolean(target.is3D || target.center.z !== undefined || P.z !== undefined || target.normal);
    const rawNormal: readonly [number, number, number] = target.normal ?? [0, 0, 1];
    const nLen = Math.hypot(rawNormal[0], rawNormal[1], rawNormal[2]) || 1;
    const n: readonly [number, number, number] = [rawNormal[0] / nLen, rawNormal[1] / nLen, rawNormal[2] / nLen];
    const rel: readonly [number, number, number] = [P.x - cx, P.y - cy, pz - cz];
    const dPerp = dot3(rel, n);
    const vPlanar: readonly [number, number, number] = [
      rel[0] - dPerp * n[0],
      rel[1] - dPerp * n[1],
      rel[2] - dPerp * n[2],
    ];
    const rho = Math.hypot(vPlanar[0], vPlanar[1], vPlanar[2]);
    let dir: readonly [number, number, number];
    if (rho > EPSILON) {
      dir = [vPlanar[0] / rho, vPlanar[1] / rho, vPlanar[2] / rho];
    } else {
      const seed: readonly [number, number, number] = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
      const tang = cross3(n, seed);
      const tLen = Math.hypot(tang[0], tang[1], tang[2]) || 1;
      dir = [tang[0] / tLen, tang[1] / tLen, tang[2] / tLen];
    }
    const minDist = Math.hypot(dPerp, rho - R);
    const maxDist = Math.hypot(dPerp, rho + R);
    const closestPoint = is3D
      ? createPoint(`${prefix}_min`, cx + R * dir[0], cy + R * dir[1], cz + R * dir[2], metaOpts)
      : createPoint(`${prefix}_min`, cx + R * dir[0], cy + R * dir[1], metaOpts);
    const farthestPoint = is3D
      ? createPoint(`${prefix}_max`, cx - R * dir[0], cy - R * dir[1], cz - R * dir[2], metaOpts)
      : createPoint(`${prefix}_max`, cx - R * dir[0], cy - R * dir[1], metaOpts);
    return deepFreeze({
      kind: 'distance-extrema',
      minDistance: toMathValue(minDist),
      closestPoint,
      maxDistance: toMathValue(maxDist),
      farthestPoint,
    });
  }

  // Conic in 2D
  const dec = decomposeConic(target, tol, op);
  const cos = Math.cos(dec.angle);
  const sin = Math.sin(dec.angle);
  const dx = P.x - dec.cx;
  const dy = P.y - dec.cy;
  const u0 = dx * cos + dy * sin;
  const v0 = -dx * sin + dy * cos;
  const toWorld = (lu: number, lv: number): readonly [number, number] => [
    dec.cx + lu * cos - lv * sin,
    dec.cy + lu * sin + lv * cos,
  ];
  const refTol = Math.min(1e-11, Math.max(1e-13, tol * 1e-2));

  if (dec.kind === 'ellipse') {
    const distAt = (t: number): number => Math.hypot(dec.a * Math.cos(t) - u0, dec.b * Math.sin(t) - v0);
    const samples = 192;
    const step = (2 * Math.PI) / samples;
    let minIdx = 0;
    let maxIdx = 0;
    let minSample = Infinity;
    let maxSample = -Infinity;
    for (let i = 0; i < samples; i += 1) {
      const t = i * step;
      const d = distAt(t);
      if (d < minSample) {
        minSample = d;
        minIdx = i;
      }
      if (d > maxSample) {
        maxSample = d;
        maxIdx = i;
      }
    }
    const minRes = goldenSection1D(distAt, (minIdx - 1) * step, (minIdx + 1) * step, 'min', refTol);
    const maxRes = goldenSection1D(distAt, (maxIdx - 1) * step, (maxIdx + 1) * step, 'max', refTol);
    const [minX, minY] = toWorld(dec.a * Math.cos(minRes.t), dec.b * Math.sin(minRes.t));
    const [maxX, maxY] = toWorld(dec.a * Math.cos(maxRes.t), dec.b * Math.sin(maxRes.t));
    return deepFreeze({
      kind: 'distance-extrema',
      minDistance: toMathValue(minRes.val),
      closestPoint: createPoint(`${prefix}_min`, minX, minY, metaOpts),
      maxDistance: toMathValue(maxRes.val),
      farthestPoint: createPoint(`${prefix}_max`, maxX, maxY, metaOpts),
    });
  }

  if (dec.kind === 'parabola') {
    const f = dec.f;
    const p = 4 * f * (2 * f - u0);
    const q = -8 * f * f * v0;
    const roots = solveDepressedCubicRealRoots(p, q);
    let bestT = roots[0] ?? 0;
    let bestD = Infinity;
    for (const t of roots) {
      const lu = (t * t) / (4 * f);
      const d = Math.hypot(lu - u0, t - v0);
      if (d < bestD) {
        bestD = d;
        bestT = t;
      }
    }
    const [minX, minY] = toWorld((bestT * bestT) / (4 * f), bestT);
    return deepFreeze({
      kind: 'distance-extrema',
      minDistance: toMathValue(bestD),
      closestPoint: createPoint(`${prefix}_min`, minX, minY, metaOpts),
    });
  }

  // Hyperbola (2 branches: s in [-T, T])
  const T = Math.asinh(Math.max(5, (2 * (Math.abs(u0) + Math.abs(v0) + dec.a)) / dec.b));
  let bestD = Infinity;
  let bestU = dec.a;
  let bestV = 0;
  for (const sign of [1, -1] as const) {
    const distBranch = (s: number): number =>
      Math.hypot(sign * dec.a * Math.cosh(s) - u0, dec.b * Math.sinh(s) - v0);
    const samples = 128;
    const step = (2 * T) / samples;
    let bestIdx = 0;
    let minSample = Infinity;
    for (let i = 0; i <= samples; i += 1) {
      const s = -T + i * step;
      const d = distBranch(s);
      if (d < minSample) {
        minSample = d;
        bestIdx = i;
      }
    }
    const lo = Math.max(-T, -T + (bestIdx - 1) * step);
    const hi = Math.min(T, -T + (bestIdx + 1) * step);
    const res = goldenSection1D(distBranch, lo, hi, 'min', refTol);
    if (res.val < bestD) {
      bestD = res.val;
      bestU = sign * dec.a * Math.cosh(res.t);
      bestV = dec.b * Math.sinh(res.t);
    }
  }
  const [minX, minY] = toWorld(bestU, bestV);
  return deepFreeze({
    kind: 'distance-extrema',
    minDistance: toMathValue(bestD),
    closestPoint: createPoint(`${prefix}_min`, minX, minY, metaOpts),
  });
}

function projectTupleOnTarget(
  pt: readonly [number, number, number],
  target: LineEntity | PlaneEntity,
  op: string,
): readonly [number, number, number] {
  if (target.kind === 'plane') {
    const pl = planeNormalUnit(target, op);
    const s = pl.n[0] * pt[0] + pl.n[1] * pt[1] + pl.n[2] * pt[2] + pl.d;
    return [pt[0] - s * pl.n[0], pt[1] - s * pl.n[1], pt[2] - s * pl.n[2]] as const;
  }
  if (isLine3D(target)) {
    const u = lineDirection3D(target, op);
    const p1z = target.p1.z ?? 0;
    const t = (pt[0] - target.p1.x) * u[0] + (pt[1] - target.p1.y) * u[1] + (pt[2] - p1z) * u[2];
    return [target.p1.x + t * u[0], target.p1.y + t * u[1], p1z + t * u[2]] as const;
  }
  const norm = Math.hypot(target.a, target.b);
  if (norm <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 2D line.');
  }
  const na = target.a / norm;
  const nb = target.b / norm;
  const nc = target.c / norm;
  const s = na * pt[0] + nb * pt[1] + nc;
  return [pt[0] - s * na, pt[1] - s * nb, 0] as const;
}

/**
 * Solves classic THPT extremum problems constrained to a `LineEntity` (2D or 3D) or `PlaneEntity` (`Oxyz`):
 * - `'sum-distances'`: minimize `sum(w_i * |M P_i|)` (e.g. `min(MA + MB)`)
 * - `'diff-distances'`: maximize `||MA| - |MB||` (for 2 points `A, B`)
 * - `'weighted-sq'`: minimize `sum(w_i * |M P_i|^2)`
 * - `'weighted-vector'`: minimize `|sum(w_i * vec(M P_i))|`
 */
export function solveLinePlaneExtrema(
  target: LineEntity | PlaneEntity,
  points: readonly PointInput[],
  options: LinePlaneExtremaOptions = {},
): LinePlaneExtremaResult {
  const op = 'solveLinePlaneExtrema';
  validateEntityKind(target, ['line', 'plane'], op);
  if (!Array.isArray(points) || points.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'points must be a non-empty array.');
  }
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['objective', 'weights', 'id', 'tolerance', 'meta'], op);
  const objective: LinePlaneExtremaObjective = options.objective ?? 'sum-distances';
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);
  const validId = validateId(options.id ?? `${target.id}_ext`, op);

  const pts = points.map((p, i) => asPoint(p, op, `P${i}`));
  const use3D =
    target.kind === 'plane' ||
    (target.kind === 'line' && isLine3D(target)) ||
    pts.some((p) => p.z !== undefined);
  const ptVecs = pts.map((p): readonly [number, number, number] => [p.x, p.y, p.z ?? 0]);

  let weights: number[];
  if (options.weights !== undefined) {
    if (!Array.isArray(options.weights) || options.weights.length !== pts.length) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'weights length must match points length.',
      );
    }
    weights = options.weights.map((w, i) => validateFinite(w, op, `weights[${i}]`));
  } else {
    weights = pts.map(() => 1);
  }

  const makeOutPoint = (coord: readonly [number, number, number]): PointEntity =>
    use3D
      ? createPoint(validId, coord[0], coord[1], coord[2], metaOpts)
      : createPoint(validId, coord[0], coord[1], metaOpts);

  const dist3 = (a: readonly [number, number, number], b: readonly [number, number, number]): number =>
    Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  if (objective === 'weighted-sq' || objective === 'weighted-vector') {
    const W = kahanSum(weights);
    if (objective === 'weighted-sq' && W <= tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'weighted-sq requires positive sum of weights to have a finite minimum.',
        { reason: 'non-positive-weight-sum', weightSum: W },
      );
    }
    let M: readonly [number, number, number];
    if (Math.abs(W) <= tol) {
      // Constant vector sum independent of M for weighted-vector when sum(weights) == 0
      M = projectTupleOnTarget(ptVecs[0]!, target, op);
    } else {
      let gx = 0;
      let gy = 0;
      let gz = 0;
      for (let i = 0; i < ptVecs.length; i += 1) {
        const w = weights[i]!;
        const p = ptVecs[i]!;
        gx += w * p[0];
        gy += w * p[1];
        gz += w * p[2];
      }
      M = projectTupleOnTarget([gx / W, gy / W, gz / W], target, op);
    }
    let val: number;
    if (objective === 'weighted-sq') {
      val = 0;
      for (let i = 0; i < ptVecs.length; i += 1) {
        const d = dist3(M, ptVecs[i]!);
        val += weights[i]! * d * d;
      }
    } else {
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let i = 0; i < ptVecs.length; i += 1) {
        const w = weights[i]!;
        const p = ptVecs[i]!;
        sx += w * (p[0] - M[0]);
        sy += w * (p[1] - M[1]);
        sz += w * (p[2] - M[2]);
      }
      val = Math.hypot(sx, sy, sz);
    }
    return deepFreeze({
      kind: 'line-plane-extrema',
      objective,
      mode: 'min',
      value: toMathValue(val),
      point: makeOutPoint(M),
      weights: Object.freeze([...weights]),
    });
  }

  if (objective === 'diff-distances') {
    if (pts.length !== 2) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'diff-distances requires exactly 2 points [A, B].',
      );
    }
    const A = ptVecs[0]!;
    const B = ptVecs[1]!;

    if (target.kind === 'plane' || (target.kind === 'line' && !isLine3D(target))) {
      // Signed distance function s(P) = dot(n, P) + d
      let n: readonly [number, number, number];
      let dOff: number;
      if (target.kind === 'plane') {
        const pl = planeNormalUnit(target, op);
        n = pl.n;
        dOff = pl.d;
      } else {
        const norm = Math.hypot(target.a, target.b);
        n = [target.a / norm, target.b / norm, 0];
        dOff = target.c / norm;
      }
      const sA = n[0] * A[0] + n[1] * A[1] + n[2] * A[2] + dOff;
      const sB = n[0] * B[0] + n[1] * B[1] + n[2] * B[2] + dOff;
      // Reflect B across target only when A and B are strictly on opposite sides
      const B2: readonly [number, number, number] =
        sA * sB < 0
          ? [B[0] - 2 * sB * n[0], B[1] - 2 * sB * n[1], B[2] - 2 * sB * n[2]]
          : B;
      const sB2 = n[0] * B2[0] + n[1] * B2[1] + n[2] * B2[2] + dOff;
      const denom = sA - sB2;
      if (Math.abs(denom) <= tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Maximum of |MA - MB| is only attained asymptotically (line parallel to target).',
          { reason: 'unbounded-asymptotic' },
        );
      }
      const t = sA / denom;
      const M: readonly [number, number, number] = [
        A[0] + t * (B2[0] - A[0]),
        A[1] + t * (B2[1] - A[1]),
        A[2] + t * (B2[2] - A[2]),
      ];
      return deepFreeze({
        kind: 'line-plane-extrema',
        objective,
        mode: 'max',
        value: toMathValue(Math.abs(dist3(M, A) - dist3(M, B))),
        point: makeOutPoint(M),
        weights: Object.freeze([...weights]),
      });
    }

    // 3D line: sweep bounded interval + check asymptote |dot(u, AB)|
    const u = lineDirection3D(target, op);
    const p1: readonly [number, number, number] = [target.p1.x, target.p1.y, target.p1.z ?? 0];
    const projA = dot3([A[0] - p1[0], A[1] - p1[1], A[2] - p1[2]], u);
    const projB = dot3([B[0] - p1[0], B[1] - p1[1], B[2] - p1[2]], u);
    const dPerpA = dist3(A, [p1[0] + projA * u[0], p1[1] + projA * u[1], p1[2] + projA * u[2]]);
    const dPerpB = dist3(B, [p1[0] + projB * u[0], p1[1] + projB * u[1], p1[2] + projB * u[2]]);
    const span = Math.max(20, Math.abs(projA - projB) * 10, dPerpA * 10, dPerpB * 10);
    const lo = Math.min(projA, projB) - span;
    const hi = Math.max(projA, projB) + span;
    const diffAt = (t: number): number => {
      const m: readonly [number, number, number] = [p1[0] + t * u[0], p1[1] + t * u[1], p1[2] + t * u[2]];
      return Math.abs(dist3(m, A) - dist3(m, B));
    };
    const samples = 256;
    const step = (hi - lo) / samples;
    let bestIdx = 0;
    let maxS = -Infinity;
    for (let i = 0; i <= samples; i += 1) {
      const v = diffAt(lo + i * step);
      if (v > maxS) {
        maxS = v;
        bestIdx = i;
      }
    }
    const res = goldenSection1D(
      diffAt,
      Math.max(lo, lo + (bestIdx - 1) * step),
      Math.min(hi, lo + (bestIdx + 1) * step),
      'max',
      Math.min(1e-11, tol),
    );
    const asym = Math.abs(dot3([B[0] - A[0], B[1] - A[1], B[2] - A[2]], u));
    if (res.t <= lo + span * 0.01 || res.t >= hi - span * 0.01 || asym > res.val + tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Maximum of |MA - MB| along this 3D line is only attained asymptotically.',
        { reason: 'unbounded-asymptotic', asymptote: asym },
      );
    }
    const M: readonly [number, number, number] = [
      p1[0] + res.t * u[0],
      p1[1] + res.t * u[1],
      p1[2] + res.t * u[2],
    ];
    return deepFreeze({
      kind: 'line-plane-extrema',
      objective,
      mode: 'max',
      value: toMathValue(res.val),
      point: makeOutPoint(M),
      weights: Object.freeze([...weights]),
    });
  }

  if (objective !== 'sum-distances') {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `Unsupported extrema objective "${String(objective)}".`,
    );
  }

  if (pts.length < 2) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'sum-distances requires at least 2 points.',
    );
  }
  for (let i = 0; i < weights.length; i += 1) {
    if (weights[i]! <= 0) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        `sum-distances requires positive weights (weights[${i}] = ${weights[i]}).`,
      );
    }
  }

  // Analytic reflection shortcut when pts.length === 2 with equal weights on 2D line or 3D plane
  if (
    pts.length === 2 &&
    Math.abs(weights[0]! - weights[1]!) <= tol &&
    (target.kind === 'plane' || (target.kind === 'line' && !isLine3D(target)))
  ) {
    const A = ptVecs[0]!;
    const B = ptVecs[1]!;
    let n: readonly [number, number, number];
    let dOff: number;
    if (target.kind === 'plane') {
      const pl = planeNormalUnit(target, op);
      n = pl.n;
      dOff = pl.d;
    } else {
      const norm = Math.hypot(target.a, target.b);
      n = [target.a / norm, target.b / norm, 0];
      dOff = target.c / norm;
    }
    const sA = n[0] * A[0] + n[1] * A[1] + n[2] * A[2] + dOff;
    const sB = n[0] * B[0] + n[1] * B[1] + n[2] * B[2] + dOff;
    const B2: readonly [number, number, number] =
      sA * sB > 0
        ? [B[0] - 2 * sB * n[0], B[1] - 2 * sB * n[1], B[2] - 2 * sB * n[2]]
        : B;
    const sB2 = n[0] * B2[0] + n[1] * B2[1] + n[2] * B2[2] + dOff;
    const denom = sA - sB2;
    const M: readonly [number, number, number] =
      Math.abs(denom) <= EPSILON
        ? projectTupleOnTarget([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], target, op)
        : [
            A[0] + (sA / denom) * (B2[0] - A[0]),
            A[1] + (sA / denom) * (B2[1] - A[1]),
            A[2] + (sA / denom) * (B2[2] - A[2]),
          ];
    return deepFreeze({
      kind: 'line-plane-extrema',
      objective,
      mode: 'min',
      value: toMathValue(weights[0]! * (dist3(M, A) + dist3(M, B))),
      point: makeOutPoint(M),
      weights: Object.freeze([...weights]),
    });
  }

  // General convex minimization on line or plane
  if (target.kind === 'line') {
    const u = lineDirection3D(target, op);
    const p1: readonly [number, number, number] = [target.p1.x, target.p1.y, target.p1.z ?? 0];
    let minT = Infinity;
    let maxT = -Infinity;
    for (const p of ptVecs) {
      const t = dot3([p[0] - p1[0], p[1] - p1[1], p[2] - p1[2]], u);
      if (t < minT) minT = t;
      if (t > maxT) maxT = t;
    }
    const pad = Math.max(1, maxT - minT) * 0.25;
    const obj = (t: number): number => {
      const m: readonly [number, number, number] = [p1[0] + t * u[0], p1[1] + t * u[1], p1[2] + t * u[2]];
      let s = 0;
      for (let i = 0; i < ptVecs.length; i += 1) {
        s += weights[i]! * dist3(m, ptVecs[i]!);
      }
      return s;
    };
    const res = goldenSection1D(obj, minT - pad, maxT + pad, 'min', Math.min(1e-11, tol));
    const M: readonly [number, number, number] = [
      p1[0] + res.t * u[0],
      p1[1] + res.t * u[1],
      p1[2] + res.t * u[2],
    ];
    return deepFreeze({
      kind: 'line-plane-extrema',
      objective,
      mode: 'min',
      value: toMathValue(res.val),
      point: makeOutPoint(M),
      weights: Object.freeze([...weights]),
    });
  }

  // General convex optimization on a 3D plane (Projected Weiszfeld / steepest descent)
  const pl = planeNormalUnit(target, op);
  const seed: readonly [number, number, number] = Math.abs(pl.n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const e1Raw = cross3(pl.n, seed);
  const e1Len = Math.hypot(e1Raw[0], e1Raw[1], e1Raw[2]) || 1;
  const e1: readonly [number, number, number] = [e1Raw[0] / e1Len, e1Raw[1] / e1Len, e1Raw[2] / e1Len];
  const e2 = cross3(pl.n, e1);
  const originOnPlane = projectTupleOnTarget(ptVecs[0]!, target, op);

  // Projected 2D coordinates in (e1, e2) + perpendicular offset h_i
  const localPts = ptVecs.map((p) => {
    const rel: readonly [number, number, number] = [
      p[0] - originOnPlane[0],
      p[1] - originOnPlane[1],
      p[2] - originOnPlane[2],
    ];
    return {
      u: dot3(rel, e1),
      v: dot3(rel, e2),
      h: dot3(rel, pl.n),
    };
  });
  let uCur = 0;
  let vCur = 0;
  const wSum = kahanSum(weights);
  for (let i = 0; i < localPts.length; i += 1) {
    uCur += (weights[i]! * localPts[i]!.u) / wSum;
    vCur += (weights[i]! * localPts[i]!.v) / wSum;
  }
  const fLocal = (u: number, v: number): number => {
    let s = 0;
    for (let i = 0; i < localPts.length; i += 1) {
      const lp = localPts[i]!;
      s += weights[i]! * Math.hypot(u - lp.u, v - lp.v, lp.h);
    }
    return s;
  };
  const planeSpan = Math.max(
    1,
    ...localPts.map((lp) => Math.hypot(lp.u - uCur, lp.v - vCur)),
  );
  const res2D = solveOptimization(
    ([u = 0, v = 0]) => fLocal(u, v),
    [
      [uCur - planeSpan, uCur + planeSpan],
      [vCur - planeSpan, vCur + planeSpan],
    ],
    { tolerance: Math.min(1e-10, tol), maxIterations: 300 },
  );
  const uOpt = res2D.params[0] ?? uCur;
  const vOpt = res2D.params[1] ?? vCur;
  const M: readonly [number, number, number] = [
    originOnPlane[0] + uOpt * e1[0] + vOpt * e2[0],
    originOnPlane[1] + uOpt * e1[1] + vOpt * e2[1],
    originOnPlane[2] + uOpt * e1[2] + vOpt * e2[2],
  ];
  return deepFreeze({
    kind: 'line-plane-extrema',
    objective,
    mode: 'min',
    value: toMathValue(res2D.value),
    point: makeOutPoint(M),
    weights: Object.freeze([...weights]),
  });
}

// ============================================================================
// 3b: 7 Advanced Algorithms & Solvers
// ============================================================================

export interface BitangentsOptions {
  readonly idPrefix?: string | undefined;
  readonly branch?: BitangentBranch | undefined;
  readonly which?: 'all' | 'first' | 'second' | 1 | 2 | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export function computeBitangents(
  c1: CircleEntity,
  c2: CircleEntity,
  options: BitangentsOptions = {},
): readonly LineEntity[] {
  const op = 'computeBitangents';
  validateEntityKind(c1, ['circle'], op);
  validateEntityKind(c2, ['circle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'branch', 'which', 'tolerance', 'meta'], op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);
  const branch = options.branch ?? 'all';
  if (branch !== 'all' && branch !== 'external' && branch !== 'internal') {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `Invalid bitangent branch "${String(branch)}" (expected 'all', 'external', or 'internal').`,
    );
  }
  const which = options.which ?? 'all';
  if (which !== 'all' && which !== 'first' && which !== 'second' && which !== 1 && which !== 2) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `Invalid bitangent selector "which": "${String(which)}" (expected 'all', 'first', 'second', 1, or 2).`,
    );
  }
  const basePrefix = options.idPrefix ?? `${c1.id}_${c2.id}`;
  validateId(`${basePrefix}_ext_0`, op);

  const dx = c2.center.x - c1.center.x;
  const dy = c2.center.y - c1.center.y;
  const d = Math.hypot(dx, dy);
  if (d <= tol) {
    if (Math.abs(c1.radius - c2.radius) <= tol) {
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
    if (d < Math.abs(rDiff) - tol) return;
    const cosA = Math.max(-1, Math.min(1, rDiff / d));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const signs = sinA <= tol ? [1] : [1, -1];
    for (let i = 0; i < signs.length; i += 1) {
      const s = signs[i]!;
      const nx = cosA * ux + s * sinA * px;
      const ny = cosA * uy + s * sinA * py;
      const p1 = createPoint(`${prefix}_p1_${i}`, c1.center.x + c1.radius * nx, c1.center.y + c1.radius * ny);
      const r2Signed = isInternal ? -c2.radius : c2.radius;
      const p2 = createPoint(`${prefix}_p2_${i}`, c2.center.x + r2Signed * nx, c2.center.y + r2Signed * ny);
      if (Math.hypot(p2.x - p1.x, p2.y - p1.y) > EPSILON) {
        lines.push(createLine(`${prefix}_${i}`, p1, p2, metaOpts));
      } else {
        const dir = createPoint(`${prefix}_dir_${i}`, p1.x - ny, p1.y + nx);
        lines.push(createLine(`${prefix}_${i}`, p1, dir, metaOpts));
      }
    }
  };

  if (branch === 'all' || branch === 'external') {
    addTangentPair(c1.radius - c2.radius, false, `${basePrefix}_ext`);
  }
  if (branch === 'all' || branch === 'internal') {
    addTangentPair(c1.radius + c2.radius, true, `${basePrefix}_int`);
  }

  if (which === 'all') {
    return Object.freeze(lines);
  }
  const idx = which === 1 || which === 'first' ? 0 : 1;
  return Object.freeze(idx < lines.length ? [lines[idx]!] : []);
}

export interface IntersectLinesOptions {
  readonly domain?: IntersectionDomain | readonly [IntersectionDomain, IntersectionDomain] | undefined;
  readonly domain1?: IntersectionDomain | undefined;
  readonly domain2?: IntersectionDomain | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface IntersectLinePlaneOptions {
  readonly domain?: IntersectionDomain | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface IntersectionPointsOptions {
  readonly idPrefix?: string | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface IntersectQueryOptions extends IntersectionPointsOptions {
  readonly id?: Identifier | undefined;
  readonly otherThan?: PointInput | readonly PointInput[] | undefined;
  readonly which?: IntersectionSelector | undefined;
  readonly filter?: ((point: PointEntity) => boolean) | undefined;
  readonly nearTo?: PointInput | undefined;
}

export interface IntersectLineQueryOptions extends IntersectQueryOptions {
  readonly domain?: IntersectionDomain | undefined;
}

function validateTolerance(tol: number | undefined, op: string): number {
  if (tol === undefined) return DEFAULT_TOLERANCE;
  const v = validateFinite(tol, op, 'tolerance');
  if (v < 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'tolerance must be >= 0.');
  }
  return v;
}

function makeOptionalMetaOpts(
  meta: Readonly<Record<string, unknown>> | undefined,
  op: string,
): { readonly meta?: Readonly<Record<string, unknown>> | undefined } | undefined {
  if (meta === undefined) return undefined;
  assertPlainObject(meta, op);
  return { meta };
}

function validateIntersectionDomain(domain: unknown, op: string): IntersectionDomain {
  if (domain === 'line' || domain === 'segment' || domain === 'ray') {
    return domain;
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_OPTION,
    op,
    `Invalid intersection domain "${String(domain)}". Expected "line", "segment", or "ray".`,
  );
}

function isOnLineDomain(
  pt: PointEntity,
  line: LineEntity,
  domain: IntersectionDomain,
  tol: number,
  op: string,
): boolean {
  if (domain === 'line') return true;
  const dx = line.p2.x - line.p1.x;
  const dy = line.p2.y - line.p1.y;
  const dz = (line.p2.z ?? 0) - (line.p1.z ?? 0);
  const dLen = Math.hypot(dx, dy, dz);
  if (dLen <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate line has zero span.');
  }
  const ux = dx / dLen;
  const uy = dy / dLen;
  const uz = dz / dLen;
  const s = (pt.x - line.p1.x) * ux + (pt.y - line.p1.y) * uy + ((pt.z ?? 0) - (line.p1.z ?? 0)) * uz;
  if (domain === 'ray') {
    return s >= -tol;
  }
  return s >= -tol && s <= dLen + tol;
}

function normalizeOtherThan(input: unknown, op: string): readonly PointEntity[] {
  if (Array.isArray(input)) {
    if (input.length === 0) return [];
    if (typeof input[0] === 'number') {
      return [asPoint(input as unknown as PointInput, op, 'otherThan')];
    }
    return input.map((item, idx) => asPoint(item as PointInput, op, `otherThan_${idx}`));
  }
  return [asPoint(input as PointInput, op, 'otherThan')];
}

function validateSelector(which: unknown, op: string): IntersectionSelector {
  if (
    which === 'all' ||
    which === 'first' ||
    which === 'second' ||
    which === 'near' ||
    which === 'far' ||
    which === 'left' ||
    which === 'right' ||
    which === 'top' ||
    which === 'bottom' ||
    which === 0 ||
    which === 1
  ) {
    return which;
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_OPTION,
    op,
    `Invalid selector "which": "${String(which)}".`,
  );
}

function applyIntersectionQuery(
  rawCoords: readonly { readonly x: number; readonly y: number; readonly z?: number | undefined }[],
  options: IntersectLineQueryOptions,
  config: {
    readonly line?: LineEntity | undefined;
    readonly refDefault: PointEntity;
    readonly prefix: string;
    readonly allowDomain: boolean;
    readonly tol: number;
    readonly op: string;
    readonly metaOpts: { readonly meta?: Readonly<Record<string, unknown>> | undefined } | undefined;
  },
): readonly PointEntity[] {
  const { op, tol, prefix, metaOpts } = config;
  const singleId = options.id !== undefined ? validateId(options.id, op) : undefined;
  const domain =
    config.allowDomain && options.domain !== undefined
      ? validateIntersectionDomain(options.domain, op)
      : 'line';
  const which = options.which !== undefined ? validateSelector(options.which, op) : 'all';
  if (options.filter !== undefined && typeof options.filter !== 'function') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "filter" must be a predicate function.');
  }
  const nearRef = options.nearTo !== undefined ? asPoint(options.nearTo, op, 'nearTo') : config.refDefault;
  const excludePts = options.otherThan !== undefined ? normalizeOtherThan(options.otherThan, op) : [];

  let candidates: PointEntity[] = rawCoords.map((pt, idx) =>
    pt.z !== undefined
      ? createPoint(`${prefix}_raw_${idx}`, pt.x, pt.y, pt.z, metaOpts)
      : createPoint(`${prefix}_raw_${idx}`, pt.x, pt.y, metaOpts),
  );

  if (config.line !== undefined && domain !== 'line') {
    const lineRef = config.line;
    candidates = candidates.filter((p) => isOnLineDomain(p, lineRef, domain, tol, op));
  }

  if (excludePts.length > 0) {
    candidates = candidates.filter((p) =>
      excludePts.every(
        (ex) => Math.hypot(p.x - ex.x, p.y - ex.y, (p.z ?? 0) - (ex.z ?? 0)) > tol,
      ),
    );
  }

  if (options.filter !== undefined) {
    const pred = options.filter;
    candidates = candidates.filter((p) => Boolean(pred(p)));
  }

  let selected: PointEntity[];
  if (which === 'all') {
    selected = candidates;
  } else if (which === 'first' || which === 0) {
    selected = candidates.length >= 1 ? [candidates[0]!] : [];
  } else if (which === 'second' || which === 1) {
    selected = candidates.length >= 2 ? [candidates[1]!] : [];
  } else if (candidates.length === 0) {
    selected = [];
  } else {
    let best = candidates[0]!;
    for (let i = 1; i < candidates.length; i += 1) {
      const cur = candidates[i]!;
      if (which === 'left' && cur.x < best.x) best = cur;
      else if (which === 'right' && cur.x > best.x) best = cur;
      else if (which === 'bottom' && cur.y < best.y) best = cur;
      else if (which === 'top' && cur.y > best.y) best = cur;
      else if (which === 'near' || which === 'far') {
        const curD = Math.hypot(cur.x - nearRef.x, cur.y - nearRef.y, (cur.z ?? 0) - (nearRef.z ?? 0));
        const bestD = Math.hypot(best.x - nearRef.x, best.y - nearRef.y, (best.z ?? 0) - (nearRef.z ?? 0));
        if ((which === 'near' && curD < bestD) || (which === 'far' && curD > bestD)) {
          best = cur;
        }
      }
    }
    selected = [best];
  }

  const finalPts = selected.map((pt, idx) => {
    const targetId = singleId !== undefined && selected.length === 1 ? singleId : `${prefix}_${idx}`;
    return pt.z !== undefined
      ? createPoint(targetId, pt.x, pt.y, pt.z, metaOpts)
      : createPoint(targetId, pt.x, pt.y, metaOpts);
  });
  return Object.freeze(finalPts);
}

/**
 * Intersection point of two non-parallel lines `l1` and `l2` (supports both 2D XY and coplanar 3D `Oxyz` lines).
 * Optionally constrains each line to `'line' | 'segment' | 'ray'` via `domain`, `domain1`, or `domain2`.
 */
export function intersectLines(
  id: Identifier,
  l1: LineEntity,
  l2: LineEntity,
  options: IntersectLinesOptions = {},
): PointEntity {
  const op = 'intersectLines';
  const validId = validateId(id, op);
  validateEntityKind(l1, ['line'], op);
  validateEntityKind(l2, ['line'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['domain', 'domain1', 'domain2', 'tolerance', 'meta'], op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  if (options.domain !== undefined && (options.domain1 !== undefined || options.domain2 !== undefined)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      'Specify either "domain" or "domain1"/"domain2", not both.',
    );
  }
  let dom1: IntersectionDomain = 'line';
  let dom2: IntersectionDomain = 'line';
  if (Array.isArray(options.domain)) {
    if (options.domain.length !== 2) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "domain" tuple must have length 2.');
    }
    dom1 = validateIntersectionDomain(options.domain[0], op);
    dom2 = validateIntersectionDomain(options.domain[1], op);
  } else if (options.domain !== undefined) {
    dom1 = validateIntersectionDomain(options.domain, op);
    dom2 = dom1;
  } else {
    if (options.domain1 !== undefined) dom1 = validateIntersectionDomain(options.domain1, op);
    if (options.domain2 !== undefined) dom2 = validateIntersectionDomain(options.domain2, op);
  }

  let pt: PointEntity;
  if (isLine3D(l1) || isLine3D(l2)) {
    const u1 = lineDirection3D(l1, op);
    const u2 = lineDirection3D(l2, op);
    const w = cross3(u1, u2);
    const wNorm2 = dot3(w, w);
    const wNorm = Math.sqrt(wNorm2);
    if (wNorm <= tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Lines are parallel or coincident; unique intersection does not exist.',
        { reason: 'parallel-lines' },
      );
    }
    const dp: readonly [number, number, number] = [
      l2.p1.x - l1.p1.x,
      l2.p1.y - l1.p1.y,
      (l2.p1.z ?? 0) - (l1.p1.z ?? 0),
    ];
    const skewDist = Math.abs(dot3(dp, w)) / wNorm;
    if (skewDist > tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        '3D lines are skew and do not intersect.',
        { reason: 'skew-lines', distance: skewDist },
      );
    }
    const t = dot3(cross3(dp, u2), w) / wNorm2;
    pt = createPoint(
      validId,
      l1.p1.x + t * u1[0],
      l1.p1.y + t * u1[1],
      (l1.p1.z ?? 0) + t * u1[2],
      metaOpts,
    );
  } else {
    const n1 = Math.hypot(l1.a, l1.b);
    const n2 = Math.hypot(l2.a, l2.b);
    if (n1 <= EPSILON || n2 <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate line has no 2D direction.');
    }
    const det = l1.a * l2.b - l2.a * l1.b;
    if (Math.abs(det) <= tol * n1 * n2) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Lines are parallel or coincident; unique intersection does not exist.',
        { reason: 'parallel-lines' },
      );
    }
    const x = (l1.b * l2.c - l2.b * l1.c) / det;
    const y = (l2.a * l1.c - l1.a * l2.c) / det;
    pt = createPoint(validId, x, y, metaOpts);
  }

  if (!isOnLineDomain(pt, l1, dom1, tol, op) || !isOnLineDomain(pt, l2, dom2, tol, op)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Intersection point lies outside the specified line domain (segment/ray).',
      { reason: 'outside-domain', domain1: dom1, domain2: dom2, point: [pt.x, pt.y, pt.z] },
    );
  }
  return pt;
}

/**
 * Line of intersection `(P) ∩ (Q)` of two non-parallel planes in `Oxyz`.
 */
export function intersectPlanes(
  id: Identifier,
  p1: PlaneEntity,
  p2: PlaneEntity,
  options: IntersectLinesOptions = {},
): LineEntity {
  const op = 'intersectPlanes';
  const validId = validateId(id, op);
  validateEntityKind(p1, ['plane'], op);
  validateEntityKind(p2, ['plane'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance', 'meta'], op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const pl1 = planeNormalUnit(p1, op);
  const pl2 = planeNormalUnit(p2, op);
  const u = cross3(pl1.n, pl2.n);
  const uNorm = Math.hypot(u[0], u[1], u[2]);
  if (uNorm <= tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Planes are parallel or coincident; unique intersection line does not exist.',
      { reason: 'parallel-planes' },
    );
  }
  const v: readonly [number, number, number] = [
    pl2.d * pl1.n[0] - pl1.d * pl2.n[0],
    pl2.d * pl1.n[1] - pl1.d * pl2.n[1],
    pl2.d * pl1.n[2] - pl1.d * pl2.n[2],
  ];
  const vxU = cross3(v, u);
  const uNorm2 = uNorm * uNorm;
  const origin: readonly [number, number, number] = [vxU[0] / uNorm2, vxU[1] / uNorm2, vxU[2] / uNorm2];
  const dir: readonly [number, number, number] = [u[0] / uNorm, u[1] / uNorm, u[2] / uNorm];
  return createLine3D(validId, origin, dir, metaOpts);
}

/**
 * Point of intersection `d ∩ (P)` between a line (2D or 3D) and a plane in `Oxyz`.
 * Supports optional `domain` (`'line' | 'segment' | 'ray'`).
 */
export function intersectLinePlane(
  id: Identifier,
  line: LineEntity,
  plane: PlaneEntity,
  options: IntersectLinePlaneOptions = {},
): PointEntity {
  const op = 'intersectLinePlane';
  const validId = validateId(id, op);
  validateEntityKind(line, ['line'], op);
  validateEntityKind(plane, ['plane'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['domain', 'tolerance', 'meta'], op);
  const domain = options.domain !== undefined ? validateIntersectionDomain(options.domain, op) : 'line';
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const pl = planeNormalUnit(plane, op);
  const u = lineDirection3D(line, op);
  const p0: readonly [number, number, number] = [line.p1.x, line.p1.y, line.p1.z ?? 0];
  const denom = dot3(pl.n, u);
  const signedVal = dot3(pl.n, p0) + pl.d;
  if (Math.abs(denom) <= tol) {
    const inside = Math.abs(signedVal) <= tol;
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      inside
        ? 'Line lies inside the plane; infinitely many intersections.'
        : 'Line is parallel to the plane; no intersection.',
      { reason: inside ? 'line-in-plane' : 'parallel-line-plane' },
    );
  }
  const t = -signedVal / denom;
  const pt = createPoint(validId, p0[0] + t * u[0], p0[1] + t * u[1], p0[2] + t * u[2], metaOpts);
  if (!isOnLineDomain(pt, line, domain, tol, op)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Intersection point lies outside the specified line domain (segment/ray).',
      { reason: 'outside-domain', domain, point: [pt.x, pt.y, pt.z] },
    );
  }
  return pt;
}

/**
 * Intersection points (0, 1, or 2) between a 2D line/segment/ray and a circle.
 * Supports `domain`, `otherThan`, `which`, `filter`, `nearTo`, `id`, and `idPrefix`.
 */
export function intersectLineCircle(
  line: LineEntity,
  circle: CircleEntity,
  options: IntersectLineQueryOptions = {},
): readonly PointEntity[] {
  const op = 'intersectLineCircle';
  validateEntityKind(line, ['line'], op);
  validateEntityKind(circle, ['circle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    ['id', 'idPrefix', 'tolerance', 'meta', 'domain', 'otherThan', 'which', 'filter', 'nearTo'],
    op,
  );
  const prefix = options.idPrefix ?? `${line.id}_${circle.id}_int`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const norm = Math.hypot(line.a, line.b);
  if (norm <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate line has no 2D direction.');
  }
  const na = line.a / norm;
  const nb = line.b / norm;
  const nc = line.c / norm;
  const cx = circle.center.x;
  const cy = circle.center.y;
  const r = circle.radius;

  const dSigned = na * cx + nb * cy + nc;
  const d = Math.abs(dSigned);
  let raw: Array<{ readonly x: number; readonly y: number }>;
  if (d > r + tol) {
    raw = [];
  } else {
    const hx = cx - na * dSigned;
    const hy = cy - nb * dSigned;
    if (Math.abs(d - r) <= tol) {
      raw = [{ x: hx, y: hy }];
    } else {
      const t = Math.sqrt(Math.max(0, r * r - d * d));
      raw = [
        { x: hx - nb * t, y: hy + na * t },
        { x: hx + nb * t, y: hy - na * t },
      ];
    }
  }
  return applyIntersectionQuery(raw, options, {
    line,
    refDefault: line.p1,
    prefix,
    allowDomain: true,
    tol,
    op,
    metaOpts,
  });
}

/**
 * Circle of intersection `(H, r)` of a sphere `(I, R)` and a plane `(P)` in `Oxyz`.
 * Throws `COMPUTATION_FAILED` if the plane is disjoint from or tangent to the sphere.
 */
export function intersectSpherePlane(
  id: Identifier,
  sphere: SphereEntity,
  plane: PlaneEntity,
  options: IntersectLinesOptions = {},
): CircleEntity {
  const op = 'intersectSpherePlane';
  const validId = validateId(id, op);
  validateEntityKind(sphere, ['sphere'], op);
  validateEntityKind(plane, ['plane'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance', 'meta'], op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const pl = planeNormalUnit(plane, op);
  const ix = sphere.center.x;
  const iy = sphere.center.y;
  const iz = sphere.center.z ?? 0;
  const s = pl.n[0] * ix + pl.n[1] * iy + pl.n[2] * iz + pl.d;
  const dist = Math.abs(s);
  const R = sphere.radius;

  if (dist > R + tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Plane does not intersect the sphere.',
      { reason: 'disjoint-sphere-plane', distance: dist, radius: R },
    );
  }
  const hx = ix - s * pl.n[0];
  const hy = iy - s * pl.n[1];
  const hz = iz - s * pl.n[2];
  if (Math.abs(dist - R) <= tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Plane is tangent to the sphere at a single point; intersection circle has zero radius.',
      { reason: 'tangent-sphere-plane', touchpoint: [hx, hy, hz], distance: dist, radius: R },
    );
  }
  const r = Math.sqrt(Math.max(0, R * R - dist * dist));
  const center = createPoint(`${validId}_center`, hx, hy, hz);
  return createCircle({
    id: validId,
    center,
    radius: r,
    normal: pl.n,
    ...(metaOpts?.meta !== undefined ? { meta: metaOpts.meta } : {}),
  });
}

/**
 * Intersection points (0, 1, or 2) between a line/segment/ray (2D or 3D) and a sphere in `Oxyz`.
 * Supports `domain`, `otherThan`, `which`, `filter`, `nearTo`, `id`, and `idPrefix`.
 */
export function intersectLineSphere(
  line: LineEntity,
  sphere: SphereEntity,
  options: IntersectLineQueryOptions = {},
): readonly PointEntity[] {
  const op = 'intersectLineSphere';
  validateEntityKind(line, ['line'], op);
  validateEntityKind(sphere, ['sphere'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    ['id', 'idPrefix', 'tolerance', 'meta', 'domain', 'otherThan', 'which', 'filter', 'nearTo'],
    op,
  );
  const prefix = options.idPrefix ?? `${line.id}_${sphere.id}_int`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const u = lineDirection3D(line, op);
  const p0z = line.p1.z ?? 0;
  const iz = sphere.center.z ?? 0;
  const cp: readonly [number, number, number] = [
    sphere.center.x - line.p1.x,
    sphere.center.y - line.p1.y,
    iz - p0z,
  ];
  const proj = dot3(cp, u);
  const hx = line.p1.x + proj * u[0];
  const hy = line.p1.y + proj * u[1];
  const hz = p0z + proj * u[2];
  const d = Math.hypot(sphere.center.x - hx, sphere.center.y - hy, iz - hz);
  const R = sphere.radius;

  let raw: Array<{ readonly x: number; readonly y: number; readonly z: number }>;
  if (d > R + tol) {
    raw = [];
  } else if (Math.abs(d - R) <= tol) {
    raw = [{ x: hx, y: hy, z: hz }];
  } else {
    const t = Math.sqrt(Math.max(0, R * R - d * d));
    raw = [
      { x: hx - t * u[0], y: hy - t * u[1], z: hz - t * u[2] },
      { x: hx + t * u[0], y: hy + t * u[1], z: hz + t * u[2] },
    ];
  }
  return applyIntersectionQuery(raw, options, {
    line,
    refDefault: line.p1,
    prefix,
    allowDomain: true,
    tol,
    op,
    metaOpts,
  });
}

/**
 * Intersection points (0, 1, or 2) between two 2D circles.
 * Supports `otherThan`, `which`, `filter`, `nearTo`, `id`, and `idPrefix`.
 */
export function intersectCircles(
  c1: CircleEntity,
  c2: CircleEntity,
  options: IntersectQueryOptions = {},
): readonly PointEntity[] {
  const op = 'intersectCircles';
  validateEntityKind(c1, ['circle'], op);
  validateEntityKind(c2, ['circle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    ['id', 'idPrefix', 'tolerance', 'meta', 'otherThan', 'which', 'filter', 'nearTo'],
    op,
  );
  const prefix = options.idPrefix ?? `${c1.id}_${c2.id}_int`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const dx = c2.center.x - c1.center.x;
  const dy = c2.center.y - c1.center.y;
  const d = Math.hypot(dx, dy);
  const r1 = c1.radius;
  const r2 = c2.radius;

  let raw: Array<{ readonly x: number; readonly y: number }>;
  if (d <= EPSILON) {
    if (Math.abs(r1 - r2) <= tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Coincident circles have infinitely many intersections.',
        { reason: 'coincident-circles' },
      );
    }
    raw = [];
  } else if (d > r1 + r2 + tol || d < Math.abs(r1 - r2) - tol) {
    raw = [];
  } else {
    const ux = dx / d;
    const uy = dy / d;
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const mx = c1.center.x + a * ux;
    const my = c1.center.y + a * uy;

    if (Math.abs(d - (r1 + r2)) <= tol || Math.abs(d - Math.abs(r1 - r2)) <= tol) {
      raw = [{ x: mx, y: my }];
    } else {
      const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
      const px = -uy;
      const py = ux;
      raw = [
        { x: mx + h * px, y: my + h * py },
        { x: mx - h * px, y: my - h * py },
      ];
    }
  }
  return applyIntersectionQuery(raw, options, {
    refDefault: c1.center,
    prefix,
    allowDomain: false,
    tol,
    op,
    metaOpts,
  });
}

/**
 * Intersection points (0, 1, or 2) between a 2D line/segment/ray and a conic section
 * (ellipse, hyperbola, parabola, or general 2D quadratic).
 * Supports `domain`, `otherThan`, `which`, `filter`, `nearTo`, `id`, and `idPrefix`.
 */
export function intersectLineConic(
  line: LineEntity,
  conic: ConicEntity,
  options: IntersectLineQueryOptions = {},
): readonly PointEntity[] {
  const op = 'intersectLineConic';
  validateEntityKind(line, ['line'], op);
  validateEntityKind(conic, ['conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    ['id', 'idPrefix', 'tolerance', 'meta', 'domain', 'otherThan', 'which', 'filter', 'nearTo'],
    op,
  );
  const prefix = options.idPrefix ?? `${line.id}_${conic.id}_int`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  if (Math.abs(line.p1.z ?? 0) > tol || Math.abs(line.p2.z ?? 0) > tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'intersectLineConic operates in the 2D XY plane (line z coordinates must be 0 or omitted).',
      { reason: 'line-not-in-xy-plane' },
    );
  }

  const norm = Math.hypot(line.a, line.b);
  if (norm <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate line has no 2D direction.');
  }
  const na = line.a / norm;
  const nb = line.b / norm;
  const nc = line.c / norm;

  const dec = decomposeConic(conic, tol, op);
  const cos = Math.cos(dec.angle);
  const sin = Math.sin(dec.angle);

  // Project conic center onto the line for numerical stability
  const sCenter = na * dec.cx + nb * dec.cy + nc;
  const p0x = dec.cx - na * sCenter;
  const p0y = dec.cy - nb * sCenter;
  const dx = p0x - dec.cx;
  const dy = p0y - dec.cy;
  const u0 = dx * cos + dy * sin;
  const v0 = -dx * sin + dy * cos;

  // Align unit direction with p1 -> p2 when possible so 'first'/'second' follow line direction
  const spanX = line.p2.x - line.p1.x;
  const spanY = line.p2.y - line.p1.y;
  const spanLen = Math.hypot(spanX, spanY);
  const dirWorldX = spanLen > EPSILON ? spanX / spanLen : -nb;
  const dirWorldY = spanLen > EPSILON ? spanY / spanLen : na;
  const du = dirWorldX * cos + dirWorldY * sin;
  const dv = -dirWorldX * sin + dirWorldY * cos;

  const toWorld = (lu: number, lv: number): { readonly x: number; readonly y: number } => ({
    x: dec.cx + lu * cos - lv * sin,
    y: dec.cy + lu * sin + lv * cos,
  });

  let Aq: number;
  let Bq: number;
  let Cq: number;
  let qScale: number;
  const evalCurve = (lu: number, lv: number): { readonly q: number; readonly grad: number } => {
    if (dec.kind === 'ellipse') {
      const a2 = dec.a * dec.a;
      const b2 = dec.b * dec.b;
      return {
        q: (lu * lu) / a2 + (lv * lv) / b2 - 1,
        grad: Math.hypot((2 * lu) / a2, (2 * lv) / b2),
      };
    }
    if (dec.kind === 'hyperbola') {
      const a2 = dec.a * dec.a;
      const b2 = dec.b * dec.b;
      return {
        q: (lu * lu) / a2 - (lv * lv) / b2 - 1,
        grad: Math.hypot((2 * lu) / a2, (2 * lv) / b2),
      };
    }
    return {
      q: lv * lv - 4 * dec.f * lu,
      grad: Math.hypot(-4 * dec.f, 2 * lv),
    };
  };

  if (dec.kind === 'ellipse') {
    const a2 = dec.a * dec.a;
    const b2 = dec.b * dec.b;
    Aq = (du * du) / a2 + (dv * dv) / b2;
    Bq = 2 * ((u0 * du) / a2 + (v0 * dv) / b2);
    Cq = (u0 * u0) / a2 + (v0 * v0) / b2 - 1;
    qScale = 1 / Math.max(1e-12, Math.min(a2, b2));
  } else if (dec.kind === 'hyperbola') {
    const a2 = dec.a * dec.a;
    const b2 = dec.b * dec.b;
    Aq = (du * du) / a2 - (dv * dv) / b2;
    Bq = 2 * ((u0 * du) / a2 - (v0 * dv) / b2);
    Cq = (u0 * u0) / a2 - (v0 * v0) / b2 - 1;
    qScale = 1 / Math.max(1e-12, Math.min(a2, b2));
  } else {
    Aq = dv * dv;
    Bq = 2 * v0 * dv - 4 * dec.f * du;
    Cq = v0 * v0 - 4 * dec.f * u0;
    qScale = Math.max(1, Math.abs(dec.f));
  }

  const ts: number[] = [];
  if (Math.abs(Aq) <= 1e-12 * qScale) {
    if (Math.abs(Bq) > 1e-12 * qScale) {
      ts.push(-Cq / Bq);
    }
  } else {
    const tVertex = -Bq / (2 * Aq);
    const uStar = u0 + tVertex * du;
    const vStar = v0 + tVertex * dv;
    const { q, grad } = evalCurve(uStar, vStar);
    const geomDist = Math.abs(q) / Math.max(1e-12, grad);
    const disc = Bq * Bq - 4 * Aq * Cq;
    if (geomDist <= tol) {
      ts.push(tVertex);
    } else if (disc > 0) {
      const sqrtD = Math.sqrt(disc);
      const qTerm = -0.5 * (Bq + (Bq >= 0 ? sqrtD : -sqrtD));
      const r1 = qTerm / Aq;
      const r2 = Math.abs(qTerm) > 1e-15 ? Cq / qTerm : tVertex;
      if (r1 <= r2) {
        ts.push(r1, r2);
      } else {
        ts.push(r2, r1);
      }
    }
  }

  const raw = ts.map((tVal) => toWorld(u0 + tVal * du, v0 + tVal * dv));
  return applyIntersectionQuery(raw, options, {
    line,
    refDefault: line.p1,
    prefix,
    allowDomain: true,
    tol,
    op,
    metaOpts,
  });
}

interface ConicTouchResult {
  readonly touchpoints: readonly (readonly [number, number])[];
  readonly tangentDirs: readonly (readonly [number, number])[];
}

function solveConicTangents(
  p: PointEntity,
  conic: ConicEntity,
  tol: number,
  op: string,
): ConicTouchResult {
  const dec = decomposeConic(conic, tol, op);
  const cos = Math.cos(dec.angle);
  const sin = Math.sin(dec.angle);
  const dx = p.x - dec.cx;
  const dy = p.y - dec.cy;
  const u0 = dx * cos + dy * sin;
  const v0 = -dx * sin + dy * cos;

  const toWorldPt = (lu: number, lv: number): readonly [number, number] => [
    dec.cx + lu * cos - lv * sin,
    dec.cy + lu * sin + lv * cos,
  ];
  const toWorldDir = (du: number, dv: number): readonly [number, number] => [
    du * cos - dv * sin,
    du * sin + dv * cos,
  ];

  if (dec.kind === 'ellipse') {
    const tu0 = u0 / dec.a;
    const tv0 = v0 / dec.b;
    const rho2 = tu0 * tu0 + tv0 * tv0;
    const rho = Math.sqrt(rho2);
    const tolNorm = tol / Math.min(dec.a, dec.b);
    if (rho < 1 - tolNorm) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Point lies strictly inside the ellipse; real tangents do not exist.',
        { reason: 'point-inside-conic' },
      );
    }
    if (Math.abs(rho - 1) <= tolNorm) {
      const lu = (dec.a * tu0) / rho;
      const lv = (dec.b * tv0) / rho;
      return {
        touchpoints: [toWorldPt(lu, lv)],
        tangentDirs: [toWorldDir(-dec.a * tv0, dec.b * tu0)],
      };
    }
    const s = Math.sqrt(Math.max(0, rho2 - 1));
    const tuA = (tu0 - s * tv0) / rho2;
    const tvA = (tv0 + s * tu0) / rho2;
    const tuB = (tu0 + s * tv0) / rho2;
    const tvB = (tv0 - s * tu0) / rho2;
    return {
      touchpoints: [
        toWorldPt(dec.a * tuA, dec.b * tvA),
        toWorldPt(dec.a * tuB, dec.b * tvB),
      ],
      tangentDirs: [
        toWorldDir(-dec.a * tvA, dec.b * tuA),
        toWorldDir(-dec.a * tvB, dec.b * tuB),
      ],
    };
  }

  if (dec.kind === 'hyperbola') {
    const tu0 = u0 / dec.a;
    const tv0 = v0 / dec.b;
    const D = tu0 * tu0 - tv0 * tv0;
    const tolNorm = tol / Math.min(dec.a, dec.b);
    if (Math.hypot(tu0, tv0) <= tolNorm) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Hyperbola center has no real finite tangents.',
        { reason: 'point-inside-conic' },
      );
    }
    if (D > 1 + tolNorm) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Point lies inside a hyperbola branch; real tangents do not exist.',
        { reason: 'point-inside-conic' },
      );
    }
    if (Math.abs(D - 1) <= tolNorm) {
      return {
        touchpoints: [toWorldPt(u0, v0)],
        tangentDirs: [toWorldDir(dec.a * tv0, dec.b * tu0)],
      };
    }
    const pairs: Array<readonly [number, number]> = [];
    if (Math.abs(D) <= tolNorm) {
      // Point lies on an asymptote (non-origin) -> 1 finite tangent
      const tu = (tu0 * tu0 + 1) / (2 * tu0);
      const tv = (tu0 * tu0 - 1) / (2 * tv0);
      pairs.push([tu, tv]);
    } else if (Math.abs(tu0) >= Math.abs(tv0)) {
      const disc = Math.abs(tu0) * Math.sqrt(Math.max(0, 1 - D));
      const tv1 = (tv0 - disc) / D;
      const tv2 = (tv0 + disc) / D;
      pairs.push([(1 + tv0 * tv1) / tu0, tv1]);
      pairs.push([(1 + tv0 * tv2) / tu0, tv2]);
    } else {
      const disc = Math.abs(tv0) * Math.sqrt(Math.max(0, 1 - D));
      const tu1 = (tu0 - disc) / D;
      const tu2 = (tu0 + disc) / D;
      pairs.push([tu1, (tu0 * tu1 - 1) / tv0]);
      pairs.push([tu2, (tu0 * tu2 - 1) / tv0]);
    }
    return {
      touchpoints: pairs.map(([tu, tv]) => toWorldPt(dec.a * tu, dec.b * tv)),
      tangentDirs: pairs.map(([tu, tv]) => toWorldDir(dec.a * tv, dec.b * tu)),
    };
  }

  // Parabola: v^2 = 4 f u
  const disc = v0 * v0 - 4 * dec.f * u0;
  const scale = Math.max(1, Math.abs(dec.f));
  if (disc < -tol * scale) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Point lies strictly inside the parabola; real tangents do not exist.',
      { reason: 'point-inside-conic' },
    );
  }
  if (Math.abs(disc) <= tol * scale) {
    const lu = (v0 * v0) / (4 * dec.f);
    return {
      touchpoints: [toWorldPt(lu, v0)],
      tangentDirs: [toWorldDir(v0, 2 * dec.f)],
    };
  }
  const s = Math.sqrt(Math.max(0, disc));
  const v1 = v0 - s;
  const v2 = v0 + s;
  const u1 = (v1 * v1) / (4 * dec.f);
  const u2 = (v2 * v2) / (4 * dec.f);
  return {
    touchpoints: [toWorldPt(u1, v1), toWorldPt(u2, v2)],
    tangentDirs: [toWorldDir(v1, 2 * dec.f), toWorldDir(v2, 2 * dec.f)],
  };
}

/**
 * Tangent touchpoints (1 when point lies on curve, 2 when in exterior) from `point` to a `CircleEntity` or `ConicEntity`.
 */
export function computeTangentPoints(
  point: PointInput,
  target: CircleEntity | ConicEntity,
  options: IntersectionPointsOptions = {},
): readonly PointEntity[] {
  const op = 'computeTangentPoints';
  const p = asPoint(point, op, 'point');
  validateEntityKind(target, ['circle', 'conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'tolerance', 'meta'], op);
  const prefix = options.idPrefix ?? `${p.id}_${target.id}_tan`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  if (target.kind === 'conic') {
    const { touchpoints } = solveConicTangents(p, target, tol, op);
    return Object.freeze(
      touchpoints.map(([x, y], idx) => createPoint(`${prefix}_${idx}`, x, y, metaOpts)),
    );
  }

  const circle = target;
  const dx = p.x - circle.center.x;
  const dy = p.y - circle.center.y;
  const d = Math.hypot(dx, dy);
  const r = circle.radius;

  if (d < r - tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Point lies strictly inside the circle; real tangent points do not exist.',
      { reason: 'point-inside-circle', distance: d, radius: r },
    );
  }

  const ux = d > EPSILON ? dx / d : 1;
  const uy = d > EPSILON ? dy / d : 0;
  if (Math.abs(d - r) <= tol) {
    return Object.freeze([
      createPoint(`${prefix}_0`, circle.center.x + r * ux, circle.center.y + r * uy, metaOpts),
    ]);
  }

  const a = (r * r) / d;
  const h = (r * Math.sqrt(Math.max(0, d * d - r * r))) / d;
  const mx = circle.center.x + a * ux;
  const my = circle.center.y + a * uy;
  const px = -uy;
  const py = ux;
  const t0 = createPoint(`${prefix}_0`, mx + h * px, my + h * py, metaOpts);
  const t1 = createPoint(`${prefix}_1`, mx - h * px, my - h * py, metaOpts);
  return Object.freeze([t0, t1]);
}

/**
 * Tangent lines (1 when point lies on curve, 2 when in exterior) from `point` to a `CircleEntity` or `ConicEntity`.
 */
export function computeTangentLines(
  point: PointInput,
  target: CircleEntity | ConicEntity,
  options: IntersectionPointsOptions = {},
): readonly LineEntity[] {
  const op = 'computeTangentLines';
  const p = asPoint(point, op, 'point');
  validateEntityKind(target, ['circle', 'conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'tolerance', 'meta'], op);
  const prefix = options.idPrefix ?? `${p.id}_${target.id}_tanline`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  if (target.kind === 'conic') {
    const { touchpoints, tangentDirs } = solveConicTangents(p, target, tol, op);
    return Object.freeze(
      touchpoints.map(([tx, ty], idx) => {
        const tp = createPoint(`${prefix}_tp_${idx}`, tx, ty);
        const dist = Math.hypot(tp.x - p.x, tp.y - p.y);
        if (dist > EPSILON) {
          return createLine(`${prefix}_${idx}`, p, tp, metaOpts);
        }
        const [vx, vy] = tangentDirs[idx]!;
        const vLen = Math.hypot(vx, vy) || 1;
        return createLine(
          `${prefix}_${idx}`,
          tp,
          [tp.x + vx / vLen, tp.y + vy / vLen],
          metaOpts,
        );
      }),
    );
  }

  const circle = target;
  const dx = p.x - circle.center.x;
  const dy = p.y - circle.center.y;
  const d = Math.hypot(dx, dy);
  const r = circle.radius;

  if (d < r - tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Point lies strictly inside the circle; real tangent lines do not exist.',
      { reason: 'point-inside-circle', distance: d, radius: r },
    );
  }

  const ux = d > EPSILON ? dx / d : 1;
  const uy = d > EPSILON ? dy / d : 0;
  if (Math.abs(d - r) <= tol) {
    const tx = circle.center.x + r * ux;
    const ty = circle.center.y + r * uy;
    const px = -uy;
    const py = ux;
    const span = Math.max(1, r * 0.75);
    const p1 = createPoint(`${prefix}_0_p1`, tx - span * px, ty - span * py);
    const p2 = createPoint(`${prefix}_0_p2`, tx + span * px, ty + span * py);
    return Object.freeze([createLine(`${prefix}_0`, p1, p2, metaOpts)]);
  }

  const touchpoints = computeTangentPoints(p, circle, {
    idPrefix: `${prefix}_tp`,
    tolerance: tol,
  });
  return Object.freeze(
    touchpoints.map((tp, idx) => createLine(`${prefix}_${idx}`, p, tp, metaOpts)),
  );
}

export type DirectionTargetInput =
  | LineEntity
  | VectorEntity
  | Point2D
  | { readonly angle: number }
  | { readonly line: LineEntity }
  | { readonly direction: VectorInput };

export interface ParallelTangentsOptions {
  readonly idPrefix?: string | undefined;
  readonly which?: IntersectionSelector | undefined;
  readonly nearTo?: PointInput | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

function resolve2DUnitDirection(input: DirectionTargetInput, op: string): readonly [number, number] {
  if (Array.isArray(input)) {
    const dx = validateFinite(input[0], op, 'direction[0]');
    const dy = validateFinite(input[1], op, 'direction[1]');
    if (input.length >= 3 && input[2] !== undefined) {
      const dz = validateFinite(input[2], op, 'direction[2]');
      if (Math.abs(dz) > EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, '2D tangent direction cannot have non-zero z component.');
      }
    }
    const len = Math.hypot(dx, dy);
    if (len <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Direction vector cannot be zero.');
    }
    return [dx / len, dy / len];
  }
  if (input !== null && typeof input === 'object' && 'kind' in input) {
    if (input.kind === 'line') {
      const line = input as LineEntity;
      if (line.is3D || Math.abs((line.p2.z ?? 0) - (line.p1.z ?? 0)) > EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, '2D parallel tangents require a 2D XY line.');
      }
      const norm = Math.hypot(line.a, line.b);
      if (norm <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Degenerate line has no 2D direction.');
      }
      return [-line.b / norm, line.a / norm];
    }
    if (input.kind === 'vector') {
      const v = input as VectorEntity;
      if (v.dz !== undefined && Math.abs(v.dz) > EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, '2D tangent vector cannot have non-zero dz.');
      }
      const len = Math.hypot(v.dx, v.dy);
      if (len <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Direction vector cannot be zero.');
      }
      return [v.dx / len, v.dy / len];
    }
  }
  if (input !== null && typeof input === 'object') {
    assertPlainObject(input, op);
    rejectUnknownKeys(input, ['angle', 'line', 'direction'], op);
    const obj = input as {
      readonly angle?: number | undefined;
      readonly line?: LineEntity | undefined;
      readonly direction?: VectorInput | undefined;
    };
    const count =
      (obj.angle !== undefined ? 1 : 0) +
      (obj.line !== undefined ? 1 : 0) +
      (obj.direction !== undefined ? 1 : 0);
    if (count !== 1) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        'Direction specification must provide exactly one of "angle", "line", or "direction".',
      );
    }
    if (obj.angle !== undefined) {
      const th = validateFinite(obj.angle, op, 'angle');
      return [Math.cos(th), Math.sin(th)];
    }
    if (obj.line !== undefined) {
      validateEntityKind(obj.line, ['line'], op);
      return resolve2DUnitDirection(obj.line, op);
    }
    return resolve2DUnitDirection(obj.direction as DirectionTargetInput, op);
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_INPUT,
    op,
    'Expected a LineEntity, VectorEntity, [dx, dy], or { angle | line | direction }.',
  );
}

function assert2DCircle(circle: CircleEntity, tol: number, op: string): void {
  if (circle.is3D && circle.normal && Math.hypot(circle.normal[0], circle.normal[1]) > tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'Operation requires a 2D XY circle (parallel to Oxy plane).',
      { reason: 'non-xy-circle' },
    );
  }
}

/**
 * Tangent lines (1 for parabola, 2 for circle/ellipse/hyperbola) to `target` parallel to `directionOrLine`.
 * Each returned `LineEntity` has `p1` at the exact tangent touchpoint on the curve.
 */
export function computeParallelTangents(
  directionOrLine: DirectionTargetInput,
  target: CircleEntity | ConicEntity,
  options: ParallelTangentsOptions = {},
): readonly LineEntity[] {
  const op = 'computeParallelTangents';
  validateEntityKind(target, ['circle', 'conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'which', 'nearTo', 'tolerance', 'meta'], op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);
  const prefix = options.idPrefix ?? `${target.id}_ptan`;
  validateId(`${prefix}_0`, op);
  const which = options.which !== undefined ? validateSelector(options.which, op) : 'all';
  const nearRef = options.nearTo !== undefined ? asPoint(options.nearTo, op, 'nearTo') : target.center;

  const [ux, uy] = resolve2DUnitDirection(directionOrLine, op);
  const nx = -uy;
  const ny = ux;

  const rawTouchpoints: Array<readonly [number, number]> = [];
  if (target.kind === 'circle') {
    assert2DCircle(target, tol, op);
    const cx = target.center.x;
    const cy = target.center.y;
    const r = target.radius;
    rawTouchpoints.push([cx + r * nx, cy + r * ny], [cx - r * nx, cy - r * ny]);
  } else {
    const dec = decomposeConic(target, tol, op);
    const cos = Math.cos(dec.angle);
    const sin = Math.sin(dec.angle);
    const du = ux * cos + uy * sin;
    const dv = -ux * sin + uy * cos;
    const nu = -dv;
    const nv = du;
    const toWorldPt = (lu: number, lv: number): readonly [number, number] => [
      dec.cx + lu * cos - lv * sin,
      dec.cy + lu * sin + lv * cos,
    ];

    if (dec.kind === 'ellipse') {
      const p = Math.hypot(dec.a * nu, dec.b * nv);
      const uT = (dec.a * dec.a * nu) / p;
      const vT = (dec.b * dec.b * nv) / p;
      rawTouchpoints.push(toWorldPt(uT, vT), toWorldPt(-uT, -vT));
    } else if (dec.kind === 'hyperbola') {
      const s = dec.a * dec.a * nu * nu - dec.b * dec.b * nv * nv;
      const scale = Math.max(1, dec.a * dec.a + dec.b * dec.b);
      if (s <= tol * scale) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'No real tangents to the hyperbola exist parallel to the specified direction.',
          { reason: 'no-parallel-tangents' },
        );
      }
      const p = Math.sqrt(s);
      const uT = (dec.a * dec.a * nu) / p;
      const vT = -(dec.b * dec.b * nv) / p;
      rawTouchpoints.push(toWorldPt(uT, vT), toWorldPt(-uT, -vT));
    } else {
      if (Math.abs(nu) <= tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'No finite tangent to the parabola exists parallel to its axis.',
          { reason: 'no-parallel-tangents' },
        );
      }
      const ratio = nv / nu;
      const vT = -2 * dec.f * ratio;
      const uT = dec.f * ratio * ratio;
      rawTouchpoints.push(toWorldPt(uT, vT));
    }
  }

  let selectedIndices: number[];
  if (which === 'all') {
    selectedIndices = rawTouchpoints.map((_, idx) => idx);
  } else if (which === 'first' || which === 0) {
    selectedIndices = rawTouchpoints.length >= 1 ? [0] : [];
  } else if (which === 'second' || which === 1) {
    selectedIndices = rawTouchpoints.length >= 2 ? [1] : [];
  } else if (rawTouchpoints.length === 0) {
    selectedIndices = [];
  } else {
    let bestIdx = 0;
    for (let i = 1; i < rawTouchpoints.length; i += 1) {
      const cur = rawTouchpoints[i]!;
      const best = rawTouchpoints[bestIdx]!;
      if (which === 'left' && cur[0] < best[0]) bestIdx = i;
      else if (which === 'right' && cur[0] > best[0]) bestIdx = i;
      else if (which === 'bottom' && cur[1] < best[1]) bestIdx = i;
      else if (which === 'top' && cur[1] > best[1]) bestIdx = i;
      else if (which === 'near' || which === 'far') {
        const curD = Math.hypot(cur[0] - nearRef.x, cur[1] - nearRef.y);
        const bestD = Math.hypot(best[0] - nearRef.x, best[1] - nearRef.y);
        if ((which === 'near' && curD < bestD) || (which === 'far' && curD > bestD)) {
          bestIdx = i;
        }
      }
    }
    selectedIndices = [bestIdx];
  }

  return Object.freeze(
    selectedIndices.map((rawIdx, outIdx) => {
      const [tx, ty] = rawTouchpoints[rawIdx]!;
      const tp = createPoint(`${prefix}_tp_${outIdx}`, tx, ty);
      const dp = createPoint(`${prefix}_dir_${outIdx}`, tx + ux, ty + uy);
      return createLine(`${prefix}_${outIdx}`, tp, dp, metaOpts);
    }),
  );
}

export interface CreateSecantOptions {
  readonly angle?: number | undefined;
  readonly direction?: VectorInput | undefined;
  readonly line?: LineEntity | undefined;
  readonly param?: number | undefined;
  readonly chordLength?: number | undefined;
  readonly solution?: 1 | 2 | undefined;
  readonly segment?: boolean | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

/**
 * Constructs a secant line through `point` intersecting `target` (circle or conic),
 * specified by `angle`, `direction`, `line`, `param`, or `chordLength`.
 * When two intersections exist, the returned `LineEntity` uses `[I1, I2]` as `[p1, p2]`.
 */
export function createSecant(
  id: Identifier,
  point: PointInput,
  target: CircleEntity | ConicEntity,
  options: CreateSecantOptions = {},
): LineEntity {
  const op = 'createSecant';
  const validId = validateId(id, op);
  const p = asPoint(point, op, 'point');
  if (p.z !== undefined && Math.abs(p.z) > EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'createSecant requires a 2D point.');
  }
  validateEntityKind(target, ['circle', 'conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    ['angle', 'direction', 'line', 'param', 'chordLength', 'solution', 'segment', 'tolerance', 'meta'],
    op,
  );
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);
  if (options.segment !== undefined && typeof options.segment !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
  }
  const solution = options.solution ?? 1;
  if (solution !== 1 && solution !== 2) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "solution" must be 1 or 2.');
  }

  const specCount =
    (options.angle !== undefined ? 1 : 0) +
    (options.direction !== undefined ? 1 : 0) +
    (options.line !== undefined ? 1 : 0) +
    (options.param !== undefined ? 1 : 0) +
    (options.chordLength !== undefined ? 1 : 0);
  if (specCount > 1) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      'Specify at most one of "angle", "direction", "line", "param", or "chordLength".',
    );
  }

  if (target.kind === 'circle') {
    assert2DCircle(target, tol, op);
    const cx = target.center.x;
    const cy = target.center.y;
    const r = target.radius;
    const dxCenter = cx - p.x;
    const dyCenter = cy - p.y;
    const dCenter = Math.hypot(dxCenter, dyCenter);

    let ux: number;
    let uy: number;
    if (options.angle !== undefined) {
      const th = validateFinite(options.angle, op, 'angle');
      ux = Math.cos(th);
      uy = Math.sin(th);
    } else if (options.direction !== undefined) {
      [ux, uy] = resolve2DUnitDirection(options.direction as DirectionTargetInput, op);
    } else if (options.line !== undefined) {
      validateEntityKind(options.line, ['line'], op);
      [ux, uy] = resolve2DUnitDirection(options.line, op);
    } else if (options.chordLength !== undefined) {
      const len = validateFinite(options.chordLength, op, 'chordLength');
      if (len <= tol) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'chordLength must be positive.');
      }
      if (len > 2 * r + tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          `chordLength (${len}) exceeds circle diameter (${2 * r}).`,
          { reason: 'chord-exceeds-diameter', chordLength: len, diameter: 2 * r },
        );
      }
      const half = Math.min(r, len / 2);
      const h = Math.sqrt(Math.max(0, r * r - half * half));
      if (dCenter < h - tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point lies too close to circle center to pass through a chord of the requested length.',
          { reason: 'no-secant-with-chord-length', distance: dCenter, requiredDistance: h },
        );
      }
      if (dCenter <= tol) {
        const th = solution === 2 ? Math.PI / 2 : 0;
        ux = Math.cos(th);
        uy = Math.sin(th);
      } else {
        const sinDelta = Math.min(1, h / dCenter);
        const delta = Math.asin(sinDelta);
        const theta0 = Math.atan2(dyCenter, dxCenter);
        const sign = solution === 2 ? -1 : 1;
        const th = theta0 + sign * delta;
        ux = Math.cos(th);
        uy = Math.sin(th);
      }
    } else {
      const param = options.param !== undefined ? validateFinite(options.param, op, 'param') : 0;
      const theta0 = dCenter > tol ? Math.atan2(dyCenter, dxCenter) : 0;
      let th: number;
      if (dCenter > r + tol) {
        const alphaMax = Math.asin(Math.min(1, r / dCenter));
        th = theta0 + param * alphaMax;
      } else {
        th = theta0 + param * (Math.PI / 2);
      }
      ux = Math.cos(th);
      uy = Math.sin(th);
    }

    const probe = createLine(`${validId}_probe`, p, [p.x + ux, p.y + uy]);
    const hits = intersectLineCircle(probe, target, { idPrefix: `${validId}_i`, tolerance: tol });
    if (hits.length === 0) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Secant line through the specified point does not intersect the circle.',
        { reason: 'no-intersection' },
      );
    }
    const lineOpts = {
      ...(options.segment !== undefined ? { segment: options.segment } : {}),
      ...(metaOpts ?? {}),
    };
    if (hits.length >= 2) {
      const proj0 = (hits[0]!.x - p.x) * ux + (hits[0]!.y - p.y) * uy;
      const proj1 = (hits[1]!.x - p.x) * ux + (hits[1]!.y - p.y) * uy;
      const [first, second] = proj0 <= proj1 ? [hits[0]!, hits[1]!] : [hits[1]!, hits[0]!];
      return createLine(validId, first, second, lineOpts);
    }
    const single = hits[0]!;
    if (Math.hypot(single.x - p.x, single.y - p.y) > tol) {
      return createLine(validId, p, single, lineOpts);
    }
    return createLine({ id: validId, point: single, direction: [ux, uy], ...lineOpts });
  }

  // Conic target
  if (options.chordLength !== undefined) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      'Option "chordLength" for createSecant is only supported on CircleEntity targets.',
    );
  }
  let ux: number;
  let uy: number;
  if (options.angle !== undefined) {
    const th = validateFinite(options.angle, op, 'angle');
    ux = Math.cos(th);
    uy = Math.sin(th);
  } else if (options.direction !== undefined) {
    [ux, uy] = resolve2DUnitDirection(options.direction as DirectionTargetInput, op);
  } else if (options.line !== undefined) {
    validateEntityKind(options.line, ['line'], op);
    [ux, uy] = resolve2DUnitDirection(options.line, op);
  } else {
    const param = options.param !== undefined ? validateFinite(options.param, op, 'param') : 0;
    const dxCenter = target.center.x - p.x;
    const dyCenter = target.center.y - p.y;
    const dCenter = Math.hypot(dxCenter, dyCenter);
    const theta0 = dCenter > tol ? Math.atan2(dyCenter, dxCenter) : 0;
    const th = theta0 + param * (Math.PI / 2);
    ux = Math.cos(th);
    uy = Math.sin(th);
  }

  const probe = createLine(`${validId}_probe`, p, [p.x + ux, p.y + uy]);
  const hits = intersectLineConic(probe, target, { idPrefix: `${validId}_i`, tolerance: tol });
  if (hits.length === 0) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Secant line through the specified point does not intersect the conic.',
      { reason: 'no-intersection' },
    );
  }
  const lineOpts = {
    ...(options.segment !== undefined ? { segment: options.segment } : {}),
    ...(metaOpts ?? {}),
  };
  if (hits.length >= 2) {
    const proj0 = (hits[0]!.x - p.x) * ux + (hits[0]!.y - p.y) * uy;
    const proj1 = (hits[1]!.x - p.x) * ux + (hits[1]!.y - p.y) * uy;
    const [first, second] = proj0 <= proj1 ? [hits[0]!, hits[1]!] : [hits[1]!, hits[0]!];
    return createLine(validId, first, second, lineOpts);
  }
  const single = hits[0]!;
  if (Math.hypot(single.x - p.x, single.y - p.y) > tol) {
    return createLine(validId, p, single, lineOpts);
  }
  return createLine({ id: validId, point: single, direction: [ux, uy], ...lineOpts });
}

export interface CreateChordOfLengthOptions {
  readonly point?: PointInput | undefined;
  readonly angle?: number | undefined;
  readonly direction?: VectorInput | undefined;
  readonly line?: LineEntity | undefined;
  readonly solution?: 1 | 2 | undefined;
  readonly segment?: boolean | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

/**
 * Constructs a chord segment of `circle` with Euclidean length `length` (`0 < length <= 2R`),
 * either passing through `point` or parallel to `angle` / `direction` / `line`.
 */
export function createChordOfLength(
  id: Identifier,
  circle: CircleEntity,
  length: number,
  options: CreateChordOfLengthOptions = {},
): LineEntity {
  const op = 'createChordOfLength';
  const validId = validateId(id, op);
  validateEntityKind(circle, ['circle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    ['point', 'angle', 'direction', 'line', 'solution', 'segment', 'tolerance', 'meta'],
    op,
  );
  const tol = validateTolerance(options.tolerance, op);
  assert2DCircle(circle, tol, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);
  const len = validateFinite(length, op, 'length');
  if (len <= tol) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Chord length must be positive.');
  }
  if (len > 2 * circle.radius + tol) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      `Chord length (${len}) exceeds circle diameter (${2 * circle.radius}).`,
      { reason: 'chord-exceeds-diameter', length: len, diameter: 2 * circle.radius },
    );
  }
  if (options.segment !== undefined && typeof options.segment !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
  }
  const segment = options.segment ?? true;
  const solution = options.solution ?? 1;
  if (solution !== 1 && solution !== 2) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "solution" must be 1 or 2.');
  }

  const hasPoint = options.point !== undefined;
  const dirCount =
    (options.angle !== undefined ? 1 : 0) +
    (options.direction !== undefined ? 1 : 0) +
    (options.line !== undefined ? 1 : 0);
  if (hasPoint && dirCount > 0) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      'Specify either "point" or a direction ("angle" / "direction" / "line"), not both.',
    );
  }
  if (dirCount > 1) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      'Specify at most one of "angle", "direction", or "line".',
    );
  }

  if (hasPoint) {
    return createSecant(validId, options.point!, circle, {
      chordLength: len,
      solution,
      segment,
      tolerance: tol,
      ...(metaOpts ?? {}),
    });
  }

  let ux: number;
  let uy: number;
  if (options.angle !== undefined) {
    const th = validateFinite(options.angle, op, 'angle');
    ux = Math.cos(th);
    uy = Math.sin(th);
  } else if (options.direction !== undefined) {
    [ux, uy] = resolve2DUnitDirection(options.direction as DirectionTargetInput, op);
  } else if (options.line !== undefined) {
    validateEntityKind(options.line, ['line'], op);
    [ux, uy] = resolve2DUnitDirection(options.line, op);
  } else {
    ux = 1;
    uy = 0;
  }

  const nx = -uy;
  const ny = ux;
  const half = Math.min(circle.radius, len / 2);
  const h = Math.sqrt(Math.max(0, circle.radius * circle.radius - half * half));
  const sign = solution === 2 ? -1 : 1;
  const mx = circle.center.x + sign * h * nx;
  const my = circle.center.y + sign * h * ny;
  const p1 = createPoint(`${validId}_p1`, mx - half * ux, my - half * uy);
  const p2 = createPoint(`${validId}_p2`, mx + half * ux, my + half * uy);
  return createLine(validId, p1, p2, { segment, ...(metaOpts ?? {}) });
}

export type TangentCirclesSpec =
  | {
      readonly kind?: 'ppl' | undefined;
      readonly p1: PointInput;
      readonly p2: PointInput;
      readonly line: LineEntity;
    }
  | {
      readonly kind?: 'ppl' | undefined;
      readonly points: readonly [PointInput, PointInput];
      readonly line: LineEntity;
    }
  | {
      readonly kind?: 'pll' | undefined;
      readonly point: PointInput;
      readonly line1: LineEntity;
      readonly line2: LineEntity;
    }
  | {
      readonly kind?: 'pll' | undefined;
      readonly point: PointInput;
      readonly lines: readonly [LineEntity, LineEntity];
    }
  | {
      readonly kind?: 'ppc' | undefined;
      readonly p1: PointInput;
      readonly p2: PointInput;
      readonly circle: CircleEntity;
    }
  | {
      readonly kind?: 'ppc' | undefined;
      readonly points: readonly [PointInput, PointInput];
      readonly circle: CircleEntity;
    }
  | {
      readonly kind?: 'llr' | undefined;
      readonly line1: LineEntity;
      readonly line2: LineEntity;
      readonly radius: number;
    }
  | {
      readonly kind?: 'llr' | undefined;
      readonly lines: readonly [LineEntity, LineEntity];
      readonly radius: number;
    }
  | {
      readonly kind?: 'ccc' | undefined;
      readonly c1: CircleEntity;
      readonly c2: CircleEntity;
      readonly c3: CircleEntity;
      readonly contact?: ApolloniusContactSpec | undefined;
    }
  | {
      readonly kind?: 'ccc' | undefined;
      readonly circles: readonly [CircleEntity, CircleEntity, CircleEntity];
      readonly contact?: ApolloniusContactSpec | undefined;
    };

export interface TangentCirclesOptions {
  readonly idPrefix?: string | undefined;
  readonly id?: Identifier | undefined;
  readonly solution?: number | undefined;
  readonly which?: IntersectionSelector | undefined;
  readonly nearTo?: PointInput | undefined;
  readonly filter?: ((circle: CircleEntity) => boolean) | undefined;
  readonly contact?: ApolloniusContactSpec | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

function resolveTangentCirclesSpec(
  spec: TangentCirclesSpec,
  contactOpt: ApolloniusContactSpec | undefined,
  op: string,
): TangentCircleInternalSpec {
  assertPlainObject(spec, op);
  rejectUnknownKeys(
    spec,
    ['kind', 'p1', 'p2', 'points', 'point', 'line', 'line1', 'line2', 'lines', 'circle', 'radius', 'c1', 'c2', 'c3', 'circles', 'contact'],
    op,
  );
  const s = spec as Record<string, unknown>;
  let kind: TangentCircleProblemKind | undefined;
  if (s.kind !== undefined) {
    if (s.kind !== 'ppl' && s.kind !== 'pll' && s.kind !== 'ppc' && s.kind !== 'llr' && s.kind !== 'ccc') {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Invalid tangent circle problem kind "${String(s.kind)}". Expected 'ppl', 'pll', 'ppc', 'llr', or 'ccc'.`,
      );
    }
    kind = s.kind;
  } else if (s.line !== undefined && (s.points !== undefined || s.p1 !== undefined || s.p2 !== undefined)) {
    kind = 'ppl';
  } else if (s.point !== undefined && (s.lines !== undefined || s.line1 !== undefined || s.line2 !== undefined)) {
    kind = 'pll';
  } else if (s.circle !== undefined && (s.points !== undefined || s.p1 !== undefined || s.p2 !== undefined)) {
    kind = 'ppc';
  } else if (s.radius !== undefined && (s.lines !== undefined || s.line1 !== undefined || s.line2 !== undefined)) {
    kind = 'llr';
  } else if (s.circles !== undefined || s.c1 !== undefined || s.c2 !== undefined || s.c3 !== undefined) {
    kind = 'ccc';
  } else {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'Cannot determine tangent circle problem kind from spec (expected ppl, pll, ppc, llr, or ccc).',
    );
  }

  if (kind !== 'ccc' && (contactOpt !== undefined || s.contact !== undefined)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `Option "contact" is only supported for "ccc" problems, not "${kind}".`,
    );
  }

  if (kind === 'ppl') {
    const pts = (s.points as readonly PointInput[] | undefined) ??
      (s.p1 !== undefined && s.p2 !== undefined ? [s.p1 as PointInput, s.p2 as PointInput] : undefined);
    if (!Array.isArray(pts) || pts.length !== 2 || s.line === undefined) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'PPL requires { p1, p2, line } or { points: [p1, p2], line }.');
    }
    return { kind: 'ppl', p1: pts[0]!, p2: pts[1]!, line: s.line as LineEntity };
  }
  if (kind === 'pll') {
    const lns = (s.lines as readonly LineEntity[] | undefined) ??
      (s.line1 !== undefined && s.line2 !== undefined ? [s.line1 as LineEntity, s.line2 as LineEntity] : undefined);
    if (s.point === undefined || !Array.isArray(lns) || lns.length !== 2) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'PLL requires { point, line1, line2 } or { point, lines: [line1, line2] }.',
      );
    }
    return { kind: 'pll', point: s.point as PointInput, line1: lns[0]!, line2: lns[1]! };
  }
  if (kind === 'ppc') {
    const pts = (s.points as readonly PointInput[] | undefined) ??
      (s.p1 !== undefined && s.p2 !== undefined ? [s.p1 as PointInput, s.p2 as PointInput] : undefined);
    if (!Array.isArray(pts) || pts.length !== 2 || s.circle === undefined) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'PPC requires { p1, p2, circle } or { points: [p1, p2], circle }.');
    }
    return { kind: 'ppc', p1: pts[0]!, p2: pts[1]!, circle: s.circle as CircleEntity };
  }
  if (kind === 'llr') {
    const lns = (s.lines as readonly LineEntity[] | undefined) ??
      (s.line1 !== undefined && s.line2 !== undefined ? [s.line1 as LineEntity, s.line2 as LineEntity] : undefined);
    if (!Array.isArray(lns) || lns.length !== 2 || s.radius === undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'LLR requires { line1, line2, radius } or { lines: [line1, line2], radius }.',
      );
    }
    return { kind: 'llr', line1: lns[0]!, line2: lns[1]!, radius: s.radius as number };
  }

  const cs = (s.circles as readonly CircleEntity[] | undefined) ??
    (s.c1 !== undefined && s.c2 !== undefined && s.c3 !== undefined
      ? [s.c1 as CircleEntity, s.c2 as CircleEntity, s.c3 as CircleEntity]
      : undefined);
  if (!Array.isArray(cs) || cs.length !== 3) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'CCC requires { c1, c2, c3 } or { circles: [c1, c2, c3] }.',
    );
  }
  return {
    kind: 'ccc',
    c1: cs[0]!,
    c2: cs[1]!,
    c3: cs[2]!,
    contact: (contactOpt ?? (s.contact as ApolloniusContactSpec | undefined)),
  };
}

/**
 * Solves classical tangent circle / Apollonius construction problems:
 * - `ppl`: circles through 2 points tangent to a line (0–2 solutions)
 * - `pll`: circles through 1 point tangent to 2 lines (0–2 solutions)
 * - `ppc`: circles through 2 points tangent to a circle (0–2 solutions)
 * - `llr`: circles of given radius tangent to 2 lines (0 or 4 solutions)
 * - `ccc`: Apollonius circles tangent to 3 circles (0–8 solutions, filterable via `contact`)
 */
export function computeTangentCircles(
  spec: TangentCirclesSpec,
  options: TangentCirclesOptions = {},
): readonly CircleEntity[] {
  const op = 'computeTangentCircles';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'id', 'solution', 'which', 'nearTo', 'filter', 'contact', 'tolerance', 'meta'], op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);
  const prefix = options.idPrefix ?? 'tc';
  const singleId = options.id !== undefined ? validateId(options.id, op) : undefined;
  validateId(`${prefix}_0`, op);

  if (options.solution !== undefined && options.which !== undefined) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Specify either "solution" or "which", not both.');
  }
  if (options.solution !== undefined) {
    validateFinite(options.solution, op, 'solution');
    if (!Number.isInteger(options.solution) || options.solution < 1) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "solution" must be a positive integer >= 1.');
    }
  }
  const which = options.which !== undefined ? validateSelector(options.which, op) : 'all';
  if (options.filter !== undefined && typeof options.filter !== 'function') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "filter" must be a predicate function.');
  }
  const nearRef = options.nearTo !== undefined ? asPoint(options.nearTo, op, 'nearTo') : asPoint([0, 0], op, 'nearTo');

  const internalSpec = resolveTangentCirclesSpec(spec, options.contact, op);
  const rawSols = solveTangentCircleSystemInternal(internalSpec, tol, op);

  let candidates = rawSols.map((sol, idx) =>
    createCircle(`${prefix}_raw_${idx}`, [sol.cx, sol.cy], sol.r, metaOpts),
  );

  if (options.filter !== undefined) {
    const pred = options.filter;
    candidates = candidates.filter((c) => Boolean(pred(c)));
  }

  let selected: CircleEntity[];
  if (options.solution !== undefined) {
    const idx = options.solution - 1;
    selected = idx < candidates.length ? [candidates[idx]!] : [];
  } else if (which === 'all') {
    selected = candidates;
  } else if (which === 'first' || which === 0) {
    selected = candidates.length >= 1 ? [candidates[0]!] : [];
  } else if (which === 'second' || which === 1) {
    selected = candidates.length >= 2 ? [candidates[1]!] : [];
  } else if (candidates.length === 0) {
    selected = [];
  } else {
    let best = candidates[0]!;
    for (let i = 1; i < candidates.length; i += 1) {
      const cur = candidates[i]!;
      if (which === 'left' && cur.center.x < best.center.x) best = cur;
      else if (which === 'right' && cur.center.x > best.center.x) best = cur;
      else if (which === 'bottom' && cur.center.y < best.center.y) best = cur;
      else if (which === 'top' && cur.center.y > best.center.y) best = cur;
      else if (which === 'near' || which === 'far') {
        const curD = Math.hypot(cur.center.x - nearRef.x, cur.center.y - nearRef.y);
        const bestD = Math.hypot(best.center.x - nearRef.x, best.center.y - nearRef.y);
        if ((which === 'near' && curD < bestD) || (which === 'far' && curD > bestD)) {
          best = cur;
        }
      }
    }
    selected = [best];
  }

  const out = selected.map((c, idx) => {
    const targetId = singleId !== undefined && selected.length === 1 ? singleId : `${prefix}_${idx}`;
    return createCircle(targetId, [c.center.x, c.center.y], c.radius, metaOpts);
  });
  return Object.freeze(out);
}

type CanonicalConic =
  | {
      readonly kind: 'ellipse';
      readonly cx: number;
      readonly cy: number;
      readonly angle: number;
      readonly a: number;
      readonly b: number;
    }
  | {
      readonly kind: 'hyperbola';
      readonly cx: number;
      readonly cy: number;
      readonly angle: number;
      readonly a: number;
      readonly b: number;
    }
  | {
      readonly kind: 'parabola';
      readonly cx: number;
      readonly cy: number;
      readonly angle: number;
      readonly f: number;
    };

function decomposeConic(conic: ConicEntity, tol: number, op: string): CanonicalConic {
  const cx0 = conic.center.x;
  const cy0 = conic.center.y;
  const theta = conic.rotation ?? 0;

  if (conic.conicType === 'ellipse' && conic.semiMajor !== undefined && conic.semiMinor !== undefined) {
    const a = Math.max(conic.semiMajor, conic.semiMinor);
    const b = Math.min(conic.semiMajor, conic.semiMinor);
    const angle = conic.semiMajor >= conic.semiMinor ? theta : theta + Math.PI / 2;
    return { kind: 'ellipse', cx: cx0, cy: cy0, angle, a, b };
  }

  if (conic.conicType === 'hyperbola' && conic.semiMajor !== undefined && conic.semiMinor !== undefined) {
    return { kind: 'hyperbola', cx: cx0, cy: cy0, angle: theta, a: conic.semiMajor, b: conic.semiMinor };
  }

  if (conic.conicType === 'parabola' && conic.focalLength !== undefined) {
    if (Math.abs(conic.focalLength) <= tol) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Parabola focalLength cannot be zero.');
    }
    return { kind: 'parabola', cx: cx0, cy: cy0, angle: theta, f: conic.focalLength };
  }

  if (conic.coefficients !== undefined) {
    const [A0, B0, C0, D0, E0, F0] = conic.coefficients;
    const maxC = Math.max(
      1e-15,
      Math.abs(A0),
      Math.abs(B0),
      Math.abs(C0),
      Math.abs(D0),
      Math.abs(E0),
      Math.abs(F0),
    );
    const A = A0 / maxC;
    const B = B0 / maxC;
    const C = C0 / maxC;
    const D = D0 / maxC;
    const E = E0 / maxC;
    const F = F0 / maxC;
    const quadScale = Math.max(1e-12, Math.hypot(A, B, C));
    const qTol = Math.max(tol, 1e-8) * quadScale;
    const rot = Math.abs(B) <= EPSILON * quadScale ? 0 : 0.5 * Math.atan2(B, A - C);
    const rc = Math.cos(rot);
    const rs = Math.sin(rot);
    const Ap = A * rc * rc + B * rc * rs + C * rs * rs;
    const Cp = A * rs * rs - B * rc * rs + C * rc * rc;
    const Dp = D * rc + E * rs;
    const Ep = -D * rs + E * rc;
    const toWorld = (u: number, v: number): readonly [number, number] => [u * rc - v * rs, u * rs + v * rc];

    if (Math.abs(Ap) > qTol && Math.abs(Cp) > qTol) {
      const u0 = -Dp / (2 * Ap);
      const v0 = -Ep / (2 * Cp);
      const K = Ap * u0 * u0 + Cp * v0 * v0 - F;
      const kTol = tol * Math.max(1e-12, Math.abs(Ap * u0 * u0) + Math.abs(Cp * v0 * v0) + Math.abs(F));
      if (Math.abs(K) <= kTol) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate conic has no non-degenerate axes.');
      }
      const l1 = K / Ap;
      const l2 = K / Cp;
      const [wcx, wcy] = toWorld(u0, v0);
      if (l1 > 0 && l2 > 0) {
        const a = Math.sqrt(Math.max(l1, l2));
        const b = Math.sqrt(Math.min(l1, l2));
        const angle = l1 >= l2 ? rot : rot + Math.PI / 2;
        return { kind: 'ellipse', cx: wcx, cy: wcy, angle, a, b };
      }
      if (l1 * l2 < 0) {
        if (l1 > 0) {
          return { kind: 'hyperbola', cx: wcx, cy: wcy, angle: rot, a: Math.sqrt(l1), b: Math.sqrt(-l2) };
        }
        return { kind: 'hyperbola', cx: wcx, cy: wcy, angle: rot + Math.PI / 2, a: Math.sqrt(l2), b: Math.sqrt(-l1) };
      }
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Imaginary conic has no real geometry.');
    }

    if (Math.abs(Ap) <= qTol && Math.abs(Cp) > qTol) {
      const dTol = tol * Math.max(1e-12, Math.abs(Cp), Math.abs(Ep), Math.abs(F));
      if (Math.abs(Dp) <= dTol) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate parabola coefficients.');
      }
      const v0 = -Ep / (2 * Cp);
      const u0 = (Cp * v0 * v0 - F) / Dp;
      const f = -Dp / (4 * Cp);
      const [wcx, wcy] = toWorld(u0, v0);
      return { kind: 'parabola', cx: wcx, cy: wcy, angle: rot, f };
    }

    if (Math.abs(Cp) <= qTol && Math.abs(Ap) > qTol) {
      const eTol = tol * Math.max(1e-12, Math.abs(Ap), Math.abs(Dp), Math.abs(F));
      if (Math.abs(Ep) <= eTol) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate parabola coefficients.');
      }
      const u0 = -Dp / (2 * Ap);
      const v0 = (Ap * u0 * u0 - F) / Ep;
      const f = -Ep / (4 * Ap);
      const [wcx, wcy] = toWorld(u0, v0);
      return { kind: 'parabola', cx: wcx, cy: wcy, angle: rot + Math.PI / 2, f };
    }
  }

  throw new FastGeoError(
    FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
    op,
    `Insufficient parameters to analyze conic "${conic.id}".`,
    { reason: 'missing-conic-parameters', conicType: conic.conicType },
  );
}

/**
 * Foci (`F1`, `F2` for ellipse/hyperbola; single focus `F` for parabola or circle) of a `ConicEntity`.
 * Supports canonical parameters (`semiMajor`, `semiMinor`, `focalLength`, `rotation`, `center`)
 * as well as quadratic `coefficients` `[A, B, C, D, E, F]` (`Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0`).
 */
export function computeConicFoci(
  conic: ConicEntity,
  options: IntersectionPointsOptions = {},
): readonly PointEntity[] {
  const op = 'computeConicFoci';
  validateEntityKind(conic, ['conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'tolerance', 'meta'], op);
  const prefix = options.idPrefix ?? `${conic.id}_focus`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  if (
    conic.focalLength !== undefined &&
    (conic.semiMajor === undefined || conic.semiMinor === undefined) &&
    conic.coefficients === undefined &&
    (conic.conicType === 'ellipse' || conic.conicType === 'hyperbola')
  ) {
    const c = Math.abs(conic.focalLength);
    if (c <= tol) {
      if (conic.conicType === 'hyperbola') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate hyperbola focal distance.');
      }
      return Object.freeze([createPoint(`${prefix}_0`, conic.center.x, conic.center.y, metaOpts)]);
    }
    const theta = conic.rotation ?? 0;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    return Object.freeze([
      createPoint(`${prefix}_0`, conic.center.x - c * cos, conic.center.y - c * sin, metaOpts),
      createPoint(`${prefix}_1`, conic.center.x + c * cos, conic.center.y + c * sin, metaOpts),
    ]);
  }

  const dec = decomposeConic(conic, tol, op);
  const cos = Math.cos(dec.angle);
  const sin = Math.sin(dec.angle);
  const pt = (idx: number, lx: number, ly: number): PointEntity =>
    createPoint(`${prefix}_${idx}`, dec.cx + lx * cos - ly * sin, dec.cy + lx * sin + ly * cos, metaOpts);

  if (dec.kind === 'ellipse') {
    if (Math.abs(dec.a - dec.b) <= tol) {
      return Object.freeze([pt(0, 0, 0)]);
    }
    const c = Math.sqrt(Math.max(0, dec.a * dec.a - dec.b * dec.b));
    return Object.freeze([pt(0, -c, 0), pt(1, c, 0)]);
  }
  if (dec.kind === 'hyperbola') {
    const c = Math.hypot(dec.a, dec.b);
    return Object.freeze([pt(0, -c, 0), pt(1, c, 0)]);
  }
  return Object.freeze([pt(0, dec.f, 0)]);
}

/**
 * Asymptote lines (tiệm cận) of a hyperbola `ConicEntity`.
 */
export function computeConicAsymptotes(
  conic: ConicEntity,
  options: IntersectionPointsOptions = {},
): readonly LineEntity[] {
  const op = 'computeConicAsymptotes';
  validateEntityKind(conic, ['conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'tolerance', 'meta'], op);
  const prefix = options.idPrefix ?? `${conic.id}_asym`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const dec = decomposeConic(conic, tol, op);
  if (dec.kind !== 'hyperbola') {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Only hyperbola conics have real asymptotes.',
      { reason: 'no-real-asymptotes', conicType: conic.conicType },
    );
  }
  const cos = Math.cos(dec.angle);
  const sin = Math.sin(dec.angle);
  const toWorld = (lx: number, ly: number): readonly [number, number] => [
    dec.cx + lx * cos - ly * sin,
    dec.cy + lx * sin + ly * cos,
  ];
  const center = toWorld(0, 0);
  return Object.freeze([
    createLine(`${prefix}_0`, center, toWorld(dec.a, dec.b), metaOpts),
    createLine(`${prefix}_1`, center, toWorld(dec.a, -dec.b), metaOpts),
  ]);
}

/**
 * Directrices (đường chuẩn) of an ellipse (2 lines), hyperbola (2 lines), or parabola (1 line).
 */
export function computeConicDirectrices(
  conic: ConicEntity,
  options: IntersectionPointsOptions = {},
): readonly LineEntity[] {
  const op = 'computeConicDirectrices';
  validateEntityKind(conic, ['conic'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['idPrefix', 'tolerance', 'meta'], op);
  const prefix = options.idPrefix ?? `${conic.id}_dir`;
  validateId(`${prefix}_0`, op);
  const tol = validateTolerance(options.tolerance, op);
  const metaOpts = makeOptionalMetaOpts(options.meta, op);

  const dec = decomposeConic(conic, tol, op);
  const cos = Math.cos(dec.angle);
  const sin = Math.sin(dec.angle);
  const toWorld = (lx: number, ly: number): readonly [number, number] => [
    dec.cx + lx * cos - ly * sin,
    dec.cy + lx * sin + ly * cos,
  ];

  if (dec.kind === 'parabola') {
    return Object.freeze([
      createLine(`${prefix}_0`, toWorld(-dec.f, 0), toWorld(-dec.f, 1), metaOpts),
    ]);
  }

  if (dec.kind === 'ellipse') {
    if (Math.abs(dec.a - dec.b) <= tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Circle has no finite directrices (eccentricity = 0).',
        { reason: 'zero-eccentricity' },
      );
    }
    const c = Math.sqrt(Math.max(0, dec.a * dec.a - dec.b * dec.b));
    const d = (dec.a * dec.a) / c;
    return Object.freeze([
      createLine(`${prefix}_0`, toWorld(-d, 0), toWorld(-d, 1), metaOpts),
      createLine(`${prefix}_1`, toWorld(d, 0), toWorld(d, 1), metaOpts),
    ]);
  }

  const c = Math.hypot(dec.a, dec.b);
  const d = (dec.a * dec.a) / c;
  return Object.freeze([
    createLine(`${prefix}_0`, toWorld(-d, 0), toWorld(-d, 1), metaOpts),
    createLine(`${prefix}_1`, toWorld(d, 0), toWorld(d, 1), metaOpts),
  ]);
}

export interface LocusOptions {
  readonly signal?: AbortSignalLike | undefined;
  readonly idPrefix?: string | undefined;
}

export interface LocusRandomOptions {
  readonly signal?: AbortSignalLike | undefined;
  readonly idPrefix?: string | undefined;
  readonly seed?: number | undefined;
}

export function computeLocusSamples(
  fn: (t: number) => PointInput,
  range: readonly [number, number],
  steps?: number,
  options?: LocusOptions,
): readonly PointEntity[];
export function computeLocusSamples(
  spec: RandomPointsSpec,
  count?: number,
  options?: LocusRandomOptions,
): readonly PointEntity[];
export function computeLocusSamples(
  fnOrSpec: ((t: number) => PointInput) | RandomPointsSpec,
  rangeOrCount: (readonly [number, number]) | number = 32,
  stepsOrOptions?: number | LocusRandomOptions,
  maybeOptions: LocusOptions = {},
): readonly PointEntity[] {
  const op = 'computeLocusSamples';
  if (typeof fnOrSpec !== 'function') {
    assertPlainObject(fnOrSpec, op);
    const count = rangeOrCount === undefined ? 32 : (rangeOrCount as number);
    const randOpts = stepsOrOptions === undefined ? {} : (stepsOrOptions as LocusRandomOptions);
    assertPlainObject(randOpts, op);
    rejectUnknownKeys(randOpts, ['signal', 'idPrefix', 'seed'], op);
    return generateRandomPointsInternal(
      fnOrSpec,
      count,
      {
        seed: randOpts.seed,
        idPrefix: randOpts.idPrefix,
        signal: randOpts.signal,
      },
      op,
    );
  }
  const range = rangeOrCount as readonly [number, number];
  const steps = stepsOrOptions === undefined ? 64 : (stepsOrOptions as number);
  const options = maybeOptions;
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
    const pt = asPoint(fnOrSpec(t), op, `${prefix}_${i}`);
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

export function solveGeo(spec: GeoSolveSpec): MathValue | TrigRatiosResult | readonly [number, number, number];
export function solveGeo(
  objective: (params: readonly number[]) => number,
  initialGuess: readonly number[],
  options?: SolveOptions,
): SolveResult;
export function solveGeo(
  objectiveOrSpec: ((params: readonly number[]) => number) | GeoSolveSpec,
  initialGuess?: readonly number[],
  options: SolveOptions = {},
): SolveResult | MathValue | TrigRatiosResult | readonly [number, number, number] {
  const op = 'solveGeo';
  if (typeof objectiveOrSpec === 'object' && objectiveOrSpec !== null && 'type' in objectiveOrSpec) {
    const spec = objectiveOrSpec;
    switch (spec.type) {
      case 'distance':
        return computeDistance(spec.from, spec.to);
      case 'angle': {
        if (spec.between.length === 3) {
          return computeTrigRatios(spec.between[0], spec.between[1], spec.between[2], {
            unit: spec.unit,
            signed: spec.signed,
            directed: spec.directed,
            normal: spec.normal,
          });
        }
        return computeTrigRatios(spec.between[0], spec.between[1], {
          unit: spec.unit,
          signed: spec.signed,
          directed: spec.directed,
          normal: spec.normal,
        });
      }
      case 'triangle-area': {
        const pts = spec.points ?? spec.vertices;
        if (spec.of && spec.of.kind === 'triangle') {
          return computeArea(spec.of, { signed: spec.signed, normal: spec.normal });
        }
        if (!pts || pts.length !== 3) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'triangle-area requires 3 points or a TriangleEntity.');
        }
        return computePolygonArea(pts, { signed: spec.signed, normal: spec.normal });
      }
      case 'area':
      case 'polygon-area': {
        if (spec.of !== undefined) {
          return computeArea(spec.of, { signed: spec.signed, normal: spec.normal });
        }
        const pts = spec.points ?? spec.vertices;
        if (!pts) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, `${spec.type} requires "of" or "points"/"vertices".`);
        }
        return computePolygonArea(pts, { signed: spec.signed, normal: spec.normal });
      }
      case 'perimeter': {
        if (spec.of !== undefined) {
          return getValue(spec.of, 'perimeter');
        }
        const pts = spec.points ?? spec.vertices;
        if (!pts) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'perimeter requires "of" or "points"/"vertices".');
        }
        return computePolygonPerimeter(pts);
      }
      case 'tetrahedron-volume':
        return computeTetrahedronVolume(
          spec.points[0],
          spec.points[1],
          spec.points[2],
          spec.points[3],
          { signed: spec.signed },
        );
      case 'power': {
        const target = spec.circle ?? spec.sphere;
        if (!target) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'power requires "circle" or "sphere".');
        }
        return computePower(spec.point, target);
      }
      case 'tangent-length': {
        const target = spec.circle ?? spec.sphere;
        if (!target) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'tangent-length requires "circle" or "sphere".');
        }
        return computeTangentLength(spec.point, target);
      }
      case 'barycentric-coords':
        return toBarycentric(spec.triangle, spec.point);
      default:
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          `Unsupported solveGeo spec type "${String((spec as { type?: unknown }).type)}".`,
        );
    }
  }

  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance', 'maxIterations', 'signal'], op);
  if (!Array.isArray(initialGuess) || initialGuess.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'initialGuess must be a non-empty number array.');
  }
  const objective = objectiveOrSpec;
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
  options: OptimizeOptions = {},
): OptimizeResult {
  const op = 'solveOptimization';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['tolerance', 'maxIterations', 'signal', 'mode', 'samples'], op);
  if (!Array.isArray(bounds) || bounds.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'bounds must be a non-empty array of [min, max].');
  }
  const validatedBounds = bounds.map((b) => validateRange(b, op));
  const mode = options.mode ?? 'min';
  if (mode !== 'min' && mode !== 'max') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `mode must be "min" or "max".`);
  }
  const tol = options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : 1e-7;
  const maxIter =
    options.maxIterations !== undefined ? Math.floor(validateFinite(options.maxIterations, op, 'maxIterations')) : 200;
  enforceLimit(maxIter, 50000, op, 'maxIterations');
  const samples =
    options.samples !== undefined ? Math.floor(validateFinite(options.samples, op, 'samples')) : 1;
  if (samples < 1) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'samples must be >= 1.');
  }
  enforceLimit(samples, 5000, op, 'samples');

  const sign = mode === 'min' ? 1 : -1;
  const evalSigned = (p: readonly number[]): number => sign * objective(p);

  // Build candidate starting points (always includes midpoint, plus optional deterministic seeds)
  const mid = validatedBounds.map(([lo, hi]) => (lo + hi) / 2);
  const seeds: number[][] = [mid];
  if (samples > 1) {
    const dim = validatedBounds.length;
    if (dim === 1) {
      const [lo, hi] = validatedBounds[0]!;
      for (let i = 0; i < samples; i += 1) {
        seeds.push([lo + (i / (samples - 1)) * (hi - lo)]);
      }
    } else {
      // Quasi-random golden-ratio Kronecker sequence over bounds
      const primes = [2, 3, 5, 7, 11, 13, 17, 19];
      for (let i = 0; i < samples; i += 1) {
        const pt: number[] = [];
        for (let d = 0; d < dim; d += 1) {
          const [lo, hi] = validatedBounds[d]!;
          const alpha = Math.sqrt(primes[d % primes.length]!) % 1;
          const frac = ((i + 1) * alpha) % 1;
          pt.push(lo + frac * (hi - lo));
        }
        seeds.push(pt);
      }
    }
  }

  // Score seeds and refine the top candidates (up to 4) via coordinate-wise golden-section search
  const scored = seeds
    .map((pt) => {
      checkAborted(options.signal, op);
      return { pt, val: evalSigned(pt) };
    })
    .sort((a, b) => a.val - b.val)
    .slice(0, samples > 1 ? Math.min(4, seeds.length) : 1);

  const phi = (Math.sqrt(5) - 1) / 2;
  let globalBestSigned = Infinity;
  let globalBestParams: number[] = [...mid];
  let totalIterations = 0;

  for (const seed of scored) {
    const x = [...seed.pt];
    let bestSigned = evalSigned(x);
    if (seed.val < globalBestSigned) {
      globalBestSigned = seed.val;
      globalBestParams = [...seed.pt];
    }
    for (let iter = 0; iter < maxIter; iter += 1) {
      checkAborted(options.signal, op);
      totalIterations += 1;
      let maxMove = 0;
      for (let d = 0; d < x.length; d += 1) {
        const [fullLo, fullHi] = validatedBounds[d]!;
        let a = fullLo;
        let b = fullHi;
        if (samples > 1 && iter === 0) {
          const halfWin =
            x.length === 1
              ? (fullHi - fullLo) / Math.max(1, samples - 1)
              : (fullHi - fullLo) / Math.max(2, Math.sqrt(samples));
          a = Math.max(fullLo, x[d]! - halfWin);
          b = Math.min(fullHi, x[d]! + halfWin);
        }
        let x1 = b - phi * (b - a);
        let x2 = a + phi * (b - a);
        const saved = x[d]!;
        x[d] = x1;
        let f1 = evalSigned(x);
        x[d] = x2;
        let f2 = evalSigned(x);
        for (let k = 0; k < 30 && b - a > tol; k += 1) {
          if (f1 < f2) {
            b = x2;
            x2 = x1;
            f2 = f1;
            x1 = b - phi * (b - a);
            x[d] = x1;
            f1 = evalSigned(x);
          } else {
            a = x1;
            x1 = x2;
            f1 = f2;
            x2 = a + phi * (b - a);
            x[d] = x2;
            f2 = evalSigned(x);
          }
        }
        const bestCoord = (a + b) / 2;
        x[d] = bestCoord;
        const val = evalSigned(x);
        if (val < bestSigned) bestSigned = val;
        maxMove = Math.max(maxMove, Math.abs(bestCoord - saved));
      }
      if (maxMove <= tol || x.length === 1) break;
    }
    if (bestSigned < globalBestSigned) {
      globalBestSigned = bestSigned;
      globalBestParams = [...x];
    }
  }

  return deepFreeze({
    params: globalBestParams,
    value: sign * globalBestSigned,
    iterations: totalIterations,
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
  region: CircleEntity | TriangleEntity | SphereEntity | ConicEntity,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isInside';
  const tol = validateFinite(tolerance, op, 'tolerance');
  const P = asPoint(point, op, 'point');
  validateEntityKind(region, ['circle', 'triangle', 'sphere', 'conic'], op);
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
  if (region.kind === 'conic') {
    const dec = decomposeConic(region, tol, op);
    if (dec.kind !== 'ellipse') {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'isInside is only defined for bounded ellipse conics.',
        { reason: 'unbounded-conic', conicType: region.conicType },
      );
    }
    const cos = Math.cos(dec.angle);
    const sin = Math.sin(dec.angle);
    const dx = P.x - dec.cx;
    const dy = P.y - dec.cy;
    const u = dx * cos + dy * sin;
    const v = -dx * sin + dy * cos;
    return Math.hypot(u / dec.a, v / dec.b) <= 1 + tol / Math.min(dec.a, dec.b);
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
    if (isLine3D(a) || isLine3D(b)) {
      const u1 = lineDirection3D(a, op);
      const u2 = lineDirection3D(b, op);
      const c = cross3(u1, u2);
      return Math.hypot(c[0], c[1], c[2]) <= tol;
    }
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
  if (a.kind === 'line' && b.kind === 'plane') {
    const u = lineDirection3D(a, op);
    const { n } = planeNormalUnit(b, op);
    return Math.abs(dot3(u, n)) <= tol;
  }
  if (a.kind === 'plane' && b.kind === 'line') {
    const { n } = planeNormalUnit(a, op);
    const u = lineDirection3D(b, op);
    return Math.abs(dot3(u, n)) <= tol;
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
    if (isLine3D(a) || isLine3D(b)) {
      const u1 = lineDirection3D(a, op);
      const u2 = lineDirection3D(b, op);
      return Math.abs(dot3(u1, u2)) <= tol;
    }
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
  if (a.kind === 'line' && b.kind === 'plane') {
    const u = lineDirection3D(a, op);
    const { n } = planeNormalUnit(b, op);
    const c = cross3(u, n);
    return Math.hypot(c[0], c[1], c[2]) <= tol;
  }
  if (a.kind === 'plane' && b.kind === 'line') {
    const { n } = planeNormalUnit(a, op);
    const u = lineDirection3D(b, op);
    const c = cross3(u, n);
    return Math.hypot(c[0], c[1], c[2]) <= tol;
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.WRONG_KIND,
    op,
    'Mismatched or unsupported entity kinds for isPerpendicular.',
  );
}

export function isTangent(
  a: LineEntity | CircleEntity | PlaneEntity | SphereEntity,
  b: LineEntity | CircleEntity | SphereEntity | PlaneEntity | ConicEntity,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'isTangent';
  const tol = validateFinite(tolerance, op, 'tolerance');
  if (a.kind === 'line' && b.kind === 'circle') {
    const d = Math.abs(a.a * b.center.x + a.b * b.center.y + a.c);
    return Math.abs(d - b.radius) <= tol;
  }
  if (a.kind === 'circle' && b.kind === 'line') {
    const d = Math.abs(b.a * a.center.x + b.b * a.center.y + b.c);
    return Math.abs(d - a.radius) <= tol;
  }
  if (a.kind === 'circle' && b.kind === 'circle') {
    const d = Math.hypot(a.center.x - b.center.x, a.center.y - b.center.y);
    return Math.abs(d - (a.radius + b.radius)) <= tol || Math.abs(d - Math.abs(a.radius - b.radius)) <= tol;
  }
  if (a.kind === 'line' && b.kind === 'conic') {
    const dec = decomposeConic(b, tol, op);
    const cos = Math.cos(dec.angle);
    const sin = Math.sin(dec.angle);
    // Line a*x + b*y + c = 0 in rotated local coordinates (u, v):
    // x = cx + u*cos - v*sin, y = cy + u*sin + v*cos
    const p = a.a * cos + a.b * sin;
    const q = -a.a * sin + a.b * cos;
    const r = a.a * dec.cx + a.b * dec.cy + a.c;
    const pq = Math.hypot(p, q);
    if (pq <= EPSILON) return false;
    if (dec.kind === 'ellipse') {
      const h = Math.sqrt(dec.a * dec.a * p * p + dec.b * dec.b * q * q);
      return Math.abs(h - Math.abs(r)) / pq <= tol;
    }
    if (dec.kind === 'hyperbola') {
      const val = dec.a * dec.a * p * p - dec.b * dec.b * q * q;
      if (val <= EPSILON * pq * pq) return false;
      return Math.abs(Math.sqrt(val) - Math.abs(r)) / pq <= tol;
    }
    if (Math.abs(p) <= EPSILON * pq) return false;
    const rExpected = (dec.f * q * q) / p;
    return Math.abs(r - rExpected) / pq <= tol;
  }
  if (a.kind === 'line' && b.kind === 'sphere') {
    const d = computeDistance(b.center, a).value ?? Infinity;
    return Math.abs(d - b.radius) <= tol;
  }
  if (a.kind === 'sphere' && b.kind === 'line') {
    const d = computeDistance(a.center, b).value ?? Infinity;
    return Math.abs(d - a.radius) <= tol;
  }
  if (a.kind === 'plane' && b.kind === 'sphere') {
    const d = computeDistance(b.center, a).value ?? Infinity;
    return Math.abs(d - b.radius) <= tol;
  }
  if (a.kind === 'sphere' && b.kind === 'plane') {
    const d = computeDistance(a.center, b).value ?? Infinity;
    return Math.abs(d - a.radius) <= tol;
  }
  if (a.kind === 'sphere' && b.kind === 'sphere') {
    const d = Math.hypot(
      a.center.x - b.center.x,
      a.center.y - b.center.y,
      (a.center.z ?? 0) - (b.center.z ?? 0),
    );
    return Math.abs(d - (a.radius + b.radius)) <= tol || Math.abs(d - Math.abs(a.radius - b.radius)) <= tol;
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.WRONG_KIND,
    op,
    'Unsupported entity combination for isTangent.',
  );
}

export function isType(entity: unknown, kind: CoreEntityKind): boolean {
  return getTypeOf(entity) === kind;
}

function extractCheckNumber(v: number | MathValue | BigRat): number | null {
  if (typeof v === 'number') return v;
  if (v !== null && typeof v === 'object') {
    if ('num' in v && 'den' in v) return ratToNumber(v);
    if ('value' in v) return v.value;
  }
  return null;
}

export function checkValue(
  actual: number | MathValue | BigRat,
  expected: number | MathValue | BigRat,
  tolerance = DEFAULT_TOLERANCE,
): boolean {
  const op = 'checkValue';
  const tol = validateFinite(tolerance, op, 'tolerance');
  const a = extractCheckNumber(actual);
  const e = extractCheckNumber(expected);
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
