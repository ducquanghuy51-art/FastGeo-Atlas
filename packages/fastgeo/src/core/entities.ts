import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import { EPSILON, formatNumericValue } from '../internal/math/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { hasGlobalSeed, nextGlobalRandom } from './config.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateEntityKind,
  validateFinite,
  validateId,
} from '../internal/validation/index.js';
import type {
  AngleUnit,
  ApolloniusContactMode,
  ArcEntity,
  CircleEntity,
  ConicEntity,
  ConicType,
  ConjugateKind,
  CoordinateSystemKind,
  GeoEntity,
  Identifier,
  InversionSpec,
  LineEntity,
  MathValue,
  PlaneEntity,
  Point2D,
  Point3D,
  PointEntity,
  RandomPointMode,
  RandomPointsSpec,
  RealizeTriangleSpec,
  RotateAxisSpec,
  RotateOptions,
  SectorEntity,
  SectorKind,
  SimilarityCenterKind,
  SpecialCircleKind,
  SphereEntity,
  TangentCircleProblemKind,
  TheoremLineKind,
  TouchpointCircleKind,
  TriangleCenterKind,
  TriangleEntity,
  TriangleSideKind,
  TriangleVertexKind,
  ValueFormatKind,
  VectorEntity,
  VectorInput,
} from '../types/index.js';

export type PointInput = PointEntity | Point2D | Point3D;

interface BaseOpts {
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

function validateMeta(
  meta: unknown,
  operation: string,
): Readonly<Record<string, unknown>> | undefined {
  if (meta === undefined) return undefined;
  assertPlainObject(meta, operation);
  return meta as Readonly<Record<string, unknown>>;
}

function coercePoint(input: PointInput, operation: string, fallbackId = 'P'): PointEntity {
  if (Array.isArray(input)) {
    const x = validateFinite(input[0], operation, 'x');
    const y = validateFinite(input[1], operation, 'y');
    const z = input.length >= 3 && input[2] !== undefined ? validateFinite(input[2], operation, 'z') : undefined;
    return z !== undefined
      ? deepFreeze({ kind: 'point', id: fallbackId, x, y, z, coords: [x, y, z] as Point3D })
      : deepFreeze({ kind: 'point', id: fallbackId, x, y, coords: [x, y] as Point2D });
  }
  validateEntityKind(input, ['point'], operation);
  const p = input as PointEntity;
  validateFinite(p.x, operation, 'x');
  validateFinite(p.y, operation, 'y');
  if (p.z !== undefined) validateFinite(p.z, operation, 'z');
  return p;
}

function makePoint(
  id: Identifier,
  x: number,
  y: number,
  z: number | undefined,
  meta: Readonly<Record<string, unknown>> | undefined,
  operation: string,
): PointEntity {
  const validId = validateId(id, operation);
  const vx = validateFinite(x, operation, 'x');
  const vy = validateFinite(y, operation, 'y');
  const vz = z !== undefined ? validateFinite(z, operation, 'z') : undefined;
  const validMeta = validateMeta(meta, operation);
  return deepFreeze({
    kind: 'point',
    id: validId,
    x: vx,
    y: vy,
    ...(vz !== undefined ? { z: vz, coords: [vx, vy, vz] as Point3D } : { coords: [vx, vy] as Point2D }),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

function makeLineFromPoints(
  id: Identifier,
  p1: PointEntity,
  p2: PointEntity,
  segment: boolean | undefined,
  meta: Readonly<Record<string, unknown>> | undefined,
  operation: string,
): LineEntity {
  const validId = validateId(id, operation);
  const is3D = p1.z !== undefined || p2.z !== undefined;
  const normP1 = is3D && p1.z === undefined ? makePoint(p1.id, p1.x, p1.y, 0, p1.meta, operation) : p1;
  const normP2 = is3D && p2.z === undefined ? makePoint(p2.id, p2.x, p2.y, 0, p2.meta, operation) : p2;
  const dx = normP2.x - normP1.x;
  const dy = normP2.y - normP1.y;
  const dz = (normP2.z ?? 0) - (normP1.z ?? 0);
  const len2d = Math.hypot(dx, dy);
  const len3d = Math.hypot(dx, dy, dz);
  if (len3d <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      operation,
      'Cannot create a line from two coincident points.',
      { reason: 'coincident-points', p1: normP1.id, p2: normP2.id },
    );
  }
  const a = len2d > EPSILON ? -dy / len2d : 0;
  const b = len2d > EPSILON ? dx / len2d : 0;
  const c = len2d > EPSILON ? -(a * normP1.x + b * normP1.y) : 0;
  const direction: Point3D | undefined = is3D ? [dx / len3d, dy / len3d, dz / len3d] : undefined;
  const validMeta = validateMeta(meta, operation);
  return deepFreeze({
    kind: 'line',
    id: validId,
    p1: normP1,
    p2: normP2,
    a,
    b,
    c,
    ...(is3D ? { is3D: true, direction } : {}),
    ...(segment !== undefined ? { segment } : {}),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

function makeLineFromCoeffs(
  id: Identifier,
  a: number,
  b: number,
  c: number,
  meta: Readonly<Record<string, unknown>> | undefined,
  operation: string,
): LineEntity {
  const validId = validateId(id, operation);
  const va = validateFinite(a, operation, 'a');
  const vb = validateFinite(b, operation, 'b');
  const vc = validateFinite(c, operation, 'c');
  const norm = Math.hypot(va, vb);
  if (norm <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      operation,
      'Line coefficients (a, b) cannot both be zero.',
      { reason: 'degenerate-line', a: va, b: vb },
    );
  }
  const na = va / norm;
  const nb = vb / norm;
  const nc = vc / norm;
  const x0 = -na * nc;
  const y0 = -nb * nc;
  const p1 = makePoint(`${validId}_p1`, x0, y0, undefined, undefined, operation);
  const p2 = makePoint(`${validId}_p2`, x0 - nb, y0 + na, undefined, undefined, operation);
  const validMeta = validateMeta(meta, operation);
  return deepFreeze({
    kind: 'line',
    id: validId,
    p1,
    p2,
    a: na,
    b: nb,
    c: nc,
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

function triangleSides(tri: TriangleEntity): readonly [number, number, number] {
  const [A, B, C] = tri.vertices;
  const a = Math.hypot(B.x - C.x, B.y - C.y, (B.z ?? 0) - (C.z ?? 0));
  const b = Math.hypot(A.x - C.x, A.y - C.y, (A.z ?? 0) - (C.z ?? 0));
  const c = Math.hypot(A.x - B.x, A.y - B.y, (A.z ?? 0) - (B.z ?? 0));
  return [a, b, c] as const;
}

function barycentricPoint(
  id: Identifier,
  tri: TriangleEntity,
  u: number,
  v: number,
  w: number,
  operation: string,
  meta?: Readonly<Record<string, unknown>>,
): PointEntity {
  const sum = u + v + w;
  if (Math.abs(sum) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      operation,
      'Barycentric coordinate sum cannot be zero (ideal point at infinity).',
      { reason: 'ideal-point', u, v, w },
    );
  }
  const [A, B, C] = tri.vertices;
  const x = (u * A.x + v * B.x + w * C.x) / sum;
  const y = (u * A.y + v * B.y + w * C.y) / sum;
  const hasZ = A.z !== undefined || B.z !== undefined || C.z !== undefined;
  const z = hasZ ? (u * (A.z ?? 0) + v * (B.z ?? 0) + w * (C.z ?? 0)) / sum : undefined;
  return makePoint(id, x, y, z, meta, operation);
}

function circumcenterPoint(id: Identifier, tri: TriangleEntity, operation: string, meta?: Readonly<Record<string, unknown>>): PointEntity {
  const [a, b, c] = triangleSides(tri);
  const a2 = a * a;
  const b2 = b * b;
  const c2 = c * c;
  const u = a2 * (b2 + c2 - a2);
  const v = b2 * (c2 + a2 - b2);
  const w = c2 * (a2 + b2 - c2);
  if (Math.abs(u + v + w) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      operation,
      'Degenerate (collinear) triangle has no circumcenter.',
      { reason: 'collinear-triangle', triangle: tri.id },
    );
  }
  return barycentricPoint(id, tri, u, v, w, operation, meta);
}

function projectPointOnLine2D(p: PointEntity, line: LineEntity): readonly [number, number] {
  const d = line.a * p.x + line.b * p.y + line.c;
  return [p.x - line.a * d, p.y - line.b * d];
}

// ============================================================================
// 2a: 10 Core Entity Constructors
// ============================================================================

export interface CreatePointOptions extends BaseOpts {
  readonly id: Identifier;
  readonly x?: number | undefined;
  readonly y?: number | undefined;
  readonly z?: number | undefined;
  readonly parallelogram?:
    | readonly [PointInput, PointInput, PointInput]
    | { readonly a: PointInput; readonly b: PointInput; readonly c: PointInput }
    | undefined;
  readonly perspectiveCenter?: { readonly t1: TriangleEntity; readonly t2: TriangleEntity } | undefined;
  readonly poncelet?:
    | readonly [PointInput, PointInput, PointInput, PointInput]
    | { readonly a: PointInput; readonly b: PointInput; readonly c: PointInput; readonly d: PointInput }
    | { readonly points: readonly [PointInput, PointInput, PointInput, PointInput] }
    | undefined;
  readonly johnson?:
    | readonly [CircleEntity, CircleEntity, CircleEntity]
    | { readonly c1: CircleEntity; readonly c2: CircleEntity; readonly c3: CircleEntity }
    | undefined;
  readonly random?: RandomPointsSpec | undefined;
}

export function createPoint(options: CreatePointOptions): PointEntity;
export function createPoint(
  id: Identifier,
  x: number,
  y: number,
  zOrOpts?: number | BaseOpts,
  opts?: BaseOpts,
): PointEntity;
export function createPoint(
  idOrOpts: Identifier | CreatePointOptions,
  x?: number,
  y?: number,
  zOrOpts?: number | BaseOpts,
  opts?: BaseOpts,
): PointEntity {
  const op = 'createPoint';
  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(
      idOrOpts,
      [
        'id',
        'x',
        'y',
        'z',
        'parallelogram',
        'perspectiveCenter',
        'poncelet',
        'johnson',
        'random',
        'meta',
      ],
      op,
    );
    const o = idOrOpts as CreatePointOptions;
    const validId = validateId(o.id, op);
    const specialModes =
      (o.parallelogram !== undefined ? 1 : 0) +
      (o.perspectiveCenter !== undefined ? 1 : 0) +
      (o.poncelet !== undefined ? 1 : 0) +
      (o.johnson !== undefined ? 1 : 0) +
      (o.random !== undefined ? 1 : 0);
    if (specialModes > 1) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        'Specify at most one special point construction mode in createPoint.',
      );
    }
    if (specialModes === 1) {
      if (o.x !== undefined || o.y !== undefined || o.z !== undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Cannot combine x/y/z coordinates with a special point construction mode.',
        );
      }
      if (o.parallelogram !== undefined) {
        let pA: PointEntity;
        let pB: PointEntity;
        let pC: PointEntity;
        if (Array.isArray(o.parallelogram)) {
          if (o.parallelogram.length !== 3) {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.INVALID_INPUT,
              op,
              'parallelogram tuple must contain exactly 3 points [A, B, C].',
            );
          }
          pA = coercePoint(o.parallelogram[0], op, 'A');
          pB = coercePoint(o.parallelogram[1], op, 'B');
          pC = coercePoint(o.parallelogram[2], op, 'C');
        } else {
          assertPlainObject(o.parallelogram, op);
          const obj = o.parallelogram as {
            readonly a?: PointInput | undefined;
            readonly b?: PointInput | undefined;
            readonly c?: PointInput | undefined;
          };
          if (obj.a === undefined || obj.b === undefined || obj.c === undefined) {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.MISSING_FIELD,
              op,
              'parallelogram object requires { a, b, c }.',
            );
          }
          pA = coercePoint(obj.a, op, 'a');
          pB = coercePoint(obj.b, op, 'b');
          pC = coercePoint(obj.c, op, 'c');
        }
        const hasZ = pA.z !== undefined || pB.z !== undefined || pC.z !== undefined;
        return makePoint(
          validId,
          pA.x + pC.x - pB.x,
          pA.y + pC.y - pB.y,
          hasZ ? (pA.z ?? 0) + (pC.z ?? 0) - (pB.z ?? 0) : undefined,
          o.meta,
          op,
        );
      }
      if (o.perspectiveCenter !== undefined) {
        assertPlainObject(o.perspectiveCenter, op);
        rejectUnknownKeys(o.perspectiveCenter, ['t1', 't2'], op);
        validateEntityKind(o.perspectiveCenter.t1, ['triangle'], op);
        validateEntityKind(o.perspectiveCenter.t2, ['triangle'], op);
        return buildPerspectiveCenterPoint(
          validId,
          o.perspectiveCenter.t1,
          o.perspectiveCenter.t2,
          o.meta,
          op,
        );
      }
      if (o.poncelet !== undefined) {
        let pts: readonly PointEntity[];
        if (Array.isArray(o.poncelet)) {
          if (o.poncelet.length !== 4) {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.INVALID_INPUT,
              op,
              'poncelet requires 4 points [A, B, C, D].',
            );
          }
          pts = o.poncelet.map((p, i) => coercePoint(p, op, `P${i}`));
        } else {
          assertPlainObject(o.poncelet, op);
          const obj = o.poncelet as {
            readonly points?: readonly PointInput[] | undefined;
            readonly a?: PointInput | undefined;
            readonly b?: PointInput | undefined;
            readonly c?: PointInput | undefined;
            readonly d?: PointInput | undefined;
          };
          if (obj.points !== undefined) {
            if (!Array.isArray(obj.points) || obj.points.length !== 4) {
              throw new FastGeoError(
                FASTGEO_ERROR_CODES.INVALID_INPUT,
                op,
                'poncelet.points requires 4 points.',
              );
            }
            pts = obj.points.map((p, i) => coercePoint(p, op, `P${i}`));
          } else if (
            obj.a !== undefined &&
            obj.b !== undefined &&
            obj.c !== undefined &&
            obj.d !== undefined
          ) {
            pts = [
              coercePoint(obj.a, op, 'a'),
              coercePoint(obj.b, op, 'b'),
              coercePoint(obj.c, op, 'c'),
              coercePoint(obj.d, op, 'd'),
            ];
          } else {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.MISSING_FIELD,
              op,
              'poncelet requires [A, B, C, D], { points: [A, B, C, D] }, or { a, b, c, d }.',
            );
          }
        }
        return buildPonceletPoint(validId, [pts[0]!, pts[1]!, pts[2]!, pts[3]!], o.meta, op);
      }
      if (o.johnson !== undefined) {
        let circles: readonly [CircleEntity, CircleEntity, CircleEntity];
        if (Array.isArray(o.johnson)) {
          if (o.johnson.length !== 3) {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.INVALID_INPUT,
              op,
              'johnson requires 3 congruent circles [c1, c2, c3].',
            );
          }
          validateEntityKind(o.johnson[0], ['circle'], op);
          validateEntityKind(o.johnson[1], ['circle'], op);
          validateEntityKind(o.johnson[2], ['circle'], op);
          circles = [
            o.johnson[0] as CircleEntity,
            o.johnson[1] as CircleEntity,
            o.johnson[2] as CircleEntity,
          ];
        } else {
          assertPlainObject(o.johnson, op);
          rejectUnknownKeys(o.johnson, ['c1', 'c2', 'c3'], op);
          const obj = o.johnson as {
            readonly c1: CircleEntity;
            readonly c2: CircleEntity;
            readonly c3: CircleEntity;
          };
          validateEntityKind(obj.c1, ['circle'], op);
          validateEntityKind(obj.c2, ['circle'], op);
          validateEntityKind(obj.c3, ['circle'], op);
          circles = [obj.c1, obj.c2, obj.c3];
        }
        return buildJohnsonCirclesPoint(validId, circles, o.meta, op);
      }
      return generateRandomPointsInternal(
        o.random!,
        1,
        { id: validId, seed: o.random!.seed, meta: o.meta },
        op,
      )[0]!;
    }
    return makePoint(validId, o.x as number, o.y as number, o.z, o.meta, op);
  }
  let z: number | undefined;
  let meta: Readonly<Record<string, unknown>> | undefined;
  if (typeof zOrOpts === 'number') {
    z = zOrOpts;
    if (opts !== undefined) {
      assertPlainObject(opts, op);
      rejectUnknownKeys(opts, ['meta'], op);
      meta = opts.meta;
    }
  } else if (zOrOpts !== undefined) {
    assertPlainObject(zOrOpts, op);
    rejectUnknownKeys(zOrOpts, ['meta'], op);
    meta = zOrOpts.meta;
  }
  return makePoint(idOrOpts, x as number, y as number, z, meta, op);
}

function extractDirection3D(
  dir: VectorEntity | Point3D | Point2D,
  op: string,
  require3D = false,
): { readonly vec: Point3D; readonly hasZ: boolean } {
  if (Array.isArray(dir)) {
    if (require3D && dir.length !== 3) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        '3D line direction must be a 3-tuple [dx, dy, dz].',
      );
    }
    if (dir.length !== 2 && dir.length !== 3) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Direction vector must be a 2-tuple or 3-tuple.',
      );
    }
    const dx = validateFinite(dir[0], op, 'direction[0]');
    const dy = validateFinite(dir[1], op, 'direction[1]');
    const hasZ = dir.length === 3 && dir[2] !== undefined;
    const dz = hasZ ? validateFinite(dir[2], op, 'direction[2]') : 0;
    if (Math.hypot(dx, dy, dz) <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Line direction vector cannot be zero.',
        { reason: 'zero-direction' },
      );
    }
    return { vec: [dx, dy, dz] as const, hasZ };
  }
  validateEntityKind(dir, ['vector'], op);
  const v = dir as VectorEntity;
  const dx = validateFinite(v.dx, op, 'dx');
  const dy = validateFinite(v.dy, op, 'dy');
  const hasZ = v.dz !== undefined;
  const dz = hasZ ? validateFinite(v.dz, op, 'dz') : 0;
  if (Math.hypot(dx, dy, dz) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'Line direction vector cannot be zero.',
      { reason: 'zero-direction' },
    );
  }
  return { vec: [dx, dy, dz] as const, hasZ };
}

function isPointInputLike(val: unknown): val is PointInput {
  if (Array.isArray(val)) {
    return (val.length === 2 || val.length === 3) && typeof val[0] === 'number';
  }
  return typeof val === 'object' && val !== null && (val as { kind?: unknown }).kind === 'point';
}

function lineDirection3DVec(line: LineEntity, op: string): Point3D {
  if (line.direction) {
    const len = Math.hypot(line.direction[0], line.direction[1], line.direction[2]);
    if (len <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 3D line direction.');
    }
    return [line.direction[0] / len, line.direction[1] / len, line.direction[2] / len];
  }
  if (line.is3D || line.p1.z !== undefined || line.p2.z !== undefined) {
    const dx = line.p2.x - line.p1.x;
    const dy = line.p2.y - line.p1.y;
    const dz = (line.p2.z ?? 0) - (line.p1.z ?? 0);
    const len = Math.hypot(dx, dy, dz);
    if (len <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 3D line direction.');
    }
    return [dx / len, dy / len, dz / len];
  }
  const len = Math.hypot(line.a, line.b);
  if (len <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 2D line direction.');
  }
  return [-line.b / len, line.a / len, 0];
}

export interface CreateLineOptions extends BaseOpts {
  readonly id: Identifier;
  readonly p1?: PointInput | undefined;
  readonly p2?: PointInput | undefined;
  readonly point?: PointInput | undefined;
  readonly direction?: VectorEntity | Point3D | Point2D | undefined;
  readonly a?: number | undefined;
  readonly b?: number | undefined;
  readonly c?: number | undefined;
  readonly slope?: number | undefined;
  readonly intercept?: number | undefined;
  readonly intercepts?: readonly [number, number] | undefined;
  readonly horizontal?: number | undefined;
  readonly vertical?: number | undefined;
  readonly angle?: number | undefined;
  readonly normal?: VectorEntity | Point3D | Point2D | undefined;
  readonly parallelTo?: LineEntity | undefined;
  readonly perpTo?: LineEntity | undefined;
  readonly segment?: boolean | undefined;
}

export function createLine(options: CreateLineOptions): LineEntity;
export function createLine(
  id: Identifier,
  p1: PointInput,
  p2: PointInput,
  options?: BaseOpts & { readonly segment?: boolean | undefined },
): LineEntity;
export function createLine(
  idOrOpts: Identifier | CreateLineOptions,
  p1?: PointInput,
  p2?: PointInput,
  options?: BaseOpts & { readonly segment?: boolean | undefined },
): LineEntity {
  const op = 'createLine';
  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(
      idOrOpts,
      [
        'id',
        'p1',
        'p2',
        'point',
        'direction',
        'a',
        'b',
        'c',
        'slope',
        'intercept',
        'intercepts',
        'horizontal',
        'vertical',
        'angle',
        'normal',
        'parallelTo',
        'perpTo',
        'segment',
        'meta',
      ],
      op,
    );
    const o = idOrOpts as CreateLineOptions;
    const validId = validateId(o.id, op);
    const hasP1P2 = o.p1 !== undefined || o.p2 !== undefined;
    const hasDir = o.direction !== undefined;
    const hasABC = o.a !== undefined || o.b !== undefined;
    const hasSlope = o.slope !== undefined;
    const hasIntercepts = o.intercepts !== undefined;
    const hasHorizontal = o.horizontal !== undefined;
    const hasVertical = o.vertical !== undefined;
    const hasAngle = o.angle !== undefined;
    const hasNormal = o.normal !== undefined;
    const hasParallel = o.parallelTo !== undefined;
    const hasPerp = o.perpTo !== undefined;

    const modeCount =
      (hasP1P2 ? 1 : 0) +
      (hasDir ? 1 : 0) +
      (hasABC ? 1 : 0) +
      (hasSlope ? 1 : 0) +
      (hasIntercepts ? 1 : 0) +
      (hasHorizontal ? 1 : 0) +
      (hasVertical ? 1 : 0) +
      (hasAngle ? 1 : 0) +
      (hasNormal ? 1 : 0) +
      (hasParallel ? 1 : 0) +
      (hasPerp ? 1 : 0);

    if (modeCount > 1) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        'Conflicting line definition options provided to createLine.',
      );
    }

    if (o.p1 !== undefined && o.p2 !== undefined) {
      return makeLineFromPoints(
        validId,
        coercePoint(o.p1, op, `${validId}_p1`),
        coercePoint(o.p2, op, `${validId}_p2`),
        o.segment,
        o.meta,
        op,
      );
    }
    if (hasP1P2) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createLine requires both "p1" and "p2".',
      );
    }
    if (o.point !== undefined && o.direction !== undefined) {
      const pt = coercePoint(o.point, op, `${validId}_p1`);
      const { vec, hasZ } = extractDirection3D(o.direction, op);
      const use3D = hasZ || pt.z !== undefined;
      const len = Math.hypot(vec[0], vec[1], vec[2]);
      const p1Pt = use3D && pt.z === undefined ? makePoint(pt.id, pt.x, pt.y, 0, pt.meta, op) : pt;
      const p2Pt = makePoint(
        `${validId}_p2`,
        p1Pt.x + vec[0] / len,
        p1Pt.y + vec[1] / len,
        use3D ? (p1Pt.z ?? 0) + vec[2] / len : undefined,
        undefined,
        op,
      );
      return makeLineFromPoints(validId, p1Pt, p2Pt, o.segment, o.meta, op);
    }
    if (o.a !== undefined && o.b !== undefined && o.c !== undefined) {
      return makeLineFromCoeffs(validId, o.a, o.b, o.c, o.meta, op);
    }
    if (hasABC) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createLine requires all three coefficients (a, b, c).',
      );
    }
    if (o.horizontal !== undefined) {
      const y0 = validateFinite(o.horizontal, op, 'horizontal');
      return makeLineFromCoeffs(validId, 0, 1, -y0, o.meta, op);
    }
    if (o.vertical !== undefined) {
      const x0 = validateFinite(o.vertical, op, 'vertical');
      return makeLineFromCoeffs(validId, 1, 0, -x0, o.meta, op);
    }
    if (o.intercepts !== undefined) {
      if (!Array.isArray(o.intercepts) || o.intercepts.length !== 2) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Line intercepts must be a 2-tuple [a, b].',
        );
      }
      const ix = validateFinite(o.intercepts[0], op, 'intercepts[0]');
      const iy = validateFinite(o.intercepts[1], op, 'intercepts[1]');
      if (Math.abs(ix) <= EPSILON || Math.abs(iy) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Line intercepts [a, b] must both be non-zero.',
          { reason: 'zero-intercept', intercepts: [ix, iy] },
        );
      }
      return makeLineFromCoeffs(validId, iy, ix, -ix * iy, o.meta, op);
    }
    if (o.slope !== undefined) {
      const m = validateFinite(o.slope, op, 'slope');
      if (o.point !== undefined && o.intercept !== undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Specify either "point" or "intercept" with "slope", not both.',
        );
      }
      if (o.point !== undefined) {
        const pt = coercePoint(o.point, op, `${validId}_p1`);
        return makeLineFromCoeffs(validId, m, -1, pt.y - m * pt.x, o.meta, op);
      }
      const q = o.intercept !== undefined ? validateFinite(o.intercept, op, 'intercept') : 0;
      return makeLineFromCoeffs(validId, m, -1, q, o.meta, op);
    }
    if (o.angle !== undefined) {
      const theta = validateFinite(o.angle, op, 'angle');
      if (o.point !== undefined && o.intercept !== undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Specify either "point" or "intercept" with "angle", not both.',
        );
      }
      const anchor =
        o.point !== undefined
          ? coercePoint(o.point, op, `${validId}_p1`)
          : makePoint(
              `${validId}_p1`,
              0,
              o.intercept !== undefined ? validateFinite(o.intercept, op, 'intercept') : 0,
              undefined,
              undefined,
              op,
            );
      const p2Pt = makePoint(
        `${validId}_p2`,
        anchor.x + Math.cos(theta),
        anchor.y + Math.sin(theta),
        anchor.z,
        undefined,
        op,
      );
      return makeLineFromPoints(validId, anchor, p2Pt, o.segment, o.meta, op);
    }
    if (o.normal !== undefined) {
      const { vec, hasZ } = extractDirection3D(o.normal, op);
      if (hasZ && Math.abs(vec[2]) > EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          '2D line normal cannot have a non-zero z component.',
        );
      }
      const nx = vec[0];
      const ny = vec[1];
      if (Math.hypot(nx, ny) <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Line normal vector cannot be zero.');
      }
      if (o.point !== undefined && o.c !== undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Specify either "point" or "c" with "normal", not both.',
        );
      }
      if (o.point !== undefined) {
        const pt = coercePoint(o.point, op, `${validId}_p1`);
        return makeLineFromCoeffs(validId, nx, ny, -(nx * pt.x + ny * pt.y), o.meta, op);
      }
      const cCoeff = o.c !== undefined ? validateFinite(o.c, op, 'c') : 0;
      return makeLineFromCoeffs(validId, nx, ny, cCoeff, o.meta, op);
    }
    if (o.parallelTo !== undefined) {
      if (o.point === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'createLine with "parallelTo" requires "point".',
        );
      }
      const baseOpts: BaseOpts = o.meta !== undefined ? { meta: o.meta } : {};
      return createParallelLine(validId, o.parallelTo, o.point, baseOpts);
    }
    if (o.perpTo !== undefined) {
      validateEntityKind(o.perpTo, ['line'], op);
      if (o.point === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'createLine with "perpTo" requires "point".',
        );
      }
      if (o.perpTo.is3D || o.perpTo.p1.z !== undefined || o.perpTo.p2.z !== undefined) {
        const pt = coercePoint(o.point, op, `${validId}_p1`);
        const foot = projectPointOnLine(`${validId}_foot`, pt, o.perpTo);
        const pt3 = pt.z === undefined ? makePoint(pt.id, pt.x, pt.y, 0, pt.meta, op) : pt;
        if (Math.hypot(pt3.x - foot.x, pt3.y - foot.y, (pt3.z ?? 0) - (foot.z ?? 0)) <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            '3D perpendicular line through a point on the given line is not unique.',
            { reason: 'point-on-3d-line' },
          );
        }
        return makeLineFromPoints(validId, pt3, foot, o.segment, o.meta, op);
      }
      const baseOpts: BaseOpts = o.meta !== undefined ? { meta: o.meta } : {};
      return createPerpendicularLine(validId, o.perpTo, o.point, baseOpts);
    }
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'createLine requires (p1, p2), (point, direction), (a, b, c), slope, intercepts, horizontal, vertical, angle, normal, parallelTo, or perpTo.',
      { reason: 'missing-line-definition' },
    );
  }
  if (options !== undefined) {
    assertPlainObject(options, op);
    rejectUnknownKeys(options, ['segment', 'meta'], op);
  }
  return makeLineFromPoints(
    idOrOpts,
    coercePoint(p1 as PointInput, op, `${idOrOpts}_p1`),
    coercePoint(p2 as PointInput, op, `${idOrOpts}_p2`),
    options?.segment,
    options?.meta,
    op,
  );
}

export interface CreateLine3DOptions extends BaseOpts {
  readonly id: Identifier;
  readonly point?: PointInput | undefined;
  readonly direction?: VectorEntity | Point3D | Point2D | undefined;
  readonly p1?: PointInput | undefined;
  readonly p2?: PointInput | undefined;
  readonly segment?: boolean | undefined;
}

/**
 * Creates a 3D line in `Oxyz` (parametric / symmetric form) from either `(point, direction)` or two points `(p1, p2)`.
 */
export function createLine3D(options: CreateLine3DOptions): LineEntity;
export function createLine3D(
  id: Identifier,
  point: PointInput,
  direction: VectorEntity | Point3D,
  options?: BaseOpts & { readonly segment?: boolean | undefined },
): LineEntity;
export function createLine3D(
  idOrOpts: Identifier | CreateLine3DOptions,
  point?: PointInput,
  direction?: VectorEntity | Point3D,
  options?: BaseOpts & { readonly segment?: boolean | undefined },
): LineEntity {
  const op = 'createLine3D';
  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(idOrOpts, ['id', 'point', 'direction', 'p1', 'p2', 'segment', 'meta'], op);
    const o = idOrOpts as CreateLine3DOptions;
    const validId = validateId(o.id, op);
    if (o.p1 !== undefined && o.p2 !== undefined) {
      const a = coercePoint(o.p1, op, `${validId}_p1`);
      const b = coercePoint(o.p2, op, `${validId}_p2`);
      const pa = a.z === undefined ? makePoint(a.id, a.x, a.y, 0, a.meta, op) : a;
      const pb = b.z === undefined ? makePoint(b.id, b.x, b.y, 0, b.meta, op) : b;
      return makeLineFromPoints(validId, pa, pb, o.segment, o.meta, op);
    }
    if (o.point !== undefined && o.direction !== undefined) {
      const pt = coercePoint(o.point, op, `${validId}_p1`);
      const { vec } = extractDirection3D(o.direction, op);
      const len = Math.hypot(vec[0], vec[1], vec[2]);
      const p1Pt = pt.z === undefined ? makePoint(pt.id, pt.x, pt.y, 0, pt.meta, op) : pt;
      const p2Pt = makePoint(
        `${validId}_p2`,
        p1Pt.x + vec[0] / len,
        p1Pt.y + vec[1] / len,
        (p1Pt.z ?? 0) + vec[2] / len,
        undefined,
        op,
      );
      return makeLineFromPoints(validId, p1Pt, p2Pt, o.segment, o.meta, op);
    }
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'createLine3D requires either (point, direction) or (p1, p2).',
      { reason: 'missing-line3d-definition' },
    );
  }

  const validId = validateId(idOrOpts, op);
  if (options !== undefined) {
    assertPlainObject(options, op);
    rejectUnknownKeys(options, ['segment', 'meta'], op);
  }
  const pt = coercePoint(point as PointInput, op, `${validId}_p1`);
  const { vec } = extractDirection3D(direction as VectorEntity | Point3D, op, true);
  const len = Math.hypot(vec[0], vec[1], vec[2]);
  const p1Pt = pt.z === undefined ? makePoint(pt.id, pt.x, pt.y, 0, pt.meta, op) : pt;
  const p2Pt = makePoint(
    `${validId}_p2`,
    p1Pt.x + vec[0] / len,
    p1Pt.y + vec[1] / len,
    (p1Pt.z ?? 0) + vec[2] / len,
    undefined,
    op,
  );
  return makeLineFromPoints(validId, p1Pt, p2Pt, options?.segment, options?.meta, op);
}

export interface CreateCircleOptions extends BaseOpts {
  readonly id: Identifier;
  readonly center?: PointInput | undefined;
  readonly radius?: number | undefined;
  readonly through?: PointInput | readonly PointInput[] | undefined;
  readonly points?: readonly PointInput[] | undefined;
  readonly diameter?: LineEntity | readonly [PointInput, PointInput] | undefined;
  readonly coefficients?: readonly [number, number, number] | readonly [number, number, number, number] | undefined;
  readonly concentricTo?: CircleEntity | undefined;
  readonly tangentTo?: LineEntity | undefined;
  readonly centerOn?: LineEntity | undefined;
  readonly normal?: VectorEntity | Point3D | undefined;
}

function circumcircle3DOr2D(
  validId: Identifier,
  A: PointEntity,
  B: PointEntity,
  C: PointEntity,
  unitNormal: Point3D | undefined,
  meta: Readonly<Record<string, unknown>> | undefined,
  op: string,
): CircleEntity {
  const hasZ = A.z !== undefined || B.z !== undefined || C.z !== undefined;
  if (!hasZ && unitNormal === undefined) {
    const bx = B.x - A.x;
    const by = B.y - A.y;
    const cx = C.x - A.x;
    const cy = C.y - A.y;
    const d = 2 * (bx * cy - by * cx);
    const scale = Math.max(1, bx * bx + by * by, cx * cx + cy * cy);
    if (Math.abs(d) <= EPSILON * scale) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Collinear or coincident points do not determine a unique circle.',
        { reason: 'collinear-points' },
      );
    }
    const b2 = bx * bx + by * by;
    const c2 = cx * cx + cy * cy;
    const ox = (cy * b2 - by * c2) / d;
    const oy = (bx * c2 - cx * b2) / d;
    const center = makePoint(`${validId}_center`, A.x + ox, A.y + oy, undefined, undefined, op);
    const validMeta = validateMeta(meta, op);
    return deepFreeze({
      kind: 'circle',
      id: validId,
      center,
      radius: Math.hypot(ox, oy),
      ...(validMeta !== undefined ? { meta: validMeta } : {}),
    });
  }

  const ux = B.x - A.x;
  const uy = B.y - A.y;
  const uz = (B.z ?? 0) - (A.z ?? 0);
  const vx = C.x - A.x;
  const vy = C.y - A.y;
  const vz = (C.z ?? 0) - (A.z ?? 0);
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const n2 = nx * nx + ny * ny + nz * nz;
  const u2 = ux * ux + uy * uy + uz * uz;
  const v2 = vx * vx + vy * vy + vz * vz;
  const scale = Math.max(1, u2 * v2);
  if (n2 <= EPSILON * EPSILON * scale) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Collinear or coincident points do not determine a unique circle.',
      { reason: 'collinear-points' },
    );
  }
  const uv = ux * vx + uy * vy + uz * vz;
  const alpha = (v2 * (u2 - uv)) / (2 * n2);
  const beta = (u2 * (v2 - uv)) / (2 * n2);
  const dx = alpha * ux + beta * vx;
  const dy = alpha * uy + beta * vy;
  const dz = alpha * uz + beta * vz;
  const center = makePoint(`${validId}_center`, A.x + dx, A.y + dy, (A.z ?? 0) + dz, undefined, op);
  const nLen = Math.sqrt(n2);
  const resolvedNormal: Point3D = unitNormal ?? [nx / nLen, ny / nLen, nz / nLen];
  const validMeta = validateMeta(meta, op);
  return deepFreeze({
    kind: 'circle',
    id: validId,
    center,
    radius: Math.hypot(dx, dy, dz),
    normal: resolvedNormal,
    is3D: true,
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export function createCircle(options: CreateCircleOptions): CircleEntity;
export function createCircle(
  id: Identifier,
  center: PointInput,
  radiusOrPoint: number | PointInput,
  options?: BaseOpts,
): CircleEntity;
export function createCircle(
  idOrOpts: Identifier | CreateCircleOptions,
  center?: PointInput,
  radiusOrPoint?: number | PointInput,
  options?: BaseOpts,
): CircleEntity {
  const op = 'createCircle';
  let id: Identifier;
  let cInput: PointInput | undefined;
  let rInput: number | PointInput | undefined;
  let normalInput: VectorEntity | Point3D | undefined;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(
      idOrOpts,
      [
        'id',
        'center',
        'radius',
        'through',
        'points',
        'diameter',
        'coefficients',
        'concentricTo',
        'tangentTo',
        'centerOn',
        'normal',
        'meta',
      ],
      op,
    );
    const o = idOrOpts as CreateCircleOptions;
    id = o.id;
    normalInput = o.normal;
    meta = o.meta;
    const validId = validateId(id, op);

    let unitNormal: Point3D | undefined;
    if (normalInput !== undefined) {
      const { vec } = extractDirection3D(normalInput, op, true);
      const nLen = Math.hypot(vec[0], vec[1], vec[2]);
      unitNormal = [vec[0] / nLen, vec[1] / nLen, vec[2] / nLen] as const;
    }

    const throughList =
      Array.isArray(o.through) && !isPointInputLike(o.through) ? (o.through as readonly PointInput[]) : undefined;
    const pointList = o.points ?? throughList;

    if (o.coefficients !== undefined) {
      if (
        o.center !== undefined ||
        o.radius !== undefined ||
        o.diameter !== undefined ||
        pointList !== undefined ||
        o.concentricTo !== undefined ||
        o.tangentTo !== undefined ||
        o.centerOn !== undefined
      ) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Conflicting options with "coefficients".');
      }
      if (!Array.isArray(o.coefficients) || (o.coefficients.length !== 3 && o.coefficients.length !== 4)) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Circle coefficients must be [D, E, F] or [A, B, C, D].',
        );
      }
      let D: number;
      let E: number;
      let F: number;
      if (o.coefficients.length === 3) {
        D = validateFinite(o.coefficients[0], op, 'coefficients[0]');
        E = validateFinite(o.coefficients[1], op, 'coefficients[1]');
        F = validateFinite(o.coefficients[2], op, 'coefficients[2]');
      } else {
        const A = validateFinite(o.coefficients[0], op, 'coefficients[0]');
        if (Math.abs(A) <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Leading circle coefficient A cannot be zero.',
            { reason: 'degenerate-circle-coeffs', A },
          );
        }
        D = validateFinite(o.coefficients[1], op, 'coefficients[1]') / A;
        E = validateFinite(o.coefficients[2], op, 'coefficients[2]') / A;
        F = validateFinite(o.coefficients[3], op, 'coefficients[3]') / A;
      }
      const r2 = (D * D + E * E) / 4 - F;
      if (r2 <= EPSILON * EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Circle equation has non-positive radius squared.',
          { reason: 'non-positive-radius', r2 },
        );
      }
      const cPt = makePoint(
        `${validId}_center`,
        -D / 2,
        -E / 2,
        unitNormal !== undefined ? 0 : undefined,
        undefined,
        op,
      );
      const validMeta = validateMeta(meta, op);
      return deepFreeze({
        kind: 'circle',
        id: validId,
        center: cPt,
        radius: Math.sqrt(r2),
        ...(unitNormal !== undefined ? { normal: unitNormal, is3D: true } : {}),
        ...(validMeta !== undefined ? { meta: validMeta } : {}),
      });
    }

    if (o.diameter !== undefined) {
      if (o.center !== undefined || o.radius !== undefined || pointList !== undefined || o.tangentTo !== undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Conflicting options with "diameter".');
      }
      let A: PointEntity;
      let B: PointEntity;
      if (!Array.isArray(o.diameter) && typeof o.diameter === 'object' && o.diameter !== null && (o.diameter as { kind?: unknown }).kind === 'line') {
        const seg = o.diameter as LineEntity;
        A = seg.p1;
        B = seg.p2;
      } else if (Array.isArray(o.diameter) && o.diameter.length === 2 && !isPointInputLike(o.diameter)) {
        A = coercePoint(o.diameter[0], op, `${validId}_d1`);
        B = coercePoint(o.diameter[1], op, `${validId}_d2`);
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Circle diameter must be a LineEntity or 2-tuple [p1, p2].',
        );
      }
      const use3D = unitNormal !== undefined || A.z !== undefined || B.z !== undefined;
      const dist = use3D
        ? Math.hypot(B.x - A.x, B.y - A.y, (B.z ?? 0) - (A.z ?? 0))
        : Math.hypot(B.x - A.x, B.y - A.y);
      if (dist <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Circle diameter endpoints cannot coincide.',
          { reason: 'coincident-diameter-endpoints' },
        );
      }
      const cPt = makePoint(
        `${validId}_center`,
        (A.x + B.x) / 2,
        (A.y + B.y) / 2,
        use3D ? ((A.z ?? 0) + (B.z ?? 0)) / 2 : undefined,
        undefined,
        op,
      );
      const validMeta = validateMeta(meta, op);
      return deepFreeze({
        kind: 'circle',
        id: validId,
        center: cPt,
        radius: dist / 2,
        ...(unitNormal !== undefined ? { normal: unitNormal, is3D: true } : {}),
        ...(validMeta !== undefined ? { meta: validMeta } : {}),
      });
    }

    if (o.centerOn !== undefined) {
      validateEntityKind(o.centerOn, ['line'], op);
      if (!pointList || pointList.length !== 2) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'createCircle with "centerOn" requires 2 points in "points" or "through".',
        );
      }
      const A = coercePoint(pointList[0]!, op, `${validId}_p1`);
      const B = coercePoint(pointList[1]!, op, `${validId}_p2`);
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      const len = Math.hypot(dx, dy);
      if (len <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Two points on circle cannot coincide.',
          { reason: 'coincident-points' },
        );
      }
      const mx = (A.x + B.x) / 2;
      const my = (A.y + B.y) / 2;
      // Perpendicular bisector of AB: dx*(x - mx) + dy*(y - my) = 0 -> dx*x + dy*y - (dx*mx + dy*my) = 0
      const ba = dx / len;
      const bb = dy / len;
      const bc = -(ba * mx + bb * my);
      const L = o.centerOn;
      const det = ba * L.b - bb * L.a;
      if (Math.abs(det) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Line "centerOn" is parallel to the perpendicular bisector of the two points; no unique circle center exists.',
          { reason: 'no-unique-center' },
        );
      }
      const cx = (bb * L.c - L.b * bc) / det;
      const cy = (L.a * bc - ba * L.c) / det;
      const r = Math.hypot(A.x - cx, A.y - cy);
      if (r <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Computed circle radius is zero.');
      }
      const cPt = makePoint(`${validId}_center`, cx, cy, unitNormal !== undefined ? 0 : undefined, undefined, op);
      const validMeta = validateMeta(meta, op);
      return deepFreeze({
        kind: 'circle',
        id: validId,
        center: cPt,
        radius: r,
        ...(unitNormal !== undefined ? { normal: unitNormal, is3D: true } : {}),
        ...(validMeta !== undefined ? { meta: validMeta } : {}),
      });
    }

    if (pointList !== undefined) {
      if (pointList.length !== 3) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Passing a point list without "centerOn" requires 3 points for circumcircle.',
        );
      }
      const A = coercePoint(pointList[0]!, op, `${validId}_p1`);
      const B = coercePoint(pointList[1]!, op, `${validId}_p2`);
      const C = coercePoint(pointList[2]!, op, `${validId}_p3`);
      return circumcircle3DOr2D(validId, A, B, C, unitNormal, meta, op);
    }

    if (o.concentricTo !== undefined) {
      validateEntityKind(o.concentricTo, ['circle'], op);
      if (o.center !== undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Specify either "center" or "concentricTo", not both.',
        );
      }
      cInput = o.concentricTo.center;
      if (normalInput === undefined && o.concentricTo.normal !== undefined) {
        normalInput = o.concentricTo.normal;
      }
    } else {
      if (o.center === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'createCircle requires "center", "diameter", "points", "coefficients", "concentricTo", or "centerOn".',
        );
      }
      cInput = o.center;
    }

    if (o.tangentTo !== undefined) {
      if (o.radius !== undefined || o.through !== undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Specify one of "radius", "through", or "tangentTo".',
        );
      }
      validateEntityKind(o.tangentTo, ['line'], op);
      const cRaw = coercePoint(cInput, op, `${validId}_center`);
      if (normalInput !== undefined) {
        const { vec } = extractDirection3D(normalInput, op, true);
        const nLen = Math.hypot(vec[0], vec[1], vec[2]);
        unitNormal = [vec[0] / nLen, vec[1] / nLen, vec[2] / nLen] as const;
      }
      const cPt =
        unitNormal !== undefined && cRaw.z === undefined
          ? makePoint(cRaw.id, cRaw.x, cRaw.y, 0, cRaw.meta, op)
          : cRaw;
      const line = o.tangentTo;
      const norm2D = Math.hypot(line.a, line.b);
      if (norm2D <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Cannot compute 2D tangent distance to degenerate line.');
      }
      const r = Math.abs(line.a * cPt.x + line.b * cPt.y + line.c) / norm2D;
      if (r <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Circle center lies on the tangent line; radius would be zero.',
          { reason: 'center-on-tangent-line' },
        );
      }
      const validMeta = validateMeta(meta, op);
      return deepFreeze({
        kind: 'circle',
        id: validId,
        center: cPt,
        radius: r,
        ...(unitNormal !== undefined ? { normal: unitNormal, is3D: true } : {}),
        ...(validMeta !== undefined ? { meta: validMeta } : {}),
      });
    }

    if (o.radius !== undefined && o.through !== undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        'Specify either "radius" or "through", not both.',
      );
    }
    if (o.radius === undefined && o.through === undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createCircle requires either "radius", "through", or "tangentTo".',
      );
    }
    rInput = o.radius !== undefined ? o.radius : (o.through as PointInput);
  } else {
    id = idOrOpts;
    cInput = center as PointInput;
    rInput = radiusOrPoint;
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['meta'], op);
      meta = options.meta;
    }
  }

  const validId = validateId(id, op);
  const cRaw = coercePoint(cInput, op, `${validId}_center`);
  let unitNormal: Point3D | undefined;
  if (normalInput !== undefined) {
    const { vec } = extractDirection3D(normalInput, op, true);
    const nLen = Math.hypot(vec[0], vec[1], vec[2]);
    unitNormal = [vec[0] / nLen, vec[1] / nLen, vec[2] / nLen] as const;
  }
  const c =
    unitNormal !== undefined && cRaw.z === undefined
      ? makePoint(cRaw.id, cRaw.x, cRaw.y, 0, cRaw.meta, op)
      : cRaw;
  let r: number;
  if (rInput !== undefined && typeof rInput !== 'number') {
    const throughPt = coercePoint(rInput, op, `${validId}_through`);
    r = Math.hypot(throughPt.x - c.x, throughPt.y - c.y, (throughPt.z ?? 0) - (c.z ?? 0));
    if (r <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Circle center and point on circle cannot coincide.',
        { reason: 'coincident-center-and-point' },
      );
    }
  } else {
    r = validateFinite(rInput, op, 'radius');
    if (r <= 0) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        `Circle radius must be > 0 (received ${r}).`,
        { reason: 'non-positive-radius', radius: r },
      );
    }
  }
  const validMeta = validateMeta(meta, op);
  return deepFreeze({
    kind: 'circle',
    id: validId,
    center: c,
    radius: r,
    ...(unitNormal !== undefined ? { normal: unitNormal, is3D: true } : {}),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export interface CreateArcOrSectorOptions extends BaseOpts {
  readonly id: Identifier;
  readonly center?: PointInput | undefined;
  readonly radius?: number | undefined;
  readonly startAngle?: number | undefined;
  readonly endAngle?: number | undefined;
  readonly anticlockwise?: boolean | undefined;
  readonly circle?: CircleEntity | undefined;
  readonly from?: PointInput | undefined;
  readonly to?: PointInput | undefined;
  readonly through?: readonly [PointInput, PointInput, PointInput] | undefined;
  readonly points?: readonly [PointInput, PointInput, PointInput] | undefined;
  readonly major?: boolean | undefined;
  readonly sectorType?: SectorKind | undefined;
  readonly innerRadius?: number | undefined;
}

export type CreateArcOptions = Omit<CreateArcOrSectorOptions, 'sectorType' | 'innerRadius'>;

export type CreateSectorOptions = Omit<CreateArcOrSectorOptions, 'through' | 'points'>;

function resolveArcAnglePair(
  sa: number,
  eaRaw: number,
  anticlockwiseOpt: boolean | undefined,
  majorOpt: boolean | undefined,
): { readonly startAngle: number; readonly endAngle: number; readonly anticlockwise: boolean | undefined } {
  const twoPi = 2 * Math.PI;
  const ccwSweep = (((eaRaw - sa) % twoPi) + twoPi) % twoPi;
  let useCW: boolean;
  if (majorOpt !== undefined && anticlockwiseOpt === undefined) {
    // Minor arc picks the direction with sweep <= pi; major picks sweep >= pi
    useCW = majorOpt ? ccwSweep <= Math.PI + 1e-12 : ccwSweep > Math.PI + 1e-12;
  } else {
    useCW = Boolean(anticlockwiseOpt);
  }
  if (useCW) {
    const cwSweep = ccwSweep <= EPSILON ? 0 : twoPi - ccwSweep;
    return { startAngle: sa, endAngle: sa - cwSweep, anticlockwise: true };
  }
  return {
    startAngle: sa,
    endAngle: sa + ccwSweep,
    anticlockwise: anticlockwiseOpt === false ? false : undefined,
  };
}

function makeArcOrSector<K extends 'arc' | 'sector'>(
  kind: K,
  op: string,
  idOrOpts: Identifier | CreateArcOrSectorOptions,
  center?: PointInput,
  radius?: number,
  startAngle?: number,
  endAngle?: number,
  options?: BaseOpts & {
    readonly anticlockwise?: boolean | undefined;
    readonly sectorType?: SectorKind | undefined;
    readonly innerRadius?: number | undefined;
  },
): K extends 'arc' ? ArcEntity : SectorEntity {
  let id: Identifier;
  let c: PointEntity;
  let r: number;
  let sa: number;
  let ea: number;
  let anticlockwise: boolean | undefined;
  let sectorType: SectorKind | undefined;
  let innerRadius: number | undefined;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    const allowed =
      kind === 'arc'
        ? [
            'id',
            'center',
            'radius',
            'startAngle',
            'endAngle',
            'anticlockwise',
            'circle',
            'from',
            'to',
            'through',
            'points',
            'major',
            'meta',
          ]
        : [
            'id',
            'center',
            'radius',
            'startAngle',
            'endAngle',
            'anticlockwise',
            'circle',
            'from',
            'to',
            'major',
            'sectorType',
            'innerRadius',
            'meta',
          ];
    rejectUnknownKeys(idOrOpts, allowed, op);
    const o = idOrOpts as CreateArcOrSectorOptions;
    id = o.id;
    const validId = validateId(id, op);
    meta = o.meta;
    if (o.anticlockwise !== undefined && typeof o.anticlockwise !== 'boolean') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "anticlockwise" must be a boolean.');
    }
    if (o.major !== undefined && typeof o.major !== 'boolean') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "major" must be a boolean.');
    }

    if (kind === 'sector') {
      if (o.sectorType !== undefined) {
        if (o.sectorType !== 'sector' && o.sectorType !== 'segment' && o.sectorType !== 'annulus') {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_OPTION,
            op,
            `Unsupported sectorType "${String(o.sectorType)}" (expected 'sector', 'segment', or 'annulus').`,
          );
        }
        sectorType = o.sectorType;
      }
      if (o.innerRadius !== undefined) {
        if (sectorType !== 'annulus') {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_OPTION,
            op,
            '"innerRadius" is only valid when sectorType is "annulus".',
          );
        }
        innerRadius = validateFinite(o.innerRadius, op, 'innerRadius');
      } else if (sectorType === 'annulus') {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'sectorType "annulus" requires "innerRadius".',
        );
      }
    }

    const ptList = o.points ?? o.through;
    if (ptList !== undefined) {
      if (!Array.isArray(ptList) || ptList.length !== 3) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Arc 3-point mode requires 3 points.');
      }
      const pA = coercePoint(ptList[0], op, `${validId}_p1`);
      const pB = coercePoint(ptList[1], op, `${validId}_p2`);
      const pC = coercePoint(ptList[2], op, `${validId}_p3`);
      const circ = circumcircle3DOr2D(`${validId}_circ`, pA, pB, pC, undefined, undefined, op);
      c = circ.center;
      r = circ.radius;
      const a0 = Math.atan2(pA.y - c.y, pA.x - c.x);
      const aMid = Math.atan2(pB.y - c.y, pB.x - c.x);
      const a2 = Math.atan2(pC.y - c.y, pC.x - c.x);
      const twoPi = 2 * Math.PI;
      const ccwAC = (((a2 - a0) % twoPi) + twoPi) % twoPi;
      const ccwAB = (((aMid - a0) % twoPi) + twoPi) % twoPi;
      if (ccwAB <= ccwAC) {
        sa = a0;
        ea = a0 + ccwAC;
        anticlockwise = undefined;
      } else {
        const cwAC = twoPi - ccwAC;
        sa = a0;
        ea = a0 - cwAC;
        anticlockwise = true;
      }
    } else if (
      o.from !== undefined &&
      o.to !== undefined &&
      o.center === undefined &&
      o.circle === undefined &&
      o.radius !== undefined
    ) {
      const pFrom = coercePoint(o.from, op, `${validId}_from`);
      const pTo = coercePoint(o.to, op, `${validId}_to`);
      r = validateFinite(o.radius, op, 'radius');
      if (r <= 0) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Radius must be > 0.', { radius: r });
      }
      const dx = pTo.x - pFrom.x;
      const dy = pTo.y - pFrom.y;
      const d = Math.hypot(dx, dy);
      if (d <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Arc endpoints "from" and "to" cannot coincide.');
      }
      if (d > 2 * r + EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Chord length between "from" and "to" exceeds diameter 2*radius.',
          { chordLength: d, radius: r },
        );
      }
      const mx = (pFrom.x + pTo.x) / 2;
      const my = (pFrom.y + pTo.y) / 2;
      const h = d / 2;
      const k = Math.sqrt(Math.max(0, r * r - h * h));
      const nx = -dy / d;
      const ny = dx / d;
      const cw = Boolean(o.anticlockwise);
      const isMajor = Boolean(o.major);
      const sideSign = cw === isMajor ? 1 : -1;
      c = makePoint(`${validId}_center`, mx + sideSign * k * nx, my + sideSign * k * ny, undefined, undefined, op);
      const a0 = Math.atan2(pFrom.y - c.y, pFrom.x - c.x);
      const a1 = Math.atan2(pTo.y - c.y, pTo.x - c.x);
      const resolved = resolveArcAnglePair(a0, a1, cw, isMajor);
      sa = resolved.startAngle;
      ea = resolved.endAngle;
      anticlockwise = resolved.anticlockwise;
    } else {
      if (o.circle !== undefined) {
        validateEntityKind(o.circle, ['circle'], op);
        c = o.circle.center;
        r = o.radius !== undefined ? validateFinite(o.radius, op, 'radius') : o.circle.radius;
      } else if (o.center !== undefined) {
        c = coercePoint(o.center, op, `${validId}_center`);
        if (o.radius !== undefined) {
          r = validateFinite(o.radius, op, 'radius');
        } else if (o.from !== undefined) {
          const pFrom = coercePoint(o.from, op, `${validId}_from`);
          r = Math.hypot(pFrom.x - c.x, pFrom.y - c.y);
        } else {
          throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, `${op} requires "radius" (or "circle" / "from").`);
        }
      } else {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, `${op} requires "center", "circle", or 3 points.`);
      }

      if (r <= 0) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Radius must be > 0.', { radius: r });
      }

      if (o.from !== undefined && o.to !== undefined) {
        const pFrom = coercePoint(o.from, op, `${validId}_from`);
        const pTo = coercePoint(o.to, op, `${validId}_to`);
        if (Math.hypot(pFrom.x - c.x, pFrom.y - c.y) <= EPSILON || Math.hypot(pTo.x - c.x, pTo.y - c.y) <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Arc endpoints cannot coincide with center.');
        }
        const a0 = Math.atan2(pFrom.y - c.y, pFrom.x - c.x);
        const a1 = Math.atan2(pTo.y - c.y, pTo.x - c.x);
        const resolved = resolveArcAnglePair(a0, a1, o.anticlockwise, o.major);
        sa = resolved.startAngle;
        ea = resolved.endAngle;
        anticlockwise = resolved.anticlockwise;
      } else if (o.startAngle !== undefined && o.endAngle !== undefined) {
        sa = validateFinite(o.startAngle, op, 'startAngle');
        ea = validateFinite(o.endAngle, op, 'endAngle');
        anticlockwise = o.anticlockwise;
      } else if (kind === 'sector' && sectorType === 'annulus' && o.startAngle === undefined && o.endAngle === undefined) {
        sa = 0;
        ea = 2 * Math.PI;
        anticlockwise = o.anticlockwise;
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          `${op} requires either (startAngle, endAngle) or (from, to).`,
        );
      }
    }
  } else {
    id = idOrOpts;
    const validId = validateId(id, op);
    c = coercePoint(center as PointInput, op, `${validId}_center`);
    r = validateFinite(radius, op, 'radius');
    if (r <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Radius must be > 0.', { radius: r });
    }
    sa = validateFinite(startAngle, op, 'startAngle');
    ea = validateFinite(endAngle, op, 'endAngle');
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, kind === 'sector' ? ['anticlockwise', 'sectorType', 'innerRadius', 'meta'] : ['anticlockwise', 'meta'], op);
      anticlockwise = options.anticlockwise;
      meta = options.meta;
      if (kind === 'sector') {
        if (options.sectorType !== undefined) {
          if (options.sectorType !== 'sector' && options.sectorType !== 'segment' && options.sectorType !== 'annulus') {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.INVALID_OPTION,
              op,
              `Unsupported sectorType "${String(options.sectorType)}".`,
            );
          }
          sectorType = options.sectorType;
        }
        if (options.innerRadius !== undefined) {
          if (sectorType !== 'annulus') {
            throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, '"innerRadius" is only valid for sectorType "annulus".');
          }
          innerRadius = validateFinite(options.innerRadius, op, 'innerRadius');
        } else if (sectorType === 'annulus') {
          throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'sectorType "annulus" requires "innerRadius".');
        }
      }
    }
  }

  const validId = validateId(id, op);
  if (kind === 'sector' && innerRadius !== undefined) {
    if (innerRadius < 0 || innerRadius >= r) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        `Annulus innerRadius must satisfy 0 <= innerRadius < radius (got innerRadius=${innerRadius}, radius=${r}).`,
        { innerRadius, radius: r },
      );
    }
  }
  const validMeta = validateMeta(meta, op);

  return deepFreeze({
    kind,
    id: validId,
    center: c,
    radius: r,
    startAngle: sa,
    endAngle: ea,
    ...(anticlockwise !== undefined ? { anticlockwise } : {}),
    ...(kind === 'sector' && sectorType !== undefined ? { sectorType } : {}),
    ...(kind === 'sector' && innerRadius !== undefined ? { innerRadius } : {}),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  }) as unknown as K extends 'arc' ? ArcEntity : SectorEntity;
}

export function createArc(options: CreateArcOptions): ArcEntity;
export function createArc(
  id: Identifier,
  center: PointInput,
  radius: number,
  startAngle: number,
  endAngle: number,
  options?: BaseOpts & { readonly anticlockwise?: boolean | undefined },
): ArcEntity;
export function createArc(
  idOrOpts: Identifier | CreateArcOptions,
  center?: PointInput,
  radius?: number,
  startAngle?: number,
  endAngle?: number,
  options?: BaseOpts & { readonly anticlockwise?: boolean | undefined },
): ArcEntity {
  return makeArcOrSector('arc', 'createArc', idOrOpts, center, radius, startAngle, endAngle, options);
}

export function createSector(options: CreateSectorOptions): SectorEntity;
export function createSector(
  id: Identifier,
  center: PointInput,
  radius: number,
  startAngle: number,
  endAngle: number,
  options?: BaseOpts & {
    readonly anticlockwise?: boolean | undefined;
    readonly sectorType?: SectorKind | undefined;
    readonly innerRadius?: number | undefined;
  },
): SectorEntity;
export function createSector(
  idOrOpts: Identifier | CreateSectorOptions,
  center?: PointInput,
  radius?: number,
  startAngle?: number,
  endAngle?: number,
  options?: BaseOpts & {
    readonly anticlockwise?: boolean | undefined;
    readonly sectorType?: SectorKind | undefined;
    readonly innerRadius?: number | undefined;
  },
): SectorEntity {
  return makeArcOrSector('sector', 'createSector', idOrOpts, center, radius, startAngle, endAngle, options);
}

export interface CreateTriangleOptions extends BaseOpts {
  readonly id: Identifier;
  readonly vertices?: readonly [PointInput, PointInput, PointInput] | undefined;
  readonly polarOf?:
    | {
        readonly triangle: TriangleEntity;
        readonly wrt?: CircleEntity | ConicEntity | undefined;
        readonly circle?: CircleEntity | undefined;
        readonly conic?: ConicEntity | undefined;
      }
    | undefined;
}

export function createTriangle(options: CreateTriangleOptions): TriangleEntity;
export function createTriangle(
  id: Identifier,
  A: PointInput,
  B: PointInput,
  C: PointInput,
  options?: BaseOpts,
): TriangleEntity;
export function createTriangle(
  idOrOpts: Identifier | CreateTriangleOptions,
  A?: PointInput,
  B?: PointInput,
  C?: PointInput,
  options?: BaseOpts,
): TriangleEntity {
  const op = 'createTriangle';
  let id: Identifier;
  let verts: readonly [PointInput, PointInput, PointInput];
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(idOrOpts, ['id', 'vertices', 'polarOf', 'meta'], op);
    const o = idOrOpts as CreateTriangleOptions;
    id = o.id;
    meta = o.meta;
    if (o.polarOf !== undefined) {
      if (o.vertices !== undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Cannot combine "vertices" with "polarOf".',
        );
      }
      assertPlainObject(o.polarOf, op);
      rejectUnknownKeys(o.polarOf, ['triangle', 'wrt', 'circle', 'conic'], op);
      validateEntityKind(o.polarOf.triangle, ['triangle'], op);
      const wrt = o.polarOf.wrt ?? o.polarOf.circle ?? o.polarOf.conic;
      if (wrt === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'polarOf requires wrt (CircleEntity or ConicEntity).',
        );
      }
      validateEntityKind(wrt, ['circle', 'conic'], op);
      const validId = validateId(id, op);
      const [vA, vB, vC] = o.polarOf.triangle.vertices;
      const sideBC = makeLineFromPoints(`${validId}_BC`, vB, vC, undefined, undefined, op);
      const sideCA = makeLineFromPoints(`${validId}_CA`, vC, vA, undefined, undefined, op);
      const sideAB = makeLineFromPoints(`${validId}_AB`, vA, vB, undefined, undefined, op);
      const poleTarget = (line: LineEntity) =>
        wrt.kind === 'circle' ? { circle: wrt, line } : { conic: wrt, line };
      const pAp = createConjugatePoint(`${validId}_A`, poleTarget(sideBC), 'pole');
      const pBp = createConjugatePoint(`${validId}_B`, poleTarget(sideCA), 'pole');
      const pCp = createConjugatePoint(`${validId}_C`, poleTarget(sideAB), 'pole');
      const validMeta = validateMeta(meta, op);
      return deepFreeze({
        kind: 'triangle',
        id: validId,
        vertices: [pAp, pBp, pCp] as const,
        ...(validMeta !== undefined ? { meta: validMeta } : {}),
      });
    }
    if (!Array.isArray(o.vertices) || o.vertices.length !== 3) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Triangle requires 3 vertices.');
    }
    verts = o.vertices;
  } else {
    id = idOrOpts;
    verts = [A as PointInput, B as PointInput, C as PointInput];
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['meta'], op);
      meta = options.meta;
    }
  }

  const validId = validateId(id, op);
  const pA = coercePoint(verts[0], op, `${validId}_A`);
  const pB = coercePoint(verts[1], op, `${validId}_B`);
  const pC = coercePoint(verts[2], op, `${validId}_C`);
  const validMeta = validateMeta(meta, op);

  return deepFreeze({
    kind: 'triangle',
    id: validId,
    vertices: [pA, pB, pC] as const,
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export interface CreateVectorOptions extends BaseOpts {
  readonly id: Identifier;
  readonly dx: number;
  readonly dy: number;
  readonly dz?: number | undefined;
  readonly origin?: PointInput | undefined;
}

export function createVector(options: CreateVectorOptions): VectorEntity;
export function createVector(
  id: Identifier,
  dx: number,
  dy: number,
  dzOrOpts?: number | (BaseOpts & { readonly origin?: PointInput | undefined }),
  opts?: BaseOpts & { readonly origin?: PointInput | undefined },
): VectorEntity;
export function createVector(
  idOrOpts: Identifier | CreateVectorOptions,
  dx?: number,
  dy?: number,
  dzOrOpts?: number | (BaseOpts & { readonly origin?: PointInput | undefined }),
  opts?: BaseOpts & { readonly origin?: PointInput | undefined },
): VectorEntity {
  const op = 'createVector';
  let id: Identifier;
  let vx: number;
  let vy: number;
  let vz: number | undefined;
  let origin: PointInput | undefined;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(idOrOpts, ['id', 'dx', 'dy', 'dz', 'origin', 'meta'], op);
    const o = idOrOpts as CreateVectorOptions;
    id = o.id;
    vx = o.dx;
    vy = o.dy;
    vz = o.dz;
    origin = o.origin;
    meta = o.meta;
  } else {
    id = idOrOpts;
    vx = dx as number;
    vy = dy as number;
    if (typeof dzOrOpts === 'number') {
      vz = dzOrOpts;
      if (opts !== undefined) {
        assertPlainObject(opts, op);
        rejectUnknownKeys(opts, ['origin', 'meta'], op);
        origin = opts.origin;
        meta = opts.meta;
      }
    } else if (dzOrOpts !== undefined) {
      assertPlainObject(dzOrOpts, op);
      rejectUnknownKeys(dzOrOpts, ['origin', 'meta'], op);
      origin = dzOrOpts.origin;
      meta = dzOrOpts.meta;
    }
  }

  const validId = validateId(id, op);
  const fdx = validateFinite(vx, op, 'dx');
  const fdy = validateFinite(vy, op, 'dy');
  const fdz = vz !== undefined ? validateFinite(vz, op, 'dz') : undefined;
  const fOrigin = origin !== undefined ? coercePoint(origin, op, `${validId}_origin`) : undefined;
  const validMeta = validateMeta(meta, op);

  return deepFreeze({
    kind: 'vector',
    id: validId,
    dx: fdx,
    dy: fdy,
    ...(fdz !== undefined ? { dz: fdz } : {}),
    ...(fOrigin !== undefined ? { origin: fOrigin } : {}),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export interface CreateConicOptions extends BaseOpts {
  readonly id: Identifier;
  readonly conicType?: ConicType | undefined;
  readonly center?: PointInput | undefined;
  readonly semiMajor?: number | undefined;
  readonly semiMinor?: number | undefined;
  readonly focalLength?: number | undefined;
  readonly rotation?: number | undefined;
  readonly coefficients?: readonly [number, number, number, number, number, number] | undefined;
  readonly foci?: readonly [PointInput, PointInput] | undefined;
  readonly sumDistances?: number | undefined;
  readonly diffDistances?: number | undefined;
  readonly majorAxis?: number | undefined;
  readonly transverseAxis?: number | undefined;
  readonly focus?: PointInput | undefined;
  readonly directrix?: LineEntity | undefined;
  readonly eccentricity?: number | undefined;
  readonly points?: readonly [PointInput, PointInput, PointInput, PointInput, PointInput] | undefined;
}

function fitConicFrom5Points(
  points: readonly PointEntity[],
  op: string,
): readonly [number, number, number, number, number, number] {
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      if (Math.hypot(points[j]!.x - points[i]!.x, points[j]!.y - points[i]!.y) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Five points determining a conic must be pairwise distinct.',
          { reason: 'duplicate-points' },
        );
      }
    }
  }
  const meanX = points.reduce((acc, p) => acc + p.x, 0) / 5;
  const meanY = points.reduce((acc, p) => acc + p.y, 0) / 5;
  let scale = 1;
  for (const p of points) {
    scale = Math.max(scale, Math.abs(p.x - meanX), Math.abs(p.y - meanY));
  }
  const rows = points.map((p) => {
    const u = (p.x - meanX) / scale;
    const v = (p.y - meanY) / scale;
    return [u * u, u * v, v * v, u, v, 1] as const;
  });

  // Build 6x6 symmetric Gram matrix G = M^T M
  const G: number[][] = Array.from({ length: 6 }, () => [0, 0, 0, 0, 0, 0]);
  const V: number[][] = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 6 }, (__, j) => (i === j ? 1 : 0)),
  );
  for (let r = 0; r < 5; r += 1) {
    const row = rows[r]!;
    for (let i = 0; i < 6; i += 1) {
      for (let j = i; j < 6; j += 1) {
        const val = G[i]![j]! + row[i]! * row[j]!;
        G[i]![j] = val;
        G[j]![i] = val;
      }
    }
  }

  // Jacobi eigenvalue iteration on 6x6 symmetric PSD matrix
  for (let sweep = 0; sweep < 40; sweep += 1) {
    let maxOff = 0;
    let pIdx = 0;
    let qIdx = 1;
    for (let i = 0; i < 6; i += 1) {
      for (let j = i + 1; j < 6; j += 1) {
        const av = Math.abs(G[i]![j]!);
        if (av > maxOff) {
          maxOff = av;
          pIdx = i;
          qIdx = j;
        }
      }
    }
    if (maxOff <= 1e-15) break;
    const app = G[pIdx]![pIdx]!;
    const aqq = G[qIdx]![qIdx]!;
    const apq = G[pIdx]![qIdx]!;
    const tau = (aqq - app) / (2 * apq);
    const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    for (let k = 0; k < 6; k += 1) {
      if (k === pIdx || k === qIdx) continue;
      const gkp = G[k]![pIdx]!;
      const gkq = G[k]![qIdx]!;
      G[k]![pIdx] = c * gkp - s * gkq;
      G[pIdx]![k] = G[k]![pIdx]!;
      G[k]![qIdx] = s * gkp + c * gkq;
      G[qIdx]![k] = G[k]![qIdx]!;
    }
    G[pIdx]![pIdx] = app - t * apq;
    G[qIdx]![qIdx] = aqq + t * apq;
    G[pIdx]![qIdx] = 0;
    G[qIdx]![pIdx] = 0;

    for (let k = 0; k < 6; k += 1) {
      const vkp = V[k]![pIdx]!;
      const vkq = V[k]![qIdx]!;
      V[k]![pIdx] = c * vkp - s * vkq;
      V[k]![qIdx] = s * vkp + c * vkq;
    }
  }

  const eigPairs = Array.from({ length: 6 }, (_, idx) => ({ idx, val: Math.max(0, G[idx]![idx]!) })).sort(
    (x, y) => x.val - y.val,
  );
  const smallest = eigPairs[0]!;
  const secondSmallest = eigPairs[1]!;
  const largest = eigPairs[5]!;
  if (largest.val <= 1e-14 || secondSmallest.val <= 1e-10 * largest.val) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Five points do not determine a unique conic (e.g., 4 or more points are collinear).',
      { reason: 'non-unique-conic' },
    );
  }
  const vec = Array.from({ length: 6 }, (_, r) => V[r]![smallest.idx]!);
  const [a, b, cCoeff, d, e, f] = vec as [number, number, number, number, number, number];
  const invS = 1 / scale;
  const invS2 = invS * invS;
  const A = a * invS2;
  const B = b * invS2;
  const C = cCoeff * invS2;
  const D = d * invS - (2 * a * meanX + b * meanY) * invS2;
  const E = e * invS - (b * meanX + 2 * cCoeff * meanY) * invS2;
  const F =
    (a * meanX * meanX + b * meanX * meanY + cCoeff * meanY * meanY) * invS2 -
    (d * meanX + e * meanY) * invS +
    f;
  const norm = Math.hypot(A, B, C, D, E, F) || 1;
  return [A / norm, B / norm, C / norm, D / norm, E / norm, F / norm] as const;
}

function summarizeQuadraticConic(
  coeffs: readonly [number, number, number, number, number, number],
  op: string,
): {
  readonly conicType: 'ellipse' | 'hyperbola' | 'parabola';
  readonly centerX: number;
  readonly centerY: number;
  readonly semiMajor?: number | undefined;
  readonly semiMinor?: number | undefined;
  readonly focalLength?: number | undefined;
  readonly rotation: number;
} {
  const maxCoeff = Math.max(
    1e-15,
    Math.abs(coeffs[0]),
    Math.abs(coeffs[1]),
    Math.abs(coeffs[2]),
    Math.abs(coeffs[3]),
    Math.abs(coeffs[4]),
    Math.abs(coeffs[5]),
  );
  const [A, B, C, D, E, F] = coeffs.map((v) => v / maxCoeff) as [number, number, number, number, number, number];
  const quadScale = Math.max(1e-12, Math.hypot(A, B, C));
  const rot = Math.abs(B) <= 1e-12 * quadScale ? 0 : 0.5 * Math.atan2(B, A - C);
  const rc = Math.cos(rot);
  const rs = Math.sin(rot);
  const Ap = A * rc * rc + B * rc * rs + C * rs * rs;
  const Cp = A * rs * rs - B * rc * rs + C * rc * rc;
  const Dp = D * rc + E * rs;
  const Ep = -D * rs + E * rc;
  const qTol = 1e-8 * quadScale;
  const toWorld = (u: number, v: number): readonly [number, number] => [u * rc - v * rs, u * rs + v * rc];

  if (Math.abs(Ap) > qTol && Math.abs(Cp) > qTol) {
    const u0 = -Dp / (2 * Ap);
    const v0 = -Ep / (2 * Cp);
    const K = Ap * u0 * u0 + Cp * v0 * v0 - F;
    const kTol = 1e-10 * Math.max(1e-12, Math.abs(Ap * u0 * u0) + Math.abs(Cp * v0 * v0) + Math.abs(F));
    if (Math.abs(K) <= kTol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Conic coefficients represent a degenerate conic (e.g., pair of lines or point).',
        { reason: 'degenerate-conic', K },
      );
    }
    const l1 = K / Ap;
    const l2 = K / Cp;
    const [wcx, wcy] = toWorld(u0, v0);
    if (l1 > 0 && l2 > 0) {
      const a = Math.sqrt(Math.max(l1, l2));
      const b = Math.sqrt(Math.min(l1, l2));
      const angle = l1 >= l2 ? rot : rot + Math.PI / 2;
      return {
        conicType: 'ellipse',
        centerX: wcx,
        centerY: wcy,
        semiMajor: a,
        semiMinor: b,
        focalLength: Math.sqrt(Math.max(0, a * a - b * b)),
        rotation: angle,
      };
    }
    if (l1 * l2 < 0) {
      if (l1 > 0) {
        const a = Math.sqrt(l1);
        const b = Math.sqrt(-l2);
        return {
          conicType: 'hyperbola',
          centerX: wcx,
          centerY: wcy,
          semiMajor: a,
          semiMinor: b,
          focalLength: Math.hypot(a, b),
          rotation: rot,
        };
      }
      const a = Math.sqrt(l2);
      const b = Math.sqrt(-l1);
      return {
        conicType: 'hyperbola',
        centerX: wcx,
        centerY: wcy,
        semiMajor: a,
        semiMinor: b,
        focalLength: Math.hypot(a, b),
        rotation: rot + Math.PI / 2,
      };
    }
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Imaginary conic has no real geometry.');
  }

  if (Math.abs(Ap) <= qTol && Math.abs(Cp) > qTol) {
    if (Math.abs(Dp) <= 1e-10 * Math.max(1e-12, Math.abs(Cp), Math.abs(Ep), Math.abs(F))) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate parabola.');
    }
    const v0 = -Ep / (2 * Cp);
    const u0 = (Cp * v0 * v0 - F) / Dp;
    const f = -Dp / (4 * Cp);
    const [wcx, wcy] = toWorld(u0, v0);
    return { conicType: 'parabola', centerX: wcx, centerY: wcy, focalLength: f, rotation: rot };
  }

  if (Math.abs(Cp) <= qTol && Math.abs(Ap) > qTol) {
    if (Math.abs(Ep) <= 1e-10 * Math.max(1e-12, Math.abs(Ap), Math.abs(Dp), Math.abs(F))) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate parabola.');
    }
    const u0 = -Dp / (2 * Ap);
    const v0 = (Ap * u0 * u0 - F) / Ep;
    const f = -Ep / (4 * Ap);
    const [wcx, wcy] = toWorld(u0, v0);
    return { conicType: 'parabola', centerX: wcx, centerY: wcy, focalLength: f, rotation: rot + Math.PI / 2 };
  }

  throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate conic coefficients.');
}

export function createConic(options: CreateConicOptions): ConicEntity {
  const op = 'createConic';
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    [
      'id',
      'conicType',
      'center',
      'semiMajor',
      'semiMinor',
      'focalLength',
      'rotation',
      'coefficients',
      'foci',
      'sumDistances',
      'diffDistances',
      'majorAxis',
      'transverseAxis',
      'focus',
      'directrix',
      'eccentricity',
      'points',
      'meta',
    ],
    op,
  );
  const validId = validateId(options.id, op);
  const allowedTypes: readonly ConicType[] = ['ellipse', 'hyperbola', 'parabola', 'general'];
  if (options.conicType !== undefined && !allowedTypes.includes(options.conicType)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      `Unsupported conicType "${String(options.conicType)}".`,
      { conicType: options.conicType },
    );
  }

  let resolvedType: ConicType | undefined = options.conicType;
  let center: PointEntity | undefined;
  let semiMajor: number | undefined;
  let semiMinor: number | undefined;
  let focalLength: number | undefined;
  let rotation: number | undefined;
  let coefficients: readonly [number, number, number, number, number, number] | undefined;

  if (options.foci !== undefined) {
    if (!Array.isArray(options.foci) || options.foci.length !== 2) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'foci must be a 2-tuple [F1, F2].');
    }
    const f1 = coercePoint(options.foci[0], op, `${validId}_F1`);
    const f2 = coercePoint(options.foci[1], op, `${validId}_F2`);
    const dx = f2.x - f1.x;
    const dy = f2.y - f1.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Conic foci F1 and F2 cannot coincide.',
        { reason: 'coincident-foci' },
      );
    }
    const c = dist / 2;
    const theta = Math.atan2(dy, dx);
    center = makePoint(`${validId}_center`, (f1.x + f2.x) / 2, (f1.y + f2.y) / 2, undefined, undefined, op);

    const sumVal = options.sumDistances ?? options.majorAxis;
    const diffVal = options.diffDistances ?? options.transverseAxis;
    if (sumVal !== undefined && diffVal !== undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        'Specify either sumDistances/majorAxis (ellipse) or diffDistances/transverseAxis (hyperbola), not both.',
      );
    }

    if (sumVal !== undefined || (resolvedType === 'ellipse' && options.semiMajor !== undefined)) {
      if (resolvedType !== undefined && resolvedType !== 'ellipse' && resolvedType !== 'general') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'sumDistances/majorAxis requires conicType "ellipse".');
      }
      const a =
        sumVal !== undefined
          ? validateFinite(sumVal, op, 'sumDistances') / 2
          : validateFinite(options.semiMajor, op, 'semiMajor');
      if (a <= c + EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          `Ellipse semi-major axis (${a}) must exceed half focal distance (${c}).`,
          { reason: 'invalid-ellipse-foci', semiMajor: a, focalLength: c },
        );
      }
      resolvedType = 'ellipse';
      semiMajor = a;
      semiMinor = Math.sqrt(Math.max(0, a * a - c * c));
      focalLength = c;
      rotation = theta;
    } else if (diffVal !== undefined || (resolvedType === 'hyperbola' && options.semiMajor !== undefined)) {
      if (resolvedType !== undefined && resolvedType !== 'hyperbola' && resolvedType !== 'general') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'diffDistances/transverseAxis requires conicType "hyperbola".');
      }
      const a =
        diffVal !== undefined
          ? validateFinite(diffVal, op, 'diffDistances') / 2
          : validateFinite(options.semiMajor, op, 'semiMajor');
      if (a <= EPSILON || a >= c - EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          `Hyperbola semi-major axis (${a}) must satisfy 0 < a < c (${c}).`,
          { reason: 'invalid-hyperbola-foci', semiMajor: a, focalLength: c },
        );
      }
      resolvedType = 'hyperbola';
      semiMajor = a;
      semiMinor = Math.sqrt(Math.max(0, c * c - a * a));
      focalLength = c;
      rotation = theta;
    } else {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createConic with "foci" requires sumDistances/majorAxis, diffDistances/transverseAxis, or semiMajor with conicType.',
      );
    }
  } else if (options.focus !== undefined || options.directrix !== undefined) {
    if (options.focus === undefined || options.directrix === undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'Focus-directrix conic construction requires both "focus" and "directrix".',
      );
    }
    validateEntityKind(options.directrix, ['line'], op);
    const F = coercePoint(options.focus, op, `${validId}_focus`);
    const dirLine = options.directrix;
    const norm = Math.hypot(dirLine.a, dirLine.b);
    if (norm <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Directrix line cannot be degenerate.');
    }
    const na = dirLine.a / norm;
    const nb = dirLine.b / norm;
    const nc = dirLine.c / norm;
    const signedDist = na * F.x + nb * F.y + nc;
    const pDist = Math.abs(signedDist);
    if (pDist <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Focus cannot lie on the directrix.',
        { reason: 'focus-on-directrix' },
      );
    }
    const sign = signedDist >= 0 ? 1 : -1;
    // Unit vector pointing from directrix toward focus
    const ux = sign * na;
    const uy = sign * nb;
    const theta = Math.atan2(uy, ux);
    const e =
      options.eccentricity !== undefined
        ? validateFinite(options.eccentricity, op, 'eccentricity')
        : resolvedType === undefined || resolvedType === 'parabola'
          ? 1
          : (() => {
              throw new FastGeoError(
                FASTGEO_ERROR_CODES.MISSING_FIELD,
                op,
                'Focus-directrix ellipse/hyperbola requires "eccentricity".',
              );
            })();
    if (e <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Eccentricity must be > 0.');
    }
    if (Math.abs(e - 1) <= 1e-12) {
      if (resolvedType !== undefined && resolvedType !== 'parabola' && resolvedType !== 'general') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'eccentricity = 1 defines a parabola.');
      }
      resolvedType = 'parabola';
      const f = pDist / 2;
      center = makePoint(`${validId}_center`, F.x - f * ux, F.y - f * uy, undefined, undefined, op);
      focalLength = f;
      rotation = theta;
    } else if (e < 1) {
      if (resolvedType !== undefined && resolvedType !== 'ellipse' && resolvedType !== 'general') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'eccentricity < 1 defines an ellipse.');
      }
      resolvedType = 'ellipse';
      const a = (e * pDist) / (1 - e * e);
      const c = a * e;
      const b = a * Math.sqrt(1 - e * e);
      center = makePoint(`${validId}_center`, F.x + c * ux, F.y + c * uy, undefined, undefined, op);
      semiMajor = a;
      semiMinor = b;
      focalLength = c;
      rotation = theta;
    } else {
      if (resolvedType !== undefined && resolvedType !== 'hyperbola' && resolvedType !== 'general') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'eccentricity > 1 defines a hyperbola.');
      }
      resolvedType = 'hyperbola';
      const a = (e * pDist) / (e * e - 1);
      const c = a * e;
      const b = a * Math.sqrt(e * e - 1);
      center = makePoint(`${validId}_center`, F.x - c * ux, F.y - c * uy, undefined, undefined, op);
      semiMajor = a;
      semiMinor = b;
      focalLength = c;
      rotation = theta;
    }
  } else if (options.points !== undefined) {
    if (!Array.isArray(options.points) || options.points.length !== 5) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Conic 5-point mode requires exactly 5 points.');
    }
    const pts = options.points.map((pt, idx) => coercePoint(pt, op, `${validId}_P${idx}`));
    coefficients = fitConicFrom5Points(pts, op);
    const summary = summarizeQuadraticConic(coefficients, op);
    if (
      options.conicType !== undefined &&
      options.conicType !== 'general' &&
      options.conicType !== summary.conicType
    ) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        `Five points form a "${summary.conicType}", conflicting with conicType "${options.conicType}".`,
      );
    }
    resolvedType = options.conicType ?? summary.conicType;
    center = makePoint(`${validId}_center`, summary.centerX, summary.centerY, undefined, undefined, op);
    semiMajor = summary.semiMajor;
    semiMinor = summary.semiMinor;
    focalLength = summary.focalLength;
    rotation = summary.rotation;
  } else {
    if (resolvedType === undefined) {
      if (options.coefficients !== undefined) {
        if (!Array.isArray(options.coefficients) || options.coefficients.length !== 6) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'coefficients must be a 6-tuple.');
        }
        const cArr: readonly [number, number, number, number, number, number] = [
          validateFinite(options.coefficients[0], op, 'coefficients[0]'),
          validateFinite(options.coefficients[1], op, 'coefficients[1]'),
          validateFinite(options.coefficients[2], op, 'coefficients[2]'),
          validateFinite(options.coefficients[3], op, 'coefficients[3]'),
          validateFinite(options.coefficients[4], op, 'coefficients[4]'),
          validateFinite(options.coefficients[5], op, 'coefficients[5]'),
        ];
        coefficients = cArr;
        const summary = summarizeQuadraticConic(cArr, op);
        resolvedType = summary.conicType;
        center = makePoint(`${validId}_center`, summary.centerX, summary.centerY, undefined, undefined, op);
        semiMajor = summary.semiMajor;
        semiMinor = summary.semiMinor;
        focalLength = summary.focalLength;
        rotation = summary.rotation;
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'createConic requires "conicType" (or "foci", "focus"+"directrix", "points", or "coefficients").',
        );
      }
    } else {
      center =
        options.center !== undefined
          ? coercePoint(options.center, op, `${validId}_center`)
          : makePoint(`${validId}_center`, 0, 0, undefined, undefined, op);

      if (options.semiMajor !== undefined) {
        semiMajor = validateFinite(options.semiMajor, op, 'semiMajor');
        if (semiMajor <= 0) throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'semiMajor must be > 0.');
      }
      if (options.semiMinor !== undefined) {
        semiMinor = validateFinite(options.semiMinor, op, 'semiMinor');
        if (semiMinor <= 0) throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'semiMinor must be > 0.');
      }
      if (options.focalLength !== undefined) {
        focalLength = validateFinite(options.focalLength, op, 'focalLength');
      }
      if (options.rotation !== undefined) {
        rotation = validateFinite(options.rotation, op, 'rotation');
      }
      if (options.coefficients !== undefined) {
        if (!Array.isArray(options.coefficients) || options.coefficients.length !== 6) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'coefficients must be a 6-tuple.');
        }
        coefficients = [
          validateFinite(options.coefficients[0], op, 'coefficients[0]'),
          validateFinite(options.coefficients[1], op, 'coefficients[1]'),
          validateFinite(options.coefficients[2], op, 'coefficients[2]'),
          validateFinite(options.coefficients[3], op, 'coefficients[3]'),
          validateFinite(options.coefficients[4], op, 'coefficients[4]'),
          validateFinite(options.coefficients[5], op, 'coefficients[5]'),
        ] as const;
      }
    }
  }

  const validMeta = validateMeta(options.meta, op);

  return deepFreeze({
    kind: 'conic',
    id: validId,
    conicType: resolvedType!,
    center: center!,
    ...(semiMajor !== undefined ? { semiMajor } : {}),
    ...(semiMinor !== undefined ? { semiMinor } : {}),
    ...(focalLength !== undefined ? { focalLength } : {}),
    ...(rotation !== undefined ? { rotation } : {}),
    ...(coefficients !== undefined ? { coefficients } : {}),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export type PlaneSpecialKind = 'xy' | 'yz' | 'zx' | 'Oxy' | 'Oyz' | 'Oxz';

export interface CreatePlaneOptions extends BaseOpts {
  readonly id: Identifier;
  readonly point?: PointInput | undefined;
  readonly normal?: VectorEntity | Point3D | undefined;
  readonly d?: number | undefined;
  readonly p1?: PointInput | undefined;
  readonly p2?: PointInput | undefined;
  readonly p3?: PointInput | undefined;
  readonly dir1?: VectorEntity | Point3D | Point2D | undefined;
  readonly dir2?: VectorEntity | Point3D | Point2D | undefined;
  readonly coeffs?: readonly [number, number, number, number] | undefined;
  readonly intercepts?: readonly [number, number, number] | undefined;
  readonly special?: PlaneSpecialKind | undefined;
  readonly perpBisector?: readonly [PointInput, PointInput] | undefined;
  readonly tangentTo?: SphereEntity | undefined;
  readonly at?: PointInput | undefined;
  readonly parallelTo?: PlaneEntity | undefined;
  readonly perpTo?: LineEntity | undefined;
  readonly line?: LineEntity | undefined;
  readonly lines?: readonly [LineEntity, LineEntity] | undefined;
  readonly parallelLines?: readonly [LineEntity, LineEntity] | undefined;
  readonly bisector?: readonly [PlaneEntity, PlaneEntity] | undefined;
  readonly bisectorSign?: 1 | -1 | undefined;
  readonly radicalPlane?: readonly [SphereEntity, SphereEntity] | undefined;
  readonly polarOf?: { readonly sphere: SphereEntity; readonly point: PointInput } | undefined;
}

export function createPlane(options: CreatePlaneOptions): PlaneEntity;
export function createPlane(
  id: Identifier,
  point: PointInput,
  normal: Point3D,
  options?: BaseOpts,
): PlaneEntity;
export function createPlane(
  idOrOpts: Identifier | CreatePlaneOptions,
  point?: PointInput,
  normal?: Point3D,
  options?: BaseOpts,
): PlaneEntity {
  const op = 'createPlane';
  let id: Identifier;
  let pt: PointEntity;
  let nVec: Point3D;
  let dVal: number | undefined;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(
      idOrOpts,
      [
        'id',
        'point',
        'normal',
        'd',
        'p1',
        'p2',
        'p3',
        'dir1',
        'dir2',
        'coeffs',
        'intercepts',
        'special',
        'perpBisector',
        'tangentTo',
        'at',
        'parallelTo',
        'perpTo',
        'line',
        'lines',
        'parallelLines',
        'bisector',
        'bisectorSign',
        'radicalPlane',
        'polarOf',
        'meta',
      ],
      op,
    );
    const o = idOrOpts as CreatePlaneOptions;
    id = o.id;
    const validId = validateId(id, op);
    meta = o.meta;

    if (o.p1 !== undefined && o.p2 !== undefined && o.p3 !== undefined) {
      const p1 = coercePoint(o.p1, op, `${validId}_p1`);
      const p2 = coercePoint(o.p2, op, `${validId}_p2`);
      const p3 = coercePoint(o.p3, op, `${validId}_p3`);
      const u: Point3D = [p2.x - p1.x, p2.y - p1.y, (p2.z ?? 0) - (p1.z ?? 0)];
      const v: Point3D = [p3.x - p1.x, p3.y - p1.y, (p3.z ?? 0) - (p1.z ?? 0)];
      nVec = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      pt = p1.z === undefined ? makePoint(p1.id, p1.x, p1.y, 0, p1.meta, op) : p1;
    } else if (o.dir1 !== undefined || o.dir2 !== undefined) {
      if (o.dir1 === undefined || o.dir2 === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'createPlane requires both "dir1" and "dir2".');
      }
      const { vec: u } = extractDirection3D(o.dir1, op);
      const { vec: v } = extractDirection3D(o.dir2, op);
      nVec = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      const ptRaw =
        o.point !== undefined
          ? coercePoint(o.point, op, `${validId}_pt`)
          : makePoint(`${validId}_pt`, 0, 0, 0, undefined, op);
      pt = ptRaw.z === undefined ? makePoint(ptRaw.id, ptRaw.x, ptRaw.y, 0, ptRaw.meta, op) : ptRaw;
    } else if (o.coeffs !== undefined) {
      if (!Array.isArray(o.coeffs) || o.coeffs.length !== 4) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Plane coeffs must be a 4-tuple [a, b, c, d].');
      }
      nVec = [
        validateFinite(o.coeffs[0], op, 'coeffs[0]'),
        validateFinite(o.coeffs[1], op, 'coeffs[1]'),
        validateFinite(o.coeffs[2], op, 'coeffs[2]'),
      ];
      dVal = validateFinite(o.coeffs[3], op, 'coeffs[3]');
      const len = Math.hypot(nVec[0], nVec[1], nVec[2]);
      if (len <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Plane normal vector cannot be zero.');
      }
      const nx = nVec[0] / len;
      const ny = nVec[1] / len;
      const nz = nVec[2] / len;
      const nd = dVal / len;
      pt = makePoint(`${validId}_pt`, -nx * nd, -ny * nd, -nz * nd, undefined, op);
    } else if (o.intercepts !== undefined) {
      if (!Array.isArray(o.intercepts) || o.intercepts.length !== 3) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Plane intercepts must be a 3-tuple [a, b, c].',
        );
      }
      const ix = validateFinite(o.intercepts[0], op, 'intercepts[0]');
      const iy = validateFinite(o.intercepts[1], op, 'intercepts[1]');
      const iz = validateFinite(o.intercepts[2], op, 'intercepts[2]');
      if (Math.abs(ix) <= EPSILON || Math.abs(iy) <= EPSILON || Math.abs(iz) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Plane intercepts [a, b, c] must all be non-zero.',
          { reason: 'zero-intercept', intercepts: [ix, iy, iz] },
        );
      }
      // x/ix + y/iy + z/iz = 1 <=> (iy*iz)x + (ix*iz)y + (ix*iy)z - ix*iy*iz = 0
      nVec = [iy * iz, ix * iz, ix * iy];
      dVal = -(ix * iy * iz);
      pt = makePoint(`${validId}_pt`, ix, 0, 0, undefined, op);
    } else if (o.special !== undefined) {
      if (o.special === 'xy' || o.special === 'Oxy') {
        nVec = [0, 0, 1];
      } else if (o.special === 'yz' || o.special === 'Oyz') {
        nVec = [1, 0, 0];
      } else if (o.special === 'zx' || o.special === 'Oxz') {
        nVec = [0, 1, 0];
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          `Unsupported special plane "${String(o.special)}" (expected xy, yz, zx, Oxy, Oyz, or Oxz).`,
        );
      }
      pt = makePoint(`${validId}_pt`, 0, 0, 0, undefined, op);
    } else if (o.perpBisector !== undefined) {
      if (!Array.isArray(o.perpBisector) || o.perpBisector.length !== 2) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'perpBisector must be a 2-tuple [A, B].');
      }
      const A = coercePoint(o.perpBisector[0], op, `${validId}_A`);
      const B = coercePoint(o.perpBisector[1], op, `${validId}_B`);
      nVec = [B.x - A.x, B.y - A.y, (B.z ?? 0) - (A.z ?? 0)];
      pt = makePoint(
        `${validId}_mid`,
        (A.x + B.x) / 2,
        (A.y + B.y) / 2,
        ((A.z ?? 0) + (B.z ?? 0)) / 2,
        undefined,
        op,
      );
    } else if (o.tangentTo !== undefined) {
      validateEntityKind(o.tangentTo, ['sphere'], op);
      if (o.at === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Plane tangentTo sphere requires "at" point.');
      }
      const sphere = o.tangentTo;
      const M = coercePoint(o.at, op, `${validId}_at`);
      const dx = M.x - sphere.center.x;
      const dy = M.y - sphere.center.y;
      const dz = (M.z ?? 0) - (sphere.center.z ?? 0);
      const dist = Math.hypot(dx, dy, dz);
      if (dist <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Tangent point cannot coincide with sphere center.');
      }
      if (Math.abs(dist - sphere.radius) > 1e-6 * Math.max(1, sphere.radius)) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point "at" does not lie on the sphere within tolerance.',
          { reason: 'point-not-on-sphere', distance: dist, radius: sphere.radius },
        );
      }
      nVec = [dx, dy, dz];
      pt = M.z === undefined ? makePoint(M.id, M.x, M.y, 0, M.meta, op) : M;
    } else if (o.parallelTo !== undefined) {
      validateEntityKind(o.parallelTo, ['plane'], op);
      nVec = o.parallelTo.normal;
      if (o.point !== undefined) {
        const ptRaw = coercePoint(o.point, op, `${validId}_pt`);
        pt = ptRaw.z === undefined ? makePoint(ptRaw.id, ptRaw.x, ptRaw.y, 0, ptRaw.meta, op) : ptRaw;
      } else if (o.d !== undefined) {
        const len = Math.hypot(nVec[0], nVec[1], nVec[2]);
        dVal = validateFinite(o.d, op, 'd');
        const nd = dVal / len;
        pt = makePoint(`${validId}_pt`, (-nVec[0] / len) * nd, (-nVec[1] / len) * nd, (-nVec[2] / len) * nd, undefined, op);
      } else {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Plane "parallelTo" requires "point" or "d".');
      }
    } else if (o.perpTo !== undefined) {
      validateEntityKind(o.perpTo, ['line'], op);
      if (o.point === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Plane "perpTo" line requires "point".');
      }
      nVec = lineDirection3DVec(o.perpTo, op);
      const ptRaw = coercePoint(o.point, op, `${validId}_pt`);
      pt = ptRaw.z === undefined ? makePoint(ptRaw.id, ptRaw.x, ptRaw.y, 0, ptRaw.meta, op) : ptRaw;
    } else if (o.line !== undefined) {
      validateEntityKind(o.line, ['line'], op);
      if (o.point === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Plane from "line" requires "point".');
      }
      const P = coercePoint(o.point, op, `${validId}_pt`);
      const u = lineDirection3DVec(o.line, op);
      const w: Point3D = [P.x - o.line.p1.x, P.y - o.line.p1.y, (P.z ?? 0) - (o.line.p1.z ?? 0)];
      nVec = [
        u[1] * w[2] - u[2] * w[1],
        u[2] * w[0] - u[0] * w[2],
        u[0] * w[1] - u[1] * w[0],
      ];
      if (Math.hypot(nVec[0], nVec[1], nVec[2]) <= EPSILON * Math.max(1, Math.hypot(w[0], w[1], w[2]))) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point lies on the line; unique plane does not exist.',
          { reason: 'point-on-line' },
        );
      }
      pt = P.z === undefined ? makePoint(P.id, P.x, P.y, 0, P.meta, op) : P;
    } else if (o.lines !== undefined || o.parallelLines !== undefined) {
      const pair = o.lines ?? o.parallelLines!;
      const requireParallel = o.parallelLines !== undefined;
      if (!Array.isArray(pair) || pair.length !== 2) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Expected a 2-tuple of lines [l1, l2].');
      }
      validateEntityKind(pair[0], ['line'], op);
      validateEntityKind(pair[1], ['line'], op);
      const l1 = pair[0];
      const l2 = pair[1];
      const u1 = lineDirection3DVec(l1, op);
      const u2 = lineDirection3DVec(l2, op);
      const cr: Point3D = [
        u1[1] * u2[2] - u1[2] * u2[1],
        u1[2] * u2[0] - u1[0] * u2[2],
        u1[0] * u2[1] - u1[1] * u2[0],
      ];
      const crLen = Math.hypot(cr[0], cr[1], cr[2]);
      const p1p2: Point3D = [
        l2.p1.x - l1.p1.x,
        l2.p1.y - l1.p1.y,
        (l2.p1.z ?? 0) - (l1.p1.z ?? 0),
      ];
      if (crLen <= 1e-7) {
        // Parallel lines: normal = u1 x (P2 - P1)
        nVec = [
          u1[1] * p1p2[2] - u1[2] * p1p2[1],
          u1[2] * p1p2[0] - u1[0] * p1p2[2],
          u1[0] * p1p2[1] - u1[1] * p1p2[0],
        ];
        if (Math.hypot(nVec[0], nVec[1], nVec[2]) <= EPSILON * Math.max(1, Math.hypot(p1p2[0], p1p2[1], p1p2[2]))) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Coincident lines do not determine a unique plane.',
            { reason: 'coincident-lines' },
          );
        }
      } else {
        if (requireParallel) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'parallelLines requires two parallel lines.',
            { reason: 'non-parallel-lines' },
          );
        }
        const coplanarDot = Math.abs(cr[0] * p1p2[0] + cr[1] * p1p2[1] + cr[2] * p1p2[2]);
        const scale = Math.max(1, Math.hypot(p1p2[0], p1p2[1], p1p2[2]));
        if (coplanarDot > 1e-6 * crLen * scale) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Skew lines do not lie in a common plane.',
            { reason: 'skew-lines' },
          );
        }
        nVec = cr;
      }
      pt = l1.p1.z === undefined ? makePoint(l1.p1.id, l1.p1.x, l1.p1.y, 0, l1.p1.meta, op) : l1.p1;
    } else if (o.bisector !== undefined) {
      if (!Array.isArray(o.bisector) || o.bisector.length !== 2) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'bisector requires a 2-tuple [plane1, plane2].');
      }
      validateEntityKind(o.bisector[0], ['plane'], op);
      validateEntityKind(o.bisector[1], ['plane'], op);
      const pl1 = o.bisector[0];
      const pl2 = o.bisector[1];
      const len1 = Math.hypot(pl1.normal[0], pl1.normal[1], pl1.normal[2]) || 1;
      const len2 = Math.hypot(pl2.normal[0], pl2.normal[1], pl2.normal[2]) || 1;
      const sgn = o.bisectorSign ?? 1;
      if (sgn !== 1 && sgn !== -1) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'bisectorSign must be 1 or -1.');
      }
      nVec = [
        pl1.normal[0] / len1 + sgn * (pl2.normal[0] / len2),
        pl1.normal[1] / len1 + sgn * (pl2.normal[1] / len2),
        pl1.normal[2] / len1 + sgn * (pl2.normal[2] / len2),
      ];
      const normSum = Math.hypot(nVec[0], nVec[1], nVec[2]);
      if (normSum <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Degenerate bisector plane for selected bisectorSign on parallel planes.',
          { reason: 'degenerate-bisector' },
        );
      }
      dVal = pl1.d / len1 + sgn * (pl2.d / len2);
      const nd = dVal / normSum;
      pt = makePoint(
        `${validId}_pt`,
        (-nVec[0] / normSum) * nd,
        (-nVec[1] / normSum) * nd,
        (-nVec[2] / normSum) * nd,
        undefined,
        op,
      );
    } else if (o.radicalPlane !== undefined) {
      if (!Array.isArray(o.radicalPlane) || o.radicalPlane.length !== 2) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'radicalPlane requires a 2-tuple [sphere1, sphere2].');
      }
      validateEntityKind(o.radicalPlane[0], ['sphere'], op);
      validateEntityKind(o.radicalPlane[1], ['sphere'], op);
      const s1 = o.radicalPlane[0];
      const s2 = o.radicalPlane[1];
      const c1z = s1.center.z ?? 0;
      const c2z = s2.center.z ?? 0;
      nVec = [
        2 * (s2.center.x - s1.center.x),
        2 * (s2.center.y - s1.center.y),
        2 * (c2z - c1z),
      ];
      const norm = Math.hypot(nVec[0], nVec[1], nVec[2]);
      if (norm <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Concentric spheres do not have a radical plane.',
          { reason: 'concentric-spheres' },
        );
      }
      const p1Sq = s1.center.x ** 2 + s1.center.y ** 2 + c1z ** 2 - s1.radius ** 2;
      const p2Sq = s2.center.x ** 2 + s2.center.y ** 2 + c2z ** 2 - s2.radius ** 2;
      dVal = p1Sq - p2Sq;
      const nd = dVal / norm;
      pt = makePoint(
        `${validId}_pt`,
        (-nVec[0] / norm) * nd,
        (-nVec[1] / norm) * nd,
        (-nVec[2] / norm) * nd,
        undefined,
        op,
      );
    } else if (o.normal !== undefined) {
      if (Array.isArray(o.normal)) {
        if (o.normal.length !== 3) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Plane normal must be a 3-tuple.');
        }
        nVec = [
          validateFinite(o.normal[0], op, 'normal[0]'),
          validateFinite(o.normal[1], op, 'normal[1]'),
          validateFinite(o.normal[2], op, 'normal[2]'),
        ];
      } else {
        const { vec } = extractDirection3D(o.normal, op, true);
        nVec = vec;
      }
      if (o.point !== undefined) {
        const ptRaw = coercePoint(o.point, op, `${validId}_pt`);
        pt = ptRaw.z === undefined ? makePoint(ptRaw.id, ptRaw.x, ptRaw.y, 0, ptRaw.meta, op) : ptRaw;
      } else if (o.d !== undefined) {
        dVal = validateFinite(o.d, op, 'd');
        const len = Math.hypot(nVec[0], nVec[1], nVec[2]);
        if (len <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Plane normal cannot be zero.');
        }
        const nx = nVec[0] / len;
        const ny = nVec[1] / len;
        const nz = nVec[2] / len;
        const nd = dVal / len;
        pt = makePoint(`${validId}_pt`, -nx * nd, -ny * nd, -nz * nd, undefined, op);
      } else {
        pt = makePoint(`${validId}_pt`, 0, 0, 0, undefined, op);
      }
    } else if (o.polarOf !== undefined) {
      assertPlainObject(o.polarOf, op);
      rejectUnknownKeys(o.polarOf, ['sphere', 'point'], op);
      validateEntityKind(o.polarOf.sphere, ['sphere'], op);
      const sph = o.polarOf.sphere;
      const pRaw = coercePoint(o.polarOf.point, op, `${validId}_p`);
      const pz = pRaw.z ?? 0;
      const cz = sph.center.z ?? 0;
      const vx = pRaw.x - sph.center.x;
      const vy = pRaw.y - sph.center.y;
      const vz = pz - cz;
      const distSq = vx * vx + vy * vy + vz * vz;
      if (distSq <= EPSILON * EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point coincides with sphere center; polar plane is undefined at infinity.',
          { reason: 'polar-of-center' },
        );
      }
      nVec = [vx, vy, vz];
      const scale = (sph.radius * sph.radius) / distSq;
      pt = makePoint(
        `${validId}_pt`,
        sph.center.x + scale * vx,
        sph.center.y + scale * vy,
        cz + scale * vz,
        undefined,
        op,
      );
    } else {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createPlane requires normal, (p1, p2, p3), (dir1, dir2), coeffs, intercepts, special, perpBisector, tangentTo, parallelTo, perpTo, line, lines, parallelLines, bisector, radicalPlane, or polarOf.',
      );
    }
  } else {
    id = idOrOpts;
    pt = coercePoint(point as PointInput, op, `${id}_pt`);
    if (!Array.isArray(normal) || normal.length !== 3) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Plane normal must be a 3-tuple.');
    }
    nVec = [
      validateFinite(normal[0], op, 'normal[0]'),
      validateFinite(normal[1], op, 'normal[1]'),
      validateFinite(normal[2], op, 'normal[2]'),
    ];
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['meta'], op);
      meta = options.meta;
    }
  }

  const validId = validateId(id, op);
  const norm = Math.hypot(nVec[0], nVec[1], nVec[2]);
  if (norm <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Plane normal vector cannot be zero.');
  }
  const unit: Point3D = [nVec[0] / norm, nVec[1] / norm, nVec[2] / norm];
  const d = dVal !== undefined ? dVal / norm : -(unit[0] * pt.x + unit[1] * pt.y + unit[2] * (pt.z ?? 0));
  const validMeta = validateMeta(meta, op);

  return deepFreeze({
    kind: 'plane',
    id: validId,
    normal: unit,
    d,
    point: pt,
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export interface CreateSphereOptions extends BaseOpts {
  readonly id: Identifier;
  readonly center?: PointInput | undefined;
  readonly radius?: number | undefined;
  readonly through?: PointInput | undefined;
  readonly p1?: PointInput | undefined;
  readonly p2?: PointInput | undefined;
  readonly p3?: PointInput | undefined;
  readonly p4?: PointInput | undefined;
  readonly coefficients?:
    | readonly [number, number, number, number]
    | readonly [number, number, number, number, number]
    | undefined;
  readonly diameter?: LineEntity | readonly [PointInput, PointInput] | undefined;
  readonly concentricTo?: SphereEntity | undefined;
  readonly tangentTo?: PlaneEntity | undefined;
}

export function createSphere(options: CreateSphereOptions): SphereEntity;
export function createSphere(
  id: Identifier,
  center: PointInput,
  radiusOrPoint: number | PointInput,
  options?: BaseOpts,
): SphereEntity;
export function createSphere(
  idOrOpts: Identifier | CreateSphereOptions,
  center?: PointInput,
  radiusOrPoint?: number | PointInput,
  options?: BaseOpts,
): SphereEntity {
  const op = 'createSphere';
  let validId: Identifier;
  let c: PointEntity;
  let r: number;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(
      idOrOpts,
      [
        'id',
        'center',
        'radius',
        'through',
        'p1',
        'p2',
        'p3',
        'p4',
        'coefficients',
        'diameter',
        'concentricTo',
        'tangentTo',
        'meta',
      ],
      op,
    );
    const o = idOrOpts as CreateSphereOptions;
    validId = validateId(o.id, op);
    meta = o.meta;

    if (o.coefficients !== undefined) {
      if (
        !Array.isArray(o.coefficients) ||
        (o.coefficients.length !== 4 && o.coefficients.length !== 5)
      ) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Sphere coefficients must be [D, E, F, G] or [A, B, C, D, E].',
        );
      }
      let D: number;
      let E: number;
      let F: number;
      let G: number;
      if (o.coefficients.length === 4) {
        D = validateFinite(o.coefficients[0], op, 'coefficients[0]');
        E = validateFinite(o.coefficients[1], op, 'coefficients[1]');
        F = validateFinite(o.coefficients[2], op, 'coefficients[2]');
        G = validateFinite(o.coefficients[3], op, 'coefficients[3]');
      } else {
        const A = validateFinite(o.coefficients[0], op, 'coefficients[0]');
        if (Math.abs(A) <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Leading sphere coefficient A cannot be zero.');
        }
        D = validateFinite(o.coefficients[1], op, 'coefficients[1]') / A;
        E = validateFinite(o.coefficients[2], op, 'coefficients[2]') / A;
        F = validateFinite(o.coefficients[3], op, 'coefficients[3]') / A;
        G = validateFinite(o.coefficients[4], op, 'coefficients[4]') / A;
      }
      const r2 = (D * D + E * E + F * F) / 4 - G;
      if (r2 <= EPSILON * EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Sphere coefficients yield non-positive radius squared.',
          { reason: 'non-positive-radius', r2 },
        );
      }
      c = makePoint(`${validId}_center`, -D / 2, -E / 2, -F / 2, undefined, op);
      r = Math.sqrt(r2);
    } else if (o.diameter !== undefined) {
      let A: PointEntity;
      let B: PointEntity;
      if (!Array.isArray(o.diameter) && typeof o.diameter === 'object' && o.diameter !== null && (o.diameter as { kind?: unknown }).kind === 'line') {
        A = (o.diameter as LineEntity).p1;
        B = (o.diameter as LineEntity).p2;
      } else if (Array.isArray(o.diameter) && o.diameter.length === 2 && !isPointInputLike(o.diameter)) {
        A = coercePoint(o.diameter[0], op, `${validId}_p1`);
        B = coercePoint(o.diameter[1], op, `${validId}_p2`);
      } else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Sphere diameter must be a LineEntity or 2-tuple [p1, p2].',
        );
      }
      const dist = Math.hypot(B.x - A.x, B.y - A.y, (B.z ?? 0) - (A.z ?? 0));
      if (dist <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Diameter endpoints of a sphere cannot coincide.',
          { reason: 'coincident-diameter-endpoints' },
        );
      }
      c = makePoint(
        `${validId}_center`,
        (A.x + B.x) / 2,
        (A.y + B.y) / 2,
        ((A.z ?? 0) + (B.z ?? 0)) / 2,
        undefined,
        op,
      );
      r = dist / 2;
    } else if (o.center !== undefined || o.concentricTo !== undefined) {
      if (o.center !== undefined && o.concentricTo !== undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Specify either "center" or "concentricTo", not both.');
      }
      if (o.concentricTo !== undefined) {
        validateEntityKind(o.concentricTo, ['sphere'], op);
        c = o.concentricTo.center;
      } else {
        const cRaw = coercePoint(o.center!, op, `${validId}_center`);
        c = cRaw.z === undefined ? makePoint(cRaw.id, cRaw.x, cRaw.y, 0, cRaw.meta, op) : cRaw;
      }
      const modeCount =
        (o.radius !== undefined ? 1 : 0) +
        (o.through !== undefined ? 1 : 0) +
        (o.tangentTo !== undefined ? 1 : 0);
      if (modeCount > 1) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          'Specify only one of "radius", "through", or "tangentTo".',
        );
      }
      if (modeCount === 0) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'createSphere with "center"/"concentricTo" requires "radius", "through", or "tangentTo".',
        );
      }
      if (o.through !== undefined) {
        const tp = coercePoint(o.through, op, `${validId}_through`);
        r = Math.hypot(tp.x - c.x, tp.y - c.y, (tp.z ?? 0) - (c.z ?? 0));
        if (r <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Sphere center and point on sphere cannot coincide.',
            { reason: 'coincident-center-and-point' },
          );
        }
      } else if (o.tangentTo !== undefined) {
        validateEntityKind(o.tangentTo, ['plane'], op);
        const pl = o.tangentTo;
        const nLen = Math.hypot(pl.normal[0], pl.normal[1], pl.normal[2]) || 1;
        r = Math.abs(pl.normal[0] * c.x + pl.normal[1] * c.y + pl.normal[2] * (c.z ?? 0) + pl.d) / nLen;
        if (r <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Sphere center lies on the tangent plane; radius would be zero.',
            { reason: 'center-on-tangent-plane' },
          );
        }
      } else {
        r = validateFinite(o.radius, op, 'radius');
        if (r <= 0) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Sphere radius must be > 0.', { radius: r });
        }
      }
    } else if (o.p1 !== undefined && o.p2 !== undefined && o.p3 !== undefined && o.p4 !== undefined) {
      const a = coercePoint(o.p1, op, `${validId}_p1`);
      const b = coercePoint(o.p2, op, `${validId}_p2`);
      const cp = coercePoint(o.p3, op, `${validId}_p3`);
      const d = coercePoint(o.p4, op, `${validId}_p4`);
      const ux = b.x - a.x;
      const uy = b.y - a.y;
      const uz = (b.z ?? 0) - (a.z ?? 0);
      const vx = cp.x - a.x;
      const vy = cp.y - a.y;
      const vz = (cp.z ?? 0) - (a.z ?? 0);
      const wx = d.x - a.x;
      const wy = d.y - a.y;
      const wz = (d.z ?? 0) - (a.z ?? 0);

      const vwx = vy * wz - vz * wy;
      const vwy = vz * wx - vx * wz;
      const vwz = vx * wy - vy * wx;
      const det = ux * vwx + uy * vwy + uz * vwz;
      const scale = Math.max(
        1,
        Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz) * Math.hypot(wx, wy, wz),
      );
      if (Math.abs(det) <= EPSILON * scale) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Four points are coplanar; unique circumsphere does not exist.',
          { reason: 'coplanar-points' },
        );
      }

      const wux = wy * uz - wz * uy;
      const wuy = wz * ux - wx * uz;
      const wuz = wx * uy - wy * ux;
      const uvx = uy * vz - uz * vy;
      const uvy = uz * vx - ux * vz;
      const uvz = ux * vy - uy * vx;

      const u2 = ux * ux + uy * uy + uz * uz;
      const v2 = vx * vx + vy * vy + vz * vz;
      const w2 = wx * wx + wy * wy + wz * wz;

      const denom = 2 * det;
      const dx = (u2 * vwx + v2 * wux + w2 * uvx) / denom;
      const dy = (u2 * vwy + v2 * wuy + w2 * uvy) / denom;
      const dz = (u2 * vwz + v2 * wuz + w2 * uvz) / denom;

      c = makePoint(`${validId}_center`, a.x + dx, a.y + dy, (a.z ?? 0) + dz, undefined, op);
      r = Math.hypot(dx, dy, dz);
    } else if (o.p1 !== undefined && o.p2 !== undefined && o.p3 === undefined && o.p4 === undefined) {
      const p1 = coercePoint(o.p1, op, `${validId}_p1`);
      const p2 = coercePoint(o.p2, op, `${validId}_p2`);
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y, (p2.z ?? 0) - (p1.z ?? 0));
      if (dist <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Diameter endpoints of a sphere cannot coincide.',
          { reason: 'coincident-diameter-endpoints' },
        );
      }
      c = makePoint(
        `${validId}_center`,
        (p1.x + p2.x) / 2,
        (p1.y + p2.y) / 2,
        ((p1.z ?? 0) + (p2.z ?? 0)) / 2,
        undefined,
        op,
      );
      r = dist / 2;
    } else {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createSphere requires (center, radius/through/tangentTo), (p1, p2), (p1, p2, p3, p4), diameter, concentricTo, or coefficients.',
      );
    }
  } else {
    validId = validateId(idOrOpts, op);
    const cRaw = coercePoint(center as PointInput, op, `${validId}_center`);
    c = cRaw.z === undefined ? makePoint(cRaw.id, cRaw.x, cRaw.y, 0, cRaw.meta, op) : cRaw;
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['meta'], op);
      meta = options.meta;
    }
    if (radiusOrPoint !== undefined && typeof radiusOrPoint !== 'number') {
      const tp = coercePoint(radiusOrPoint, op, `${validId}_through`);
      r = Math.hypot(tp.x - c.x, tp.y - c.y, (tp.z ?? 0) - (c.z ?? 0));
      if (r <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Sphere center and point on sphere cannot coincide.',
          { reason: 'coincident-center-and-point' },
        );
      }
    } else {
      r = validateFinite(radiusOrPoint, op, 'radius');
      if (r <= 0) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Sphere radius must be > 0.', { radius: r });
      }
    }
  }

  const validMeta = validateMeta(meta, op);

  return deepFreeze({
    kind: 'sphere',
    id: validId,
    center: c,
    radius: r,
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

// ============================================================================
// 2b: 10 Derived & Olympic Geometry Constructors
// ============================================================================

export function createMidpoint(
  id: Identifier,
  p1: PointInput,
  p2: PointInput,
  options: BaseOpts = {},
): PointEntity {
  const op = 'createMidpoint';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  const a = coercePoint(p1, op, 'p1');
  const b = coercePoint(p2, op, 'p2');
  const hasZ = a.z !== undefined || b.z !== undefined;
  return makePoint(
    id,
    (a.x + b.x) / 2,
    (a.y + b.y) / 2,
    hasZ ? ((a.z ?? 0) + (b.z ?? 0)) / 2 : undefined,
    options.meta,
    op,
  );
}

/**
 * Orthogonal projection (foot of the perpendicular) of a point onto a 2D or 3D line, as a `PointEntity`.
 * For 2D lines (`a, b, c`), projects in the XY plane while preserving `z` of the input point when present.
 * For 3D lines (where `p1.z` or `p2.z` is defined), projects orthogonally in 3D `Oxyz`.
 */
export function projectPointOnLine(
  id: Identifier,
  point: PointInput,
  line: LineEntity,
  options: BaseOpts = {},
): PointEntity {
  const op = 'projectPointOnLine';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  validateEntityKind(line, ['line'], op);
  const p = coercePoint(point, op, 'point');
  if (line.p1.z !== undefined || line.p2.z !== undefined) {
    const A = line.p1;
    const B = line.p2;
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const dz = (B.z ?? 0) - (A.z ?? 0);
    const len2 = dx * dx + dy * dy + dz * dz;
    if (len2 <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Cannot project onto a degenerate 3D line.',
        { reason: 'degenerate-line', line: line.id },
      );
    }
    const pz = p.z ?? 0;
    const az = A.z ?? 0;
    const t = ((p.x - A.x) * dx + (p.y - A.y) * dy + (pz - az) * dz) / len2;
    return makePoint(id, A.x + t * dx, A.y + t * dy, az + t * dz, options.meta, op);
  }
  const norm2 = line.a * line.a + line.b * line.b;
  if (norm2 <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Cannot project onto a line without a 2D direction.',
      { reason: 'degenerate-line', line: line.id },
    );
  }
  const d = (line.a * p.x + line.b * p.y + line.c) / norm2;
  return makePoint(id, p.x - line.a * d, p.y - line.b * d, p.z, options.meta, op);
}

/**
 * Orthogonal projection (hình chiếu vuông góc) of a 3D point onto a `PlaneEntity` in `Oxyz`.
 */
export function projectPointOnPlane(
  id: Identifier,
  point: PointInput,
  plane: PlaneEntity,
  options: BaseOpts = {},
): PointEntity {
  const op = 'projectPointOnPlane';
  const validId = validateId(id, op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  validateEntityKind(plane, ['plane'], op);
  const p = coercePoint(point, op, 'point');
  const [nx, ny, nz] = plane.normal;
  const norm2 = nx * nx + ny * ny + nz * nz;
  if (norm2 <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Cannot project onto a degenerate plane with zero normal.',
      { reason: 'degenerate-plane', plane: plane.id },
    );
  }
  const pz = p.z ?? 0;
  const t = (nx * p.x + ny * p.y + nz * pz + plane.d) / norm2;
  return makePoint(validId, p.x - nx * t, p.y - ny * t, pz - nz * t, options.meta, op);
}

/**
 * Creates a point from barycentric coordinates `(u : v : w)` relative to a triangle.
 * Inverse of `toBarycentric`; coordinates are normalized by their sum.
 */
export function fromBarycentric(
  id: Identifier,
  triangle: TriangleEntity,
  u: number,
  v: number,
  w: number,
  options: BaseOpts = {},
): PointEntity {
  const op = 'fromBarycentric';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  validateEntityKind(triangle, ['triangle'], op);
  validateFinite(u, op, 'u');
  validateFinite(v, op, 'v');
  validateFinite(w, op, 'w');
  return barycentricPoint(id, triangle, u, v, w, op, validateMeta(options.meta, op));
}

export function createDivideSegment(
  id: Identifier,
  p1: PointInput,
  p2: PointInput,
  ratio: number,
  options: BaseOpts = {},
): PointEntity {
  const op = 'createDivideSegment';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  const a = coercePoint(p1, op, 'p1');
  const b = coercePoint(p2, op, 'p2');
  const t = validateFinite(ratio, op, 'ratio');
  const hasZ = a.z !== undefined || b.z !== undefined;
  return makePoint(
    id,
    a.x + t * (b.x - a.x),
    a.y + t * (b.y - a.y),
    hasZ ? (a.z ?? 0) + t * ((b.z ?? 0) - (a.z ?? 0)) : undefined,
    options.meta,
    op,
  );
}

export interface LineBisectorOptions extends BaseOpts {
  readonly which?: 1 | 2 | 'first' | 'second' | 'acute' | 'obtuse' | undefined;
  readonly external?: boolean | undefined;
  readonly tolerance?: number | undefined;
}

export function createAngleBisector(
  id: Identifier,
  aInput: PointInput,
  bVertexInput: PointInput,
  cInput: PointInput,
  options?: BaseOpts & { readonly external?: boolean | undefined },
): LineEntity;
export function createAngleBisector(
  id: Identifier,
  line1: LineEntity,
  line2: LineEntity,
  options?: LineBisectorOptions,
): LineEntity;
export function createAngleBisector(
  id: Identifier,
  aOrLine1: PointInput | LineEntity,
  bOrLine2: PointInput | LineEntity,
  cOrOpts?: PointInput | LineBisectorOptions,
  maybeOpts: BaseOpts & { readonly external?: boolean | undefined } = {},
): LineEntity {
  const op = 'createAngleBisector';

  if (
    typeof aOrLine1 === 'object' &&
    aOrLine1 !== null &&
    'kind' in aOrLine1 &&
    aOrLine1.kind === 'line'
  ) {
    const validId = validateId(id, op);
    const l1 = aOrLine1 as LineEntity;
    validateEntityKind(bOrLine2, ['line'], op);
    const l2 = bOrLine2 as LineEntity;
    const opts = (cOrOpts ?? {}) as LineBisectorOptions;
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['which', 'external', 'tolerance', 'meta'], op);
    if (opts.external !== undefined && typeof opts.external !== 'boolean') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "external" must be a boolean.');
    }
    if (opts.which !== undefined && opts.external !== undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        'Specify either "which" or "external", not both.',
      );
    }
    const tol = opts.tolerance !== undefined ? validateFinite(opts.tolerance, op, 'tolerance') : 1e-9;
    if (tol <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "tolerance" must be > 0.');
    }
    const which = opts.which;
    if (
      which !== undefined &&
      which !== 1 &&
      which !== 2 &&
      which !== 'first' &&
      which !== 'second' &&
      which !== 'acute' &&
      which !== 'obtuse'
    ) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Invalid bisector selector "which": "${String(which)}".`,
      );
    }

    const use3D =
      Boolean(l1.is3D) ||
      Boolean(l2.is3D) ||
      l1.p1.z !== undefined ||
      l1.p2.z !== undefined ||
      l2.p1.z !== undefined ||
      l2.p2.z !== undefined;

    if (use3D) {
      const u1Raw = lineDirection3DVec(l1, op);
      const u2Raw = lineDirection3DVec(l2, op);
      const l1Norm = Math.hypot(u1Raw[0], u1Raw[1], u1Raw[2]);
      const l2Norm = Math.hypot(u2Raw[0], u2Raw[1], u2Raw[2]);
      const u1: Point3D = [u1Raw[0] / l1Norm, u1Raw[1] / l1Norm, u1Raw[2] / l1Norm];
      const u2: Point3D = [u2Raw[0] / l2Norm, u2Raw[1] / l2Norm, u2Raw[2] / l2Norm];
      const w: Point3D = [
        u1[1] * u2[2] - u1[2] * u2[1],
        u1[2] * u2[0] - u1[0] * u2[2],
        u1[0] * u2[1] - u1[1] * u2[0],
      ];
      const wNorm2 = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
      const wNorm = Math.sqrt(wNorm2);
      if (wNorm <= tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Parallel or coincident lines do not have a unique angle bisector.',
          { reason: 'parallel-lines' },
        );
      }
      const dp: Point3D = [
        l2.p1.x - l1.p1.x,
        l2.p1.y - l1.p1.y,
        (l2.p1.z ?? 0) - (l1.p1.z ?? 0),
      ];
      const skewDist = Math.abs(dp[0] * w[0] + dp[1] * w[1] + dp[2] * w[2]) / wNorm;
      if (skewDist > tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Skew 3D lines do not intersect and have no angle bisector.',
          { reason: 'skew-lines', distance: skewDist },
        );
      }
      const dpCrossU2: Point3D = [
        dp[1] * u2[2] - dp[2] * u2[1],
        dp[2] * u2[0] - dp[0] * u2[2],
        dp[0] * u2[1] - dp[1] * u2[0],
      ];
      const t = (dpCrossU2[0] * w[0] + dpCrossU2[1] * w[1] + dpCrossU2[2] * w[2]) / wNorm2;
      const ix = l1.p1.x + t * u1[0];
      const iy = l1.p1.y + t * u1[1];
      const iz = (l1.p1.z ?? 0) + t * u1[2];
      const interPt = makePoint(`${validId}_int`, ix, iy, iz, undefined, op);

      const dot12 = u1[0] * u2[0] + u1[1] * u2[1] + u1[2] * u2[2];
      let sign = 1;
      if (which === 'acute') {
        sign = dot12 >= 0 ? 1 : -1;
      } else if (which === 'obtuse') {
        sign = dot12 >= 0 ? -1 : 1;
      } else if (which === 2 || which === 'second' || opts.external === true) {
        sign = -1;
      }
      const bx = u1[0] + sign * u2[0];
      const by = u1[1] + sign * u2[1];
      const bz = u1[2] + sign * u2[2];
      const bLen = Math.hypot(bx, by, bz);
      const dirPt = makePoint(
        `${validId}_dir`,
        ix + bx / bLen,
        iy + by / bLen,
        iz + bz / bLen,
        undefined,
        op,
      );
      return makeLineFromPoints(validId, interPt, dirPt, undefined, opts.meta, op);
    }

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
        'Parallel or coincident lines do not have a unique angle bisector.',
        { reason: 'parallel-lines' },
      );
    }
    const ix = (l1.b * l2.c - l2.b * l1.c) / det;
    const iy = (l2.a * l1.c - l1.a * l2.c) / det;
    const interPt = makePoint(`${validId}_int`, ix, iy, undefined, undefined, op);

    const d1x = l1.p2.x - l1.p1.x;
    const d1y = l1.p2.y - l1.p1.y;
    const d1Len = Math.hypot(d1x, d1y);
    const u1x = d1Len > EPSILON ? d1x / d1Len : -l1.b / n1;
    const u1y = d1Len > EPSILON ? d1y / d1Len : l1.a / n1;

    const d2x = l2.p2.x - l2.p1.x;
    const d2y = l2.p2.y - l2.p1.y;
    const d2Len = Math.hypot(d2x, d2y);
    const u2x = d2Len > EPSILON ? d2x / d2Len : -l2.b / n2;
    const u2y = d2Len > EPSILON ? d2y / d2Len : l2.a / n2;

    const dot12 = u1x * u2x + u1y * u2y;
    let sign = 1;
    if (which === 'acute') {
      sign = dot12 >= 0 ? 1 : -1;
    } else if (which === 'obtuse') {
      sign = dot12 >= 0 ? -1 : 1;
    } else if (which === 2 || which === 'second' || opts.external === true) {
      sign = -1;
    }
    const bx = u1x + sign * u2x;
    const by = u1y + sign * u2y;
    const bLen = Math.hypot(bx, by);
    const dirPt = makePoint(`${validId}_dir`, ix + bx / bLen, iy + by / bLen, undefined, undefined, op);
    return makeLineFromPoints(validId, interPt, dirPt, undefined, opts.meta, op);
  }

  assertPlainObject(maybeOpts, op);
  rejectUnknownKeys(maybeOpts, ['external', 'meta'], op);
  const A = coercePoint(aOrLine1, op, 'A');
  const B = coercePoint(bOrLine2 as PointInput, op, 'B');
  const C = coercePoint(cOrOpts as PointInput, op, 'C');
  const ux = A.x - B.x;
  const uy = A.y - B.y;
  const vx = C.x - B.x;
  const vy = C.y - B.y;
  const lu = Math.hypot(ux, uy);
  const lv = Math.hypot(vx, vy);
  if (lu <= EPSILON || lv <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Angle rays cannot have zero length.');
  }
  const sign = maybeOpts.external ? -1 : 1;
  const dx = ux / lu + sign * (vx / lv);
  const dy = uy / lu + sign * (vy / lv);
  if (Math.hypot(dx, dy) <= EPSILON) {
    // Straight angle (180 deg) internal bisector is perpendicular to AC
    const px = -uy / lu;
    const py = ux / lu;
    const target = makePoint(`${id}_dir`, B.x + px, B.y + py, undefined, undefined, op);
    return makeLineFromPoints(id, B, target, undefined, maybeOpts.meta, op);
  }
  const target = makePoint(`${id}_dir`, B.x + dx, B.y + dy, undefined, undefined, op);
  return makeLineFromPoints(id, B, target, undefined, maybeOpts.meta, op);
}

function validateTriangleVertex(vertex: unknown, op: string): TriangleVertexKind {
  if (vertex === 'A' || vertex === 'B' || vertex === 'C') return vertex;
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_OPTION,
    op,
    `Invalid triangle vertex "${String(vertex)}" (expected 'A', 'B', or 'C').`,
    { vertex },
  );
}

function validateTriangleSide(side: unknown, op: string): TriangleSideKind {
  if (side === 'BC' || side === 'CA' || side === 'AB') return side;
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_OPTION,
    op,
    `Invalid triangle side "${String(side)}" (expected 'BC', 'CA', or 'AB').`,
    { side },
  );
}

function oppositeSideOfVertex(vertex: TriangleVertexKind): TriangleSideKind {
  if (vertex === 'A') return 'BC';
  if (vertex === 'B') return 'CA';
  return 'AB';
}

export interface BisectorFootTriangleOptions extends BaseOpts {
  readonly vertex?: TriangleVertexKind | undefined;
  readonly external?: boolean | undefined;
}

export interface BisectorFootPointsOptions extends BaseOpts {
  readonly external?: boolean | undefined;
}

/**
 * Foot of the internal or external angle bisector on the opposite side line.
 * Supports either `(id, triangle, { vertex?, external? })` or `(id, A, B, C, { external? })`
 * where `B` is the angle vertex and the foot lies on line `AC`.
 */
export function createAngleBisectorFoot(
  id: Identifier,
  triangle: TriangleEntity,
  options?: BisectorFootTriangleOptions,
): PointEntity;
export function createAngleBisectorFoot(
  id: Identifier,
  aInput: PointInput,
  bVertexInput: PointInput,
  cInput: PointInput,
  options?: BisectorFootPointsOptions,
): PointEntity;
export function createAngleBisectorFoot(
  id: Identifier,
  aOrTriangle: TriangleEntity | PointInput,
  bVertexOrOpts?: PointInput | BisectorFootTriangleOptions,
  cInput?: PointInput,
  options?: BisectorFootPointsOptions,
): PointEntity {
  const op = 'createAngleBisectorFoot';

  if (cInput === undefined) {
    validateEntityKind(aOrTriangle, ['triangle'], op);
    const tri = aOrTriangle as TriangleEntity;
    const opts = (bVertexOrOpts ?? {}) as BisectorFootTriangleOptions;
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['vertex', 'external', 'meta'], op);
    const vertex = validateTriangleVertex(opts.vertex ?? 'A', op);
    if (opts.external !== undefined && typeof opts.external !== 'boolean') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "external" must be a boolean.');
    }
    const external = opts.external ?? false;
    const meta = validateMeta(opts.meta, op);
    const [a, b, c] = triangleSides(tri);

    if (vertex === 'A') {
      if (b <= EPSILON || c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle rays at vertex A.');
      }
      const w = external ? -c : c;
      if (Math.abs(b + w) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'External angle bisector at A is parallel to BC; foot is at infinity.',
          { reason: 'parallel-external-bisector', vertex },
        );
      }
      return barycentricPoint(id, tri, 0, b, w, op, meta);
    }
    if (vertex === 'B') {
      if (a <= EPSILON || c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle rays at vertex B.');
      }
      const w = external ? -c : c;
      if (Math.abs(a + w) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'External angle bisector at B is parallel to CA; foot is at infinity.',
          { reason: 'parallel-external-bisector', vertex },
        );
      }
      return barycentricPoint(id, tri, a, 0, w, op, meta);
    }
    if (a <= EPSILON || b <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle rays at vertex C.');
    }
    const v = external ? -b : b;
    if (Math.abs(a + v) <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'External angle bisector at C is parallel to AB; foot is at infinity.',
        { reason: 'parallel-external-bisector', vertex },
      );
    }
    return barycentricPoint(id, tri, a, v, 0, op, meta);
  }

  const opts = options ?? {};
  assertPlainObject(opts, op);
  rejectUnknownKeys(opts, ['external', 'meta'], op);
  if (opts.external !== undefined && typeof opts.external !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "external" must be a boolean.');
  }
  const external = opts.external ?? false;
  const meta = validateMeta(opts.meta, op);

  const A = coercePoint(aOrTriangle as PointInput, op, 'A');
  const B = coercePoint(bVertexOrOpts as PointInput, op, 'B');
  const C = coercePoint(cInput, op, 'C');
  const lu = Math.hypot(A.x - B.x, A.y - B.y, (A.z ?? 0) - (B.z ?? 0));
  const lv = Math.hypot(C.x - B.x, C.y - B.y, (C.z ?? 0) - (B.z ?? 0));
  const lac = Math.hypot(C.x - A.x, C.y - A.y, (C.z ?? 0) - (A.z ?? 0));
  if (lu <= EPSILON || lv <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Angle rays cannot have zero length.');
  }
  if (lac <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Opposite points A and C cannot be coincident.');
  }
  const signedLu = external ? -lu : lu;
  const denom = lv + signedLu;
  if (Math.abs(denom) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'External angle bisector is parallel to line AC; foot is at infinity.',
      { reason: 'parallel-external-bisector' },
    );
  }
  const x = (lv * A.x + signedLu * C.x) / denom;
  const y = (lv * A.y + signedLu * C.y) / denom;
  const hasZ = A.z !== undefined || B.z !== undefined || C.z !== undefined;
  const z = hasZ ? (lv * (A.z ?? 0) + signedLu * (C.z ?? 0)) / denom : undefined;
  return makePoint(id, x, y, z, meta, op);
}

/**
 * Foot of the symmedian from a vertex of `triangle` onto its opposite side.
 * Barycentric coordinates from A: `(0 : b^2 : c^2)`.
 */
export function createSymmedianFoot(
  id: Identifier,
  triangle: TriangleEntity,
  options: BaseOpts & { readonly vertex?: TriangleVertexKind | undefined } = {},
): PointEntity {
  const op = 'createSymmedianFoot';
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['vertex', 'meta'], op);
  const vertex = validateTriangleVertex(options.vertex ?? 'A', op);
  const meta = validateMeta(options.meta, op);
  const [a, b, c] = triangleSides(triangle);
  const s = (a + b + c) / 2;
  if (s - a <= EPSILON || s - b <= EPSILON || s - c <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Degenerate triangle has no well-defined symmedian foot.',
      { reason: 'degenerate-triangle', triangle: triangle.id },
    );
  }
  if (vertex === 'A') return barycentricPoint(id, triangle, 0, b * b, c * c, op, meta);
  if (vertex === 'B') return barycentricPoint(id, triangle, a * a, 0, c * c, op, meta);
  return barycentricPoint(id, triangle, a * a, b * b, 0, op, meta);
}

/**
 * Touchpoint (contact point) of the incircle or an excircle of `triangle` on a specified side line.
 */
export function createTriangleTouchpoint(
  id: Identifier,
  triangle: TriangleEntity,
  circleType: TouchpointCircleKind,
  options: BaseOpts & {
    readonly vertex?: TriangleVertexKind | undefined;
    readonly side?: TriangleSideKind | undefined;
  } = {},
): PointEntity {
  const op = 'createTriangleTouchpoint';
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['vertex', 'side', 'meta'], op);
  if (circleType !== 'incircle' && circleType !== 'excircle') {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `Unsupported touchpoint circle type "${String(circleType)}" (expected 'incircle' or 'excircle').`,
      { circleType },
    );
  }
  const meta = validateMeta(options.meta, op);
  const [a, b, c] = triangleSides(triangle);
  const s = (a + b + c) / 2;
  if (s - a <= EPSILON || s - b <= EPSILON || s - c <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Degenerate triangle has no incircle or excircle touchpoints.',
      { reason: 'degenerate-triangle', triangle: triangle.id },
    );
  }

  if (circleType === 'incircle') {
    const resolvedSide =
      options.side !== undefined
        ? validateTriangleSide(options.side, op)
        : options.vertex !== undefined
          ? oppositeSideOfVertex(validateTriangleVertex(options.vertex, op))
          : 'BC';
    if (resolvedSide === 'BC') return barycentricPoint(id, triangle, 0, s - c, s - b, op, meta);
    if (resolvedSide === 'CA') return barycentricPoint(id, triangle, s - c, 0, s - a, op, meta);
    return barycentricPoint(id, triangle, s - b, s - a, 0, op, meta);
  }

  const vertex = validateTriangleVertex(options.vertex ?? 'A', op);
  const side =
    options.side !== undefined
      ? validateTriangleSide(options.side, op)
      : oppositeSideOfVertex(vertex);

  if (vertex === 'A') {
    if (side === 'BC') return barycentricPoint(id, triangle, 0, s - b, s - c, op, meta);
    if (side === 'CA') return barycentricPoint(id, triangle, -(s - b), 0, s, op, meta);
    return barycentricPoint(id, triangle, -(s - c), s, 0, op, meta);
  }
  if (vertex === 'B') {
    if (side === 'CA') return barycentricPoint(id, triangle, s - a, 0, s - c, op, meta);
    if (side === 'AB') return barycentricPoint(id, triangle, s, -(s - c), 0, op, meta);
    return barycentricPoint(id, triangle, 0, -(s - a), s, op, meta);
  }
  if (side === 'AB') return barycentricPoint(id, triangle, s - a, s - b, 0, op, meta);
  if (side === 'BC') return barycentricPoint(id, triangle, 0, s, -(s - a), op, meta);
  return barycentricPoint(id, triangle, s, 0, -(s - b), op, meta);
}

export function createPerpendicularLine(
  id: Identifier,
  line: LineEntity,
  throughPoint: PointInput,
  options?: BaseOpts,
): LineEntity;
export function createPerpendicularLine(
  id: Identifier,
  line1: LineEntity,
  line2: LineEntity,
  options?: TheoremLineOptions,
): LineEntity;
export function createPerpendicularLine(
  id: Identifier,
  line: LineEntity,
  throughOrLine2: PointInput | LineEntity,
  options: TheoremLineOptions = {},
): LineEntity {
  const op = 'createPerpendicularLine';
  validateEntityKind(line, ['line'], op);
  assertPlainObject(options, op);
  const isSecondLine =
    !Array.isArray(throughOrLine2) &&
    typeof throughOrLine2 === 'object' &&
    throughOrLine2 !== null &&
    (throughOrLine2 as { kind?: unknown }).kind === 'line';
  if (isSecondLine) {
    rejectUnknownKeys(options, ['segment', 'tolerance', 'meta'], op);
    if (options.segment !== undefined && typeof options.segment !== 'boolean') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
    }
    const tol = options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : 1e-9;
    if (tol <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "tolerance" must be > 0.');
    }
    return buildCommonPerpendicularLine(
      validateId(id, op),
      line,
      throughOrLine2 as LineEntity,
      options.segment,
      tol,
      options.meta,
      op,
    );
  }
  rejectUnknownKeys(options, ['meta'], op);
  const P = coercePoint(throughOrLine2 as PointInput, op, 'throughPoint');
  // Perpendicular to ax + by + c = 0 has direction (a, b)
  const target = makePoint(`${id}_dir`, P.x + line.a, P.y + line.b, undefined, undefined, op);
  return makeLineFromPoints(id, P, target, undefined, options.meta, op);
}

/**
 * Line passing through `throughPoint` and parallel to `line`.
 */
export function createParallelLine(
  id: Identifier,
  line: LineEntity,
  throughPoint: PointInput,
  options: BaseOpts = {},
): LineEntity {
  const op = 'createParallelLine';
  const validId = validateId(id, op);
  validateEntityKind(line, ['line'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  if (line.is3D || line.p1.z !== undefined || line.p2.z !== undefined) {
    const dx = line.p2.x - line.p1.x;
    const dy = line.p2.y - line.p1.y;
    const dz = (line.p2.z ?? 0) - (line.p1.z ?? 0);
    const len3d = Math.hypot(dx, dy, dz);
    if (len3d <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Cannot construct a line parallel to a degenerate 3D line.',
        { reason: 'degenerate-line', line: line.id },
      );
    }
    const P = coercePoint(throughPoint, op, 'throughPoint');
    const p1 = P.z === undefined ? makePoint(P.id, P.x, P.y, 0, P.meta, op) : P;
    const target = makePoint(
      `${validId}_dir`,
      p1.x + dx / len3d,
      p1.y + dy / len3d,
      (p1.z ?? 0) + dz / len3d,
      undefined,
      op,
    );
    return makeLineFromPoints(validId, p1, target, undefined, options.meta, op);
  }
  const norm = Math.hypot(line.a, line.b);
  if (norm <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Cannot construct a line parallel to a degenerate line.',
      { reason: 'degenerate-line', line: line.id },
    );
  }
  const P = coercePoint(throughPoint, op, 'throughPoint');
  // Parallel to ax + by + c = 0 has direction (-b, a)
  const target = makePoint(
    `${validId}_dir`,
    P.x - line.b / norm,
    P.y + line.a / norm,
    undefined,
    undefined,
    op,
  );
  return makeLineFromPoints(validId, P, target, undefined, options.meta, op);
}

/**
 * Perpendicular bisector (đường trung trực) of a segment `line` or segment `[p1, p2]`.
 */
export function createPerpendicularBisector(
  id: Identifier,
  line: LineEntity,
  options?: BaseOpts,
): LineEntity;
export function createPerpendicularBisector(
  id: Identifier,
  p1: PointInput,
  p2: PointInput,
  options?: BaseOpts,
): LineEntity;
export function createPerpendicularBisector(
  id: Identifier,
  lineOrP1: LineEntity | PointInput,
  p2OrOpts?: PointInput | BaseOpts,
  options?: BaseOpts,
): LineEntity {
  const op = 'createPerpendicularBisector';
  const validId = validateId(id, op);
  const isLineInput =
    !Array.isArray(lineOrP1) &&
    typeof lineOrP1 === 'object' &&
    lineOrP1 !== null &&
    (lineOrP1 as { kind?: unknown }).kind === 'line';

  let A: PointEntity;
  let B: PointEntity;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (isLineInput) {
    if (options !== undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Unexpected extra argument after options for LineEntity overload.',
      );
    }
    const opts = (p2OrOpts ?? {}) as BaseOpts;
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['meta'], op);
    const seg = lineOrP1 as LineEntity;
    A = seg.p1;
    B = seg.p2;
    meta = opts.meta;
  } else {
    if (p2OrOpts === undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createPerpendicularBisector requires a LineEntity or two points (p1, p2).',
      );
    }
    const opts = options ?? {};
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['meta'], op);
    A = coercePoint(lineOrP1 as PointInput, op, 'p1');
    B = coercePoint(p2OrOpts as PointInput, op, 'p2');
    meta = opts.meta;
  }

  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const len = Math.hypot(dx, dy);
  if (len <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'Cannot construct perpendicular bisector of two coincident points.',
      { reason: 'coincident-points' },
    );
  }
  const mid = makePoint(`${validId}_mid`, (A.x + B.x) / 2, (A.y + B.y) / 2, undefined, undefined, op);
  const target = makePoint(`${validId}_dir`, mid.x - dy / len, mid.y + dx / len, undefined, undefined, op);
  return makeLineFromPoints(validId, mid, target, undefined, meta, op);
}

export interface TriangleLineOptions extends BaseOpts {
  readonly vertex?: TriangleVertexKind | undefined;
  readonly segment?: boolean | undefined;
}

export interface MidsegmentQuadOptions extends BaseOpts {
  readonly segment?: boolean | undefined;
}

function assertNonDegenerateTriangle(tri: TriangleEntity, op: string): void {
  const [A, B, C] = tri.vertices;
  const area2 = Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x));
  if (area2 <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Degenerate (collinear) triangle does not support this line construction.',
      { reason: 'degenerate-triangle', triangle: tri.id },
    );
  }
}

function resolveTriangleVertexParts(
  tri: TriangleEntity,
  vertex: TriangleVertexKind,
): readonly [PointEntity, PointEntity, PointEntity] {
  const [A, B, C] = tri.vertices;
  if (vertex === 'A') return [A, B, C] as const;
  if (vertex === 'B') return [B, C, A] as const;
  return [C, A, B] as const;
}

function midpointPoint(
  id: Identifier,
  p1: PointEntity,
  p2: PointEntity,
  op: string,
): PointEntity {
  const hasZ = p1.z !== undefined || p2.z !== undefined;
  return makePoint(
    id,
    (p1.x + p2.x) / 2,
    (p1.y + p2.y) / 2,
    hasZ ? ((p1.z ?? 0) + (p2.z ?? 0)) / 2 : undefined,
    undefined,
    op,
  );
}

/**
 * Median (đường trung tuyến) from a vertex of `triangle` to the midpoint of its opposite side.
 */
export function createMedian(
  id: Identifier,
  triangle: TriangleEntity,
  options: TriangleLineOptions = {},
): LineEntity {
  const op = 'createMedian';
  const validId = validateId(id, op);
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['vertex', 'segment', 'meta'], op);
  const vertex = validateTriangleVertex(options.vertex ?? 'A', op);
  if (options.segment !== undefined && typeof options.segment !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
  }
  const segment = options.segment ?? true;
  assertNonDegenerateTriangle(triangle, op);
  const [V, P, Q] = resolveTriangleVertexParts(triangle, vertex);
  const mid = midpointPoint(`${validId}_mid`, P, Q, op);
  return makeLineFromPoints(validId, V, mid, segment, options.meta, op);
}

/**
 * Altitude (đường cao) from a vertex of `triangle` perpendicular onto its opposite side line.
 */
export function createAltitude(
  id: Identifier,
  triangle: TriangleEntity,
  options: TriangleLineOptions = {},
): LineEntity {
  const op = 'createAltitude';
  const validId = validateId(id, op);
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['vertex', 'segment', 'meta'], op);
  const vertex = validateTriangleVertex(options.vertex ?? 'A', op);
  if (options.segment !== undefined && typeof options.segment !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
  }
  const segment = options.segment ?? true;
  assertNonDegenerateTriangle(triangle, op);
  const [V, P, Q] = resolveTriangleVertexParts(triangle, vertex);
  const side = makeLineFromPoints(`${validId}_side`, P, Q, undefined, undefined, op);
  const [hx, hy] = projectPointOnLine2D(V, side);
  const foot = makePoint(`${validId}_foot`, hx, hy, V.z, undefined, op);
  return makeLineFromPoints(validId, V, foot, segment, options.meta, op);
}

/**
 * Midsegment (đường trung bình) of a triangle (opposite `vertex`, connecting midpoints of the two adjacent sides)
 * or of a trapezoid / quadrilateral `(A, B, C, D)` (connecting midpoints of legs `AD` and `BC` for bases `AB`, `CD`).
 */
export function createMidsegment(
  id: Identifier,
  triangle: TriangleEntity,
  options?: TriangleLineOptions,
): LineEntity;
export function createMidsegment(
  id: Identifier,
  a: PointInput,
  b: PointInput,
  c: PointInput,
  d: PointInput,
  options?: MidsegmentQuadOptions,
): LineEntity;
export function createMidsegment(
  id: Identifier,
  triangleOrA: TriangleEntity | PointInput,
  optionsOrB?: TriangleLineOptions | PointInput,
  cInput?: PointInput,
  dInput?: PointInput,
  quadOptions?: MidsegmentQuadOptions,
): LineEntity {
  const op = 'createMidsegment';
  const validId = validateId(id, op);

  if (cInput === undefined && dInput === undefined) {
    validateEntityKind(triangleOrA, ['triangle'], op);
    const tri = triangleOrA as TriangleEntity;
    const opts = (optionsOrB ?? {}) as TriangleLineOptions;
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['vertex', 'segment', 'meta'], op);
    const vertex = validateTriangleVertex(opts.vertex ?? 'A', op);
    if (opts.segment !== undefined && typeof opts.segment !== 'boolean') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
    }
    const segment = opts.segment ?? true;
    assertNonDegenerateTriangle(tri, op);
    const [V, P, Q] = resolveTriangleVertexParts(tri, vertex);
    const m1 = midpointPoint(`${validId}_m1`, V, P, op);
    const m2 = midpointPoint(`${validId}_m2`, V, Q, op);
    return makeLineFromPoints(validId, m1, m2, segment, opts.meta, op);
  }

  if (cInput === undefined || dInput === undefined) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'Trapezoid/quadrilateral midsegment requires 4 vertices (A, B, C, D).',
    );
  }

  const opts = quadOptions ?? {};
  assertPlainObject(opts, op);
  rejectUnknownKeys(opts, ['segment', 'meta'], op);
  if (opts.segment !== undefined && typeof opts.segment !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
  }
  const segment = opts.segment ?? true;
  const A = coercePoint(triangleOrA as PointInput, op, 'A');
  const B = coercePoint(optionsOrB as PointInput, op, 'B');
  const C = coercePoint(cInput, op, 'C');
  const D = coercePoint(dInput, op, 'D');
  const m1 = midpointPoint(`${validId}_m1`, A, D, op);
  const m2 = midpointPoint(`${validId}_m2`, B, C, op);
  if (Math.hypot(m2.x - m1.x, m2.y - m1.y, (m2.z ?? 0) - (m1.z ?? 0)) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Degenerate quadrilateral midsegment: leg midpoints coincide.',
      { reason: 'degenerate-quadrilateral' },
    );
  }
  return makeLineFromPoints(validId, m1, m2, segment, opts.meta, op);
}

/**
 * Circle having diameter `[p1, p2]` or segment `line` (center = midpoint, radius = |p1 p2| / 2).
 */
export function createCircleDiameter(
  id: Identifier,
  line: LineEntity,
  options?: BaseOpts,
): CircleEntity;
export function createCircleDiameter(
  id: Identifier,
  p1: PointInput,
  p2: PointInput,
  options?: BaseOpts,
): CircleEntity;
export function createCircleDiameter(
  id: Identifier,
  lineOrP1: LineEntity | PointInput,
  p2OrOpts?: PointInput | BaseOpts,
  options?: BaseOpts,
): CircleEntity {
  const op = 'createCircleDiameter';
  const validId = validateId(id, op);
  const isLineInput =
    !Array.isArray(lineOrP1) &&
    typeof lineOrP1 === 'object' &&
    lineOrP1 !== null &&
    (lineOrP1 as { kind?: unknown }).kind === 'line';

  let A: PointEntity;
  let B: PointEntity;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (isLineInput) {
    if (options !== undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'Unexpected extra argument after options for LineEntity overload.',
      );
    }
    const opts = (p2OrOpts ?? {}) as BaseOpts;
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['meta'], op);
    const seg = lineOrP1 as LineEntity;
    A = seg.p1;
    B = seg.p2;
    meta = opts.meta;
  } else {
    if (p2OrOpts === undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createCircleDiameter requires a LineEntity or two diameter endpoints (p1, p2).',
      );
    }
    const opts = options ?? {};
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['meta'], op);
    A = coercePoint(lineOrP1 as PointInput, op, 'p1');
    B = coercePoint(p2OrOpts as PointInput, op, 'p2');
    meta = opts.meta;
  }

  const radius = Math.hypot(B.x - A.x, B.y - A.y) / 2;
  if (radius <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'Diameter endpoints coincide in the XY plane.',
      { reason: 'coincident-points' },
    );
  }
  const center = midpointPoint(`${validId}_center`, A, B, op);
  return createCircle(validId, center, radius, meta !== undefined ? { meta } : undefined);
}

/**
 * Circumcircle passing directly through 3 non-collinear points `(p1, p2, p3)`.
 */
export function createCircleFromPoints(
  id: Identifier,
  p1: PointInput,
  p2: PointInput,
  p3: PointInput,
  options: BaseOpts = {},
): CircleEntity {
  const op = 'createCircleFromPoints';
  const validId = validateId(id, op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  const A = coercePoint(p1, op, 'p1');
  const B = coercePoint(p2, op, 'p2');
  const C = coercePoint(p3, op, 'p3');

  const bx = B.x - A.x;
  const by = B.y - A.y;
  const cx = C.x - A.x;
  const cy = C.y - A.y;
  const d = 2 * (bx * cy - by * cx);
  const scale = Math.max(1, bx * bx + by * by, cx * cx + cy * cy);
  if (Math.abs(d) <= EPSILON * scale) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Collinear or coincident points do not determine a unique circle.',
      { reason: 'collinear-points' },
    );
  }
  const b2 = bx * bx + by * by;
  const c2 = cx * cx + cy * cy;
  const ox = (cy * b2 - by * c2) / d;
  const oy = (bx * c2 - cx * b2) / d;
  const center = makePoint(`${validId}_center`, A.x + ox, A.y + oy, undefined, undefined, op);
  const radius = Math.hypot(ox, oy);
  return createCircle(validId, center, radius, options.meta !== undefined ? { meta: options.meta } : undefined);
}

export function createRealizedTriangle(options: Omit<RealizeTriangleSpec, 'kind' | 'register'>): TriangleEntity;
export function createRealizedTriangle(
  id: Identifier,
  a: number,
  b: number,
  c: number,
  options?: BaseOpts,
): TriangleEntity;
export function createRealizedTriangle(
  idOrOpts: Identifier | Omit<RealizeTriangleSpec, 'kind' | 'register'>,
  a?: number,
  b?: number,
  c?: number,
  options: BaseOpts = {},
): TriangleEntity {
  const op = 'createRealizedTriangle';

  let validId: string;
  let sa: number;
  let sb: number;
  let sc: number;
  let ax = 0;
  let ay = 0;
  let az: number | undefined;
  let rotRad = 0;
  let orientSign = 1;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(
      idOrOpts,
      [
        'id',
        'a',
        'b',
        'c',
        'sides',
        'angleA',
        'angleB',
        'angleC',
        'equilateral',
        'unit',
        'anchor',
        'rotation',
        'orientation',
        'meta',
      ],
      op,
    );
    validId = validateId(idOrOpts.id, op);
    meta = idOrOpts.meta;
    const unit: AngleUnit = idOrOpts.unit ?? 'rad';
    if (unit !== 'rad' && unit !== 'deg') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'unit must be "rad" or "deg".');
    }
    const toRad = (ang: number): number => (unit === 'deg' ? (ang * Math.PI) / 180 : ang);
    if (idOrOpts.rotation !== undefined) {
      rotRad = toRad(validateFinite(idOrOpts.rotation, op, 'rotation'));
    }
    if (idOrOpts.orientation !== undefined) {
      if (idOrOpts.orientation !== 'ccw' && idOrOpts.orientation !== 'cw') {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'orientation must be "ccw" or "cw".');
      }
      orientSign = idOrOpts.orientation === 'cw' ? -1 : 1;
    }
    if (idOrOpts.anchor !== undefined) {
      const anc = coercePoint(idOrOpts.anchor, op, 'anchor');
      ax = anc.x;
      ay = anc.y;
      az = anc.z;
    }

    const eqSide = idOrOpts.equilateral;
    const sidesTuple = idOrOpts.sides;
    const aOpt = idOrOpts.a;
    const bOpt = idOrOpts.b;
    const cOpt = idOrOpts.c;
    const angAOpt = idOrOpts.angleA !== undefined ? toRad(validateFinite(idOrOpts.angleA, op, 'angleA')) : undefined;
    const angBOpt = idOrOpts.angleB !== undefined ? toRad(validateFinite(idOrOpts.angleB, op, 'angleB')) : undefined;
    const angCOpt = idOrOpts.angleC !== undefined ? toRad(validateFinite(idOrOpts.angleC, op, 'angleC')) : undefined;

    if (eqSide !== undefined) {
      const s = validateFinite(eqSide, op, 'equilateral');
      sa = s;
      sb = s;
      sc = s;
    } else if (sidesTuple !== undefined) {
      if (!Array.isArray(sidesTuple) || sidesTuple.length !== 3) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'sides must be a 3-tuple [a, b, c].');
      }
      sa = validateFinite(sidesTuple[0], op, 'sides[0]');
      sb = validateFinite(sidesTuple[1], op, 'sides[1]');
      sc = validateFinite(sidesTuple[2], op, 'sides[2]');
    } else if (aOpt !== undefined && bOpt !== undefined && cOpt !== undefined) {
      sa = validateFinite(aOpt, op, 'a');
      sb = validateFinite(bOpt, op, 'b');
      sc = validateFinite(cOpt, op, 'c');
    } else if (bOpt !== undefined && cOpt !== undefined && angAOpt !== undefined) {
      sb = validateFinite(bOpt, op, 'b');
      sc = validateFinite(cOpt, op, 'c');
      if (angAOpt <= 0 || angAOpt >= Math.PI) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Triangle angleA must lie strictly in (0, pi).');
      }
      sa = Math.sqrt(Math.max(0, sb * sb + sc * sc - 2 * sb * sc * Math.cos(angAOpt)));
    } else if (aOpt !== undefined && cOpt !== undefined && angBOpt !== undefined) {
      sa = validateFinite(aOpt, op, 'a');
      sc = validateFinite(cOpt, op, 'c');
      if (angBOpt <= 0 || angBOpt >= Math.PI) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Triangle angleB must lie strictly in (0, pi).');
      }
      sb = Math.sqrt(Math.max(0, sa * sa + sc * sc - 2 * sa * sc * Math.cos(angBOpt)));
    } else if (aOpt !== undefined && bOpt !== undefined && angCOpt !== undefined) {
      sa = validateFinite(aOpt, op, 'a');
      sb = validateFinite(bOpt, op, 'b');
      if (angCOpt <= 0 || angCOpt >= Math.PI) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Triangle angleC must lie strictly in (0, pi).');
      }
      sc = Math.sqrt(Math.max(0, sa * sa + sb * sb - 2 * sa * sb * Math.cos(angCOpt)));
    } else {
      const angCount = [angAOpt, angBOpt, angCOpt].filter((x) => x !== undefined).length;
      const sideCount = [aOpt, bOpt, cOpt].filter((x) => x !== undefined).length;
      if (angCount < 2 || sideCount < 1) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'createRealizedTriangle requires SSS (a, b, c | sides), SAS (2 sides + included angle), ASA/AAS (1 side + 2 angles), or equilateral.',
        );
      }
      const A = angAOpt ?? Math.PI - (angBOpt! + angCOpt!);
      const B = angBOpt ?? Math.PI - (angAOpt! + angCOpt!);
      const C = angCOpt ?? Math.PI - (angAOpt! + angBOpt!);
      if (A <= EPSILON || B <= EPSILON || C <= EPSILON || A + B + C >= Math.PI + 1e-6) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Triangle angles must be positive and sum to less than 180 degrees.',
        );
      }
      const ratio =
        aOpt !== undefined
          ? validateFinite(aOpt, op, 'a') / Math.sin(A)
          : bOpt !== undefined
            ? validateFinite(bOpt, op, 'b') / Math.sin(B)
            : validateFinite(cOpt!, op, 'c') / Math.sin(C);
      sa = ratio * Math.sin(A);
      sb = ratio * Math.sin(B);
      sc = ratio * Math.sin(C);
    }
  } else {
    assertPlainObject(options, op);
    rejectUnknownKeys(options, ['meta'], op);
    meta = options.meta;
    validId = validateId(idOrOpts, op);
    sa = validateFinite(a, op, 'a');
    sb = validateFinite(b, op, 'b');
    sc = validateFinite(c, op, 'c');
  }

  if (sa <= 0 || sb <= 0 || sc <= 0 || sa + sb <= sc || sa + sc <= sb || sb + sc <= sa) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      `Side lengths (${sa}, ${sb}, ${sc}) violate the triangle inequality.`,
      { reason: 'triangle-inequality', a: sa, b: sb, c: sc },
    );
  }
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);
  const xA = (sa * sa + sc * sc - sb * sb) / (2 * sa);
  const yA = orientSign * Math.sqrt(Math.max(0, sc * sc - xA * xA));
  const place = (lx: number, ly: number, ptId: string) =>
    makePoint(
      ptId,
      ax + lx * cosR - ly * sinR,
      ay + lx * sinR + ly * cosR,
      az,
      undefined,
      op,
    );
  const pB = place(0, 0, `${validId}_B`);
  const pC = place(sa, 0, `${validId}_C`);
  const pA = place(xA, yA, `${validId}_A`);
  return createTriangle(validId, pA, pB, pC, meta !== undefined ? { meta } : {});
}

export function createPointCoordinates(
  id: Identifier,
  triangle: TriangleEntity,
  coords: readonly [number, number, number],
  system: CoordinateSystemKind = 'barycentric',
  options: BaseOpts = {},
): PointEntity {
  const op = 'createPointCoordinates';
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  if (!Array.isArray(coords) || coords.length !== 3) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Coordinates must be a 3-tuple.');
  }
  const c0 = validateFinite(coords[0], op, 'coords[0]');
  const c1 = validateFinite(coords[1], op, 'coords[1]');
  const c2 = validateFinite(coords[2], op, 'coords[2]');

  if (system === 'barycentric') {
    return barycentricPoint(id, triangle, c0, c1, c2, op, options.meta);
  }
  if (system === 'trilinear') {
    const [a, b, c] = triangleSides(triangle);
    return barycentricPoint(id, triangle, a * c0, b * c1, c * c2, op, options.meta);
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_OPTION,
    op,
    `Unsupported coordinate system "${String(system)}".`,
  );
}

export function createTriangleCenter(
  id: Identifier,
  triangle: TriangleEntity,
  centerType: TriangleCenterKind,
  options: BaseOpts & {
    readonly vertex?: TriangleVertexKind | undefined;
    readonly point?: PointInput | undefined;
  } = {},
): PointEntity {
  const op = 'createTriangleCenter';
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  const allowedKeys =
    centerType === 'excenter' || centerType === 'johnson'
      ? ['vertex', 'meta']
      : centerType === 'terquem' || centerType === 'terquem-point'
        ? ['point', 'meta']
        : ['meta'];
  rejectUnknownKeys(options, allowedKeys, op);
  const [a, b, c] = triangleSides(triangle);
  const [A, B, C] = triangle.vertices;
  const s = (a + b + c) / 2;

  switch (centerType) {
    case 'centroid':
      return barycentricPoint(id, triangle, 1, 1, 1, op, options.meta);
    case 'incenter':
      return barycentricPoint(id, triangle, a, b, c, op, options.meta);
    case 'excenter': {
      if (s - a <= EPSILON || s - b <= EPSILON || s - c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle has no excenter.');
      }
      const vertex = validateTriangleVertex(options.vertex ?? 'A', op);
      if (vertex === 'A') return barycentricPoint(id, triangle, -a, b, c, op, options.meta);
      if (vertex === 'B') return barycentricPoint(id, triangle, a, -b, c, op, options.meta);
      return barycentricPoint(id, triangle, a, b, -c, op, options.meta);
    }
    case 'circumcenter':
      return circumcenterPoint(id, triangle, op, options.meta);
    case 'orthocenter': {
      const O = circumcenterPoint(`${id}_O`, triangle, op);
      return makePoint(
        id,
        A.x + B.x + C.x - 2 * O.x,
        A.y + B.y + C.y - 2 * O.y,
        A.z !== undefined || B.z !== undefined || C.z !== undefined
          ? (A.z ?? 0) + (B.z ?? 0) + (C.z ?? 0) - 2 * (O.z ?? 0)
          : undefined,
        options.meta,
        op,
      );
    }
    case 'nine-point': {
      const O = circumcenterPoint(`${id}_O`, triangle, op);
      const hx = A.x + B.x + C.x - 2 * O.x;
      const hy = A.y + B.y + C.y - 2 * O.y;
      return makePoint(id, (O.x + hx) / 2, (O.y + hy) / 2, undefined, options.meta, op);
    }
    case 'symmedian':
      return barycentricPoint(id, triangle, a * a, b * b, c * c, op, options.meta);
    case 'gergonne': {
      if (s - a <= EPSILON || s - b <= EPSILON || s - c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Gergonne point.');
      }
      return barycentricPoint(id, triangle, 1 / (s - a), 1 / (s - b), 1 / (s - c), op, options.meta);
    }
    case 'nagel':
      return barycentricPoint(id, triangle, s - a, s - b, s - c, op, options.meta);
    case 'spieker':
      return barycentricPoint(id, triangle, b + c, c + a, a + b, op, options.meta);
    case 'bevan': {
      const O = circumcenterPoint(`${id}_O`, triangle, op);
      const I = barycentricPoint(`${id}_I`, triangle, a, b, c, op);
      return makePoint(
        id,
        2 * O.x - I.x,
        2 * O.y - I.y,
        O.z !== undefined || I.z !== undefined ? 2 * (O.z ?? 0) - (I.z ?? 0) : undefined,
        options.meta,
        op,
      );
    }
    case 'feuerbach': {
      if (s - a <= EPSILON || s - b <= EPSILON || s - c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Feuerbach point.');
      }
      if (
        Math.abs(a - b) <= EPSILON &&
        Math.abs(b - c) <= EPSILON &&
        Math.abs(c - a) <= EPSILON
      ) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Equilateral triangle has an indeterminate Feuerbach point (incircle and nine-point circle coincide).',
          { reason: 'equilateral-feuerbach' },
        );
      }
      return barycentricPoint(
        id,
        triangle,
        (s - a) * (b - c) * (b - c),
        (s - b) * (c - a) * (c - a),
        (s - c) * (a - b) * (a - b),
        op,
        options.meta,
      );
    }
    case 'fermat':
    case 'fermat-1':
    case 'fermat-2': {
      const areaSq = s * (s - a) * (s - b) * (s - c);
      if (areaSq <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Fermat point.');
      }
      const area2 = 2 * Math.sqrt(areaSq);
      const sA = (b * b + c * c - a * a) / 2;
      const sB = (c * c + a * a - b * b) / 2;
      const sC = (a * a + b * b - c * c) / 2;
      const root3 = Math.sqrt(3);
      if (centerType === 'fermat-2') {
        if (
          Math.abs(a - b) <= EPSILON &&
          Math.abs(b - c) <= EPSILON &&
          Math.abs(c - a) <= EPSILON
        ) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Equilateral triangle has an indeterminate second isogonic center.',
            { reason: 'equilateral-fermat-2' },
          );
        }
        const qA = area2 - root3 * sA;
        const qB = area2 - root3 * sB;
        const qC = area2 - root3 * sC;
        return barycentricPoint(id, triangle, qB * qC, qC * qA, qA * qB, op, options.meta);
      }
      const rA = area2 + root3 * sA;
      const rB = area2 + root3 * sB;
      const rC = area2 + root3 * sC;
      if (centerType === 'fermat') {
        if (rA <= EPSILON) return barycentricPoint(id, triangle, 1, 0, 0, op, options.meta);
        if (rB <= EPSILON) return barycentricPoint(id, triangle, 0, 1, 0, op, options.meta);
        if (rC <= EPSILON) return barycentricPoint(id, triangle, 0, 0, 1, op, options.meta);
      }
      return barycentricPoint(id, triangle, rB * rC, rC * rA, rA * rB, op, options.meta);
    }
    case 'isodynamic':
    case 'isodynamic-1':
    case 'isodynamic1':
    case 'isodynamic-2':
    case 'isodynamic2': {
      const areaSq = s * (s - a) * (s - b) * (s - c);
      if (areaSq <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Degenerate triangle for isodynamic point.',
        );
      }
      const area2 = 2 * Math.sqrt(areaSq);
      const sA = (b * b + c * c - a * a) / 2;
      const sB = (c * c + a * a - b * b) / 2;
      const sC = (a * a + b * b - c * c) / 2;
      const root3 = Math.sqrt(3);
      const isSecond = centerType === 'isodynamic-2' || centerType === 'isodynamic2';
      if (isSecond) {
        if (
          Math.abs(a - b) <= EPSILON &&
          Math.abs(b - c) <= EPSILON &&
          Math.abs(c - a) <= EPSILON
        ) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Equilateral triangle has an indeterminate second isodynamic point.',
            { reason: 'equilateral-isodynamic-2' },
          );
        }
        return barycentricPoint(
          id,
          triangle,
          a * a * (area2 - root3 * sA),
          b * b * (area2 - root3 * sB),
          c * c * (area2 - root3 * sC),
          op,
          options.meta,
        );
      }
      return barycentricPoint(
        id,
        triangle,
        a * a * (area2 + root3 * sA),
        b * b * (area2 + root3 * sB),
        c * c * (area2 + root3 * sC),
        op,
        options.meta,
      );
    }
    case 'brocard-1':
      if (a <= EPSILON || b <= EPSILON || c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Brocard point.');
      }
      return barycentricPoint(id, triangle, 1 / (b * b), 1 / (c * c), 1 / (a * a), op, options.meta);
    case 'brocard-2':
      if (a <= EPSILON || b <= EPSILON || c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Brocard point.');
      }
      return barycentricPoint(id, triangle, 1 / (c * c), 1 / (a * a), 1 / (b * b), op, options.meta);
    case 'schiffler': {
      if (s - a <= EPSILON || s - b <= EPSILON || s - c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Schiffler point.');
      }
      const cosA = (b * b + c * c - a * a) / (2 * b * c);
      const cosB = (c * c + a * a - b * b) / (2 * c * a);
      const cosC = (a * a + b * b - c * c) / (2 * a * b);
      return barycentricPoint(
        id,
        triangle,
        a / (cosB + cosC),
        b / (cosC + cosA),
        c / (cosA + cosB),
        op,
        options.meta,
      );
    }
    case 'kosnita': {
      const areaSq = s * (s - a) * (s - b) * (s - c);
      if (areaSq <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Kosnita point.');
      }
      const area2 = 2 * Math.sqrt(areaSq);
      const sA = (b * b + c * c - a * a) / 2;
      const sB = (c * c + a * a - b * b) / 2;
      const sC = (a * a + b * b - c * c) / 2;
      const cosBC = (sB * sC + area2 * area2) / (a * a * b * c);
      const cosCA = (sC * sA + area2 * area2) / (b * b * c * a);
      const cosAB = (sA * sB + area2 * area2) / (c * c * a * b);
      return barycentricPoint(
        id,
        triangle,
        a * cosCA * cosAB,
        b * cosAB * cosBC,
        c * cosBC * cosCA,
        op,
        options.meta,
      );
    }
    case 'steiner':
    case 'tarry': {
      if (
        Math.abs(a - b) <= EPSILON &&
        Math.abs(b - c) <= EPSILON &&
        Math.abs(c - a) <= EPSILON
      ) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          `Equilateral triangle has an indeterminate ${centerType} point.`,
          { reason: `equilateral-${centerType}` },
        );
      }
      const st = barycentricPoint(
        centerType === 'steiner' ? id : `${id}_steiner`,
        triangle,
        (c * c - a * a) * (a * a - b * b),
        (a * a - b * b) * (b * b - c * c),
        (b * b - c * c) * (c * c - a * a),
        op,
        centerType === 'steiner' ? options.meta : undefined,
      );
      if (centerType === 'steiner') return st;
      const O = circumcenterPoint(`${id}_O`, triangle, op);
      return makePoint(
        id,
        2 * O.x - st.x,
        2 * O.y - st.y,
        O.z !== undefined || st.z !== undefined ? 2 * (O.z ?? 0) - (st.z ?? 0) : undefined,
        options.meta,
        op,
      );
    }
    case 'taylor': {
      const taylorCircle = createSpecialCircle(`${id}_tay`, triangle, 'taylor');
      return makePoint(id, taylorCircle.center.x, taylorCircle.center.y, undefined, options.meta, op);
    }
    case 'terquem':
    case 'terquem-point': {
      const refPoint =
        options.point !== undefined
          ? coercePoint(options.point, op, 'point')
          : makePoint(`${id}_G`, (A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3, undefined, undefined, op);
      return computeCyclocevianPoint(validateId(id, op), triangle, refPoint, op, options.meta);
    }
    case 'musselman':
      return buildMusselmanPoint(validateId(id, op), triangle, op, options.meta);
    case 'johnson': {
      assertNonDegenerateTriangle(triangle, op);
      if (options.vertex !== undefined) {
        const v = validateTriangleVertex(options.vertex, op);
        const O = circumcenterPoint(`${id}_O`, triangle, op);
        if (v === 'A') {
          return makePoint(id, B.x + C.x - O.x, B.y + C.y - O.y, undefined, options.meta, op);
        }
        if (v === 'B') {
          return makePoint(id, C.x + A.x - O.x, C.y + A.y - O.y, undefined, options.meta, op);
        }
        return makePoint(id, A.x + B.x - O.x, A.y + B.y - O.y, undefined, options.meta, op);
      }
      if (a <= EPSILON || b <= EPSILON || c <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle for Johnson midpoint.');
      }
      const angA = Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c))));
      const angB = Math.acos(Math.max(-1, Math.min(1, (c * c + a * a - b * b) / (2 * c * a))));
      const angC = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - c * c) / (2 * a * b))));
      return barycentricPoint(
        id,
        triangle,
        a * (2 + Math.cos(angB - angC)),
        b * (2 + Math.cos(angC - angA)),
        c * (2 + Math.cos(angA - angB)),
        op,
        options.meta,
      );
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported triangle center "${String(centerType)}".`,
      );
  }
}

export type ApolloniusContactSpec =
  | 'all'
  | 'external'
  | 'internal'
  | 'enclosing'
  | 'enclosed'
  | readonly [ApolloniusContactMode, ApolloniusContactMode, ApolloniusContactMode];

export type SpecialCircleTarget =
  | TriangleEntity
  | { readonly triangle: TriangleEntity; readonly point: PointInput }
  | { readonly a: PointInput; readonly b: PointInput; readonly ratio: number }
  | { readonly c1: CircleEntity; readonly c2: CircleEntity; readonly t?: number | undefined; readonly lambda?: number | undefined; readonly point?: PointInput | undefined }
  | { readonly circles: readonly [CircleEntity, CircleEntity]; readonly t?: number | undefined; readonly lambda?: number | undefined; readonly point?: PointInput | undefined }
  | { readonly c1: CircleEntity; readonly c2: CircleEntity; readonly c3: CircleEntity }
  | { readonly circles: readonly [CircleEntity, CircleEntity, CircleEntity] }
  | { readonly c1: CircleEntity; readonly c2: CircleEntity; readonly point: PointInput }
  | { readonly c1: CircleEntity; readonly p1: PointInput; readonly p2: PointInput }
  | { readonly p1: PointInput; readonly p2: PointInput; readonly line: LineEntity }
  | { readonly points: readonly [PointInput, PointInput]; readonly line: LineEntity }
  | { readonly point: PointInput; readonly line1: LineEntity; readonly line2: LineEntity }
  | { readonly point: PointInput; readonly lines: readonly [LineEntity, LineEntity] }
  | { readonly p1: PointInput; readonly p2: PointInput; readonly circle: CircleEntity }
  | { readonly points: readonly [PointInput, PointInput]; readonly circle: CircleEntity }
  | { readonly line1: LineEntity; readonly line2: LineEntity; readonly radius: number }
  | { readonly lines: readonly [LineEntity, LineEntity]; readonly radius: number };

export interface SpecialCircleOptions extends BaseOpts {
  readonly vertex?: TriangleVertexKind | undefined;
  readonly ratio?: number | undefined;
  readonly t?: number | undefined;
  readonly lambda?: number | undefined;
  readonly solution?: number | undefined;
  readonly contact?: ApolloniusContactSpec | undefined;
  readonly tolerance?: number | undefined;
}

export interface RawCircleSolution {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
}

export type TangentCircleInternalSpec =
  | { readonly kind: 'ppl'; readonly p1: PointInput; readonly p2: PointInput; readonly line: LineEntity }
  | { readonly kind: 'pll'; readonly point: PointInput; readonly line1: LineEntity; readonly line2: LineEntity }
  | { readonly kind: 'ppc'; readonly p1: PointInput; readonly p2: PointInput; readonly circle: CircleEntity }
  | { readonly kind: 'llr'; readonly line1: LineEntity; readonly line2: LineEntity; readonly radius: number }
  | {
      readonly kind: 'ccc';
      readonly c1: CircleEntity;
      readonly c2: CircleEntity;
      readonly c3: CircleEntity;
      readonly contact?: ApolloniusContactSpec | undefined;
    };

function assert2DPointEntity(p: PointEntity, op: string, label: string): void {
  if (p.z !== undefined) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      `Expected a 2D point for "${label}" in planar tangent circle problem.`,
    );
  }
}

function assert2DLineEntity(line: LineEntity, op: string): readonly [number, number, number] {
  validateEntityKind(line, ['line'], op);
  if (line.is3D) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'Tangent circle construction requires 2D lines.',
    );
  }
  const n = Math.hypot(line.a, line.b);
  if (n <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate line has zero normal vector.');
  }
  return [line.a / n, line.b / n, line.c / n] as const;
}

function assert2DCircleEntity(circle: CircleEntity, op: string): void {
  validateEntityKind(circle, ['circle'], op);
  if (circle.is3D) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'Tangent circle construction requires 2D circles.',
    );
  }
}

function dedupRawCircles(candidates: readonly RawCircleSolution[], tol: number): readonly RawCircleSolution[] {
  const out: RawCircleSolution[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c.cx) || !Number.isFinite(c.cy) || !Number.isFinite(c.r) || c.r <= tol) continue;
    const dup = out.some(
      (e) =>
        Math.hypot(c.cx - e.cx, c.cy - e.cy) <= Math.max(tol, 1e-7 * Math.max(1, c.r, e.r)) &&
        Math.abs(c.r - e.r) <= Math.max(tol, 1e-7 * Math.max(1, c.r, e.r)),
    );
    if (!dup) out.push(c);
  }
  return out;
}

function solveTangentPPLRaw(
  p1In: PointInput,
  p2In: PointInput,
  line: LineEntity,
  tol: number,
  op: string,
): readonly RawCircleSolution[] {
  const A = coercePoint(p1In, op, 'p1');
  const B = coercePoint(p2In, op, 'p2');
  assert2DPointEntity(A, op, 'p1');
  assert2DPointEntity(B, op, 'p2');
  const [a, b, c] = assert2DLineEntity(line, op);

  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const ab = Math.hypot(dx, dy);
  if (ab <= tol) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Points p1 and p2 must be distinct.');
  }

  const sA = a * A.x + b * A.y + c;
  const sB = a * B.x + b * B.y + c;
  const lineTol = Math.max(tol, 1e-10 * Math.max(1, ab));

  // Strictly on opposite sides -> impossible
  if ((sA > lineTol && sB < -lineTol) || (sA < -lineTol && sB > lineTol)) {
    return [];
  }

  const aOn = Math.abs(sA) <= lineTol;
  const bOn = Math.abs(sB) <= lineTol;
  if (aOn && bOn) {
    return [];
  }

  if (aOn || bOn) {
    const P = aOn ? A : B;
    const sOther = aOn ? sB : sA;
    const t = (ab * ab) / (2 * sOther);
    const r = Math.abs(t);
    if (r <= tol) return [];
    return [{ cx: P.x + t * a, cy: P.y + t * b, r }];
  }

  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  const ds = sB - sA;

  // AB parallel to line -> unique solution on perp bisector
  if (Math.abs(ds) <= lineTol) {
    const sM = (sA + sB) / 2;
    const t = (ab * ab / 4 - sM * sM) / (2 * sM);
    const r = Math.abs(sM + t);
    if (r <= tol) return [];
    return [{ cx: mx + t * a, cy: my + t * b, r }];
  }

  // General case: AB intersects line at P, |PT|^2 = |PA|*|PB|
  const uLineX = -b;
  const uLineY = a;
  const frac = -sA / ds;
  const px = A.x + frac * dx;
  const py = A.y + frac * dy;
  const dPA = Math.hypot(A.x - px, A.y - py);
  const dPB = Math.hypot(B.x - px, B.y - py);
  const ptLen = Math.sqrt(Math.max(0, dPA * dPB));
  const candidates: RawCircleSolution[] = [];

  for (const sign of [-1, 1] as const) {
    const tx = px + sign * ptLen * uLineX;
    const ty = py + sign * ptLen * uLineY;
    const t = ((mx - tx) * dx + (my - ty) * dy) / ds;
    const cx = tx + t * a;
    const cy = ty + t * b;
    const r = Math.hypot(cx - A.x, cy - A.y);
    candidates.push({ cx, cy, r });
  }
  return dedupRawCircles(candidates, tol);
}

function solveTangentPLLRaw(
  pIn: PointInput,
  line1: LineEntity,
  line2: LineEntity,
  tol: number,
  op: string,
): readonly RawCircleSolution[] {
  const P = coercePoint(pIn, op, 'point');
  assert2DPointEntity(P, op, 'point');
  let [a1, b1, c1] = assert2DLineEntity(line1, op);
  let [a2, b2, c2] = assert2DLineEntity(line2, op);

  const det = a1 * b2 - a2 * b1;
  // Parallel lines
  if (Math.abs(det) <= Math.max(tol, 1e-10)) {
    if (a1 * a2 + b1 * b2 < 0) {
      a2 = -a2;
      b2 = -b2;
      c2 = -c2;
    }
    const width = Math.abs(c1 - c2);
    if (width <= tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Coincident lines do not define a discrete PLL tangent circle problem.',
        { reason: 'coincident-pll-lines' },
      );
    }
    const r = width / 2;
    const cMid = (c1 + c2) / 2;
    const h = a1 * P.x + b1 * P.y + cMid;
    if (Math.abs(h) > r + Math.max(tol, 1e-9 * Math.max(1, r))) {
      return [];
    }
    const hx = P.x - h * a1;
    const hy = P.y - h * b1;
    const diff = r * r - h * h;
    if (diff <= Math.max(tol * tol, 1e-12 * Math.max(1, r * r))) {
      return [{ cx: hx, cy: hy, r }];
    }
    const dAlong = Math.sqrt(diff);
    const ux = -b1;
    const uy = a1;
    return [
      { cx: hx - dAlong * ux, cy: hy - dAlong * uy, r },
      { cx: hx + dAlong * ux, cy: hy + dAlong * uy, r },
    ];
  }

  // Intersecting lines at V
  const inter = solveLinear2x2(a1, b1, -c1, a2, b2, -c2);
  if (!inter) return [];
  const [vx, vy] = inter;
  const px = P.x - vx;
  const py = P.y - vy;
  const pLen = Math.hypot(px, py);
  if (pLen <= tol) {
    // P is at intersection vertex -> no positive-radius tangent circle
    return [];
  }

  let s1 = a1 * px + b1 * py;
  let s2 = a2 * px + b2 * py;
  const lineTol = Math.max(tol, 1e-10 * Math.max(1, pLen));

  // Special case: P lies on line1 or line2 (not at vertex)
  if (Math.abs(s1) <= lineTol || Math.abs(s2) <= lineTol) {
    const onFirst = Math.abs(s1) <= lineTol;
    const nx = onFirst ? a1 : a2;
    const ny = onFirst ? b1 : b2;
    const mx = onFirst ? a2 : a1;
    const my = onFirst ? b2 : a1;
    const d = mx * px + my * py;
    const alpha = mx * nx + my * ny;
    const candidates: RawCircleSolution[] = [];
    for (const t of [d / (1 - alpha), -d / (1 + alpha)]) {
      const r = Math.abs(t);
      if (r > tol) {
        candidates.push({ cx: P.x + t * nx, cy: P.y + t * ny, r });
      }
    }
    return dedupRawCircles(candidates, tol);
  }

  // Orient normals so P lies strictly in wedge s1 > 0, s2 > 0
  if (s1 < 0) {
    a1 = -a1;
    b1 = -b1;
    s1 = -s1;
  }
  if (s2 < 0) {
    a2 = -a2;
    b2 = -b2;
    s2 = -s2;
  }
  const bxRaw = a1 + a2;
  const byRaw = b1 + b2;
  const bLen = Math.hypot(bxRaw, byRaw);
  const bx = bxRaw / bLen;
  const by = byRaw / bLen;
  const k = a1 * bx + b1 * by; // sin(theta / 2) > 0
  const A = 1 - k * k;
  const B = bx * px + by * py;
  const C = pLen * pLen;
  const disc = Math.max(0, B * B - A * C);
  const sqrtD = Math.sqrt(disc);
  const t2 = (B + sqrtD) / A;
  const t1 = C / (A * t2);
  const candidates: RawCircleSolution[] = [];
  for (const t of [t1, t2]) {
    const r = t * k;
    if (t > tol && r > tol) {
      candidates.push({ cx: vx + t * bx, cy: vy + t * by, r });
    }
  }
  return dedupRawCircles(candidates, tol);
}

function solveTangentPPCRaw(
  p1In: PointInput,
  p2In: PointInput,
  circle: CircleEntity,
  tol: number,
  op: string,
): readonly RawCircleSolution[] {
  const A = coercePoint(p1In, op, 'p1');
  const B = coercePoint(p2In, op, 'p2');
  assert2DPointEntity(A, op, 'p1');
  assert2DPointEntity(B, op, 'p2');
  assert2DCircleEntity(circle, op);

  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const ab = Math.hypot(dx, dy);
  if (ab <= tol) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Points p1 and p2 must be distinct.');
  }

  const c0x = circle.center.x;
  const c0y = circle.center.y;
  const rC = circle.radius;
  const dA = Math.hypot(A.x - c0x, A.y - c0y) - rC;
  const dB = Math.hypot(B.x - c0x, B.y - c0y) - rC;
  const cTol = Math.max(tol, 1e-9 * Math.max(1, rC, ab));

  // One strictly inside, one strictly outside -> impossible
  if ((dA > cTol && dB < -cTol) || (dA < -cTol && dB > cTol)) {
    return [];
  }

  const aOn = Math.abs(dA) <= cTol;
  const bOn = Math.abs(dB) <= cTol;

  if (aOn && bOn) {
    // Only the given circle itself passes through A, B and is tangent to itself
    return [{ cx: c0x, cy: c0y, r: rC }];
  }

  if (aOn || bOn) {
    const P = aOn ? A : B;
    const ux = (P.x - c0x) / rC;
    const uy = (P.y - c0y) / rC;
    const denom = ux * dx + uy * dy;
    if (Math.abs(denom) <= Math.max(tol, 1e-10 * ab)) {
      return [];
    }
    const mx = (A.x + B.x) / 2;
    const my = (A.y + B.y) / 2;
    const t = ((mx - P.x) * dx + (my - P.y) * dy) / denom;
    const r = Math.abs(t);
    if (r <= tol) return [];
    return [{ cx: P.x + t * ux, cy: P.y + t * uy, r }];
  }

  // General case: center O(s) = M + s * v on perp bisector of AB
  const mx = (A.x + B.x) / 2;
  const my = (A.y + B.y) / 2;
  const L = ab / 2;
  const vx = -dy / ab;
  const vy = dx / ab;
  const delX = c0x - mx;
  const delY = c0y - my;
  const delSq = delX * delX + delY * delY;
  const p = delX * vx + delY * vy;
  const K = (delSq - L * L - rC * rC) / 2;

  const quadA = p * p - rC * rC;
  const rawS: number[] = [];
  if (Math.abs(quadA) <= Math.max(tol, 1e-11) * Math.max(1, rC * rC, p * p)) {
    // Linear degenerate case: -2*K*p*s + (K^2 - rC^2*L^2) = 0
    const linB = -2 * K * p;
    if (Math.abs(linB) > Math.max(tol, 1e-11) * Math.max(1, Math.abs(K * p))) {
      rawS.push(-(K * K - rC * rC * L * L) / linB);
    }
  } else {
    const discReduced = K * K + L * L * quadA; // discriminant / (4 * rC^2)
    const dTol = Math.max(tol, 1e-10) * Math.max(1, K * K, L * L * Math.abs(quadA));
    if (discReduced >= -dTol) {
      const sq = Math.sqrt(Math.max(0, discReduced));
      rawS.push((K * p - rC * sq) / quadA);
      if (sq > 1e-12 * Math.max(1, Math.abs(K))) {
        rawS.push((K * p + rC * sq) / quadA);
      }
    }
  }

  const verifyTol = Math.max(tol * 100, 1e-6 * Math.max(1, rC, ab));
  const candidates: RawCircleSolution[] = [];
  for (const sVal of rawS) {
    const cx = mx + sVal * vx;
    const cy = my + sVal * vy;
    const r = Math.hypot(cx - A.x, cy - A.y);
    const distC = Math.hypot(cx - c0x, cy - c0y);
    const err = Math.min(Math.abs(distC - (r + rC)), Math.abs(distC - Math.abs(r - rC)));
    if (r > tol && err <= verifyTol) {
      candidates.push({ cx, cy, r });
    }
  }
  return dedupRawCircles(candidates, tol);
}

function solveTangentLLRRaw(
  line1: LineEntity,
  line2: LineEntity,
  radius: number,
  tol: number,
  op: string,
): readonly RawCircleSolution[] {
  const [a1, b1, c1] = assert2DLineEntity(line1, op);
  const [a2, b2, c2] = assert2DLineEntity(line2, op);
  const R = validateFinite(radius, op, 'radius');
  if (R <= 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Radius R must be > 0 for LLR.', { radius: R });
  }

  const det = a1 * b2 - a2 * b1;
  if (Math.abs(det) <= Math.max(tol, 1e-10)) {
    const align = a1 * a2 + b1 * b2 >= 0 ? 1 : -1;
    const distLines = Math.abs(c1 - align * c2);
    if (distLines <= tol || Math.abs(2 * R - distLines) <= Math.max(tol, 1e-9 * Math.max(1, R))) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Parallel lines with distance 2R (or coincident lines) admit infinitely many tangent circles.',
        { reason: 'degenerate-llr-parallel' },
      );
    }
    return [];
  }

  const candidates: RawCircleSolution[] = [];
  for (const s1 of [1, -1] as const) {
    for (const s2 of [1, -1] as const) {
      const center = solveLinear2x2(a1, b1, s1 * R - c1, a2, b2, s2 * R - c2);
      if (center) {
        candidates.push({ cx: center[0], cy: center[1], r: R });
      }
    }
  }
  return dedupRawCircles(candidates, tol);
}

function normalizeContactTriple(
  contact: ApolloniusContactSpec | undefined,
  op: string,
):
  | { readonly kind: 'all' | 'external' | 'internal' | 'enclosing' | 'enclosed' }
  | { readonly kind: 'signs'; readonly signs: readonly [1 | -1, 1 | -1, 1 | -1] } {
  if (contact === undefined || contact === 'all') return { kind: 'all' };
  if (contact === 'external' || contact === 'internal' || contact === 'enclosing' || contact === 'enclosed') {
    return { kind: contact };
  }
  if (Array.isArray(contact) && contact.length === 3) {
    const parsed: (1 | -1)[] = [];
    for (let i = 0; i < 3; i += 1) {
      const item = contact[i];
      if (item === 1 || item === 'external') parsed.push(1);
      else if (item === -1 || item === 'internal') parsed.push(-1);
      else {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_OPTION,
          op,
          `Invalid contact mode at index ${i}: "${String(item)}". Expected 'external', 'internal', 1, or -1.`,
        );
      }
    }
    return { kind: 'signs', signs: [parsed[0]!, parsed[1]!, parsed[2]!] };
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_OPTION,
    op,
    `Invalid "contact" option "${String(contact)}".`,
  );
}

function solveTangentCCCRaw(
  c1: CircleEntity,
  c2: CircleEntity,
  c3: CircleEntity,
  contact: ApolloniusContactSpec | undefined,
  tol: number,
  op: string,
): readonly RawCircleSolution[] {
  assert2DCircleEntity(c1, op);
  assert2DCircleEntity(c2, op);
  assert2DCircleEntity(c3, op);

  const parsedContact = normalizeContactTriple(contact, op);
  const circles = [c1, c2, c3] as const;
  const xs = [c1.center.x, c2.center.x, c3.center.x] as const;
  const ys = [c1.center.y, c2.center.y, c3.center.y] as const;
  const rs = [c1.radius, c2.radius, c3.radius] as const;

  for (let i = 0; i < 3; i += 1) {
    for (let j = i + 1; j < 3; j += 1) {
      const d = Math.hypot(xs[i]! - xs[j]!, ys[i]! - ys[j]!);
      const eqTol = Math.max(tol, 1e-9 * Math.max(1, rs[i]!, rs[j]!));
      if (d <= eqTol && Math.abs(rs[i]! - rs[j]!) <= eqTol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Coincident circles do not define a discrete Apollonius CCC problem.',
          { reason: 'coincident-ccc-circles' },
        );
      }
    }
  }

  const signTriples: readonly (readonly [1 | -1, 1 | -1, 1 | -1])[] =
    parsedContact.kind === 'external'
      ? [[1, 1, 1]]
      : parsedContact.kind === 'internal' ||
          parsedContact.kind === 'enclosing' ||
          parsedContact.kind === 'enclosed'
        ? [[-1, -1, -1]]
        : parsedContact.kind === 'signs'
          ? [parsedContact.signs]
          : [
              [1, 1, 1],
              [-1, -1, -1],
              [1, 1, -1],
              [-1, -1, 1],
              [1, -1, 1],
              [-1, 1, -1],
              [-1, 1, 1],
              [1, -1, -1],
            ];

  const a21 = xs[0] - xs[1];
  const a22 = ys[0] - ys[1];
  const a31 = xs[0] - xs[2];
  const a32 = ys[0] - ys[2];
  const det = a21 * a32 - a31 * a22;
  const scaleCoord = Math.max(1, Math.hypot(a21, a22) * Math.hypot(a31, a32), rs[0], rs[1], rs[2]);
  const w2 = (xs[0] * xs[0] + ys[0] * ys[0] - rs[0] * rs[0] - (xs[1] * xs[1] + ys[1] * ys[1] - rs[1] * rs[1])) / 2;
  const w3 = (xs[0] * xs[0] + ys[0] * ys[0] - rs[0] * rs[0] - (xs[2] * xs[2] + ys[2] * ys[2] - rs[2] * rs[2])) / 2;

  const rawCandidates: RawCircleSolution[] = [];

  const matchesContact = (cx: number, cy: number, r: number): boolean => {
    const vTol = Math.max(tol * 100, 1e-6 * Math.max(1, r, rs[0], rs[1], rs[2]));
    for (let i = 0; i < 3; i += 1) {
      const dist = Math.hypot(cx - xs[i]!, cy - ys[i]!);
      const errExt = Math.abs(dist - (r + rs[i]!));
      const errInt = Math.abs(dist - Math.abs(r - rs[i]!));
      if (parsedContact.kind === 'all') {
        if (Math.min(errExt, errInt) > vTol) return false;
      } else if (parsedContact.kind === 'external') {
        if (errExt > vTol) return false;
      } else if (parsedContact.kind === 'internal') {
        if (errInt > vTol) return false;
      } else if (parsedContact.kind === 'enclosing') {
        if (r < rs[i]! - vTol || Math.abs(dist - (r - rs[i]!)) > vTol) return false;
      } else if (parsedContact.kind === 'enclosed') {
        if (r > rs[i]! + vTol || Math.abs(dist - (rs[i]! - r)) > vTol) return false;
      } else if (parsedContact.kind === 'signs') {
        const want = parsedContact.signs[i]!;
        if (want === 1 && errExt > vTol) return false;
        if (want === -1 && errInt > vTol) return false;
      }
    }
    return true;
  };

  if (Math.abs(det) > Math.max(tol, 1e-10) * scaleCoord) {
    // Non-collinear centers
    for (const [s1, s2, s3] of signTriples) {
      const b2 = s1 * rs[0] - s2 * rs[1];
      const b3 = s1 * rs[0] - s3 * rs[2];
      const u0 = (w2 * a32 - w3 * a22) / det;
      const u1 = (-b2 * a32 + b3 * a22) / det;
      const v0 = (a21 * w3 - a31 * w2) / det;
      const v1 = (-a21 * b3 + a31 * b2) / det;

      const tu0 = u0 - xs[0];
      const tv0 = v0 - ys[0];
      const A = u1 * u1 + v1 * v1 - 1;
      const B = tu0 * u1 + tv0 * v1 - s1 * rs[0];
      const C = tu0 * tu0 + tv0 * tv0 - rs[0] * rs[0];

      const rCandidates: number[] = [];
      if (Math.abs(A) <= 1e-11 * Math.max(1, u1 * u1 + v1 * v1)) {
        if (Math.abs(B) > 1e-12 * Math.max(1, rs[0], Math.hypot(tu0, tv0))) {
          rCandidates.push(-C / (2 * B));
        }
      } else {
        const disc = B * B - A * C;
        const dTol = Math.max(tol, 1e-10) * Math.max(1, B * B, Math.abs(A * C));
        if (disc >= -dTol) {
          const sq = Math.sqrt(Math.max(0, disc));
          const q = B >= 0 ? -(B + sq) : -(B - sq);
          if (Math.abs(q) > 1e-14) {
            rCandidates.push(q / A, C / q);
          } else {
            rCandidates.push((-B - sq) / A, (-B + sq) / A);
          }
        }
      }

      for (const r of rCandidates) {
        if (Number.isFinite(r) && r > tol) {
          const cx = u0 + u1 * r;
          const cy = v0 + v1 * r;
          if (matchesContact(cx, cy, r)) {
            rawCandidates.push({ cx, cy, r });
          }
        }
      }
    }
  } else {
    // Collinear centers (e.g. Arbelos / Pappus chain) or concentric circles
    let ex = 0;
    let ey = 0;
    const d12 = Math.hypot(xs[1] - xs[0], ys[1] - ys[0]);
    const d13 = Math.hypot(xs[2] - xs[0], ys[2] - ys[0]);
    if (d12 >= d13 && d12 > tol) {
      ex = (xs[1] - xs[0]) / d12;
      ey = (ys[1] - ys[0]) / d12;
    } else if (d13 > tol) {
      ex = (xs[2] - xs[0]) / d13;
      ey = (ys[2] - ys[0]) / d13;
    } else {
      // All 3 circles are concentric with distinct radii -> 0 tangent circles
      return [];
    }
    const px = -ey;
    const py = ex;
    const xi = [
      0,
      (xs[1] - xs[0]) * ex + (ys[1] - ys[0]) * ey,
      (xs[2] - xs[0]) * ex + (ys[2] - ys[0]) * ey,
    ] as const;

    for (const [s1, s2, s3] of signTriples) {
      const m11 = 2 * (xi[0] - xi[1]);
      const m12 = 2 * (s1 * rs[0] - s2 * rs[1]);
      const rhs1 = xi[0] * xi[0] - rs[0] * rs[0] - (xi[1] * xi[1] - rs[1] * rs[1]);
      const m21 = 2 * (xi[0] - xi[2]);
      const m22 = 2 * (s1 * rs[0] - s3 * rs[2]);
      const rhs2 = xi[0] * xi[0] - rs[0] * rs[0] - (xi[2] * xi[2] - rs[2] * rs[2]);

      const solXiR = solveLinear2x2(m11, m12, rhs1, m21, m22, rhs2);
      if (!solXiR) continue;
      const [xiSol, rSol] = solXiR;
      if (!Number.isFinite(rSol) || rSol <= tol) continue;

      const radSq = (rSol + s1 * rs[0]) * (rSol + s1 * rs[0]) - xiSol * xiSol;
      const radTol = Math.max(tol, 1e-9) * Math.max(1, rSol * rSol, xiSol * xiSol);
      if (radSq < -radTol) continue;
      const eta = Math.sqrt(Math.max(0, radSq));
      const etaChoices = eta <= Math.max(tol, 1e-10 * Math.max(1, rSol)) ? [0] : [-eta, eta];
      for (const etaVal of etaChoices) {
        const cx = xs[0] + xiSol * ex + etaVal * px;
        const cy = ys[0] + xiSol * ey + etaVal * py;
        if (matchesContact(cx, cy, rSol)) {
          rawCandidates.push({ cx, cy, r: rSol });
        }
      }
    }
  }

  // Ensure unused reference silence if needed
  void circles;
  return dedupRawCircles(rawCandidates, tol);
}

export function solveTangentCircleSystemInternal(
  spec: TangentCircleInternalSpec,
  tol: number,
  op: string,
): readonly RawCircleSolution[] {
  switch (spec.kind) {
    case 'ppl':
      return solveTangentPPLRaw(spec.p1, spec.p2, spec.line, tol, op);
    case 'pll':
      return solveTangentPLLRaw(spec.point, spec.line1, spec.line2, tol, op);
    case 'ppc':
      return solveTangentPPCRaw(spec.p1, spec.p2, spec.circle, tol, op);
    case 'llr':
      return solveTangentLLRRaw(spec.line1, spec.line2, spec.radius, tol, op);
    case 'ccc':
      return solveTangentCCCRaw(spec.c1, spec.c2, spec.c3, spec.contact, tol, op);
  }
}

export function resolveTangentProblemKindName(kind: TangentCircleProblemKind): SpecialCircleKind {
  return `tangent-${kind}` as SpecialCircleKind;
}

function solveLinear2x2(
  a1: number,
  b1: number,
  c1: number,
  a2: number,
  b2: number,
  c2: number,
): readonly [number, number] | null {
  const det = a1 * b2 - a2 * b1;
  const scale = Math.max(1, Math.hypot(a1, b1) * Math.hypot(a2, b2));
  if (Math.abs(det) <= EPSILON * scale) return null;
  return [(c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det] as const;
}

function pickMaxAreaTripleCircle(
  pts: readonly (readonly [number, number])[],
  validId: Identifier,
  op: string,
  errorMessage: string,
  reason: string,
  meta?: Readonly<Record<string, unknown>>,
): CircleEntity {
  let bestArea2 = 0;
  let bestIdx: readonly [number, number, number] = [-1, -1, -1];
  let maxLenSq = 1;
  for (let i = 0; i < pts.length; i += 1) {
    const pi = pts[i]!;
    for (let j = i + 1; j < pts.length; j += 1) {
      const pj = pts[j]!;
      const dx1 = pj[0] - pi[0];
      const dy1 = pj[1] - pi[1];
      const l1 = dx1 * dx1 + dy1 * dy1;
      if (l1 > maxLenSq) maxLenSq = l1;
      for (let k = j + 1; k < pts.length; k += 1) {
        const pk = pts[k]!;
        const dx2 = pk[0] - pi[0];
        const dy2 = pk[1] - pi[1];
        const l2 = dx2 * dx2 + dy2 * dy2;
        if (l2 > maxLenSq) maxLenSq = l2;
        const area2 = Math.abs(dx1 * dy2 - dy1 * dx2);
        if (area2 > bestArea2) {
          bestArea2 = area2;
          bestIdx = [i, j, k];
        }
      }
    }
  }
  if (bestIdx[0] < 0 || bestArea2 <= EPSILON * maxLenSq) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, errorMessage, { reason });
  }
  const p1 = pts[bestIdx[0]]!;
  const p2 = pts[bestIdx[1]]!;
  const p3 = pts[bestIdx[2]]!;
  return createCircleFromPoints(
    validId,
    p1,
    p2,
    p3,
    meta !== undefined ? { meta } : undefined,
  );
}

export function createSpecialCircle(
  id: Identifier,
  target: SpecialCircleTarget,
  circleType: SpecialCircleKind,
  options: SpecialCircleOptions = {},
): CircleEntity {
  const op = 'createSpecialCircle';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['vertex', 'ratio', 't', 'lambda', 'solution', 'contact', 'tolerance', 'meta'], op);
  const validId = validateId(id, op);
  const metaOpt = options.meta !== undefined ? { meta: options.meta } : undefined;
  const tol = options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : 1e-9;
  if (tol < 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'tolerance must be >= 0.');
  }

  if (
    circleType === 'tangent-ppl' ||
    circleType === 'tangent-pll' ||
    circleType === 'tangent-ppc' ||
    circleType === 'tangent-llr' ||
    circleType === 'tangent-ccc'
  ) {
    assertPlainObject(target, op);
    const solIndex = options.solution !== undefined ? Math.floor(validateFinite(options.solution, op, 'solution')) : 1;
    if (options.solution !== undefined && (!Number.isInteger(options.solution) || options.solution < 1)) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "solution" must be a positive integer >= 1.');
    }
    let spec: TangentCircleInternalSpec;
    if (circleType === 'tangent-ppl') {
      const tObj = target as {
        readonly p1?: PointInput | undefined;
        readonly p2?: PointInput | undefined;
        readonly points?: readonly [PointInput, PointInput] | undefined;
        readonly line?: LineEntity | undefined;
      };
      const pts = tObj.points ?? (tObj.p1 !== undefined && tObj.p2 !== undefined ? [tObj.p1, tObj.p2] : undefined);
      if (!pts || pts.length !== 2 || tObj.line === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'tangent-ppl requires { p1, p2, line } or { points: [p1, p2], line }.',
        );
      }
      spec = { kind: 'ppl', p1: pts[0], p2: pts[1], line: tObj.line };
    } else if (circleType === 'tangent-pll') {
      const tObj = target as {
        readonly point?: PointInput | undefined;
        readonly line1?: LineEntity | undefined;
        readonly line2?: LineEntity | undefined;
        readonly lines?: readonly [LineEntity, LineEntity] | undefined;
      };
      const lns = tObj.lines ?? (tObj.line1 !== undefined && tObj.line2 !== undefined ? [tObj.line1, tObj.line2] : undefined);
      if (tObj.point === undefined || !lns || lns.length !== 2) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'tangent-pll requires { point, line1, line2 } or { point, lines: [line1, line2] }.',
        );
      }
      spec = { kind: 'pll', point: tObj.point, line1: lns[0], line2: lns[1] };
    } else if (circleType === 'tangent-ppc') {
      const tObj = target as {
        readonly p1?: PointInput | undefined;
        readonly p2?: PointInput | undefined;
        readonly points?: readonly [PointInput, PointInput] | undefined;
        readonly circle?: CircleEntity | undefined;
      };
      const pts = tObj.points ?? (tObj.p1 !== undefined && tObj.p2 !== undefined ? [tObj.p1, tObj.p2] : undefined);
      if (!pts || pts.length !== 2 || tObj.circle === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'tangent-ppc requires { p1, p2, circle } or { points: [p1, p2], circle }.',
        );
      }
      spec = { kind: 'ppc', p1: pts[0], p2: pts[1], circle: tObj.circle };
    } else if (circleType === 'tangent-llr') {
      const tObj = target as {
        readonly line1?: LineEntity | undefined;
        readonly line2?: LineEntity | undefined;
        readonly lines?: readonly [LineEntity, LineEntity] | undefined;
        readonly radius?: number | undefined;
      };
      const lns = tObj.lines ?? (tObj.line1 !== undefined && tObj.line2 !== undefined ? [tObj.line1, tObj.line2] : undefined);
      if (!lns || lns.length !== 2 || tObj.radius === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'tangent-llr requires { line1, line2, radius } or { lines: [line1, line2], radius }.',
        );
      }
      spec = { kind: 'llr', line1: lns[0], line2: lns[1], radius: tObj.radius };
    } else {
      const tObj = target as {
        readonly c1?: CircleEntity | undefined;
        readonly c2?: CircleEntity | undefined;
        readonly c3?: CircleEntity | undefined;
        readonly circles?: readonly [CircleEntity, CircleEntity, CircleEntity] | undefined;
      };
      const cs =
        tObj.circles ??
        (tObj.c1 !== undefined && tObj.c2 !== undefined && tObj.c3 !== undefined
          ? [tObj.c1, tObj.c2, tObj.c3]
          : undefined);
      if (!cs || cs.length !== 3) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'tangent-ccc requires { c1, c2, c3 } or { circles: [c1, c2, c3] }.',
        );
      }
      spec = { kind: 'ccc', c1: cs[0], c2: cs[1], c3: cs[2], contact: options.contact };
    }

    const rawSols = solveTangentCircleSystemInternal(spec, tol, op);
    if (solIndex > rawSols.length) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        rawSols.length === 0
          ? `No real solution exists for ${circleType}.`
          : `Requested solution #${solIndex}, but only ${rawSols.length} solution(s) exist for ${circleType}.`,
        { reason: `${circleType}-no-solution`, available: rawSols.length, requested: solIndex },
      );
    }
    const chosen = rawSols[solIndex - 1]!;
    return createCircle(validId, [chosen.cx, chosen.cy], chosen.r, metaOpt);
  }

  if (circleType === 'apollonius') {
    if (
      !Array.isArray(target) &&
      typeof target === 'object' &&
      target !== null &&
      'kind' in target &&
      target.kind === 'triangle'
    ) {
      const tri = target as TriangleEntity;
      assertNonDegenerateTriangle(tri, op);
      const vertex = validateTriangleVertex(options.vertex ?? 'A', op);
      const [V, P, Q] = resolveTriangleVertexParts(tri, vertex);
      const dVP = Math.hypot(P.x - V.x, P.y - V.y);
      const dVQ = Math.hypot(Q.x - V.x, Q.y - V.y);
      const ratio = options.ratio !== undefined ? validateFinite(options.ratio, op, 'ratio') : dVP / dVQ;
      if (ratio <= 0) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Apollonius ratio must be > 0.', { ratio });
      }
      const k2 = ratio * ratio;
      if (Math.abs(1 - k2) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Apollonius locus with ratio 1 is the perpendicular bisector line, not a circle.',
          { reason: 'apollonius-ratio-one' },
        );
      }
      const denom = 1 - k2;
      const cx = (P.x - k2 * Q.x) / denom;
      const cy = (P.y - k2 * Q.y) / denom;
      const radius = (ratio * Math.hypot(Q.x - P.x, Q.y - P.y)) / Math.abs(denom);
      return createCircle(validId, [cx, cy], radius, metaOpt);
    }

    assertPlainObject(target, op);
    const t = target as { readonly a?: PointInput | undefined; readonly b?: PointInput | undefined; readonly ratio?: number | undefined };
    if (t.a === undefined || t.b === undefined || t.ratio === undefined) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'Apollonius circle requires a TriangleEntity or { a, b, ratio }.',
      );
    }
    const A = coercePoint(t.a, op, 'a');
    const B = coercePoint(t.b, op, 'b');
    const ratio = validateFinite(t.ratio, op, 'ratio');
    if (ratio <= 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Apollonius ratio must be > 0.', { ratio });
    }
    const ab = Math.hypot(B.x - A.x, B.y - A.y);
    if (ab <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Apollonius endpoints A and B cannot coincide.');
    }
    const k2 = ratio * ratio;
    if (Math.abs(1 - k2) <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Apollonius locus with ratio 1 is the perpendicular bisector line, not a circle.',
        { reason: 'apollonius-ratio-one' },
      );
    }
    const denom = 1 - k2;
    const cx = (A.x - k2 * B.x) / denom;
    const cy = (A.y - k2 * B.y) / denom;
    const radius = (ratio * ab) / Math.abs(denom);
    return createCircle(validId, [cx, cy], radius, metaOpt);
  }

  if (circleType === 'orthogonal') {
    assertPlainObject(target, op);
    const t = target as {
      readonly c1?: CircleEntity | undefined;
      readonly c2?: CircleEntity | undefined;
      readonly c3?: CircleEntity | undefined;
      readonly point?: PointInput | undefined;
      readonly p1?: PointInput | undefined;
      readonly p2?: PointInput | undefined;
    };
    validateEntityKind(t.c1, ['circle'], op);
    const c1 = t.c1!;
    const x1 = c1.center.x;
    const y1 = c1.center.y;
    const r1 = c1.radius;

    if (t.c2 !== undefined && t.c3 !== undefined) {
      validateEntityKind(t.c2, ['circle'], op);
      validateEntityKind(t.c3, ['circle'], op);
      const x2 = t.c2.center.x;
      const y2 = t.c2.center.y;
      const r2 = t.c2.radius;
      const x3 = t.c3.center.x;
      const y3 = t.c3.center.y;
      const r3 = t.c3.radius;
      const sol = solveLinear2x2(
        2 * (x2 - x1),
        2 * (y2 - y1),
        x2 * x2 + y2 * y2 - r2 * r2 - (x1 * x1 + y1 * y1 - r1 * r1),
        2 * (x3 - x2),
        2 * (y3 - y2),
        x3 * x3 + y3 * y3 - r3 * r3 - (x2 * x2 + y2 * y2 - r2 * r2),
      );
      if (!sol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Three circles with collinear centers do not determine a unique orthogonal circle.',
          { reason: 'collinear-circle-centers' },
        );
      }
      const pwr = (sol[0] - x1) * (sol[0] - x1) + (sol[1] - y1) * (sol[1] - y1) - r1 * r1;
      if (pwr <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Radical center power is non-positive; no real orthogonal circle exists.',
          { reason: 'non-positive-radical-power', power: pwr },
        );
      }
      return createCircle(validId, [sol[0], sol[1]], Math.sqrt(pwr), metaOpt);
    }

    if (t.c2 !== undefined && t.point !== undefined) {
      validateEntityKind(t.c2, ['circle'], op);
      const P = coercePoint(t.point, op, 'point');
      const x2 = t.c2.center.x;
      const y2 = t.c2.center.y;
      const r2 = t.c2.radius;
      const pSq = P.x * P.x + P.y * P.y;
      const sol = solveLinear2x2(
        2 * (x1 - P.x),
        2 * (y1 - P.y),
        x1 * x1 + y1 * y1 - r1 * r1 - pSq,
        2 * (x2 - P.x),
        2 * (y2 - P.y),
        x2 * x2 + y2 * y2 - r2 * r2 - pSq,
      );
      if (!sol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Cannot determine a unique orthogonal circle through the given point.',
          { reason: 'degenerate-orthogonal-circle' },
        );
      }
      const radius = Math.hypot(sol[0] - P.x, sol[1] - P.y);
      if (radius <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Orthogonal circle radius degenerates to zero at a shared intersection point.',
          { reason: 'zero-radius-orthogonal-circle' },
        );
      }
      return createCircle(validId, [sol[0], sol[1]], radius, metaOpt);
    }

    if (t.p1 !== undefined && t.p2 !== undefined) {
      const P = coercePoint(t.p1, op, 'p1');
      const Q = coercePoint(t.p2, op, 'p2');
      const pSq = P.x * P.x + P.y * P.y;
      const qSq = Q.x * Q.x + Q.y * Q.y;
      const sol = solveLinear2x2(
        2 * (Q.x - P.x),
        2 * (Q.y - P.y),
        qSq - pSq,
        2 * (x1 - P.x),
        2 * (y1 - P.y),
        x1 * x1 + y1 * y1 - r1 * r1 - pSq,
      );
      if (!sol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Cannot determine a unique orthogonal circle through p1 and p2.',
          { reason: 'degenerate-orthogonal-circle' },
        );
      }
      const radius = Math.hypot(sol[0] - P.x, sol[1] - P.y);
      if (radius <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Orthogonal circle radius degenerates to zero.',
          { reason: 'zero-radius-orthogonal-circle' },
        );
      }
      return createCircle(validId, [sol[0], sol[1]], radius, metaOpt);
    }

    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'Orthogonal circle requires { c1, c2, c3 }, { c1, c2, point }, or { c1, p1, p2 }.',
    );
  }

  if (circleType === 'coaxial') {
    assertPlainObject(target, op);
    const t = target as {
      readonly c1?: CircleEntity | undefined;
      readonly c2?: CircleEntity | undefined;
      readonly circles?: readonly [CircleEntity, CircleEntity] | undefined;
      readonly t?: number | undefined;
      readonly lambda?: number | undefined;
      readonly point?: PointInput | undefined;
    };
    const cs =
      t.circles ??
      (t.c1 !== undefined && t.c2 !== undefined ? ([t.c1, t.c2] as const) : undefined);
    if (!cs || cs.length !== 2) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'Coaxial circle requires { c1, c2 } or { circles: [c1, c2] }.',
      );
    }
    const [c1, c2] = cs;
    assert2DCircleEntity(c1, op);
    assert2DCircleEntity(c2, op);
    const x1 = c1.center.x;
    const y1 = c1.center.y;
    const r1 = c1.radius;
    const x2 = c2.center.x;
    const y2 = c2.center.y;
    const r2 = c2.radius;
    const C1 = x1 * x1 + y1 * y1 - r1 * r1;
    const C2 = x2 * x2 + y2 * y2 - r2 * r2;

    let tParam: number;
    if (t.point !== undefined) {
      const P = coercePoint(t.point, op, 'point');
      assert2DPointEntity(P, op, 'point');
      const s1 = P.x * P.x + P.y * P.y - 2 * x1 * P.x - 2 * y1 * P.y + C1;
      const s2 = P.x * P.x + P.y * P.y - 2 * x2 * P.x - 2 * y2 * P.y + C2;
      const denom = s1 - s2;
      if (Math.abs(denom) <= Math.max(tol, 1e-10 * Math.max(1, Math.abs(s1), Math.abs(s2)))) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point lies on the radical axis of c1 and c2; no finite coaxial circle passes through it.',
          { reason: 'point-on-radical-axis' },
        );
      }
      tParam = s1 / denom;
    } else if (options.lambda !== undefined || t.lambda !== undefined) {
      const lam = validateFinite(options.lambda ?? t.lambda, op, 'lambda');
      if (Math.abs(1 + lam) <= Math.max(tol, 1e-12)) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'lambda = -1 yields the radical axis line rather than a coaxial circle.',
          { reason: 'coaxial-radical-axis' },
        );
      }
      tParam = lam / (1 + lam);
    } else if (options.t !== undefined || t.t !== undefined) {
      tParam = validateFinite(options.t ?? t.t, op, 't');
    } else {
      tParam = 0.5;
    }

    const cx = (1 - tParam) * x1 + tParam * x2;
    const cy = (1 - tParam) * y1 + tParam * y2;
    const Cmix = (1 - tParam) * C1 + tParam * C2;
    const rSq = cx * cx + cy * cy - Cmix;
    if (rSq <= tol * tol) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Coaxial pencil member degenerates to a point or imaginary circle.',
        { reason: 'imaginary-coaxial-circle', radiusSquared: rSq },
      );
    }
    return createCircle(validId, [cx, cy], Math.sqrt(rSq), metaOpt);
  }

  let triangle: TriangleEntity;
  let targetPoint: PointEntity | undefined;
  if (circleType === 'hagge' || circleType === 'pedal' || circleType === 'terquem-circle') {
    assertPlainObject(target, op);
    const t = target as { readonly triangle?: TriangleEntity | undefined; readonly point?: PointInput | undefined };
    validateEntityKind(t.triangle, ['triangle'], op);
    if (t.point === undefined) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, `${circleType} circle requires { triangle, point }.`);
    }
    triangle = t.triangle!;
    targetPoint = coercePoint(t.point, op, 'point');
  } else {
    validateEntityKind(target, ['triangle'], op);
    triangle = target as TriangleEntity;
  }

  const [A, B, C] = triangle.vertices;
  const [a, b, c] = triangleSides(triangle);
  const s = (a + b + c) / 2;
  const areaSq = s * (s - a) * (s - b) * (s - c);
  if (areaSq <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle has no special circle.');
  }
  const area = Math.sqrt(areaSq);

  switch (circleType) {
    case 'circumcircle': {
      const O = circumcenterPoint(`${validId}_center`, triangle, op);
      const R = Math.hypot(A.x - O.x, A.y - O.y);
      return createCircle(validId, O, R, metaOpt);
    }
    case 'incircle': {
      const I = createTriangleCenter(`${validId}_center`, triangle, 'incenter');
      const r = area / s;
      return createCircle(validId, I, r, metaOpt);
    }
    case 'nine-point': {
      const N = createTriangleCenter(`${validId}_center`, triangle, 'nine-point');
      const O = circumcenterPoint(`${validId}_O`, triangle, op);
      const R = Math.hypot(A.x - O.x, A.y - O.y);
      return createCircle(validId, N, R / 2, metaOpt);
    }
    case 'excircle': {
      const v = options.vertex ?? 'A';
      if (v === 'A') {
        const center = barycentricPoint(`${validId}_center`, triangle, -a, b, c, op);
        return createCircle(validId, center, area / (s - a), metaOpt);
      }
      if (v === 'B') {
        const center = barycentricPoint(`${validId}_center`, triangle, a, -b, c, op);
        return createCircle(validId, center, area / (s - b), metaOpt);
      }
      if (v === 'C') {
        const center = barycentricPoint(`${validId}_center`, triangle, a, b, -c, op);
        return createCircle(validId, center, area / (s - c), metaOpt);
      }
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `Invalid excircle vertex "${String(v)}".`);
    }
    case 'mixtilinear':
    case 'mixtilinear-excircle': {
      const v = validateTriangleVertex(options.vertex ?? 'A', op);
      const isEx = circleType === 'mixtilinear-excircle';
      let V: PointEntity;
      let scale: number;
      let baseR: number;
      let baseCenter: PointEntity;
      if (v === 'A') {
        V = A;
        scale = (b * c) / (s * (s - a));
        baseR = isEx ? area / (s - a) : area / s;
        baseCenter = barycentricPoint(`${validId}_base`, triangle, isEx ? -a : a, b, c, op);
      } else if (v === 'B') {
        V = B;
        scale = (c * a) / (s * (s - b));
        baseR = isEx ? area / (s - b) : area / s;
        baseCenter = barycentricPoint(`${validId}_base`, triangle, a, isEx ? -b : b, c, op);
      } else {
        V = C;
        scale = (a * b) / (s * (s - c));
        baseR = isEx ? area / (s - c) : area / s;
        baseCenter = barycentricPoint(`${validId}_base`, triangle, a, b, isEx ? -c : c, op);
      }
      const center = makePoint(
        `${validId}_center`,
        V.x + scale * (baseCenter.x - V.x),
        V.y + scale * (baseCenter.y - V.y),
        undefined,
        undefined,
        op,
      );
      return createCircle(validId, center, baseR * scale, metaOpt);
    }
    case 'spieker': {
      const Sp = createTriangleCenter(`${validId}_center`, triangle, 'spieker');
      const r = area / (2 * s);
      return createCircle(validId, Sp, r, metaOpt);
    }
    case 'fuhrmann': {
      const H = createTriangleCenter(`${validId}_H`, triangle, 'orthocenter');
      const Na = createTriangleCenter(`${validId}_Na`, triangle, 'nagel');
      const dist = Math.hypot(Na.x - H.x, Na.y - H.y);
      if (dist <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Equilateral triangle has a degenerate point Fuhrmann circle (H = Na).',
          { reason: 'equilateral-fuhrmann-circle' },
        );
      }
      return createCircle(validId, [(H.x + Na.x) / 2, (H.y + Na.y) / 2], dist / 2, metaOpt);
    }
    case 'brocard': {
      const O = circumcenterPoint(`${validId}_O`, triangle, op);
      const K = createTriangleCenter(`${validId}_K`, triangle, 'symmedian');
      const dist = Math.hypot(K.x - O.x, K.y - O.y);
      if (dist <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Equilateral triangle has a degenerate point Brocard circle (O = K).',
          { reason: 'equilateral-brocard-circle' },
        );
      }
      return createCircle(validId, [(O.x + K.x) / 2, (O.y + K.y) / 2], dist / 2, metaOpt);
    }
    case 'first-lemoine': {
      const O = circumcenterPoint(`${validId}_O`, triangle, op);
      const K = createTriangleCenter(`${validId}_K`, triangle, 'symmedian');
      const R = Math.hypot(A.x - O.x, A.y - O.y);
      const tanOmega = (4 * area) / (a * a + b * b + c * c);
      const radius = (R / 2) * Math.sqrt(1 + tanOmega * tanOmega);
      return createCircle(validId, [(O.x + K.x) / 2, (O.y + K.y) / 2], radius, metaOpt);
    }
    case 'second-lemoine': {
      const O = circumcenterPoint(`${validId}_O`, triangle, op);
      const K = createTriangleCenter(`${validId}_K`, triangle, 'symmedian');
      const R = Math.hypot(A.x - O.x, A.y - O.y);
      const tanOmega = (4 * area) / (a * a + b * b + c * c);
      return createCircle(validId, K, R * tanOmega, metaOpt);
    }
    case 'tucker': {
      const tVal = options.t !== undefined ? validateFinite(options.t, op, 't') : 0.5;
      const O = circumcenterPoint(`${validId}_O`, triangle, op);
      const K = createTriangleCenter(`${validId}_K`, triangle, 'symmedian');
      const R = Math.hypot(A.x - O.x, A.y - O.y);
      const tanOmega = (4 * area) / (a * a + b * b + c * c);
      const u = (1 + tVal) / 2;
      const v = (1 - tVal) / 2;
      const cx = u * O.x + v * K.x;
      const cy = u * O.y + v * K.y;
      const radius = R * Math.sqrt(u * u + v * v * tanOmega * tanOmega);
      if (radius <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Tucker circle degenerated to a point.');
      }
      return createCircle(validId, [cx, cy], radius, metaOpt);
    }
    case 'taylor': {
      const lineBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
      const lineCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
      const lineAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);
      const [hax, hay] = projectPointOnLine2D(A, lineBC);
      const [hbx, hby] = projectPointOnLine2D(B, lineCA);
      const [hcx, hcy] = projectPointOnLine2D(C, lineAB);
      const Ha = makePoint(`${validId}_Ha`, hax, hay, undefined, undefined, op);
      const Hb = makePoint(`${validId}_Hb`, hbx, hby, undefined, undefined, op);
      const Hc = makePoint(`${validId}_Hc`, hcx, hcy, undefined, undefined, op);
      const pts: readonly (readonly [number, number])[] = [
        projectPointOnLine2D(Ha, lineCA),
        projectPointOnLine2D(Ha, lineAB),
        projectPointOnLine2D(Hb, lineBC),
        projectPointOnLine2D(Hb, lineAB),
        projectPointOnLine2D(Hc, lineBC),
        projectPointOnLine2D(Hc, lineCA),
      ];
      return pickMaxAreaTripleCircle(
        pts,
        validId,
        op,
        'Degenerate Taylor circle configuration.',
        'degenerate-taylor-circle',
        options.meta,
      );
    }
    case 'adams': {
      const I = createTriangleCenter(`${validId}_center`, triangle, 'incenter');
      const Ge = createTriangleCenter(`${validId}_Ge`, triangle, 'gergonne');
      const Tb = barycentricPoint(`${validId}_Tb`, triangle, s - c, 0, s - a, op);
      const Tc = barycentricPoint(`${validId}_Tc`, triangle, s - b, s - a, 0, op);
      const lTbTc = makeLineFromPoints(`${validId}_TbTc`, Tb, Tc, undefined, undefined, op);
      const lAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);
      const lPar = makeLineFromPoints(
        `${validId}_par`,
        Ge,
        makePoint(`${validId}_parD`, Ge.x - lTbTc.b, Ge.y + lTbTc.a, undefined, undefined, op),
        undefined,
        undefined,
        op,
      );
      const hit = intersect2DLinesPair(lPar, lAB);
      if (!hit) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Failed to construct Adams circle.');
      }
      const radius = Math.hypot(hit[0] - I.x, hit[1] - I.y);
      return createCircle(validId, I, radius, metaOpt);
    }
    case 'hagge': {
      const P = targetPoint!;
      const O = circumcenterPoint(`${validId}_O`, triangle, op);
      const H = createTriangleCenter(`${validId}_H`, triangle, 'orthocenter');
      const lineBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
      const lineCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
      const lineAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);

      const secondIntersectionReflected = (V: PointEntity, sideLine: LineEntity): readonly [number, number] => {
        const dx = P.x - V.x;
        const dy = P.y - V.y;
        const len = Math.hypot(dx, dy);
        if (len <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Point P cannot coincide with a triangle vertex for Hagge circle.',
            { reason: 'point-at-vertex' },
          );
        }
        const ux = dx / len;
        const uy = dy / len;
        const t = -2 * ((V.x - O.x) * ux + (V.y - O.y) * uy);
        const vp = makePoint(`${validId}_vp`, V.x + t * ux, V.y + t * uy, undefined, undefined, op);
        const proj = projectPointOnLine2D(vp, sideLine);
        return [2 * proj[0] - vp.x, 2 * proj[1] - vp.y] as const;
      };

      const pts: readonly (readonly [number, number])[] = [
        [H.x, H.y],
        secondIntersectionReflected(A, lineBC),
        secondIntersectionReflected(B, lineCA),
        secondIntersectionReflected(C, lineAB),
      ];
      return pickMaxAreaTripleCircle(
        pts,
        validId,
        op,
        'Point lies on circumcircle, sideline, or orthocenter; Hagge circle is degenerate.',
        'degenerate-hagge-circle',
        options.meta,
      );
    }
    case 'pedal': {
      const P = targetPoint!;
      const lineBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
      const lineCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
      const lineAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);
      const pts: readonly (readonly [number, number])[] = [
        projectPointOnLine2D(P, lineBC),
        projectPointOnLine2D(P, lineCA),
        projectPointOnLine2D(P, lineAB),
      ];
      return pickMaxAreaTripleCircle(
        pts,
        validId,
        op,
        'Pedal projections are collinear (point lies on circumcircle) or degenerate.',
        'collinear-pedal-triangle',
        options.meta,
      );
    }
    case 'terquem-circle': {
      const P = targetPoint!;
      const [D, E, F] = computeCevianFeetPoints(validId, triangle, P, op);
      return createCircleFromPoints(validId, D, E, F, metaOpt);
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported special circle type "${String(circleType)}".`,
      );
  }
}

export type TheoremLineTarget =
  | TriangleEntity
  | { readonly triangle: TriangleEntity; readonly vertex?: TriangleVertexKind | undefined }
  | { readonly triangle: TriangleEntity; readonly point: PointInput }
  | {
      readonly triangle: TriangleEntity;
      readonly line?: LineEntity | undefined;
      readonly angle?: number | undefined;
      readonly vertex?: TriangleVertexKind | undefined;
    }
  | {
      readonly line: LineEntity;
      readonly points: readonly [PointInput, PointInput, PointInput];
      readonly vertex?: TriangleVertexKind | undefined;
    }
  | {
      readonly line: LineEntity;
      readonly a: PointInput;
      readonly b: PointInput;
      readonly c: PointInput;
      readonly vertex?: TriangleVertexKind | undefined;
    }
  | { readonly circle: CircleEntity; readonly point: PointInput }
  | { readonly conic: ConicEntity; readonly point: PointInput }
  | { readonly target: CircleEntity | ConicEntity; readonly point: PointInput }
  | {
      readonly circle?: CircleEntity | undefined;
      readonly mid?: PointInput | undefined;
      readonly point?: PointInput | undefined;
      readonly chord?: LineEntity | undefined;
      readonly line?: LineEntity | undefined;
      readonly lines?: readonly [LineEntity, LineEntity] | undefined;
      readonly l1?: LineEntity | undefined;
      readonly l2?: LineEntity | undefined;
    }
  | { readonly c1: CircleEntity; readonly c2: CircleEntity }
  | { readonly c1: CircleEntity; readonly c2: CircleEntity; readonly c3: CircleEntity }
  | { readonly p1: PointInput; readonly p2: PointInput; readonly p3: PointInput; readonly p4: PointInput }
  | { readonly quad: readonly [PointInput, PointInput, PointInput, PointInput] }
  | { readonly lines: readonly [LineEntity, LineEntity, LineEntity, LineEntity] }
  | { readonly lines: readonly [LineEntity, LineEntity] }
  | { readonly line1: LineEntity; readonly line2: LineEntity }
  | { readonly l1: LineEntity; readonly l2: LineEntity }
  | { readonly points: readonly [PointInput, PointInput, PointInput, PointInput, PointInput, PointInput] }
  | { readonly line1: readonly [PointInput, PointInput, PointInput]; readonly line2: readonly [PointInput, PointInput, PointInput] }
  | { readonly t1: TriangleEntity; readonly t2: TriangleEntity };

export interface TheoremLineOptions extends BaseOpts {
  readonly segment?: boolean | undefined;
  readonly vertex?: TriangleVertexKind | undefined;
  readonly tolerance?: number | undefined;
}

function solveConicChordOfContactPair(
  P: PointEntity,
  conic: ConicEntity,
  tol: number,
  op: string,
): readonly [readonly [number, number], readonly [number, number]] {
  const cx0 = conic.center.x;
  const cy0 = conic.center.y;
  let kind: 'ellipse' | 'hyperbola' | 'parabola';
  let cx = cx0;
  let cy = cy0;
  let angle = conic.rotation ?? 0;
  let a = conic.semiMajor;
  let b = conic.semiMinor;
  let f = conic.focalLength;

  if (conic.conicType === 'general' || (a === undefined && f === undefined)) {
    if (!conic.coefficients) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Conic lacks canonical geometry or coefficients.');
    }
    const dec = summarizeQuadraticConic(conic.coefficients, op);
    kind = dec.conicType;
    cx = dec.centerX;
    cy = dec.centerY;
    angle = dec.rotation;
    a = dec.semiMajor;
    b = dec.semiMinor;
    f = dec.focalLength;
  } else {
    kind = conic.conicType as 'ellipse' | 'hyperbola' | 'parabola';
  }

  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dx = P.x - cx;
  const dy = P.y - cy;
  const u0 = dx * cos + dy * sin;
  const v0 = -dx * sin + dy * cos;
  const toWorld = (lu: number, lv: number): readonly [number, number] => [
    cx + lu * cos - lv * sin,
    cy + lu * sin + lv * cos,
  ];

  if (kind === 'ellipse' && a !== undefined && b !== undefined) {
    const tu0 = u0 / a;
    const tv0 = v0 / b;
    const rho2 = tu0 * tu0 + tv0 * tv0;
    const tolNorm = tol / Math.min(a, b);
    if (rho2 <= 1 + tolNorm) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Point must lie strictly outside the ellipse to form a chord of contact.',
        { reason: 'no-chord-of-contact' },
      );
    }
    const s = Math.sqrt(Math.max(0, rho2 - 1));
    const tu1 = (tu0 - s * tv0) / rho2;
    const tv1 = (tv0 + s * tu0) / rho2;
    const tu2 = (tu0 + s * tv0) / rho2;
    const tv2 = (tv0 - s * tu0) / rho2;
    return [toWorld(a * tu1, b * tv1), toWorld(a * tu2, b * tv2)];
  }

  if (kind === 'hyperbola' && a !== undefined && b !== undefined) {
    const tu0 = u0 / a;
    const tv0 = v0 / b;
    const D = tu0 * tu0 - tv0 * tv0;
    const tolNorm = tol / Math.min(a, b);
    if (Math.hypot(tu0, tv0) <= tolNorm || D >= 1 - tolNorm || Math.abs(D) <= tolNorm) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Point does not admit two distinct finite tangent touchpoints on the hyperbola.',
        { reason: 'no-chord-of-contact' },
      );
    }
    if (Math.abs(tu0) >= Math.abs(tv0)) {
      const disc = Math.abs(tu0) * Math.sqrt(Math.max(0, 1 - D));
      const tv1 = (tv0 - disc) / D;
      const tv2 = (tv0 + disc) / D;
      return [
        toWorld(a * ((1 + tv0 * tv1) / tu0), b * tv1),
        toWorld(a * ((1 + tv0 * tv2) / tu0), b * tv2),
      ];
    }
    const disc = Math.abs(tv0) * Math.sqrt(Math.max(0, 1 - D));
    const tu1 = (tu0 - disc) / D;
    const tu2 = (tu0 + disc) / D;
    return [
      toWorld(a * tu1, b * ((tu0 * tu1 - 1) / tv0)),
      toWorld(a * tu2, b * ((tu0 * tu2 - 1) / tv0)),
    ];
  }

  if (kind === 'parabola' && f !== undefined && Math.abs(f) > EPSILON) {
    const disc = v0 * v0 - 4 * f * u0;
    const scale = Math.max(1, Math.abs(f));
    if (disc <= tol * scale) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Point must lie strictly outside the parabola to form a chord of contact.',
        { reason: 'no-chord-of-contact' },
      );
    }
    const s = Math.sqrt(disc);
    const v1 = v0 - s;
    const v2 = v0 + s;
    return [
      toWorld((v1 * v1) / (4 * f), v1),
      toWorld((v2 * v2) / (4 * f), v2),
    ];
  }

  throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Unsupported conic parameters for chord of contact.');
}

function intersectLineCirclePair2D(
  line: LineEntity,
  circle: CircleEntity,
  tol: number,
): readonly (readonly [number, number])[] {
  const norm = Math.hypot(line.a, line.b);
  if (norm <= EPSILON) return [];
  const na = line.a / norm;
  const nb = line.b / norm;
  const nc = line.c / norm;
  const cx = circle.center.x;
  const cy = circle.center.y;
  const r = circle.radius;
  const dSigned = na * cx + nb * cy + nc;
  const d = Math.abs(dSigned);
  if (d > r + tol) return [];
  const hx = cx - na * dSigned;
  const hy = cy - nb * dSigned;
  if (Math.abs(d - r) <= tol) return [[hx, hy]];
  const t = Math.sqrt(Math.max(0, r * r - d * d));
  return [
    [hx - nb * t, hy + na * t],
    [hx + nb * t, hy - na * t],
  ];
}

function pickFarthestPairPoints(
  pts: readonly (readonly [number, number])[],
  validId: Identifier,
  op: string,
  errorMessage: string,
  reason: string,
): readonly [PointEntity, PointEntity] {
  let bestDist = 0;
  let bestI = -1;
  let bestJ = -1;
  for (let i = 0; i < pts.length; i += 1) {
    for (let j = i + 1; j < pts.length; j += 1) {
      const pi = pts[i]!;
      const pj = pts[j]!;
      const d = Math.hypot(pj[0] - pi[0], pj[1] - pi[1]);
      if (d > bestDist) {
        bestDist = d;
        bestI = i;
        bestJ = j;
      }
    }
  }
  if (bestI < 0 || bestJ < 0 || bestDist <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, errorMessage, { reason });
  }
  const p1 = makePoint(`${validId}_p1`, pts[bestI]![0], pts[bestI]![1], undefined, undefined, op);
  const p2 = makePoint(`${validId}_p2`, pts[bestJ]![0], pts[bestJ]![1], undefined, undefined, op);
  return [p1, p2] as const;
}

export function createTheoremLine(
  id: Identifier,
  target: TheoremLineTarget,
  lineType: TheoremLineKind,
  options: TheoremLineOptions = {},
): LineEntity {
  const op = 'createTheoremLine';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['segment', 'vertex', 'tolerance', 'meta'], op);
  if (options.segment !== undefined && typeof options.segment !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "segment" must be a boolean.');
  }
  if (options.vertex !== undefined) {
    validateTriangleVertex(options.vertex, op);
  }
  const tol = options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : 1e-9;
  if (tol <= 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "tolerance" must be > 0.');
  }
  const validId = validateId(id, op);

  switch (lineType) {
    case 'euler': {
      validateEntityKind(target, ['triangle'], op);
      const tri = target as TriangleEntity;
      const O = circumcenterPoint(`${validId}_O`, tri, op);
      const G = createTriangleCenter(`${validId}_G`, tri, 'centroid');
      if (Math.hypot(O.x - G.x, O.y - G.y) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Equilateral triangle has an indeterminate Euler line (O = G = H).',
          { reason: 'equilateral-euler-line' },
        );
      }
      return makeLineFromPoints(validId, O, G, undefined, options.meta, op);
    }
    case 'simson': {
      assertPlainObject(target, op);
      const t = target as { readonly triangle: TriangleEntity; readonly point: PointInput };
      validateEntityKind(t.triangle, ['triangle'], op);
      const P = coercePoint(t.point, op, 'point');
      const [A, B, C] = t.triangle.vertices;
      const lineBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
      const lineCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
      const proj1 = projectPointOnLine2D(P, lineBC);
      const proj2 = projectPointOnLine2D(P, lineCA);
      const p1 = makePoint(`${validId}_p1`, proj1[0], proj1[1], undefined, undefined, op);
      const p2 = makePoint(`${validId}_p2`, proj2[0], proj2[1], undefined, undefined, op);
      if (Math.hypot(p2.x - p1.x, p2.y - p1.y) <= EPSILON) {
        const lineAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);
        const proj3 = projectPointOnLine2D(P, lineAB);
        const p3 = makePoint(`${validId}_p3`, proj3[0], proj3[1], undefined, undefined, op);
        return makeLineFromPoints(validId, p1, p3, undefined, options.meta, op);
      }
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'steiner': {
      assertPlainObject(target, op);
      const t = target as { readonly triangle: TriangleEntity; readonly point: PointInput };
      validateEntityKind(t.triangle, ['triangle'], op);
      assertNonDegenerateTriangle(t.triangle, op);
      const P = coercePoint(t.point, op, 'point');
      const [A, B, C] = t.triangle.vertices;
      const lineBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
      const lineCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
      const lineAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);
      const proj1 = projectPointOnLine2D(P, lineBC);
      const proj2 = projectPointOnLine2D(P, lineCA);
      const proj3 = projectPointOnLine2D(P, lineAB);
      const [p1, p2] = pickFarthestPairPoints(
        [
          [2 * proj1[0] - P.x, 2 * proj1[1] - P.y],
          [2 * proj2[0] - P.x, 2 * proj2[1] - P.y],
          [2 * proj3[0] - P.x, 2 * proj3[1] - P.y],
        ],
        validId,
        op,
        'Steiner line reflections coincide; cannot determine a unique line.',
        'degenerate-steiner-line',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'polar': {
      assertPlainObject(target, op);
      const t = target as {
        readonly circle?: CircleEntity | undefined;
        readonly conic?: ConicEntity | undefined;
        readonly target?: CircleEntity | ConicEntity | undefined;
        readonly point: PointInput;
      };
      const geoTarget = t.circle ?? t.conic ?? t.target;
      if (geoTarget === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'polar requires { circle | conic, point }.');
      }
      validateEntityKind(geoTarget, ['circle', 'conic'], op);
      const P = coercePoint(t.point, op, 'point');
      if (geoTarget.kind === 'conic') {
        const [A, B, C, D, E, F] = conicToCoefficients(geoTarget, op);
        const a = A * P.x + (B / 2) * P.y + D / 2;
        const b = (B / 2) * P.x + C * P.y + E / 2;
        const c = (D / 2) * P.x + (E / 2) * P.y + F;
        if (Math.hypot(a, b) <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Polar of conic center is the line at infinity.',
            { reason: 'polar-of-center' },
          );
        }
        return makeLineFromCoeffs(validId, a, b, c, options.meta, op);
      }
      const cx = geoTarget.center.x;
      const cy = geoTarget.center.y;
      const r = geoTarget.radius;
      const a = P.x - cx;
      const b = P.y - cy;
      if (Math.hypot(a, b) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Polar of circle center is the line at infinity.',
          { reason: 'polar-of-center' },
        );
      }
      const c = -(a * cx + b * cy + r * r);
      return makeLineFromCoeffs(validId, a, b, c, options.meta, op);
    }
    case 'radical-axis': {
      assertPlainObject(target, op);
      const t = target as { readonly c1: CircleEntity; readonly c2: CircleEntity };
      validateEntityKind(t.c1, ['circle'], op);
      validateEntityKind(t.c2, ['circle'], op);
      const x1 = t.c1.center.x;
      const y1 = t.c1.center.y;
      const r1 = t.c1.radius;
      const x2 = t.c2.center.x;
      const y2 = t.c2.center.y;
      const r2 = t.c2.radius;
      const a = 2 * (x2 - x1);
      const b = 2 * (y2 - y1);
      const c = x1 * x1 - x2 * x2 + y1 * y1 - y2 * y2 - (r1 * r1 - r2 * r2);
      if (Math.hypot(a, b) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Concentric circles do not have a finite radical axis.',
          { reason: 'concentric-circles' },
        );
      }
      return makeLineFromCoeffs(validId, a, b, c, options.meta, op);
    }
    case 'newton': {
      assertPlainObject(target, op);
      const t = target as {
        readonly p1?: PointInput | undefined;
        readonly p2?: PointInput | undefined;
        readonly p3?: PointInput | undefined;
        readonly p4?: PointInput | undefined;
        readonly quad?: readonly [PointInput, PointInput, PointInput, PointInput] | undefined;
        readonly lines?: readonly [LineEntity, LineEntity, LineEntity, LineEntity] | undefined;
      };
      const mids: (readonly [number, number])[] = [];
      if (t.lines !== undefined) {
        if (!Array.isArray(t.lines) || t.lines.length !== 4) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'lines must be a 4-tuple of LineEntity.');
        }
        for (const l of t.lines) validateEntityKind(l, ['line'], op);
        const [l1, l2, l3, l4] = t.lines;
        const pairs: readonly [readonly [LineEntity, LineEntity], readonly [LineEntity, LineEntity]][] = [
          [[l1, l2], [l3, l4]],
          [[l1, l3], [l2, l4]],
          [[l1, l4], [l2, l3]],
        ];
        for (const [pairA, pairB] of pairs) {
          const va = intersect2DLinesPair(pairA[0], pairA[1]);
          const vb = intersect2DLinesPair(pairB[0], pairB[1]);
          if (va && vb) {
            mids.push([(va[0] + vb[0]) / 2, (va[1] + vb[1]) / 2]);
          }
        }
      } else {
        const raw =
          t.quad !== undefined
            ? (() => {
                if (!Array.isArray(t.quad) || t.quad.length !== 4) {
                  throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'quad must be a 4-tuple of points.');
                }
                return t.quad;
              })()
            : t.p1 !== undefined && t.p2 !== undefined && t.p3 !== undefined && t.p4 !== undefined
              ? ([t.p1, t.p2, t.p3, t.p4] as const)
              : null;
        if (!raw) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.MISSING_FIELD,
            op,
            'Newton line requires quad, (p1, p2, p3, p4), or 4 lines.',
          );
        }
        const A = coercePoint(raw[0], op, 'p1');
        const B = coercePoint(raw[1], op, 'p2');
        const C = coercePoint(raw[2], op, 'p3');
        const D = coercePoint(raw[3], op, 'p4');
        mids.push([(A.x + C.x) / 2, (A.y + C.y) / 2]);
        mids.push([(B.x + D.x) / 2, (B.y + D.y) / 2]);
      }
      const [p1, p2] = pickFarthestPairPoints(
        mids,
        validId,
        op,
        'Quadrilateral diagonal midpoints coincide (parallelogram has no unique Newton-Gauss line).',
        'degenerate-newton-line',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'pascal': {
      assertPlainObject(target, op);
      const t = target as {
        readonly points?: readonly [PointInput, PointInput, PointInput, PointInput, PointInput, PointInput] | undefined;
      };
      if (!Array.isArray(t.points) || t.points.length !== 6) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Pascal line requires exactly 6 points.');
      }
      const A = coercePoint(t.points[0], op, 'points[0]');
      const B = coercePoint(t.points[1], op, 'points[1]');
      const C = coercePoint(t.points[2], op, 'points[2]');
      const D = coercePoint(t.points[3], op, 'points[3]');
      const E = coercePoint(t.points[4], op, 'points[4]');
      const F = coercePoint(t.points[5], op, 'points[5]');
      const lAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);
      const lBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
      const lCD = makeLineFromPoints(`${validId}_CD`, C, D, undefined, undefined, op);
      const lDE = makeLineFromPoints(`${validId}_DE`, D, E, undefined, undefined, op);
      const lEF = makeLineFromPoints(`${validId}_EF`, E, F, undefined, undefined, op);
      const lFA = makeLineFromPoints(`${validId}_FA`, F, A, undefined, undefined, op);
      const pts: (readonly [number, number])[] = [];
      const p = intersect2DLinesPair(lAB, lDE);
      const q = intersect2DLinesPair(lBC, lEF);
      const r = intersect2DLinesPair(lCD, lFA);
      if (p) pts.push(p);
      if (q) pts.push(q);
      if (r) pts.push(r);
      const [p1, p2] = pickFarthestPairPoints(
        pts,
        validId,
        op,
        'Pascal intersection points are at infinity or coincident.',
        'degenerate-pascal-line',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'pappus': {
      assertPlainObject(target, op);
      const t = target as {
        readonly line1?: readonly [PointInput, PointInput, PointInput] | undefined;
        readonly line2?: readonly [PointInput, PointInput, PointInput] | undefined;
      };
      if (!Array.isArray(t.line1) || t.line1.length !== 3 || !Array.isArray(t.line2) || t.line2.length !== 3) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'Pappus line requires line1 and line2 each having 3 points.',
        );
      }
      const A = coercePoint(t.line1[0], op, 'line1[0]');
      const B = coercePoint(t.line1[1], op, 'line1[1]');
      const C = coercePoint(t.line1[2], op, 'line1[2]');
      const Ap = coercePoint(t.line2[0], op, 'line2[0]');
      const Bp = coercePoint(t.line2[1], op, 'line2[1]');
      const Cp = coercePoint(t.line2[2], op, 'line2[2]');
      const p = intersect2DLinesPair(
        makeLineFromPoints(`${validId}_ABp`, A, Bp, undefined, undefined, op),
        makeLineFromPoints(`${validId}_ApB`, Ap, B, undefined, undefined, op),
      );
      const q = intersect2DLinesPair(
        makeLineFromPoints(`${validId}_ACp`, A, Cp, undefined, undefined, op),
        makeLineFromPoints(`${validId}_ApC`, Ap, C, undefined, undefined, op),
      );
      const r = intersect2DLinesPair(
        makeLineFromPoints(`${validId}_BCp`, B, Cp, undefined, undefined, op),
        makeLineFromPoints(`${validId}_BpC`, Bp, C, undefined, undefined, op),
      );
      const pts: (readonly [number, number])[] = [];
      if (p) pts.push(p);
      if (q) pts.push(q);
      if (r) pts.push(r);
      const [p1, p2] = pickFarthestPairPoints(
        pts,
        validId,
        op,
        'Pappus intersection points are at infinity or coincident.',
        'degenerate-pappus-line',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'desargues': {
      assertPlainObject(target, op);
      const t = target as { readonly t1: TriangleEntity; readonly t2: TriangleEntity };
      validateEntityKind(t.t1, ['triangle'], op);
      validateEntityKind(t.t2, ['triangle'], op);
      assertNonDegenerateTriangle(t.t1, op);
      assertNonDegenerateTriangle(t.t2, op);
      const [A, B, C] = t.t1.vertices;
      const [Ap, Bp, Cp] = t.t2.vertices;
      const p = intersect2DLinesPair(
        makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op),
        makeLineFromPoints(`${validId}_BpCp`, Bp, Cp, undefined, undefined, op),
      );
      const q = intersect2DLinesPair(
        makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op),
        makeLineFromPoints(`${validId}_CpAp`, Cp, Ap, undefined, undefined, op),
      );
      const r = intersect2DLinesPair(
        makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op),
        makeLineFromPoints(`${validId}_ApBp`, Ap, Bp, undefined, undefined, op),
      );
      const pts: (readonly [number, number])[] = [];
      if (p) pts.push(p);
      if (q) pts.push(q);
      if (r) pts.push(r);
      const [p1, p2] = pickFarthestPairPoints(
        pts,
        validId,
        op,
        'Desargues axis lies at infinity or intersection points coincide.',
        'desargues-axis-at-infinity',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'lemoine-axis': {
      validateEntityKind(target, ['triangle'], op);
      const tri = target as TriangleEntity;
      assertNonDegenerateTriangle(tri, op);
      const [a, b, c] = triangleSides(tri);
      const scale = Math.max(1, a * a, b * b, c * c);
      const pts: (readonly [number, number])[] = [];
      if (Math.abs(b * b - c * c) > EPSILON * scale) {
        const pt = barycentricPoint(`${validId}_La`, tri, 0, b * b, -(c * c), op);
        pts.push([pt.x, pt.y]);
      }
      if (Math.abs(a * a - c * c) > EPSILON * scale) {
        const pt = barycentricPoint(`${validId}_Lb`, tri, a * a, 0, -(c * c), op);
        pts.push([pt.x, pt.y]);
      }
      if (Math.abs(a * a - b * b) > EPSILON * scale) {
        const pt = barycentricPoint(`${validId}_Lc`, tri, a * a, -(b * b), 0, op);
        pts.push([pt.x, pt.y]);
      }
      const [p1, p2] = pickFarthestPairPoints(
        pts,
        validId,
        op,
        'Equilateral triangle has its Lemoine axis at infinity.',
        'equilateral-lemoine-axis',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'orthic-axis': {
      validateEntityKind(target, ['triangle'], op);
      const tri = target as TriangleEntity;
      assertNonDegenerateTriangle(tri, op);
      const [A, B, C] = tri.vertices;
      const O = circumcenterPoint(`${validId}_O`, tri, op);
      const R = Math.hypot(A.x - O.x, A.y - O.y);
      const hx = A.x + B.x + C.x - 2 * O.x;
      const hy = A.y + B.y + C.y - 2 * O.y;
      const nx = (O.x + hx) / 2;
      const ny = (O.y + hy) / 2;
      const rN = R / 2;
      const a = 2 * (nx - O.x);
      const b = 2 * (ny - O.y);
      const c = O.x * O.x - nx * nx + O.y * O.y - ny * ny - (R * R - rN * rN);
      if (Math.hypot(a, b) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Equilateral triangle has its orthic axis at infinity.',
          { reason: 'equilateral-orthic-axis' },
        );
      }
      return makeLineFromCoeffs(validId, a, b, c, options.meta, op);
    }
    case 'droz-farny': {
      let tri: TriangleEntity;
      let dirLine: LineEntity | undefined;
      let angleVal: number | undefined;
      if (!Array.isArray(target) && typeof target === 'object' && target !== null && 'kind' in target && target.kind === 'triangle') {
        tri = target as TriangleEntity;
      } else {
        assertPlainObject(target, op);
        const t = target as {
          readonly triangle: TriangleEntity;
          readonly line?: LineEntity | undefined;
          readonly angle?: number | undefined;
        };
        validateEntityKind(t.triangle, ['triangle'], op);
        tri = t.triangle;
        if (t.line !== undefined) {
          validateEntityKind(t.line, ['line'], op);
          dirLine = t.line;
        }
        if (t.angle !== undefined) {
          angleVal = validateFinite(t.angle, op, 'angle');
        }
      }
      assertNonDegenerateTriangle(tri, op);
      const [A, B, C] = tri.vertices;
      const O = circumcenterPoint(`${validId}_O`, tri, op);
      const H = makePoint(`${validId}_H`, A.x + B.x + C.x - 2 * O.x, A.y + B.y + C.y - 2 * O.y, undefined, undefined, op);
      const sideBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
      const sideCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
      const sideAB = makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op);

      let ux: number;
      let uy: number;
      if (dirLine !== undefined) {
        const len = Math.hypot(dirLine.a, dirLine.b);
        if (len <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate direction line for Droz-Farny.');
        }
        ux = -dirLine.b / len;
        uy = dirLine.a / len;
      } else if (angleVal !== undefined) {
        ux = Math.cos(angleVal);
        uy = Math.sin(angleVal);
      } else {
        let theta = 0.37;
        for (let k = 0; k < 24; k += 1) {
          const cx = Math.cos(theta);
          const cy = Math.sin(theta);
          const parallel1 =
            Math.abs(sideBC.a * cx + sideBC.b * cy) <= 1e-4 ||
            Math.abs(sideCA.a * cx + sideCA.b * cy) <= 1e-4 ||
            Math.abs(sideAB.a * cx + sideAB.b * cy) <= 1e-4;
          const parallel2 =
            Math.abs(sideBC.a * -cy + sideBC.b * cx) <= 1e-4 ||
            Math.abs(sideCA.a * -cy + sideCA.b * cx) <= 1e-4 ||
            Math.abs(sideAB.a * -cy + sideAB.b * cx) <= 1e-4;
          if (!parallel1 && !parallel2) break;
          theta += 0.23;
        }
        ux = Math.cos(theta);
        uy = Math.sin(theta);
      }

      const l1 = makeLineFromPoints(
        `${validId}_l1`,
        H,
        makePoint(`${validId}_l1d`, H.x + ux, H.y + uy, undefined, undefined, op),
        undefined,
        undefined,
        op,
      );
      const l2 = makeLineFromPoints(
        `${validId}_l2`,
        H,
        makePoint(`${validId}_l2d`, H.x - uy, H.y + ux, undefined, undefined, op),
        undefined,
        undefined,
        op,
      );
      const mids: (readonly [number, number])[] = [];
      for (const side of [sideBC, sideCA, sideAB]) {
        const pA = intersect2DLinesPair(l1, side);
        const pB = intersect2DLinesPair(l2, side);
        if (pA && pB) {
          mids.push([(pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2]);
        }
      }
      const [p1, p2] = pickFarthestPairPoints(
        mids,
        validId,
        op,
        'Droz-Farny midpoints are at infinity or coincident.',
        'degenerate-droz-farny-line',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'monge': {
      assertPlainObject(target, op);
      const t = target as { readonly c1: CircleEntity; readonly c2: CircleEntity; readonly c3: CircleEntity };
      validateEntityKind(t.c1, ['circle'], op);
      validateEntityKind(t.c2, ['circle'], op);
      validateEntityKind(t.c3, ['circle'], op);
      const pairs: readonly [CircleEntity, CircleEntity][] = [
        [t.c1, t.c2],
        [t.c2, t.c3],
        [t.c3, t.c1],
      ];
      const centers: (readonly [number, number])[] = [];
      for (const [ca, cb] of pairs) {
        const denom = ca.radius - cb.radius;
        if (Math.abs(denom) > EPSILON) {
          centers.push([
            (ca.radius * cb.center.x - cb.radius * ca.center.x) / denom,
            (ca.radius * cb.center.y - cb.radius * ca.center.y) / denom,
          ]);
        }
      }
      const [p1, p2] = pickFarthestPairPoints(
        centers,
        validId,
        op,
        'Circles do not determine a unique finite Monge line (equal radii or shared similarity center).',
        'degenerate-monge-line',
      );
      return makeLineFromPoints(validId, p1, p2, undefined, options.meta, op);
    }
    case 'chord-of-contact': {
      assertPlainObject(target, op);
      const t = target as {
        readonly circle?: CircleEntity | undefined;
        readonly conic?: ConicEntity | undefined;
        readonly target?: CircleEntity | ConicEntity | undefined;
        readonly point: PointInput;
      };
      if (t.point === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'chord-of-contact requires "point".');
      }
      const P = coercePoint(t.point, op, 'point');
      const curve = t.target ?? t.circle ?? t.conic;
      if (curve === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'chord-of-contact requires "circle", "conic", or "target".',
        );
      }
      validateEntityKind(curve, ['circle', 'conic'], op);
      const seg = options.segment ?? true;

      if (curve.kind === 'conic') {
        const [pt1, pt2] = solveConicChordOfContactPair(P, curve, tol, op);
        const p1 = makePoint(`${validId}_t1`, pt1[0], pt1[1], undefined, undefined, op);
        const p2 = makePoint(`${validId}_t2`, pt2[0], pt2[1], undefined, undefined, op);
        return makeLineFromPoints(validId, p1, p2, seg, options.meta, op);
      }

      const dx = P.x - curve.center.x;
      const dy = P.y - curve.center.y;
      const d = Math.hypot(dx, dy);
      const r = curve.radius;
      if (d <= r + tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point must lie strictly outside the circle to form a chord of contact.',
          { reason: 'no-chord-of-contact', distance: d, radius: r },
        );
      }
      const ux = dx / d;
      const uy = dy / d;
      const a = (r * r) / d;
      const h = (r * Math.sqrt(Math.max(0, d * d - r * r))) / d;
      const mx = curve.center.x + a * ux;
      const my = curve.center.y + a * uy;
      const px = -uy;
      const py = ux;
      const t1 = makePoint(`${validId}_t1`, mx + h * px, my + h * py, undefined, undefined, op);
      const t2 = makePoint(`${validId}_t2`, mx - h * px, my - h * py, undefined, undefined, op);
      return makeLineFromPoints(validId, t1, t2, seg, options.meta, op);
    }
    case 'butterfly-chord': {
      assertPlainObject(target, op);
      const t = target as {
        readonly circle?: CircleEntity | undefined;
        readonly mid?: PointInput | undefined;
        readonly point?: PointInput | undefined;
        readonly chord?: LineEntity | undefined;
        readonly line?: LineEntity | undefined;
        readonly lines?: readonly [LineEntity, LineEntity] | undefined;
        readonly l1?: LineEntity | undefined;
        readonly l2?: LineEntity | undefined;
      };
      const seg = options.segment ?? true;
      const hasLines = t.lines !== undefined || (t.l1 !== undefined && t.l2 !== undefined);
      const M =
        t.mid !== undefined
          ? coercePoint(t.mid, op, 'mid')
          : t.point !== undefined && hasLines
            ? coercePoint(t.point, op, 'mid')
            : undefined;

      if (M === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'butterfly-chord requires "mid" (midpoint).');
      }

      // Symmetric point mode: { mid, point } (without wing lines)
      if (!hasLines && t.mid !== undefined && t.point !== undefined) {
        const X = coercePoint(t.point, op, 'point');
        if (t.circle !== undefined) {
          validateEntityKind(t.circle, ['circle'], op);
          const dm = Math.hypot(M.x - t.circle.center.x, M.y - t.circle.center.y);
          if (dm >= t.circle.radius - tol) {
            throw new FastGeoError(
              FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
              op,
              'Midpoint must lie strictly inside the circle.',
              { reason: 'midpoint-not-inside-circle' },
            );
          }
        }
        if (Math.hypot(X.x - M.x, X.y - M.y) <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Butterfly symmetric point cannot coincide with midpoint.',
          );
        }
        const Y = makePoint(`${validId}_sym`, 2 * M.x - X.x, 2 * M.y - X.y, undefined, undefined, op);
        return makeLineFromPoints(validId, X, Y, seg, options.meta, op);
      }

      if (t.circle === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'butterfly-chord requires "circle" when constructing circle chords.',
        );
      }
      validateEntityKind(t.circle, ['circle'], op);
      const circle = t.circle;
      const omx = M.x - circle.center.x;
      const omy = M.y - circle.center.y;
      const om = Math.hypot(omx, omy);
      if (om >= circle.radius - tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Midpoint must lie strictly inside the circle.',
          { reason: 'midpoint-not-inside-circle', distance: om, radius: circle.radius },
        );
      }

      let baseChordLine: LineEntity;
      const givenChord = t.chord ?? t.line;
      if (givenChord !== undefined) {
        validateEntityKind(givenChord, ['line'], op);
        const norm = Math.hypot(givenChord.a, givenChord.b);
        if (norm <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Base chord line cannot be degenerate.');
        }
        const distM = Math.abs(givenChord.a * M.x + givenChord.b * M.y + givenChord.c) / norm;
        if (distM > Math.max(tol, 1e-6 * circle.radius)) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Midpoint must lie on the specified base chord line.',
            { reason: 'midpoint-not-on-chord' },
          );
        }
        const dirDot = Math.abs((-givenChord.b * omx + givenChord.a * omy) / norm);
        if (dirDot > Math.max(tol, 1e-6 * circle.radius)) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Specified midpoint is not the center of the given chord on this circle.',
            { reason: 'point-not-chord-midpoint' },
          );
        }
        baseChordLine = givenChord;
      } else {
        if (om <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Center chord requires explicit "chord" or "line" direction.',
            { reason: 'indeterminate-chord-at-center' },
          );
        }
        baseChordLine = makeLineFromCoeffs(
          `${validId}_base`,
          omx,
          omy,
          -(omx * M.x + omy * M.y),
          undefined,
          op,
        );
      }

      // Mode without wing lines: return the chord PQ bisected at M
      if (!hasLines) {
        const ends = intersectLineCirclePair2D(baseChordLine, circle, tol);
        if (ends.length < 2) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Failed to construct chord bisected at midpoint.',
          );
        }
        const p1 = makePoint(`${validId}_p1`, ends[0]![0], ends[0]![1], undefined, undefined, op);
        const p2 = makePoint(`${validId}_p2`, ends[1]![0], ends[1]![1], undefined, undefined, op);
        return makeLineFromPoints(validId, p1, p2, seg, options.meta, op);
      }

      // Butterfly theorem mode with 2 chords l1, l2 passing through M
      const linePair =
        t.lines !== undefined
          ? (() => {
              if (!Array.isArray(t.lines) || t.lines.length !== 2) {
                throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'lines must be a 2-tuple [l1, l2].');
              }
              return t.lines;
            })()
          : ([t.l1!, t.l2!] as const);
      validateEntityKind(linePair[0], ['line'], op);
      validateEntityKind(linePair[1], ['line'], op);
      const [l1, l2] = linePair;

      const checkLineThroughM = (ln: LineEntity): void => {
        const norm = Math.hypot(ln.a, ln.b);
        if (norm <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Butterfly wing line cannot be degenerate.');
        }
        const dLine = Math.abs(ln.a * M.x + ln.b * M.y + ln.c) / norm;
        if (dLine > Math.max(tol, 1e-6 * circle.radius)) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Butterfly wing lines must pass through midpoint M.',
            { reason: 'line-not-through-midpoint' },
          );
        }
      };
      checkLineThroughM(l1);
      checkLineThroughM(l2);

      const ab = intersectLineCirclePair2D(l1, circle, tol);
      const cd = intersectLineCirclePair2D(l2, circle, tol);
      if (ab.length < 2 || cd.length < 2) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Butterfly wing lines must intersect the circle at two points.',
        );
      }

      const bNorm = Math.hypot(baseChordLine.a, baseChordLine.b);
      const signedBase = (pt: readonly [number, number]): number =>
        (baseChordLine.a * pt[0] + baseChordLine.b * pt[1] + baseChordLine.c) / bNorm;

      const sAB0 = signedBase(ab[0]!);
      const sAB1 = signedBase(ab[1]!);
      const sCD0 = signedBase(cd[0]!);
      const sCD1 = signedBase(cd[1]!);
      if (Math.abs(sAB0) <= tol || Math.abs(sCD0) <= tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Butterfly wing line cannot coincide with the base chord.',
          { reason: 'wing-coincides-base' },
        );
      }

      const A = sAB0 >= sAB1 ? ab[0]! : ab[1]!;
      const B = sAB0 >= sAB1 ? ab[1]! : ab[0]!;
      const C = sCD0 >= sCD1 ? cd[0]! : cd[1]!;
      const D = sCD0 >= sCD1 ? cd[1]! : cd[0]!;

      const lineAD = makeLineFromPoints(
        `${validId}_AD`,
        makePoint(`${validId}_A`, A[0], A[1], undefined, undefined, op),
        makePoint(`${validId}_D`, D[0], D[1], undefined, undefined, op),
        undefined,
        undefined,
        op,
      );
      const lineBC = makeLineFromPoints(
        `${validId}_BC`,
        makePoint(`${validId}_B`, B[0], B[1], undefined, undefined, op),
        makePoint(`${validId}_C`, C[0], C[1], undefined, undefined, op),
        undefined,
        undefined,
        op,
      );

      const xCoord = intersect2DLinesPair(lineAD, baseChordLine);
      const yCoord = intersect2DLinesPair(lineBC, baseChordLine);
      if (!xCoord || !yCoord || Math.hypot(yCoord[0] - xCoord[0], yCoord[1] - xCoord[1]) <= tol) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Wing lines are parallel or coincide; butterfly points X, Y are not distinct.',
          { reason: 'degenerate-butterfly' },
        );
      }

      const px = makePoint(`${validId}_X`, xCoord[0], xCoord[1], undefined, undefined, op);
      const py = makePoint(`${validId}_Y`, yCoord[0], yCoord[1], undefined, undefined, op);
      return makeLineFromPoints(validId, px, py, seg, options.meta, op);
    }
    case 'trilinear-polar': {
      assertPlainObject(target, op);
      const t = target as { readonly triangle?: TriangleEntity | undefined; readonly point?: PointInput | undefined };
      validateEntityKind(t.triangle, ['triangle'], op);
      if (t.point === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'trilinear-polar requires { triangle, point }.');
      }
      const tri = t.triangle!;
      assertNonDegenerateTriangle(tri, op);
      const P = coercePoint(t.point, op, 'point');
      const [A, B, C] = tri.vertices;
      const area2 = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
      const u = ((B.x - P.x) * (C.y - P.y) - (B.y - P.y) * (C.x - P.x)) / area2;
      const v = ((C.x - P.x) * (A.y - P.y) - (C.y - P.y) * (A.x - P.x)) / area2;
      const w = ((A.x - P.x) * (B.y - P.y) - (A.y - P.y) * (B.x - P.x)) / area2;
      if (Math.abs(u) <= EPSILON || Math.abs(v) <= EPSILON || Math.abs(w) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point lies on a triangle sideline; trilinear polar is undefined.',
          { reason: 'point-on-sideline' },
        );
      }
      const traces: (readonly [number, number])[] = [];
      const scaleVW = Math.max(1e-12, Math.abs(v) + Math.abs(w));
      const scaleUW = Math.max(1e-12, Math.abs(u) + Math.abs(w));
      const scaleUV = Math.max(1e-12, Math.abs(u) + Math.abs(v));
      if (Math.abs(v - w) > EPSILON * scaleVW) {
        const pt = barycentricPoint(`${validId}_Ta`, tri, 0, v, -w, op);
        traces.push([pt.x, pt.y]);
      }
      if (Math.abs(u - w) > EPSILON * scaleUW) {
        const pt = barycentricPoint(`${validId}_Tb`, tri, u, 0, -w, op);
        traces.push([pt.x, pt.y]);
      }
      if (Math.abs(u - v) > EPSILON * scaleUV) {
        const pt = barycentricPoint(`${validId}_Tc`, tri, u, -v, 0, op);
        traces.push([pt.x, pt.y]);
      }
      const [p1, p2] = pickFarthestPairPoints(
        traces,
        validId,
        op,
        'Trilinear polar lies at infinity (point is centroid).',
        'trilinear-polar-at-infinity',
      );
      return makeLineFromPoints(validId, p1, p2, options.segment, options.meta, op);
    }
    case 'isogonal-line': {
      assertPlainObject(target, op);
      const t = target as {
        readonly line?: LineEntity | undefined;
        readonly triangle?: TriangleEntity | undefined;
        readonly points?: readonly [PointInput, PointInput, PointInput] | undefined;
        readonly a?: PointInput | undefined;
        readonly b?: PointInput | undefined;
        readonly c?: PointInput | undefined;
        readonly vertex?: TriangleVertexKind | undefined;
      };
      validateEntityKind(t.line, ['line'], op);
      const refLine = t.line!;
      const normLine = Math.hypot(refLine.a, refLine.b);
      if (normLine <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate line for isogonal-line.');
      }

      let V: PointEntity;
      let P: PointEntity;
      let Q: PointEntity;
      const distToLine = (pt: PointEntity): number =>
        Math.abs(refLine.a * pt.x + refLine.b * pt.y + refLine.c) / normLine;

      if (t.triangle !== undefined) {
        validateEntityKind(t.triangle, ['triangle'], op);
        assertNonDegenerateTriangle(t.triangle, op);
        const explicitV = t.vertex ?? options.vertex;
        let resolvedV: TriangleVertexKind;
        if (explicitV !== undefined) {
          resolvedV = validateTriangleVertex(explicitV, op);
        } else {
          const [vA, vB, vC] = t.triangle.vertices;
          const onA = distToLine(vA) <= tol;
          const onB = distToLine(vB) <= tol;
          const onC = distToLine(vC) <= tol;
          resolvedV = onB && !onA && !onC ? 'B' : onC && !onA && !onB ? 'C' : 'A';
        }
        [V, P, Q] = resolveTriangleVertexParts(t.triangle, resolvedV);
      } else {
        const pts =
          t.points !== undefined
            ? t.points
            : t.a !== undefined && t.b !== undefined && t.c !== undefined
              ? ([t.a, t.b, t.c] as const)
              : undefined;
        if (!Array.isArray(pts) || pts.length !== 3) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.MISSING_FIELD,
            op,
            'isogonal-line requires { line, triangle } or { line, points: [A, B, C] }.',
          );
        }
        const p0 = coercePoint(pts[0], op, 'points[0]');
        const p1 = coercePoint(pts[1], op, 'points[1]');
        const p2 = coercePoint(pts[2], op, 'points[2]');
        const explicitV = t.vertex ?? options.vertex;
        if (explicitV === 'A') {
          [V, P, Q] = [p0, p1, p2];
        } else if (explicitV === 'B') {
          [V, P, Q] = [p1, p2, p0];
        } else if (explicitV === 'C') {
          [V, P, Q] = [p2, p0, p1];
        } else {
          const on0 = distToLine(p0) <= tol;
          const on1 = distToLine(p1) <= tol;
          const on2 = distToLine(p2) <= tol;
          if (on1 && !on0 && !on2) {
            [V, P, Q] = [p1, p0, p2];
          } else if (on2 && !on0 && !on1) {
            [V, P, Q] = [p2, p0, p1];
          } else if (on0 && !on1 && !on2) {
            [V, P, Q] = [p0, p1, p2];
          } else {
            // Default angle BAC if point[0] not uniquely on line; check middle angle if points given as (A, B, C)
            [V, P, Q] = [p0, p1, p2];
          }
        }
      }

      const ux = P.x - V.x;
      const uy = P.y - V.y;
      const vx = Q.x - V.x;
      const vy = Q.y - V.y;
      const lu = Math.hypot(ux, uy);
      const lv = Math.hypot(vx, vy);
      if (lu <= EPSILON || lv <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Angle rays cannot have zero length.');
      }
      let bx = ux / lu + vx / lv;
      let by = uy / lu + vy / lv;
      let bLen = Math.hypot(bx, by);
      if (bLen <= EPSILON) {
        bx = -uy / lu;
        by = ux / lu;
        bLen = 1;
      } else {
        bx /= bLen;
        by /= bLen;
      }
      // Reflect refLine across internal angle bisector at V along direction (bx, by)
      const reflectPt = (pt: PointEntity, suffix: string): PointEntity => {
        const dx = pt.x - V.x;
        const dy = pt.y - V.y;
        const dot = dx * bx + dy * by;
        return makePoint(
          `${validId}_${suffix}`,
          V.x + 2 * dot * bx - dx,
          V.y + 2 * dot * by - dy,
          undefined,
          undefined,
          op,
        );
      };
      const r1 = reflectPt(refLine.p1, 'r1');
      const r2 = reflectPt(refLine.p2, 'r2');
      return makeLineFromPoints(validId, r1, r2, options.segment, options.meta, op);
    }
    case 'splitter':
    case 'cleaver': {
      let tri: TriangleEntity;
      let vertex: TriangleVertexKind = options.vertex ?? 'A';
      if (
        !Array.isArray(target) &&
        typeof target === 'object' &&
        target !== null &&
        'kind' in target &&
        target.kind === 'triangle'
      ) {
        tri = target as TriangleEntity;
      } else {
        assertPlainObject(target, op);
        const t = target as { readonly triangle?: TriangleEntity | undefined; readonly vertex?: TriangleVertexKind | undefined };
        validateEntityKind(t.triangle, ['triangle'], op);
        tri = t.triangle!;
        if (t.vertex !== undefined && options.vertex === undefined) {
          vertex = validateTriangleVertex(t.vertex, op);
        }
      }
      assertNonDegenerateTriangle(tri, op);
      const [a, b, c] = triangleSides(tri);
      const s = (a + b + c) / 2;
      const seg = options.segment ?? true;

      if (lineType === 'splitter') {
        const [V, P, Q] = resolveTriangleVertexParts(tri, vertex);
        let touch: PointEntity;
        if (vertex === 'A') {
          touch = barycentricPoint(`${validId}_touch`, tri, 0, s - b, s - c, op);
        } else if (vertex === 'B') {
          touch = barycentricPoint(`${validId}_touch`, tri, s - a, 0, s - c, op);
        } else {
          touch = barycentricPoint(`${validId}_touch`, tri, s - a, s - b, 0, op);
        }
        void P;
        void Q;
        return makeLineFromPoints(validId, V, touch, seg, options.meta, op);
      }

      // cleaver: starts at opposite side midpoint M_V, parallel to angle bisector at V, meets longer adjacent side at Q
      const [V, P, Q] = resolveTriangleVertexParts(tri, vertex);
      const midOpp = midpointPoint(`${validId}_mid`, P, Q, op);
      const dVP = Math.hypot(P.x - V.x, P.y - V.y);
      const dVQ = Math.hypot(Q.x - V.x, Q.y - V.y);
      let endPt: PointEntity;
      if (Math.abs(dVP - dVQ) <= EPSILON * Math.max(1, dVP, dVQ)) {
        endPt = V;
      } else if (dVQ > dVP) {
        const tFrac = (dVP + dVQ) / (2 * dVQ);
        endPt = makePoint(
          `${validId}_end`,
          Q.x + tFrac * (V.x - Q.x),
          Q.y + tFrac * (V.y - Q.y),
          undefined,
          undefined,
          op,
        );
      } else {
        const tFrac = (dVP + dVQ) / (2 * dVP);
        endPt = makePoint(
          `${validId}_end`,
          P.x + tFrac * (V.x - P.x),
          P.y + tFrac * (V.y - P.y),
          undefined,
          undefined,
          op,
        );
      }
      return makeLineFromPoints(validId, midOpp, endPt, seg, options.meta, op);
    }
    case 'external-bisector-axis': {
      validateEntityKind(target, ['triangle'], op);
      const tri = target as TriangleEntity;
      assertNonDegenerateTriangle(tri, op);
      const [a, b, c] = triangleSides(tri);
      const scale = Math.max(1, a, b, c);
      const feet: (readonly [number, number])[] = [];
      if (Math.abs(b - c) > EPSILON * scale) {
        const pt = barycentricPoint(`${validId}_ea`, tri, 0, b, -c, op);
        feet.push([pt.x, pt.y]);
      }
      if (Math.abs(a - c) > EPSILON * scale) {
        const pt = barycentricPoint(`${validId}_eb`, tri, a, 0, -c, op);
        feet.push([pt.x, pt.y]);
      }
      if (Math.abs(a - b) > EPSILON * scale) {
        const pt = barycentricPoint(`${validId}_ec`, tri, a, -b, 0, op);
        feet.push([pt.x, pt.y]);
      }
      const [p1, p2] = pickFarthestPairPoints(
        feet,
        validId,
        op,
        'Equilateral triangle has its external bisector axis at infinity.',
        'equilateral-external-bisector-axis',
      );
      return makeLineFromPoints(validId, p1, p2, options.segment, options.meta, op);
    }
    case 'common-perpendicular': {
      assertPlainObject(target, op);
      const t = target as {
        readonly l1?: LineEntity | undefined;
        readonly l2?: LineEntity | undefined;
        readonly line1?: LineEntity | undefined;
        readonly line2?: LineEntity | undefined;
        readonly lines?: readonly [LineEntity, LineEntity] | undefined;
      };
      const pair =
        t.lines ??
        (t.line1 !== undefined && t.line2 !== undefined
          ? ([t.line1, t.line2] as const)
          : t.l1 !== undefined && t.l2 !== undefined
            ? ([t.l1, t.l2] as const)
            : undefined);
      if (!pair || pair.length !== 2) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'common-perpendicular requires { line1, line2 }, { l1, l2 }, or { lines: [l1, l2] }.',
        );
      }
      validateEntityKind(pair[0], ['line'], op);
      validateEntityKind(pair[1], ['line'], op);
      return buildCommonPerpendicularLine(validId, pair[0], pair[1], options.segment, tol, options.meta, op);
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported theorem line type "${String(lineType)}".`,
      );
  }
}

export type ConjugateTarget =
  | { readonly triangle: TriangleEntity; readonly point: PointInput }
  | { readonly a: PointInput; readonly b: PointInput; readonly c: PointInput }
  | { readonly circle: CircleEntity; readonly line: LineEntity }
  | { readonly conic: ConicEntity; readonly line: LineEntity }
  | { readonly sphere: SphereEntity; readonly plane: PlaneEntity };

function conicToCoefficients(
  conic: ConicEntity,
  op: string,
): readonly [number, number, number, number, number, number] {
  if (conic.coefficients) return conic.coefficients;
  const cx = conic.center.x;
  const cy = conic.center.y;
  const theta = conic.rotation ?? 0;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const uc = -(cos * cx + sin * cy);
  const vc = sin * cx - cos * cy;
  if (conic.conicType === 'ellipse' || conic.conicType === 'hyperbola') {
    const a = conic.semiMajor;
    const b = conic.semiMinor;
    if (a === undefined || b === undefined || a <= EPSILON || b <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Conic lacks semiMajor/semiMinor.');
    }
    const alpha = 1 / (a * a);
    const beta = conic.conicType === 'ellipse' ? 1 / (b * b) : -1 / (b * b);
    return [
      alpha * cos * cos + beta * sin * sin,
      2 * (alpha - beta) * cos * sin,
      alpha * sin * sin + beta * cos * cos,
      2 * (alpha * cos * uc - beta * sin * vc),
      2 * (alpha * sin * uc + beta * cos * vc),
      alpha * uc * uc + beta * vc * vc - 1,
    ];
  }
  if (conic.conicType === 'parabola') {
    const f = conic.focalLength;
    if (f === undefined || Math.abs(f) <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Parabola lacks focalLength.');
    }
    return [
      sin * sin,
      -2 * cos * sin,
      cos * cos,
      -2 * vc * sin - 4 * f * cos,
      2 * vc * cos - 4 * f * sin,
      vc * vc - 4 * f * uc,
    ];
  }
  throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'General conic requires coefficients.');
}

function solve3x3(
  m: readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]],
  rhs: readonly [number, number, number],
): readonly [number, number, number] | null {
  const a00 = m[0][0], a01 = m[0][1], a02 = m[0][2];
  const a10 = m[1][0], a11 = m[1][1], a12 = m[1][2];
  const a20 = m[2][0], a21 = m[2][1], a22 = m[2][2];
  const c00 = a11 * a22 - a12 * a21;
  const c01 = -(a10 * a22 - a12 * a20);
  const c02 = a10 * a21 - a11 * a20;
  const c10 = -(a01 * a22 - a02 * a21);
  const c11 = a00 * a22 - a02 * a20;
  const c12 = -(a00 * a21 - a01 * a20);
  const c20 = a01 * a12 - a02 * a11;
  const c21 = -(a00 * a12 - a02 * a10);
  const c22 = a00 * a11 - a01 * a10;
  const det = a00 * c00 + a01 * c01 + a02 * c02;
  const scale = Math.max(
    1e-15,
    Math.hypot(a00, a01, a02) * Math.hypot(a10, a11, a12) * Math.hypot(a20, a21, a22),
  );
  if (Math.abs(det) <= 1e-12 * scale) return null;
  const [b0, b1, b2] = rhs;
  return [
    (c00 * b0 + c10 * b1 + c20 * b2) / det,
    (c01 * b0 + c11 * b1 + c21 * b2) / det,
    (c02 * b0 + c12 * b1 + c22 * b2) / det,
  ];
}

export function createConjugatePoint(
  id: Identifier,
  target: ConjugateTarget,
  conjugateType: ConjugateKind,
  options: BaseOpts = {},
): PointEntity {
  const op = 'createConjugatePoint';
  assertPlainObject(target, op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  const validId = validateId(id, op);

  switch (conjugateType) {
    case 'isogonal':
    case 'isotomic': {
      const t = target as { readonly triangle: TriangleEntity; readonly point: PointInput };
      validateEntityKind(t.triangle, ['triangle'], op);
      const P = coercePoint(t.point, op, 'point');
      const [A, B, C] = t.triangle.vertices;
      const area2 = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
      if (Math.abs(area2) <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle.');
      }
      const u = ((B.x - P.x) * (C.y - P.y) - (B.y - P.y) * (C.x - P.x)) / area2;
      const v = ((C.x - P.x) * (A.y - P.y) - (C.y - P.y) * (A.x - P.x)) / area2;
      const w = ((A.x - P.x) * (B.y - P.y) - (A.y - P.y) * (B.x - P.x)) / area2;
      if (Math.abs(u) <= EPSILON || Math.abs(v) <= EPSILON || Math.abs(w) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Point lies on a triangle sideline; conjugate is undefined.',
          { reason: 'point-on-sideline' },
        );
      }
      if (conjugateType === 'isotomic') {
        return barycentricPoint(validId, t.triangle, 1 / u, 1 / v, 1 / w, op, options.meta);
      }
      const [a, b, c] = triangleSides(t.triangle);
      return barycentricPoint(validId, t.triangle, (a * a) / u, (b * b) / v, (c * c) / w, op, options.meta);
    }
    case 'harmonic': {
      const t = target as { readonly a: PointInput; readonly b: PointInput; readonly c: PointInput };
      const A = coercePoint(t.a, op, 'a');
      const B = coercePoint(t.b, op, 'b');
      const C = coercePoint(t.c, op, 'c');
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      const lenSq = dx * dx + dy * dy;
      if (lenSq <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Points A and B cannot be coincident.');
      }
      const ratio = ((C.x - A.x) * dx + (C.y - A.y) * dy) / lenSq;
      if (Math.abs(1 - 2 * ratio) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Harmonic conjugate of the midpoint is at infinity.',
          { reason: 'harmonic-midpoint' },
        );
      }
      const x = ((1 - ratio) * A.x - ratio * B.x) / (1 - 2 * ratio);
      const y = ((1 - ratio) * A.y - ratio * B.y) / (1 - 2 * ratio);
      return makePoint(validId, x, y, undefined, options.meta, op);
    }
    case 'pole': {
      const t = target as {
        readonly circle?: CircleEntity | undefined;
        readonly conic?: ConicEntity | undefined;
        readonly sphere?: SphereEntity | undefined;
        readonly line?: LineEntity | undefined;
        readonly plane?: PlaneEntity | undefined;
      };
      if (t.sphere !== undefined || t.plane !== undefined) {
        validateEntityKind(t.sphere, ['sphere'], op);
        validateEntityKind(t.plane, ['plane'], op);
        const s = t.sphere!;
        const pl = t.plane!;
        const cx = s.center.x;
        const cy = s.center.y;
        const cz = s.center.z ?? 0;
        const [nx, ny, nz] = pl.normal;
        const distVal = nx * cx + ny * cy + nz * cz + pl.d;
        const nLen = Math.hypot(nx, ny, nz);
        if (Math.abs(distVal) <= EPSILON * Math.max(1, nLen)) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Plane passes through sphere center; pole is at infinity.',
            { reason: 'plane-through-center' },
          );
        }
        const r2 = s.radius * s.radius;
        return makePoint(
          validId,
          cx - (nx * r2) / distVal,
          cy - (ny * r2) / distVal,
          cz - (nz * r2) / distVal,
          options.meta,
          op,
        );
      }
      if (t.conic !== undefined) {
        validateEntityKind(t.conic, ['conic'], op);
        validateEntityKind(t.line, ['line'], op);
        const [A, B, C, D, E, F] = conicToCoefficients(t.conic, op);
        const sol = solve3x3(
          [
            [A, B / 2, D / 2],
            [B / 2, C, E / 2],
            [D / 2, E / 2, F],
          ],
          [t.line!.a, t.line!.b, t.line!.c],
        );
        if (!sol) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate conic for pole.');
        }
        const [px, py, pz] = sol;
        if (Math.abs(pz) <= 1e-11 * Math.hypot(px, py, pz)) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Line passes through conic center; pole is at infinity.',
            { reason: 'line-through-center' },
          );
        }
        return makePoint(validId, px / pz, py / pz, undefined, options.meta, op);
      }
      validateEntityKind(t.circle, ['circle'], op);
      validateEntityKind(t.line, ['line'], op);
      const cir = t.circle!;
      const ln = t.line!;
      const cx = cir.center.x;
      const cy = cir.center.y;
      const r = cir.radius;
      const d = ln.a * cx + ln.b * cy + ln.c;
      if (Math.abs(d) <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Line passes through circle center; pole is at infinity.',
          { reason: 'line-through-center' },
        );
      }
      return makePoint(
        validId,
        cx - (ln.a * r * r) / d,
        cy - (ln.b * r * r) / d,
        undefined,
        options.meta,
        op,
      );
    }
    case 'cyclocevian':
    case 'terquem':
    case 'terquem-point': {
      const t = target as { readonly triangle: TriangleEntity; readonly point: PointInput };
      validateEntityKind(t.triangle, ['triangle'], op);
      const P = coercePoint(t.point, op, 'point');
      return computeCyclocevianPoint(validId, t.triangle, P, op, options.meta);
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported conjugate type "${String(conjugateType)}".`,
      );
  }
}

function computeCevianFeetPoints(
  idPrefix: string,
  triangle: TriangleEntity,
  P: PointEntity,
  op: string,
): readonly [PointEntity, PointEntity, PointEntity] {
  const [A, B, C] = triangle.vertices;
  const area2 = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
  if (Math.abs(area2) <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle.');
  }
  const u = ((B.x - P.x) * (C.y - P.y) - (B.y - P.y) * (C.x - P.x)) / area2;
  const v = ((C.x - P.x) * (A.y - P.y) - (C.y - P.y) * (A.x - P.x)) / area2;
  const w = ((A.x - P.x) * (B.y - P.y) - (A.y - P.y) * (B.x - P.x)) / area2;
  if (Math.abs(u) <= EPSILON || Math.abs(v) <= EPSILON || Math.abs(w) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Point lies on a triangle sideline; cevian construction is undefined.',
      { reason: 'point-on-sideline' },
    );
  }
  if (Math.abs(v + w) <= EPSILON || Math.abs(u + w) <= EPSILON || Math.abs(u + v) <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Cevian trace lies at infinity; cevian construction is undefined.',
      { reason: 'cevian-trace-at-infinity' },
    );
  }
  const D = makePoint(
    `${idPrefix}_D`,
    (v * B.x + w * C.x) / (v + w),
    (v * B.y + w * C.y) / (v + w),
    undefined,
    undefined,
    op,
  );
  const E = makePoint(
    `${idPrefix}_E`,
    (u * A.x + w * C.x) / (u + w),
    (u * A.y + w * C.y) / (u + w),
    undefined,
    undefined,
    op,
  );
  const F = makePoint(
    `${idPrefix}_F`,
    (u * A.x + v * B.x) / (u + v),
    (u * A.y + v * B.y) / (u + v),
    undefined,
    undefined,
    op,
  );
  return [D, E, F] as const;
}

function computeCyclocevianPoint(
  validId: Identifier,
  triangle: TriangleEntity,
  P: PointEntity,
  op: string,
  meta: Readonly<Record<string, unknown>> | undefined,
): PointEntity {
  const [, B, C] = triangle.vertices;
  const [A] = triangle.vertices;
  const [D, E, F] = computeCevianFeetPoints(validId, triangle, P, op);
  const cevTri = createTriangle(`${validId}_cev`, D, E, F);
  const Ocev = circumcenterPoint(`${validId}_Ocev`, cevTri, op);
  const lineBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
  const lineCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
  const [maX, maY] = projectPointOnLine2D(Ocev, lineBC);
  const [mbX, mbY] = projectPointOnLine2D(Ocev, lineCA);
  const Dp = makePoint(`${validId}_Dp`, 2 * maX - D.x, 2 * maY - D.y, undefined, undefined, op);
  const Ep = makePoint(`${validId}_Ep`, 2 * mbX - E.x, 2 * mbY - E.y, undefined, undefined, op);
  const lADp = makeLineFromPoints(`${validId}_ADp`, A, Dp, undefined, undefined, op);
  const lBEp = makeLineFromPoints(`${validId}_BEp`, B, Ep, undefined, undefined, op);
  const det = lADp.a * lBEp.b - lBEp.a * lADp.b;
  const n1 = Math.hypot(lADp.a, lADp.b);
  const n2 = Math.hypot(lBEp.a, lBEp.b);
  if (Math.abs(det) <= EPSILON * n1 * n2) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Cyclocevian Cevians are parallel; conjugate lies at infinity.',
      { reason: 'parallel-cevians' },
    );
  }
  const x = (lADp.b * lBEp.c - lBEp.b * lADp.c) / det;
  const y = (lBEp.a * lADp.c - lADp.a * lBEp.c) / det;
  return makePoint(validId, x, y, undefined, meta, op);
}

function buildMusselmanPoint(
  validId: Identifier,
  triangle: TriangleEntity,
  op: string,
  meta: Readonly<Record<string, unknown>> | undefined,
): PointEntity {
  assertNonDegenerateTriangle(triangle, op);
  const [A, B, C] = triangle.vertices;
  const [a, b, c] = triangleSides(triangle);
  if (
    Math.abs(a - b) <= EPSILON &&
    Math.abs(b - c) <= EPSILON &&
    Math.abs(c - a) <= EPSILON
  ) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Equilateral triangle has an indeterminate Musselman point.',
      { reason: 'equilateral-musselman' },
    );
  }
  const O = circumcenterPoint(`${validId}_O`, triangle, op);
  const sides = [
    makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op),
    makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op),
    makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op),
  ] as const;
  const verts = [A, B, C] as const;

  type GenCircle =
    | { readonly kind: 'circle'; readonly cx: number; readonly cy: number; readonly r: number }
    | { readonly kind: 'line'; readonly ux: number; readonly uy: number };

  const genCircles: GenCircle[] = [];
  for (let i = 0; i < 3; i += 1) {
    const V = verts[i]!;
    const [px, py] = projectPointOnLine2D(V, sides[i]!);
    const rx = 2 * px - V.x;
    const ry = 2 * py - V.y;
    const bx = V.x - O.x;
    const by = V.y - O.y;
    const cx = rx - O.x;
    const cy = ry - O.y;
    const d = 2 * (bx * cy - by * cx);
    const scale = Math.max(1, bx * bx + by * by, cx * cx + cy * cy);
    if (Math.abs(d) > EPSILON * scale) {
      const b2 = bx * bx + by * by;
      const c2 = cx * cx + cy * cy;
      const ox = O.x + (cy * b2 - by * c2) / d;
      const oy = O.y + (bx * c2 - cx * b2) / d;
      genCircles.push({ kind: 'circle', cx: ox, cy: oy, r: Math.hypot(ox - O.x, oy - O.y) });
    } else {
      const len = Math.hypot(bx, by);
      const ux = len > EPSILON ? bx / len : cx / Math.max(EPSILON, Math.hypot(cx, cy));
      const uy = len > EPSILON ? by / len : cy / Math.max(EPSILON, Math.hypot(cx, cy));
      genCircles.push({ kind: 'line', ux, uy });
    }
  }

  for (let i = 0; i < 3; i += 1) {
    for (let j = i + 1; j < 3; j += 1) {
      const g1 = genCircles[i]!;
      const g2 = genCircles[j]!;
      if (g1.kind === 'circle' && g2.kind === 'circle') {
        const dx = g2.cx - g1.cx;
        const dy = g2.cy - g1.cy;
        const dist = Math.hypot(dx, dy);
        if (dist <= EPSILON * Math.max(1, g1.r, g2.r)) continue;
        const ux = dx / dist;
        const uy = dy / dist;
        const dot = (O.x - g1.cx) * ux + (O.y - g1.cy) * uy;
        const mx = 2 * (g1.cx + dot * ux) - O.x;
        const my = 2 * (g1.cy + dot * uy) - O.y;
        if (Math.hypot(mx - O.x, my - O.y) > EPSILON * Math.max(1, g1.r)) {
          return makePoint(validId, mx, my, undefined, meta, op);
        }
      } else if (g1.kind !== g2.kind) {
        const circ = g1.kind === 'circle' ? g1 : (g2 as Extract<GenCircle, { kind: 'circle' }>);
        const ln = g1.kind === 'line' ? g1 : (g2 as Extract<GenCircle, { kind: 'line' }>);
        const dot = (circ.cx - O.x) * ln.ux + (circ.cy - O.y) * ln.uy;
        const mx = O.x + 2 * dot * ln.ux;
        const my = O.y + 2 * dot * ln.uy;
        if (Math.hypot(mx - O.x, my - O.y) > EPSILON * Math.max(1, circ.r)) {
          return makePoint(validId, mx, my, undefined, meta, op);
        }
      }
    }
  }
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
    op,
    'Failed to determine a distinct finite Musselman point.',
    { reason: 'musselman-failed' },
  );
}

function buildPerspectiveCenterPoint(
  validId: Identifier,
  t1: TriangleEntity,
  t2: TriangleEntity,
  meta: Readonly<Record<string, unknown>> | undefined,
  op: string,
): PointEntity {
  assertNonDegenerateTriangle(t1, op);
  assertNonDegenerateTriangle(t2, op);
  const pairs: readonly (readonly [PointEntity, PointEntity])[] = [
    [t1.vertices[0], t2.vertices[0]],
    [t1.vertices[1], t2.vertices[1]],
    [t1.vertices[2], t2.vertices[2]],
  ];
  const lines: LineEntity[] = [];
  for (let i = 0; i < 3; i += 1) {
    const [p, q] = pairs[i]!;
    if (Math.hypot(q.x - p.x, q.y - p.y) > EPSILON) {
      lines.push(makeLineFromPoints(`${validId}_ray${i}`, p, q, undefined, undefined, op));
    }
  }
  if (lines.length < 2) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Corresponding vertices of perspective triangles coincide; center of perspectivity is indeterminate.',
      { reason: 'indeterminate-perspective-center' },
    );
  }
  let bestHit: readonly [number, number] | null = null;
  let bestIdx: readonly [number, number] = [-1, -1];
  for (let i = 0; i < lines.length; i += 1) {
    for (let j = i + 1; j < lines.length; j += 1) {
      const hit = intersect2DLinesPair(lines[i]!, lines[j]!);
      if (hit) {
        bestHit = hit;
        bestIdx = [i, j];
        break;
      }
    }
    if (bestHit) break;
  }
  if (!bestHit) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Corresponding vertex lines AA\', BB\', CC\' are parallel; perspective center lies at infinity.',
      { reason: 'perspective-center-at-infinity' },
    );
  }
  const scale = Math.max(1, Math.hypot(bestHit[0], bestHit[1]));
  for (let k = 0; k < lines.length; k += 1) {
    if (k === bestIdx[0] || k === bestIdx[1]) continue;
    const ln = lines[k]!;
    const dist = Math.abs(ln.a * bestHit[0] + ln.b * bestHit[1] + ln.c) / Math.hypot(ln.a, ln.b);
    if (dist > 1e-5 * scale) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Triangles are not perspective (AA\', BB\', CC\' do not concur).',
        { reason: 'not-perspective' },
      );
    }
  }
  return makePoint(validId, bestHit[0], bestHit[1], undefined, meta, op);
}

function buildPonceletPoint(
  validId: Identifier,
  pts: readonly [PointEntity, PointEntity, PointEntity, PointEntity],
  meta: Readonly<Record<string, unknown>> | undefined,
  op: string,
): PointEntity {
  const [A, B, C, D] = pts;
  const triples: readonly (readonly [PointEntity, PointEntity, PointEntity])[] = [
    [A, B, C],
    [A, B, D],
    [A, C, D],
    [B, C, D],
  ];
  const nineCircles: { readonly cx: number; readonly cy: number; readonly r: number }[] = [];
  for (let i = 0; i < triples.length; i += 1) {
    const [p, q, r] = triples[i]!;
    const bx = q.x - p.x;
    const by = q.y - p.y;
    const cx = r.x - p.x;
    const cy = r.y - p.y;
    const det = 2 * (bx * cy - by * cx);
    const scale = Math.max(1, bx * bx + by * by, cx * cx + cy * cy);
    if (Math.abs(det) <= EPSILON * scale) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Three of the four points are collinear; Euler-Poncelet point is undefined.',
        { reason: 'collinear-points' },
      );
    }
    const b2 = bx * bx + by * by;
    const c2 = cx * cx + cy * cy;
    const ox = p.x + (cy * b2 - by * c2) / det;
    const oy = p.y + (bx * c2 - cx * b2) / det;
    const R = Math.hypot(ox - p.x, oy - p.y);
    const hx = p.x + q.x + r.x - 2 * ox;
    const hy = p.y + q.y + r.y - 2 * oy;
    nineCircles.push({ cx: (ox + hx) / 2, cy: (oy + hy) / 2, r: R / 2 });
  }

  const maxR = Math.max(1, ...nineCircles.map((c) => c.r));
  let allSame = true;
  const c0 = nineCircles[0]!;
  for (let i = 1; i < 4; i += 1) {
    const ci = nineCircles[i]!;
    if (Math.hypot(ci.cx - c0.cx, ci.cy - c0.cy) + Math.abs(ci.r - c0.r) > 1e-7 * maxR) {
      allSame = false;
      break;
    }
  }
  if (allSame) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Four points form an orthocentric system whose nine-point circles coincide; Poncelet point is indeterminate.',
      { reason: 'orthocentric-system' },
    );
  }

  const candidates: (readonly [number, number])[] = [];
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      const ca = nineCircles[i]!;
      const cb = nineCircles[j]!;
      const dx = cb.cx - ca.cx;
      const dy = cb.cy - ca.cy;
      const d = Math.hypot(dx, dy);
      if (d <= 1e-9 * maxR) continue;
      if (d > ca.r + cb.r + 1e-6 * maxR || d < Math.abs(ca.r - cb.r) - 1e-6 * maxR) continue;
      const aProj = (ca.r * ca.r - cb.r * cb.r + d * d) / (2 * d);
      const hSq = Math.max(0, ca.r * ca.r - aProj * aProj);
      const h = Math.sqrt(hSq);
      const mx = ca.cx + (aProj * dx) / d;
      const my = ca.cy + (aProj * dy) / d;
      if (h <= 1e-10 * maxR) {
        candidates.push([mx, my]);
      } else {
        const px = (-h * dy) / d;
        const py = (h * dx) / d;
        candidates.push([mx + px, my + py], [mx - px, my - py]);
      }
    }
  }

  let bestPt: readonly [number, number] | null = null;
  let bestErr = Infinity;
  for (const cand of candidates) {
    let err = 0;
    for (const nc of nineCircles) {
      const e = Math.abs(Math.hypot(cand[0] - nc.cx, cand[1] - nc.cy) - nc.r);
      if (e > err) err = e;
    }
    if (err < bestErr) {
      bestErr = err;
      bestPt = cand;
    }
  }
  if (!bestPt || bestErr > 1e-5 * maxR) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Failed to locate a unique Euler-Poncelet point.',
      { reason: 'poncelet-not-found', residual: bestErr },
    );
  }
  return makePoint(validId, bestPt[0], bestPt[1], undefined, meta, op);
}

function buildJohnsonCirclesPoint(
  validId: Identifier,
  circles: readonly [CircleEntity, CircleEntity, CircleEntity],
  meta: Readonly<Record<string, unknown>> | undefined,
  op: string,
): PointEntity {
  const [c1, c2, c3] = circles;
  assert2DCircleEntity(c1, op);
  assert2DCircleEntity(c2, op);
  assert2DCircleEntity(c3, op);
  const rRef = Math.max(1, c1.radius, c2.radius, c3.radius);
  if (Math.abs(c1.radius - c2.radius) > 1e-6 * rRef || Math.abs(c2.radius - c3.radius) > 1e-6 * rRef) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Johnson point requires three congruent circles with equal radii.',
      { reason: 'unequal-radii' },
    );
  }
  const dx = c2.center.x - c1.center.x;
  const dy = c2.center.y - c1.center.y;
  const d = Math.hypot(dx, dy);
  if (d <= 1e-8 * rRef || d > c1.radius + c2.radius + 1e-7 * rRef) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Johnson circles do not share a unique common intersection point.',
      { reason: 'no-common-johnson-point' },
    );
  }
  const aProj = (c1.radius * c1.radius - c2.radius * c2.radius + d * d) / (2 * d);
  const hSq = Math.max(0, c1.radius * c1.radius - aProj * aProj);
  const h = Math.sqrt(hSq);
  const mx = c1.center.x + (aProj * dx) / d;
  const my = c1.center.y + (aProj * dy) / d;
  const candidates: (readonly [number, number])[] =
    h <= 1e-10 * rRef
      ? [[mx, my]]
      : [
          [mx + (-h * dy) / d, my + (h * dx) / d],
          [mx - (-h * dy) / d, my - (h * dx) / d],
        ];
  let bestPt: readonly [number, number] | null = null;
  let bestErr = Infinity;
  for (const cand of candidates) {
    const err = Math.abs(Math.hypot(cand[0] - c3.center.x, cand[1] - c3.center.y) - c3.radius);
    if (err < bestErr) {
      bestErr = err;
      bestPt = cand;
    }
  }
  if (!bestPt || bestErr > 1e-5 * rRef) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'The three circles do not concur at a common Johnson point.',
      { reason: 'no-common-johnson-point', residual: bestErr },
    );
  }
  return makePoint(validId, bestPt[0], bestPt[1], undefined, meta, op);
}

function buildCommonPerpendicularLine(
  validId: Identifier,
  l1: LineEntity,
  l2: LineEntity,
  segmentOpt: boolean | undefined,
  tol: number,
  meta: Readonly<Record<string, unknown>> | undefined,
  op: string,
): LineEntity {
  const is3D =
    Boolean(l1.is3D || l2.is3D) ||
    l1.p1.z !== undefined ||
    l1.p2.z !== undefined ||
    l2.p1.z !== undefined ||
    l2.p2.z !== undefined;
  const u1 = lineDirection3DVec(l1, op);
  const u2 = lineDirection3DVec(l2, op);
  const nx = u1[1] * u2[2] - u1[2] * u2[1];
  const ny = u1[2] * u2[0] - u1[0] * u2[2];
  const nz = u1[0] * u2[1] - u1[1] * u2[0];
  const nLen = Math.hypot(nx, ny, nz);
  if (nLen <= Math.max(tol, 1e-9)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Parallel or coincident lines do not have a unique common perpendicular.',
      { reason: 'parallel-lines' },
    );
  }
  const p1z = l1.p1.z ?? 0;
  const p2z = l2.p1.z ?? 0;
  const wx = l1.p1.x - l2.p1.x;
  const wy = l1.p1.y - l2.p1.y;
  const wz = p1z - p2z;
  const d = u1[0] * u2[0] + u1[1] * u2[1] + u1[2] * u2[2];
  const b1 = u1[0] * wx + u1[1] * wy + u1[2] * wz;
  const b2 = u2[0] * wx + u2[1] * wy + u2[2] * wz;
  const denom = Math.max(EPSILON, 1 - d * d);
  const s = (d * b2 - b1) / denom;
  const t = (b2 - d * b1) / denom;
  const h1x = l1.p1.x + s * u1[0];
  const h1y = l1.p1.y + s * u1[1];
  const h1z = p1z + s * u1[2];
  const h2x = l2.p1.x + t * u2[0];
  const h2y = l2.p1.y + t * u2[1];
  const h2z = p2z + t * u2[2];
  const distFeet = Math.hypot(h2x - h1x, h2y - h1y, h2z - h1z);

  if (distFeet <= tol) {
    // Intersecting lines: common perpendicular passes through intersection along u1 x u2
    const P = makePoint(`${validId}_H`, h1x, h1y, h1z, undefined, op);
    const Q = makePoint(
      `${validId}_dir`,
      h1x + nx / nLen,
      h1y + ny / nLen,
      h1z + nz / nLen,
      undefined,
      op,
    );
    return makeLineFromPoints(validId, P, Q, segmentOpt ?? false, meta, op);
  }

  const H1 = makePoint(`${validId}_H1`, h1x, h1y, is3D ? h1z : undefined, undefined, op);
  const H2 = makePoint(`${validId}_H2`, h2x, h2y, is3D ? h2z : undefined, undefined, op);
  return makeLineFromPoints(validId, H1, H2, segmentOpt ?? true, meta, op);
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function orthoBasisFromNormal(normal: Point3D): readonly [Point3D, Point3D] {
  const nLen = Math.hypot(normal[0], normal[1], normal[2]) || 1;
  const nx = normal[0] / nLen;
  const ny = normal[1] / nLen;
  const nz = normal[2] / nLen;
  const ref: Point3D = Math.abs(nx) < 0.8 ? [1, 0, 0] : [0, 1, 0];
  const e1x = ny * ref[2] - nz * ref[1];
  const e1y = nz * ref[0] - nx * ref[2];
  const e1z = nx * ref[1] - ny * ref[0];
  const l1 = Math.hypot(e1x, e1y, e1z) || 1;
  const u1: Point3D = [e1x / l1, e1y / l1, e1z / l1];
  const u2: Point3D = [ny * u1[2] - nz * u1[1], nz * u1[0] - nx * u1[2], nx * u1[1] - ny * u1[0]];
  return [u1, u2] as const;
}

export function generateRandomPointsInternal(
  spec: RandomPointsSpec,
  count: number,
  options: {
    readonly seed?: number | undefined;
    readonly rand?: (() => number) | undefined;
    readonly id?: Identifier | undefined;
    readonly idPrefix?: string | undefined;
    readonly signal?: { readonly aborted: boolean } | undefined;
    readonly meta?: Readonly<Record<string, unknown>> | undefined;
  } = {},
  op = 'generateRandomPoints',
): readonly PointEntity[] {
  assertPlainObject(spec, op);
  rejectUnknownKeys(
    spec,
    [
      'mode',
      'on',
      'in',
      'segment',
      'line',
      'circle',
      'triangle',
      'arc',
      'conic',
      'sphere',
      'rangeX',
      'rangeY',
      'rangeZ',
      'tRange',
      'seed',
      'id',
      'idPrefix',
    ],
    op,
  );
  const nCount = Math.floor(validateFinite(count, op, 'count'));
  if (nCount < 1 || nCount > 10000) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'count must be between 1 and 10000.');
  }

  const seedRaw = options.seed ?? spec.seed;
  const rand: () => number =
    seedRaw !== undefined
      ? mulberry32(Math.floor(validateFinite(seedRaw, op, 'seed')))
      : options.rand !== undefined
        ? options.rand
        : hasGlobalSeed()
          ? mulberry32(Math.floor(nextGlobalRandom() * 0xffffffff))
          : mulberry32(Math.floor(Math.random() * 0xffffffff));

  let mode: RandomPointMode | undefined = spec.mode;
  let targetEntity: GeoEntity | undefined =
    spec.on ??
    (spec.in !== undefined && typeof spec.in === 'object' && 'kind' in spec.in
      ? (spec.in as GeoEntity)
      : undefined) ??
    spec.circle ??
    spec.triangle ??
    spec.arc ??
    spec.conic ??
    spec.sphere ??
    spec.line;

  const isInMode = spec.in !== undefined;
  if (mode === undefined) {
    if (spec.segment !== undefined) {
      mode = 'on-segment';
    } else if (
      spec.rangeX !== undefined ||
      spec.rangeY !== undefined ||
      (spec.in !== undefined && !('kind' in spec.in))
    ) {
      mode = 'in-box';
    } else if (targetEntity !== undefined) {
      switch (targetEntity.kind) {
        case 'line':
          mode = targetEntity.segment ? 'on-segment' : 'on-line';
          break;
        case 'circle':
          mode = isInMode ? 'in-circle' : 'on-circle';
          break;
        case 'triangle':
          mode = isInMode ? 'in-triangle' : 'on-triangle';
          break;
        case 'arc':
          mode = 'on-arc';
          break;
        case 'conic':
          mode = isInMode ? 'in-conic' : 'on-conic';
          break;
        case 'sphere':
          mode = isInMode ? 'in-sphere' : 'on-sphere';
          break;
        default:
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.WRONG_KIND,
            op,
            `Unsupported target entity kind "${targetEntity.kind}" for random point generation.`,
          );
      }
    } else {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'Random point spec requires "mode", "on", "in", "segment", or an entity target.',
      );
    }
  }

  const boxSpec =
    spec.in !== undefined && typeof spec.in === 'object' && !('kind' in spec.in)
      ? (spec.in as {
          readonly rangeX: readonly [number, number];
          readonly rangeY: readonly [number, number];
          readonly rangeZ?: readonly [number, number] | undefined;
        })
      : undefined;

  const prefix = options.idPrefix ?? spec.idPrefix ?? 'R';
  const singleId = options.id ?? spec.id;
  const nextId = (idx: number): Identifier =>
    nCount === 1 && singleId !== undefined ? singleId : `${prefix}_${idx}`;
  const checkAbort = (): void => {
    if (options.signal?.aborted) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.ABORTED, op, 'Random point generation aborted.');
    }
  };
  const out: PointEntity[] = [];

  if (mode === 'on-segment') {
    let p1: PointEntity;
    let p2: PointEntity;
    if (Array.isArray(spec.segment)) {
      if (spec.segment.length !== 2) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'segment tuple must contain 2 points.');
      }
      p1 = coercePoint(spec.segment[0], op, 'segment[0]');
      p2 = coercePoint(spec.segment[1], op, 'segment[1]');
    } else {
      const segLine =
        (spec.segment as LineEntity | undefined) ??
        (targetEntity as LineEntity | undefined);
      validateEntityKind(segLine, ['line'], op);
      p1 = segLine!.p1;
      p2 = segLine!.p2;
    }
    const hasZ = p1.z !== undefined || p2.z !== undefined;
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      const u = rand();
      out.push(
        makePoint(
          nextId(i),
          p1.x + u * (p2.x - p1.x),
          p1.y + u * (p2.y - p1.y),
          hasZ ? (p1.z ?? 0) + u * ((p2.z ?? 0) - (p1.z ?? 0)) : undefined,
          nCount === 1 ? options.meta : undefined,
          op,
        ),
      );
    }
    return Object.freeze(out);
  }

  if (mode === 'on-line') {
    const ln = (spec.line ?? targetEntity) as LineEntity | undefined;
    validateEntityKind(ln, ['line'], op);
    const tRange = spec.tRange ?? [-10, 10];
    const tMin = validateFinite(tRange[0], op, 'tRange[0]');
    const tMax = validateFinite(tRange[1], op, 'tRange[1]');
    const is3D = Boolean(ln!.is3D || ln!.p1.z !== undefined || ln!.p2.z !== undefined);
    const dir = lineDirection3DVec(ln!, op);
    const baseZ = ln!.p1.z ?? 0;
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      const t = tMin + rand() * (tMax - tMin);
      out.push(
        makePoint(
          nextId(i),
          ln!.p1.x + t * dir[0],
          ln!.p1.y + t * dir[1],
          is3D ? baseZ + t * dir[2] : undefined,
          nCount === 1 ? options.meta : undefined,
          op,
        ),
      );
    }
    return Object.freeze(out);
  }

  if (mode === 'on-circle' || mode === 'in-circle') {
    const cir = (spec.circle ?? targetEntity) as CircleEntity | undefined;
    validateEntityKind(cir, ['circle'], op);
    const is3D = Boolean(cir!.is3D || cir!.normal !== undefined || cir!.center.z !== undefined);
    const basis = is3D ? orthoBasisFromNormal(cir!.normal ?? [0, 0, 1]) : undefined;
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      const theta = rand() * 2 * Math.PI;
      const r = mode === 'in-circle' ? cir!.radius * Math.sqrt(rand()) : cir!.radius;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      if (basis) {
        const [e1, e2] = basis;
        out.push(
          makePoint(
            nextId(i),
            cir!.center.x + r * (c * e1[0] + s * e2[0]),
            cir!.center.y + r * (c * e1[1] + s * e2[1]),
            (cir!.center.z ?? 0) + r * (c * e1[2] + s * e2[2]),
            nCount === 1 ? options.meta : undefined,
            op,
          ),
        );
      } else {
        out.push(
          makePoint(
            nextId(i),
            cir!.center.x + r * c,
            cir!.center.y + r * s,
            undefined,
            nCount === 1 ? options.meta : undefined,
            op,
          ),
        );
      }
    }
    return Object.freeze(out);
  }

  if (mode === 'on-triangle' || mode === 'in-triangle') {
    const tri = (spec.triangle ?? targetEntity) as TriangleEntity | undefined;
    validateEntityKind(tri, ['triangle'], op);
    const [A, B, C] = tri!.vertices;
    const hasZ = A.z !== undefined || B.z !== undefined || C.z !== undefined;
    if (mode === 'in-triangle') {
      for (let i = 0; i < nCount; i += 1) {
        checkAbort();
        let u = rand();
        let v = rand();
        if (u + v > 1) {
          u = 1 - u;
          v = 1 - v;
        }
        const w = 1 - u - v;
        out.push(
          makePoint(
            nextId(i),
            w * A.x + u * B.x + v * C.x,
            w * A.y + u * B.y + v * C.y,
            hasZ ? w * (A.z ?? 0) + u * (B.z ?? 0) + v * (C.z ?? 0) : undefined,
            nCount === 1 ? options.meta : undefined,
            op,
          ),
        );
      }
      return Object.freeze(out);
    }
    const [a, b, c] = triangleSides(tri!);
    const perim = a + b + c;
    if (perim <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate triangle perimeter is zero.');
    }
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      const sPick = rand() * perim;
      let P1: PointEntity;
      let P2: PointEntity;
      let frac: number;
      if (sPick < c) {
        P1 = A;
        P2 = B;
        frac = sPick / c;
      } else if (sPick < c + a) {
        P1 = B;
        P2 = C;
        frac = (sPick - c) / a;
      } else {
        P1 = C;
        P2 = A;
        frac = (sPick - c - a) / b;
      }
      out.push(
        makePoint(
          nextId(i),
          P1.x + frac * (P2.x - P1.x),
          P1.y + frac * (P2.y - P1.y),
          hasZ ? (P1.z ?? 0) + frac * ((P2.z ?? 0) - (P1.z ?? 0)) : undefined,
          nCount === 1 ? options.meta : undefined,
          op,
        ),
      );
    }
    return Object.freeze(out);
  }

  if (mode === 'on-arc') {
    const arc = (spec.arc ?? targetEntity) as ArcEntity | undefined;
    validateEntityKind(arc, ['arc'], op);
    let sweep = arc!.endAngle - arc!.startAngle;
    if (arc!.anticlockwise) sweep = -sweep;
    const norm = ((sweep % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const totalSweep = norm === 0 && Math.abs(sweep) > EPSILON ? 2 * Math.PI : norm;
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      const u = rand();
      const theta = arc!.anticlockwise ? arc!.startAngle - u * totalSweep : arc!.startAngle + u * totalSweep;
      out.push(
        makePoint(
          nextId(i),
          arc!.center.x + arc!.radius * Math.cos(theta),
          arc!.center.y + arc!.radius * Math.sin(theta),
          undefined,
          nCount === 1 ? options.meta : undefined,
          op,
        ),
      );
    }
    return Object.freeze(out);
  }

  if (mode === 'on-conic' || mode === 'in-conic') {
    const conic = (spec.conic ?? targetEntity) as ConicEntity | undefined;
    validateEntityKind(conic, ['conic'], op);
    let kind: 'ellipse' | 'hyperbola' | 'parabola';
    let cx = conic!.center.x;
    let cy = conic!.center.y;
    let angle = conic!.rotation ?? 0;
    let a = conic!.semiMajor;
    let b = conic!.semiMinor;
    let f = conic!.focalLength;
    if (conic!.conicType === 'general' || (a === undefined && f === undefined)) {
      if (!conic!.coefficients) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Conic lacks canonical geometry or coefficients.');
      }
      const dec = summarizeQuadraticConic(conic!.coefficients, op);
      kind = dec.conicType;
      cx = dec.centerX;
      cy = dec.centerY;
      angle = dec.rotation;
      a = dec.semiMajor;
      b = dec.semiMinor;
      f = dec.focalLength;
    } else {
      kind = conic!.conicType as 'ellipse' | 'hyperbola' | 'parabola';
    }
    if (mode === 'in-conic' && kind !== 'ellipse') {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'in-conic is only defined for bounded ellipse conics.',
        { reason: 'unbounded-conic', conicType: conic!.conicType },
      );
    }
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const toWorld = (lu: number, lv: number): readonly [number, number] => [
      cx + lu * cos - lv * sin,
      cy + lu * sin + lv * cos,
    ];
    const tRange = spec.tRange ?? (kind === 'hyperbola' ? [-2, 2] : [-4, 4]);
    const tMin = validateFinite(tRange[0], op, 'tRange[0]');
    const tMax = validateFinite(tRange[1], op, 'tRange[1]');
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      let wx = cx;
      let wy = cy;
      if (kind === 'ellipse' && a !== undefined && b !== undefined) {
        const theta = rand() * 2 * Math.PI;
        const scale = mode === 'in-conic' ? Math.sqrt(rand()) : 1;
        [wx, wy] = toWorld(a * scale * Math.cos(theta), b * scale * Math.sin(theta));
      } else if (kind === 'hyperbola' && a !== undefined && b !== undefined) {
        const branch = rand() < 0.5 ? 1 : -1;
        const t = tMin + rand() * (tMax - tMin);
        [wx, wy] = toWorld(branch * a * Math.cosh(t), b * Math.sinh(t));
      } else if (kind === 'parabola' && f !== undefined && Math.abs(f) > EPSILON) {
        const t = tMin + rand() * (tMax - tMin);
        [wx, wy] = toWorld((t * t) / (4 * f), t);
      } else {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Unsupported conic parameters.');
      }
      out.push(makePoint(nextId(i), wx, wy, undefined, nCount === 1 ? options.meta : undefined, op));
    }
    return Object.freeze(out);
  }

  if (mode === 'in-box') {
    const rx = spec.rangeX ?? boxSpec?.rangeX;
    const ry = spec.rangeY ?? boxSpec?.rangeY;
    const rz = spec.rangeZ ?? boxSpec?.rangeZ;
    if (!Array.isArray(rx) || rx.length !== 2 || !Array.isArray(ry) || ry.length !== 2) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'in-box requires rangeX and rangeY pairs [min, max].',
      );
    }
    const x0 = validateFinite(rx[0], op, 'rangeX[0]');
    const x1 = validateFinite(rx[1], op, 'rangeX[1]');
    const y0 = validateFinite(ry[0], op, 'rangeY[0]');
    const y1 = validateFinite(ry[1], op, 'rangeY[1]');
    const z0 = rz ? validateFinite(rz[0], op, 'rangeZ[0]') : undefined;
    const z1 = rz ? validateFinite(rz[1], op, 'rangeZ[1]') : undefined;
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      const px = x0 + rand() * (x1 - x0);
      const py = y0 + rand() * (y1 - y0);
      const pz = z0 !== undefined && z1 !== undefined ? z0 + rand() * (z1 - z0) : undefined;
      out.push(makePoint(nextId(i), px, py, pz, nCount === 1 ? options.meta : undefined, op));
    }
    return Object.freeze(out);
  }

  if (mode === 'on-sphere' || mode === 'in-sphere') {
    const sph = (spec.sphere ?? targetEntity) as SphereEntity | undefined;
    validateEntityKind(sph, ['sphere'], op);
    const cz = sph!.center.z ?? 0;
    for (let i = 0; i < nCount; i += 1) {
      checkAbort();
      const zu = 2 * rand() - 1;
      const phi = rand() * 2 * Math.PI;
      const rxy = Math.sqrt(Math.max(0, 1 - zu * zu));
      const r = mode === 'in-sphere' ? sph!.radius * Math.cbrt(rand()) : sph!.radius;
      out.push(
        makePoint(
          nextId(i),
          sph!.center.x + r * rxy * Math.cos(phi),
          sph!.center.y + r * rxy * Math.sin(phi),
          cz + r * zu,
          nCount === 1 ? options.meta : undefined,
          op,
        ),
      );
    }
    return Object.freeze(out);
  }

  throw new FastGeoError(
    FASTGEO_ERROR_CODES.INVALID_OPTION,
    op,
    `Unsupported random point mode "${String(mode)}".`,
  );
}

export type SpiralSegmentSpec = LineEntity | readonly [PointInput, PointInput];

export interface SpiralCenterObjectTarget {
  readonly a?: PointInput | undefined;
  readonly b?: PointInput | undefined;
  readonly c?: PointInput | undefined;
  readonly d?: PointInput | undefined;
  readonly segment1?: SpiralSegmentSpec | undefined;
  readonly segment2?: SpiralSegmentSpec | undefined;
}

function resolveSegmentEndpoints(
  seg: SpiralSegmentSpec,
  op: string,
  label: string,
): readonly [PointEntity, PointEntity] {
  if (Array.isArray(seg)) {
    if (seg.length !== 2) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, `${label} must be a 2-tuple [P1, P2].`);
    }
    return [coercePoint(seg[0], op, `${label}_1`), coercePoint(seg[1], op, `${label}_2`)];
  }
  validateEntityKind(seg, ['line'], op);
  return [(seg as LineEntity).p1, (seg as LineEntity).p2];
}

function computeSpiralSimilarityCenterPoint(
  id: Identifier,
  A: PointEntity,
  B: PointEntity,
  C: PointEntity,
  D: PointEntity,
  meta: Readonly<Record<string, unknown>> | undefined,
  op: string,
): PointEntity {
  const hasZ = A.z !== undefined || B.z !== undefined || C.z !== undefined || D.z !== undefined;
  const az = A.z ?? 0;
  const bz = B.z ?? 0;
  const cz = C.z ?? 0;
  const dz = D.z ?? 0;
  const ab: readonly [number, number, number] = [B.x - A.x, B.y - A.y, bz - az];
  const cd: readonly [number, number, number] = [D.x - C.x, D.y - C.y, dz - cz];
  const lenAB = Math.hypot(ab[0], ab[1], ab[2]);
  const lenCD = Math.hypot(cd[0], cd[1], cd[2]);
  if (lenAB <= EPSILON || lenCD <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Spiral center requires two non-degenerate segments.',
      { reason: 'degenerate-segment' },
    );
  }

  let ax = A.x, ay = A.y;
  let bx = B.x, by = B.y;
  let cx = C.x, cy = C.y;
  let dx = D.x, dy = D.y;
  let e1: readonly [number, number, number] | null = null;
  let e2: readonly [number, number, number] | null = null;

  if (hasZ) {
    const cr = [
      ab[1] * cd[2] - ab[2] * cd[1],
      ab[2] * cd[0] - ab[0] * cd[2],
      ab[0] * cd[1] - ab[1] * cd[0],
    ] as const;
    const ac: readonly [number, number, number] = [C.x - A.x, C.y - A.y, cz - az];
    const crLen = Math.hypot(cr[0], cr[1], cr[2]);
    let normal: readonly [number, number, number];
    if (crLen > EPSILON * Math.max(lenAB, lenCD)) {
      normal = [cr[0] / crLen, cr[1] / crLen, cr[2] / crLen];
      const coplanar = Math.abs(ac[0] * normal[0] + ac[1] * normal[1] + ac[2] * normal[2]);
      if (coplanar > 1e-6 * Math.max(1, lenAB, lenCD, Math.hypot(ac[0], ac[1], ac[2]))) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Segments are non-coplanar; 2D spiral center is undefined.',
          { reason: 'non-coplanar-segments' },
        );
      }
    } else {
      // Parallel coplanar segments in 3D: build plane using ac
      const cr2 = [
        ab[1] * ac[2] - ab[2] * ac[1],
        ab[2] * ac[0] - ab[0] * ac[2],
        ab[0] * ac[1] - ab[1] * ac[0],
      ] as const;
      const cr2Len = Math.hypot(cr2[0], cr2[1], cr2[2]);
      if (cr2Len > EPSILON) {
        normal = [cr2[0] / cr2Len, cr2[1] / cr2Len, cr2[2] / cr2Len];
      } else {
        // Collinear 3D segments: pick any orthogonal normal
        const cand: readonly [number, number, number] = Math.abs(ab[0]) < 0.9 * lenAB ? [1, 0, 0] : [0, 1, 0];
        const cr3 = [
          ab[1] * cand[2] - ab[2] * cand[1],
          ab[2] * cand[0] - ab[0] * cand[2],
          ab[0] * cand[1] - ab[1] * cand[0],
        ] as const;
        const cr3Len = Math.hypot(cr3[0], cr3[1], cr3[2]);
        normal = [cr3[0] / cr3Len, cr3[1] / cr3Len, cr3[2] / cr3Len];
      }
    }
    e1 = [ab[0] / lenAB, ab[1] / lenAB, ab[2] / lenAB];
    e2 = [
      normal[1] * e1[2] - normal[2] * e1[1],
      normal[2] * e1[0] - normal[0] * e1[2],
      normal[0] * e1[1] - normal[1] * e1[0],
    ];
    const proj = (pt: PointEntity): readonly [number, number] => {
      const px = pt.x - A.x;
      const py = pt.y - A.y;
      const pz = (pt.z ?? 0) - az;
      return [px * e1![0] + py * e1![1] + pz * e1![2], px * e2![0] + py * e2![1] + pz * e2![2]];
    };
    [ax, ay] = proj(A);
    [bx, by] = proj(B);
    [cx, cy] = proj(C);
    [dx, dy] = proj(D);
  }

  // Complex arithmetic: s = (b*c - a*d) / ((b - a) - (d - c))
  const dr = (bx - ax) - (dx - cx);
  const di = (by - ay) - (dy - cy);
  const denom = dr * dr + di * di;
  if (denom <= EPSILON * EPSILON * Math.max(1, lenAB * lenAB, lenCD * lenCD)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
      op,
      'Translationally equal segments (AB = CD) have no finite spiral similarity center.',
      { reason: 'parallel-equal-segments' },
    );
  }
  const nr = (bx * cx - by * cy) - (ax * dx - ay * dy);
  const ni = (bx * cy + by * cx) - (ax * dy + ay * dx);
  const sx = (nr * dr + ni * di) / denom;
  const sy = (ni * dr - nr * di) / denom;

  if (hasZ && e1 && e2) {
    return makePoint(
      id,
      A.x + sx * e1[0] + sy * e2[0],
      A.y + sx * e1[1] + sy * e2[1],
      az + sx * e1[2] + sy * e2[2],
      meta,
      op,
    );
  }
  return makePoint(id, sx, sy, undefined, meta, op);
}

/**
 * Similarity center:
 * - External (`'external'`, default) or internal (`'internal'`) homothety center of two circles or two spheres.
 * - Direct spiral similarity center (`'spiral' | 'direct'`) sending segment `AB` (or `seg1`) to `CD` (or `seg2`).
 */
export function createSimilarityCenter(
  id: Identifier,
  c1: CircleEntity | SphereEntity,
  c2: CircleEntity | SphereEntity,
  options?: BaseOpts & { readonly kind?: SimilarityCenterKind | undefined },
): PointEntity;
export function createSimilarityCenter(
  id: Identifier,
  seg1: SpiralSegmentSpec,
  seg2: SpiralSegmentSpec,
  options?: BaseOpts & { readonly kind?: SimilarityCenterKind | undefined },
): PointEntity;
export function createSimilarityCenter(
  id: Identifier,
  target: SpiralCenterObjectTarget,
  options?: BaseOpts & { readonly kind?: SimilarityCenterKind | undefined },
): PointEntity;
export function createSimilarityCenter(
  id: Identifier,
  a: PointInput,
  b: PointInput,
  c: PointInput,
  d: PointInput,
  options?: BaseOpts & { readonly kind?: SimilarityCenterKind | undefined },
): PointEntity;
export function createSimilarityCenter(
  id: Identifier,
  arg1: CircleEntity | SphereEntity | SpiralSegmentSpec | SpiralCenterObjectTarget | PointInput,
  arg2?: CircleEntity | SphereEntity | SpiralSegmentSpec | (BaseOpts & { readonly kind?: SimilarityCenterKind | undefined }) | PointInput,
  arg3?: (BaseOpts & { readonly kind?: SimilarityCenterKind | undefined }) | PointInput,
  arg4?: PointInput,
  arg5?: BaseOpts & { readonly kind?: SimilarityCenterKind | undefined },
): PointEntity {
  const op = 'createSimilarityCenter';
  const validId = validateId(id, op);

  // Form: createSimilarityCenter(id, A, B, C, D, options?)
  if (arg4 !== undefined) {
    const opts = arg5 ?? {};
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['kind', 'meta'], op);
    const kind = opts.kind ?? 'spiral';
    if (kind !== 'spiral' && kind !== 'direct') {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Invalid segment similarity center kind "${String(kind)}" (expected 'spiral' or 'direct').`,
      );
    }
    const pA = coercePoint(arg1 as PointInput, op, `${validId}_A`);
    const pB = coercePoint(arg2 as PointInput, op, `${validId}_B`);
    const pC = coercePoint(arg3 as PointInput, op, `${validId}_C`);
    const pD = coercePoint(arg4, op, `${validId}_D`);
    return computeSpiralSimilarityCenterPoint(validId, pA, pB, pC, pD, opts.meta, op);
  }

  // Form: createSimilarityCenter(id, { a, b, c, d } | { segment1, segment2 }, options?)
  if (
    arg1 !== null &&
    typeof arg1 === 'object' &&
    !Array.isArray(arg1) &&
    !('kind' in arg1)
  ) {
    assertPlainObject(arg1, op);
    rejectUnknownKeys(arg1, ['a', 'b', 'c', 'd', 'segment1', 'segment2'], op);
    const obj = arg1 as SpiralCenterObjectTarget;
    const opts = (arg2 ?? {}) as BaseOpts & { readonly kind?: SimilarityCenterKind | undefined };
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['kind', 'meta'], op);
    const kind = opts.kind ?? 'spiral';
    if (kind !== 'spiral' && kind !== 'direct') {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Invalid segment similarity center kind "${String(kind)}" (expected 'spiral' or 'direct').`,
      );
    }
    let pA: PointEntity, pB: PointEntity, pC: PointEntity, pD: PointEntity;
    if (obj.segment1 !== undefined && obj.segment2 !== undefined) {
      [pA, pB] = resolveSegmentEndpoints(obj.segment1, op, 'segment1');
      [pC, pD] = resolveSegmentEndpoints(obj.segment2, op, 'segment2');
    } else if (obj.a !== undefined && obj.b !== undefined && obj.c !== undefined && obj.d !== undefined) {
      pA = coercePoint(obj.a, op, `${validId}_a`);
      pB = coercePoint(obj.b, op, `${validId}_b`);
      pC = coercePoint(obj.c, op, `${validId}_c`);
      pD = coercePoint(obj.d, op, `${validId}_d`);
    } else {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'Segment spiral center requires { segment1, segment2 } or { a, b, c, d }.',
      );
    }
    return computeSpiralSimilarityCenterPoint(validId, pA, pB, pC, pD, opts.meta, op);
  }

  // Form: createSimilarityCenter(id, seg1, seg2, options?) when not circle/sphere pair
  const isCircleOrSphere = (v: unknown): v is CircleEntity | SphereEntity =>
    v !== null && typeof v === 'object' && !Array.isArray(v) && 'kind' in v && ((v as { kind: unknown }).kind === 'circle' || (v as { kind: unknown }).kind === 'sphere');

  if (!isCircleOrSphere(arg1) && !isCircleOrSphere(arg2)) {
    const opts = (arg3 ?? {}) as BaseOpts & { readonly kind?: SimilarityCenterKind | undefined };
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['kind', 'meta'], op);
    const kind = opts.kind ?? 'spiral';
    if (kind !== 'spiral' && kind !== 'direct') {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Invalid segment similarity center kind "${String(kind)}" (expected 'spiral' or 'direct').`,
      );
    }
    const [pA, pB] = resolveSegmentEndpoints(arg1 as SpiralSegmentSpec, op, 'segment1');
    const [pC, pD] = resolveSegmentEndpoints(arg2 as SpiralSegmentSpec, op, 'segment2');
    return computeSpiralSimilarityCenterPoint(validId, pA, pB, pC, pD, opts.meta, op);
  }

  // Existing form: 2 circles or 2 spheres
  const c1 = arg1 as CircleEntity | SphereEntity;
  const c2 = arg2 as CircleEntity | SphereEntity;
  const options = (arg3 ?? {}) as BaseOpts & { readonly kind?: SimilarityCenterKind | undefined };
  validateEntityKind(c1, ['circle', 'sphere'], op);
  validateEntityKind(c2, ['circle', 'sphere'], op);
  if (c1.kind !== c2.kind) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.WRONG_KIND,
      op,
      'createSimilarityCenter requires two circles or two spheres of the same kind.',
    );
  }
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['kind', 'meta'], op);
  const simKind = options.kind ?? 'external';
  if (simKind !== 'external' && simKind !== 'internal') {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `Invalid similarity center kind "${String(simKind)}" (expected 'external' or 'internal').`,
      { kind: simKind },
    );
  }
  const o1 = c1.center;
  const o2 = c2.center;
  const r1 = c1.radius;
  const r2 = c2.radius;
  const hasZ = c1.kind === 'sphere' || o1.z !== undefined || o2.z !== undefined;

  if (simKind === 'external') {
    const denom = r1 - r2;
    if (Math.abs(denom) <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Congruent circles/spheres have no finite external similarity center.',
        { reason: 'equal-radii' },
      );
    }
    const x = (r1 * o2.x - r2 * o1.x) / denom;
    const y = (r1 * o2.y - r2 * o1.y) / denom;
    const z = hasZ ? (r1 * (o2.z ?? 0) - r2 * (o1.z ?? 0)) / denom : undefined;
    return makePoint(validId, x, y, z, options.meta, op);
  }

  const denom = r1 + r2;
  const x = (r1 * o2.x + r2 * o1.x) / denom;
  const y = (r1 * o2.y + r2 * o1.y) / denom;
  const z = hasZ ? (r1 * (o2.z ?? 0) + r2 * (o1.z ?? 0)) / denom : undefined;
  return makePoint(validId, x, y, z, options.meta, op);
}

/**
 * Orthopole (điểm trực cực) of `line` with respect to `triangle`:
 * concurrency point of perpendiculars dropped from projections of vertices A, B, C onto `line`
 * onto opposite sides BC, CA, AB respectively.
 */
export function createOrthopole(
  id: Identifier,
  triangle: TriangleEntity,
  line: LineEntity,
  options: BaseOpts = {},
): PointEntity {
  const op = 'createOrthopole';
  const validId = validateId(id, op);
  validateEntityKind(triangle, ['triangle'], op);
  validateEntityKind(line, ['line'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  assertNonDegenerateTriangle(triangle, op);
  if (Math.hypot(line.a, line.b) <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate line for orthopole.');
  }
  const [A, B, C] = triangle.vertices;
  const [axp, ayp] = projectPointOnLine2D(A, line);
  const [bxp, byp] = projectPointOnLine2D(B, line);
  const Ap = makePoint(`${validId}_Ap`, axp, ayp, undefined, undefined, op);
  const Bp = makePoint(`${validId}_Bp`, bxp, byp, undefined, undefined, op);
  const sideBC = makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op);
  const sideCA = makeLineFromPoints(`${validId}_CA`, C, A, undefined, undefined, op);
  // Perpendicular from Ap to BC has direction (sideBC.a, sideBC.b)
  const perpA = makeLineFromPoints(
    `${validId}_pA`,
    Ap,
    makePoint(`${validId}_pA_d`, Ap.x + sideBC.a, Ap.y + sideBC.b, undefined, undefined, op),
    undefined,
    undefined,
    op,
  );
  const perpB = makeLineFromPoints(
    `${validId}_pB`,
    Bp,
    makePoint(`${validId}_pB_d`, Bp.x + sideCA.a, Bp.y + sideCA.b, undefined, undefined, op),
    undefined,
    undefined,
    op,
  );
  const det = perpA.a * perpB.b - perpB.a * perpA.b;
  if (Math.abs(det) <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate orthopole configuration.');
  }
  const x = (perpA.b * perpB.c - perpB.b * perpA.c) / det;
  const y = (perpB.a * perpA.c - perpA.a * perpB.c) / det;
  return makePoint(validId, x, y, undefined, options.meta, op);
}

export interface CreateMiquelOptions extends BaseOpts {
  readonly id: Identifier;
  readonly p1?: PointInput | undefined;
  readonly p2?: PointInput | undefined;
  readonly p3?: PointInput | undefined;
  readonly p4?: PointInput | undefined;
  readonly lines?: readonly [LineEntity, LineEntity, LineEntity, LineEntity] | undefined;
}

function intersect2DLinesPair(
  l1: LineEntity,
  l2: LineEntity,
): readonly [number, number] | null {
  const n1 = Math.hypot(l1.a, l1.b);
  const n2 = Math.hypot(l2.a, l2.b);
  const det = l1.a * l2.b - l2.a * l1.b;
  if (n1 <= EPSILON || n2 <= EPSILON || Math.abs(det) <= EPSILON * n1 * n2) return null;
  return [(l1.b * l2.c - l2.b * l1.c) / det, (l2.a * l1.c - l1.a * l2.c) / det] as const;
}

function circumcenterOf3LinesPair(
  l1: LineEntity,
  l2: LineEntity,
  l3: LineEntity,
): readonly [number, number] | null {
  const p1 = intersect2DLinesPair(l1, l2);
  const p2 = intersect2DLinesPair(l2, l3);
  const p3 = intersect2DLinesPair(l3, l1);
  if (!p1 || !p2 || !p3) return null;
  const bx = p2[0] - p1[0];
  const by = p2[1] - p1[1];
  const cx = p3[0] - p1[0];
  const cy = p3[1] - p1[1];
  const d = 2 * (bx * cy - by * cx);
  const scale = Math.max(1, bx * bx + by * by, cx * cx + cy * cy);
  if (Math.abs(d) <= EPSILON * scale) return null;
  const b2 = bx * bx + by * by;
  const c2 = cx * cx + cy * cy;
  return [p1[0] + (cy * b2 - by * c2) / d, p1[1] + (bx * c2 - cx * b2) / d] as const;
}

/**
 * Miquel point (điểm Miquel) of a quadrilateral `(A, B, C, D)` or complete quadrilateral of 4 `LineEntity` objects.
 */
export function createMiquelPoint(options: CreateMiquelOptions): PointEntity;
export function createMiquelPoint(
  id: Identifier,
  a: PointInput,
  b: PointInput,
  c: PointInput,
  d: PointInput,
  options?: BaseOpts,
): PointEntity;
export function createMiquelPoint(
  id: Identifier,
  l1: LineEntity,
  l2: LineEntity,
  l3: LineEntity,
  l4: LineEntity,
  options?: BaseOpts,
): PointEntity;
export function createMiquelPoint(
  idOrOpts: Identifier | CreateMiquelOptions,
  aOrL1?: PointInput | LineEntity,
  bOrL2?: PointInput | LineEntity,
  cOrL3?: PointInput | LineEntity,
  dOrL4?: PointInput | LineEntity,
  options?: BaseOpts,
): PointEntity {
  const op = 'createMiquelPoint';
  let validId: Identifier;
  let lines: readonly [LineEntity, LineEntity, LineEntity, LineEntity];
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(idOrOpts, ['id', 'p1', 'p2', 'p3', 'p4', 'lines', 'meta'], op);
    const o = idOrOpts as CreateMiquelOptions;
    validId = validateId(o.id, op);
    meta = o.meta;
    if (o.lines !== undefined) {
      if (!Array.isArray(o.lines) || o.lines.length !== 4) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'lines must be a 4-tuple of LineEntity.');
      }
      for (const l of o.lines) validateEntityKind(l, ['line'], op);
      lines = o.lines;
    } else if (
      o.p1 !== undefined &&
      o.p2 !== undefined &&
      o.p3 !== undefined &&
      o.p4 !== undefined
    ) {
      const A = coercePoint(o.p1, op, 'p1');
      const B = coercePoint(o.p2, op, 'p2');
      const C = coercePoint(o.p3, op, 'p3');
      const D = coercePoint(o.p4, op, 'p4');
      lines = [
        makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op),
        makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op),
        makeLineFromPoints(`${validId}_CD`, C, D, undefined, undefined, op),
        makeLineFromPoints(`${validId}_DA`, D, A, undefined, undefined, op),
      ] as const;
    } else {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.MISSING_FIELD,
        op,
        'createMiquelPoint requires either 4 points (p1..p4) or 4 lines.',
      );
    }
  } else {
    validId = validateId(idOrOpts, op);
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['meta'], op);
      meta = options.meta;
    }
    const isLineQuad =
      !Array.isArray(aOrL1) &&
      typeof aOrL1 === 'object' &&
      aOrL1 !== null &&
      (aOrL1 as { kind?: unknown }).kind === 'line';
    if (isLineQuad) {
      validateEntityKind(aOrL1, ['line'], op);
      validateEntityKind(bOrL2, ['line'], op);
      validateEntityKind(cOrL3, ['line'], op);
      validateEntityKind(dOrL4, ['line'], op);
      lines = [
        aOrL1 as LineEntity,
        bOrL2 as LineEntity,
        cOrL3 as LineEntity,
        dOrL4 as LineEntity,
      ] as const;
    } else {
      const A = coercePoint(aOrL1 as PointInput, op, 'a');
      const B = coercePoint(bOrL2 as PointInput, op, 'b');
      const C = coercePoint(cOrL3 as PointInput, op, 'c');
      const D = coercePoint(dOrL4 as PointInput, op, 'd');
      lines = [
        makeLineFromPoints(`${validId}_AB`, A, B, undefined, undefined, op),
        makeLineFromPoints(`${validId}_BC`, B, C, undefined, undefined, op),
        makeLineFromPoints(`${validId}_CD`, C, D, undefined, undefined, op),
        makeLineFromPoints(`${validId}_DA`, D, A, undefined, undefined, op),
      ] as const;
    }
  }

  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      const others = [0, 1, 2, 3].filter((idx) => idx !== i && idx !== j);
      const k = others[0]!;
      const m = others[1]!;
      const V = intersect2DLinesPair(lines[i]!, lines[j]!);
      if (!V) continue;
      const O1 = circumcenterOf3LinesPair(lines[i]!, lines[j]!, lines[k]!);
      const O2 = circumcenterOf3LinesPair(lines[i]!, lines[j]!, lines[m]!);
      if (!O1 || !O2) continue;
      const dx = O2[0] - O1[0];
      const dy = O2[1] - O1[1];
      const len = Math.hypot(dx, dy);
      if (len <= EPSILON) continue;
      const ux = dx / len;
      const uy = dy / len;
      const proj = (V[0] - O1[0]) * ux + (V[1] - O1[1]) * uy;
      const hx = O1[0] + proj * ux;
      const hy = O1[1] + proj * uy;
      return makePoint(validId, 2 * hx - V[0], 2 * hy - V[1], undefined, meta, op);
    }
  }

  throw new FastGeoError(
    FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
    op,
    'Lines or quadrilateral do not determine a unique finite Miquel point (e.g. concurrent lines or parallelogram).',
    { reason: 'degenerate-complete-quadrilateral' },
  );
}

/**
 * Midpoint of the arc opposite a vertex on a triangle's circumcircle (or midpoint of minor/major arc P1P2 on a circle).
 * For a triangle, `external: false` (default) returns the arc midpoint NOT containing `vertex`
 * (intersection of the internal angle bisector with the circumcircle, i.e. the circumcenter of `ΔIBC`).
 */
export function createArcMidpoint(
  id: Identifier,
  triangle: TriangleEntity,
  options?: BaseOpts & { readonly vertex?: TriangleVertexKind | undefined; readonly external?: boolean | undefined },
): PointEntity;
export function createArcMidpoint(
  id: Identifier,
  circle: CircleEntity,
  p1: PointInput,
  p2: PointInput,
  options?: BaseOpts & {
    readonly major?: boolean | undefined;
    readonly refPoint?: PointInput | undefined;
    readonly which?: 1 | 2 | undefined;
  },
): PointEntity;
export function createArcMidpoint(
  id: Identifier,
  triOrCircle: TriangleEntity | CircleEntity,
  p1OrOpts?: PointInput | (BaseOpts & { readonly vertex?: TriangleVertexKind | undefined; readonly external?: boolean | undefined }),
  p2?: PointInput,
  circleOpts?: BaseOpts & {
    readonly major?: boolean | undefined;
    readonly refPoint?: PointInput | undefined;
    readonly which?: 1 | 2 | undefined;
  },
): PointEntity {
  const op = 'createArcMidpoint';
  const validId = validateId(id, op);
  validateEntityKind(triOrCircle, ['triangle', 'circle'], op);

  if (triOrCircle.kind === 'triangle') {
    const opts = (p1OrOpts ?? {}) as BaseOpts & {
      readonly vertex?: TriangleVertexKind | undefined;
      readonly external?: boolean | undefined;
    };
    assertPlainObject(opts, op);
    rejectUnknownKeys(opts, ['vertex', 'external', 'meta'], op);
    const vertex = validateTriangleVertex(opts.vertex ?? 'A', op);
    if (opts.external !== undefined && typeof opts.external !== 'boolean') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "external" must be a boolean.');
    }
    const external = opts.external ?? false;
    assertNonDegenerateTriangle(triOrCircle, op);
    const [V, P, Q] = resolveTriangleVertexParts(triOrCircle, vertex);
    const O = circumcenterPoint(`${validId}_O`, triOrCircle, op);
    const R = Math.hypot(V.x - O.x, V.y - O.y);
    const dx = Q.x - P.x;
    const dy = Q.y - P.y;
    const len = Math.hypot(dx, dy);
    // Unit normal of PQ; orient so that dot(n, V - P) < 0 (pointing to side opposite V)
    let nx = -dy / len;
    let ny = dx / len;
    if ((V.x - P.x) * nx + (V.y - P.y) * ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const sign = external ? -1 : 1;
    return makePoint(validId, O.x + sign * R * nx, O.y + sign * R * ny, undefined, opts.meta, op);
  }

  const circle = triOrCircle;
  const A = coercePoint(p1OrOpts as PointInput, op, 'p1');
  const B = coercePoint(p2 as PointInput, op, 'p2');
  const opts = circleOpts ?? {};
  assertPlainObject(opts, op);
  rejectUnknownKeys(opts, ['major', 'refPoint', 'which', 'meta'], op);
  if (opts.major !== undefined && typeof opts.major !== 'boolean') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "major" must be a boolean.');
  }
  if (opts.which !== undefined && opts.which !== 1 && opts.which !== 2) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'Option "which" must be 1 or 2.');
  }
  const modeCount =
    (opts.major !== undefined ? 1 : 0) +
    (opts.refPoint !== undefined ? 1 : 0) +
    (opts.which !== undefined ? 1 : 0);
  if (modeCount > 1) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      'Specify at most one of "major", "refPoint", or "which".',
    );
  }

  const cx = circle.center.x;
  const cy = circle.center.y;
  const l1 = Math.hypot(A.x - cx, A.y - cy);
  const l2 = Math.hypot(B.x - cx, B.y - cy);
  if (l1 <= EPSILON || l2 <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      'Arc endpoints cannot coincide with the circle center.',
    );
  }
  const ux1 = (A.x - cx) / l1;
  const uy1 = (A.y - cy) / l1;
  const ux2 = (B.x - cx) / l2;
  const uy2 = (B.y - cy) / l2;
  const sx = ux1 + ux2;
  const sy = uy1 + uy2;
  const sLen = Math.hypot(sx, sy);
  let mx: number;
  let my: number;
  if (sLen <= EPSILON) {
    mx = -uy1;
    my = ux1;
  } else {
    mx = sx / sLen;
    my = sy / sLen;
  }

  let sign = opts.major || opts.which === 2 ? -1 : 1;
  if (opts.refPoint !== undefined) {
    const refPt = coercePoint(opts.refPoint, op, 'refPoint');
    const lr = Math.hypot(refPt.x - cx, refPt.y - cy);
    if (lr <= EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'refPoint cannot coincide with the circle center.',
      );
    }
    const wrap2Pi = (ang: number): number => {
      const twoPi = 2 * Math.PI;
      const m = ((ang % twoPi) + twoPi) % twoPi;
      return m;
    };
    const angA = Math.atan2(uy1, ux1);
    const dB = wrap2Pi(Math.atan2(uy2, ux2) - angA);
    const dR = wrap2Pi(Math.atan2(refPt.y - cy, refPt.x - cx) - angA);
    const dM1 = wrap2Pi(Math.atan2(my, mx) - angA);
    if (dR <= 1e-9 || Math.abs(dR - 2 * Math.PI) <= 1e-9 || Math.abs(dR - dB) <= 1e-9) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_INPUT,
        op,
        'refPoint lies on the same ray as an arc endpoint; cannot disambiguate arc.',
      );
    }
    const rInFirst = dR > 0 && dR < dB;
    const m1InFirst = dM1 > 0 && dM1 < dB;
    sign = rInFirst === m1InFirst ? -1 : 1;
  }

  return makePoint(
    validId,
    cx + sign * circle.radius * mx,
    cy + sign * circle.radius * my,
    undefined,
    opts.meta,
    op,
  );
}

// ============================================================================
// 2c: 6 Geometric Transformations
// ============================================================================

function transformConicAffine(
  conic: ConicEntity,
  // Inverse affine substitution: old (x, y) = (p0 + p1*x' + p2*y', q0 + q1*x' + q2*y')
  p0: number,
  p1: number,
  p2: number,
  q0: number,
  q1: number,
  q2: number,
  op: string,
): ConicEntity {
  const [A, B, C, D, E, F] = conicToCoefficients(conic, op);
  const Ap = A * p1 * p1 + B * p1 * q1 + C * q1 * q1;
  const Bp = 2 * A * p1 * p2 + B * (p1 * q2 + p2 * q1) + 2 * C * q1 * q2;
  const Cp = A * p2 * p2 + B * p2 * q2 + C * q2 * q2;
  const Dp = 2 * A * p0 * p1 + B * (p0 * q1 + p1 * q0) + 2 * C * q0 * q1 + D * p1 + E * q1;
  const Ep = 2 * A * p0 * p2 + B * (p0 * q2 + p2 * q0) + 2 * C * q0 * q2 + D * p2 + E * q2;
  const Fp = A * p0 * p0 + B * p0 * q0 + C * q0 * q0 + D * p0 + E * q0 + F;
  return createConic({
    id: conic.id,
    coefficients: [Ap, Bp, Cp, Dp, Ep, Fp],
    ...(conic.meta !== undefined ? { meta: conic.meta } : {}),
  });
}

function mapEntityPoints(
  entity: GeoEntity,
  fn: (p: PointEntity) => PointEntity,
  operation: string,
): GeoEntity {
  switch (entity.kind) {
    case 'point':
      return fn(entity);
    case 'line':
      return makeLineFromPoints(entity.id, fn(entity.p1), fn(entity.p2), entity.segment, entity.meta, operation);
    case 'circle':
      return createCircle({
        id: entity.id,
        center: fn(entity.center),
        radius: entity.radius,
        ...(entity.normal !== undefined ? { normal: entity.normal } : {}),
        ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
      });
    case 'arc':
      return createArc(entity.id, fn(entity.center), entity.radius, entity.startAngle, entity.endAngle, {
        anticlockwise: entity.anticlockwise,
        meta: entity.meta,
      });
    case 'sector':
      return createSector(entity.id, fn(entity.center), entity.radius, entity.startAngle, entity.endAngle, {
        anticlockwise: entity.anticlockwise,
        sectorType: entity.sectorType,
        innerRadius: entity.innerRadius,
        meta: entity.meta,
      });
    case 'triangle':
      return createTriangle(
        entity.id,
        fn(entity.vertices[0]),
        fn(entity.vertices[1]),
        fn(entity.vertices[2]),
        { meta: entity.meta },
      );
    case 'sphere':
      return createSphere(entity.id, fn(entity.center), entity.radius, { meta: entity.meta });
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.WRONG_KIND,
        operation,
        `Transform is not supported for entity kind "${entity.kind}".`,
      );
  }
}

export function translate<T extends GeoEntity>(entity: T, vector: VectorInput): T;
export function translate<T extends GeoEntity>(entity: T, dx: number, dy: number, dz?: number): T;
export function translate<T extends GeoEntity>(
  entity: T,
  dxOrVector: number | VectorInput,
  dy?: number,
  dz?: number,
): T {
  const op = 'translate';
  let fdx: number;
  let fdy: number;
  let fdz: number | undefined;
  if (typeof dxOrVector === 'number') {
    fdx = validateFinite(dxOrVector, op, 'dx');
    fdy = validateFinite(dy, op, 'dy');
    fdz = dz !== undefined ? validateFinite(dz, op, 'dz') : undefined;
  } else {
    const v = extractDirection3D(dxOrVector, op);
    fdx = v.vec[0];
    fdy = v.vec[1];
    fdz = v.hasZ ? v.vec[2] : undefined;
  }

  if (entity.kind === 'vector') {
    const newOrigin = entity.origin
      ? makePoint(
          entity.origin.id,
          entity.origin.x + fdx,
          entity.origin.y + fdy,
          entity.origin.z !== undefined || fdz !== undefined ? (entity.origin.z ?? 0) + (fdz ?? 0) : undefined,
          entity.origin.meta,
          op,
        )
      : undefined;
    return createVector(entity.id, entity.dx, entity.dy, entity.dz, {
      origin: newOrigin,
      meta: entity.meta,
    }) as T;
  }
  if (entity.kind === 'plane') {
    const newPt = makePoint(
      entity.point.id,
      entity.point.x + fdx,
      entity.point.y + fdy,
      (entity.point.z ?? 0) + (fdz ?? 0),
      entity.point.meta,
      op,
    );
    return createPlane(entity.id, newPt, entity.normal, {
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    }) as T;
  }
  if (entity.kind === 'conic') {
    return transformConicAffine(entity, -fdx, 1, 0, -fdy, 0, 1, op) as T;
  }

  return mapEntityPoints(
    entity,
    (p) =>
      makePoint(
        p.id,
        p.x + fdx,
        p.y + fdy,
        p.z !== undefined || fdz !== undefined ? (p.z ?? 0) + (fdz ?? 0) : undefined,
        p.meta,
        op,
      ),
    op,
  ) as T;
}

export type RotateTarget = PointInput | LineEntity | RotateAxisSpec | RotateOptions;

function isEntityOfKind<K extends GeoEntity['kind']>(
  val: unknown,
  kind: K,
): val is Extract<GeoEntity, { readonly kind: K }> {
  return (
    val !== null &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'kind' in val &&
    (val as { readonly kind?: unknown }).kind === kind
  );
}

function isRotateAxisObject(val: unknown): val is RotateAxisSpec {
  return (
    val !== null &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'point' in val &&
    'direction' in val &&
    !('kind' in val)
  );
}

function isRotateOptionsObject(val: unknown): val is RotateOptions {
  return (
    val !== null &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    !('kind' in val) &&
    !('point' in val && 'direction' in val)
  );
}

function resolveRotationAxis3D(
  centerOrTarget: RotateTarget | undefined,
  op: string,
): {
  readonly is3D: boolean;
  readonly ox: number;
  readonly oy: number;
  readonly oz: number;
  readonly ux: number;
  readonly uy: number;
  readonly uz: number;
  readonly unit: AngleUnit;
} {
  let centerInput: PointInput = [0, 0];
  let axisSpec: LineEntity | VectorEntity | Point3D | RotateAxisSpec | undefined;
  let unit: AngleUnit = 'rad';

  if (centerOrTarget !== undefined) {
    if (isEntityOfKind(centerOrTarget, 'line') || isRotateAxisObject(centerOrTarget)) {
      axisSpec = centerOrTarget;
    } else if (isRotateOptionsObject(centerOrTarget)) {
      assertPlainObject(centerOrTarget, op);
      rejectUnknownKeys(centerOrTarget, ['center', 'axis', 'unit'], op);
      if (centerOrTarget.center !== undefined) centerInput = centerOrTarget.center;
      axisSpec = centerOrTarget.axis;
      if (centerOrTarget.unit !== undefined) {
        if (centerOrTarget.unit !== 'rad' && centerOrTarget.unit !== 'deg') {
          throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'unit must be "rad" or "deg".');
        }
        unit = centerOrTarget.unit;
      }
    } else {
      centerInput = centerOrTarget as PointInput;
    }
  }

  if (axisSpec === undefined) {
    const c = coercePoint(centerInput, op, 'center');
    return { is3D: false, ox: c.x, oy: c.y, oz: c.z ?? 0, ux: 0, uy: 0, uz: 1, unit };
  }

  let originPt: PointEntity;
  let dx: number, dy: number, dz: number;
  if (isEntityOfKind(axisSpec, 'line')) {
    originPt = axisSpec.p1;
    const dvec = lineDirection3DVec(axisSpec, op);
    dx = dvec[0];
    dy = dvec[1];
    dz = dvec[2];
  } else if (isRotateAxisObject(axisSpec)) {
    originPt = coercePoint(axisSpec.point, op, 'axis.point');
    const dir = extractDirection3D(axisSpec.direction, op);
    dx = dir.vec[0];
    dy = dir.vec[1];
    dz = dir.vec[2];
  } else if (isEntityOfKind(axisSpec, 'vector')) {
    originPt = axisSpec.origin ?? coercePoint(centerInput, op, 'center');
    dx = axisSpec.dx;
    dy = axisSpec.dy;
    dz = axisSpec.dz ?? 0;
  } else if (Array.isArray(axisSpec)) {
    if (axisSpec.length !== 3) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, '3D rotation axis direction must be a 3-tuple.');
    }
    originPt = coercePoint(centerInput, op, 'center');
    dx = validateFinite(axisSpec[0], op, 'axis[0]');
    dy = validateFinite(axisSpec[1], op, 'axis[1]');
    dz = validateFinite(axisSpec[2], op, 'axis[2]');
  } else {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Invalid rotation axis specification.');
  }

  const len = Math.hypot(dx, dy, dz);
  if (len <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Rotation axis direction cannot be zero.');
  }
  return {
    is3D: true,
    ox: originPt.x,
    oy: originPt.y,
    oz: originPt.z ?? 0,
    ux: dx / len,
    uy: dy / len,
    uz: dz / len,
    unit,
  };
}

export function rotate<T extends GeoEntity>(
  entity: T,
  angle: number,
  centerOrTarget: RotateTarget = [0, 0],
): T {
  const op = 'rotate';
  const rawAngle = validateFinite(angle, op, 'angleRad');
  const { is3D, ox, oy, oz, ux, uy, uz, unit } = resolveRotationAxis3D(centerOrTarget, op);
  const theta = unit === 'deg' ? (rawAngle * Math.PI) / 180 : rawAngle;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);

  if (!is3D) {
    const rotPt = (p: PointEntity): PointEntity => {
      const rx = p.x - ox;
      const ry = p.y - oy;
      return makePoint(p.id, ox + rx * cos - ry * sin, oy + rx * sin + ry * cos, p.z, p.meta, op);
    };
    if (entity.kind === 'arc') {
      return createArc(
        entity.id,
        rotPt(entity.center),
        entity.radius,
        entity.startAngle + theta,
        entity.endAngle + theta,
        { anticlockwise: entity.anticlockwise, meta: entity.meta },
      ) as T;
    }
    if (entity.kind === 'sector') {
      return createSector(
        entity.id,
        rotPt(entity.center),
        entity.radius,
        entity.startAngle + theta,
        entity.endAngle + theta,
        {
          anticlockwise: entity.anticlockwise,
          sectorType: entity.sectorType,
          innerRadius: entity.innerRadius,
          meta: entity.meta,
        },
      ) as T;
    }
    if (entity.kind === 'vector') {
      return createVector(
        entity.id,
        entity.dx * cos - entity.dy * sin,
        entity.dx * sin + entity.dy * cos,
        entity.dz,
        { origin: entity.origin ? rotPt(entity.origin) : undefined, meta: entity.meta },
      ) as T;
    }
    if (entity.kind === 'plane') {
      const [nx, ny, nz] = entity.normal;
      const rPt = rotPt(entity.point);
      return createPlane(
        entity.id,
        makePoint(rPt.id, rPt.x, rPt.y, rPt.z ?? 0, rPt.meta, op),
        [nx * cos - ny * sin, nx * sin + ny * cos, nz],
        { ...(entity.meta !== undefined ? { meta: entity.meta } : {}) },
      ) as T;
    }
    if (entity.kind === 'conic') {
      // Inverse rotation by -theta around (ox, oy):
      // x = ox + cos*(x' - ox) + sin*(y' - oy)
      // y = oy - sin*(x' - ox) + cos*(y' - oy)
      return transformConicAffine(
        entity,
        ox - ox * cos - oy * sin,
        cos,
        sin,
        oy + ox * sin - oy * cos,
        -sin,
        cos,
        op,
      ) as T;
    }
    return mapEntityPoints(entity, rotPt, op) as T;
  }

  // Full 3D Rodrigues rotation around axis (origin, unit vector u)
  const oneMinusCos = 1 - cos;
  const rotVec3 = (vx: number, vy: number, vz: number): readonly [number, number, number] => {
    const dot = ux * vx + uy * vy + uz * vz;
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    return [
      vx * cos + cx * sin + ux * dot * oneMinusCos,
      vy * cos + cy * sin + uy * dot * oneMinusCos,
      vz * cos + cz * sin + uz * dot * oneMinusCos,
    ];
  };
  const rotPt3 = (p: PointEntity): PointEntity => {
    const [rx, ry, rz] = rotVec3(p.x - ox, p.y - oy, (p.z ?? 0) - oz);
    return makePoint(p.id, ox + rx, oy + ry, oz + rz, p.meta, op);
  };

  if (entity.kind === 'vector') {
    const [ndx, ndy, ndz] = rotVec3(entity.dx, entity.dy, entity.dz ?? 0);
    return createVector(entity.id, ndx, ndy, ndz, {
      origin: entity.origin ? rotPt3(entity.origin) : undefined,
      meta: entity.meta,
    }) as T;
  }
  if (entity.kind === 'plane') {
    const newNorm = rotVec3(entity.normal[0], entity.normal[1], entity.normal[2]);
    return createPlane(entity.id, rotPt3(entity.point), newNorm, {
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    }) as T;
  }
  if (entity.kind === 'circle') {
    const baseN = entity.normal ?? ([0, 0, 1] as const);
    const newNorm = rotVec3(baseN[0], baseN[1], baseN[2]);
    const isActually3D =
      entity.is3D === true ||
      entity.center.z !== undefined ||
      Math.abs(newNorm[0]) > EPSILON ||
      Math.abs(newNorm[1]) > EPSILON;
    return createCircle({
      id: entity.id,
      center: rotPt3(entity.center),
      radius: entity.radius,
      ...(isActually3D ? { normal: newNorm } : {}),
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    }) as T;
  }

  return mapEntityPoints(entity, rotPt3, op) as T;
}

export interface ReflectAxis3D {
  readonly point: PointInput;
  readonly direction: VectorEntity | Point3D;
}

export type ReflectTarget = LineEntity | PlaneEntity | PointInput | ReflectAxis3D;

export function reflect<T extends GeoEntity>(entity: T, axis: ReflectTarget): T {
  const op = 'reflect';
  let refPt: (p: PointEntity) => PointEntity;
  let mode: 'point' | 'line2d' | 'line3d' | 'plane' = 'point';
  let lineAngle = 0;

  if (!Array.isArray(axis) && typeof axis === 'object' && axis !== null && 'kind' in axis) {
    if (axis.kind === 'line') {
      const line = axis as LineEntity;
      if (line.p1.z !== undefined || line.p2.z !== undefined) {
        mode = 'line3d';
        const A = line.p1;
        const B = line.p2;
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const dz = (B.z ?? 0) - (A.z ?? 0);
        const len2 = dx * dx + dy * dy + dz * dz;
        if (len2 <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate 3D reflection axis line.');
        }
        const az = A.z ?? 0;
        refPt = (p: PointEntity): PointEntity => {
          const pz = p.z ?? 0;
          const t = ((p.x - A.x) * dx + (p.y - A.y) * dy + (pz - az) * dz) / len2;
          const hx = A.x + t * dx;
          const hy = A.y + t * dy;
          const hz = az + t * dz;
          return makePoint(p.id, 2 * hx - p.x, 2 * hy - p.y, 2 * hz - pz, p.meta, op);
        };
      } else {
        mode = 'line2d';
        let tx = -line.b;
        let ty = line.a;
        if (tx < -EPSILON || (Math.abs(tx) <= EPSILON && ty < 0)) {
          tx = -tx;
          ty = -ty;
        }
        lineAngle = Math.abs(ty) <= EPSILON && tx > 0 ? 0 : Math.atan2(ty, tx);
        refPt = (p: PointEntity): PointEntity => {
          const d = line.a * p.x + line.b * p.y + line.c;
          return makePoint(p.id, p.x - 2 * line.a * d, p.y - 2 * line.b * d, p.z, p.meta, op);
        };
      }
    } else if (axis.kind === 'plane') {
      mode = 'plane';
      const plane = axis as PlaneEntity;
      const [nx, ny, nz] = plane.normal;
      const norm2 = nx * nx + ny * ny + nz * nz;
      if (norm2 <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Plane normal cannot be zero.');
      }
      refPt = (p: PointEntity): PointEntity => {
        const pz = p.z ?? 0;
        const t = (nx * p.x + ny * p.y + nz * pz + plane.d) / norm2;
        return makePoint(p.id, p.x - 2 * nx * t, p.y - 2 * ny * t, pz - 2 * nz * t, p.meta, op);
      };
    } else {
      mode = 'point';
      const c = coercePoint(axis as PointInput, op, 'center');
      refPt = (p: PointEntity): PointEntity =>
        makePoint(
          p.id,
          2 * c.x - p.x,
          2 * c.y - p.y,
          p.z !== undefined || c.z !== undefined ? 2 * (c.z ?? 0) - (p.z ?? 0) : undefined,
          p.meta,
          op,
        );
    }
  } else if (!Array.isArray(axis) && typeof axis === 'object' && axis !== null) {
    mode = 'line3d';
    assertPlainObject(axis, op);
    rejectUnknownKeys(axis, ['point', 'direction'], op);
    const axis3d = axis as ReflectAxis3D;
    const A = coercePoint(axis3d.point, op, 'point');
    let dx: number;
    let dy: number;
    let dz: number;
    if (Array.isArray(axis3d.direction)) {
      if (axis3d.direction.length !== 3) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, '3D axis direction must be a 3-tuple.');
      }
      dx = validateFinite(axis3d.direction[0], op, 'direction[0]');
      dy = validateFinite(axis3d.direction[1], op, 'direction[1]');
      dz = validateFinite(axis3d.direction[2], op, 'direction[2]');
    } else {
      validateEntityKind(axis3d.direction, ['vector'], op);
      const vec = axis3d.direction as VectorEntity;
      dx = vec.dx;
      dy = vec.dy;
      dz = vec.dz ?? 0;
    }
    const len2 = dx * dx + dy * dy + dz * dz;
    if (len2 <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, '3D reflection axis direction cannot be zero.');
    }
    const az = A.z ?? 0;
    refPt = (p: PointEntity): PointEntity => {
      const pz = p.z ?? 0;
      const t = ((p.x - A.x) * dx + (p.y - A.y) * dy + (pz - az) * dz) / len2;
      const hx = A.x + t * dx;
      const hy = A.y + t * dy;
      const hz = az + t * dz;
      return makePoint(p.id, 2 * hx - p.x, 2 * hy - p.y, 2 * hz - pz, p.meta, op);
    };
  } else {
    mode = 'point';
    const c = coercePoint(axis as PointInput, op, 'center');
    refPt = (p: PointEntity): PointEntity =>
      makePoint(
        p.id,
        2 * c.x - p.x,
        2 * c.y - p.y,
        p.z !== undefined || c.z !== undefined ? 2 * (c.z ?? 0) - (p.z ?? 0) : undefined,
        p.meta,
        op,
      );
  }

  const refVec = (vx: number, vy: number, vz: number): readonly [number, number, number] => {
    const o = refPt(makePoint('ref_o', 0, 0, 0, undefined, op));
    const tip = refPt(makePoint('ref_tip', vx, vy, vz, undefined, op));
    return [tip.x - o.x, tip.y - o.y, (tip.z ?? 0) - (o.z ?? 0)];
  };

  if (entity.kind === 'vector') {
    const [ndx, ndy, ndz] = refVec(entity.dx, entity.dy, entity.dz ?? 0);
    return createVector(
      entity.id,
      ndx,
      ndy,
      entity.dz !== undefined || mode === 'line3d' || mode === 'plane' ? ndz : undefined,
      { origin: entity.origin ? refPt(entity.origin) : undefined, meta: entity.meta },
    ) as T;
  }
  if (entity.kind === 'plane') {
    const newNorm = refVec(entity.normal[0], entity.normal[1], entity.normal[2]);
    return createPlane(entity.id, refPt(entity.point), newNorm, {
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    }) as T;
  }
  if (entity.kind === 'circle' && (entity.is3D || mode === 'line3d' || mode === 'plane')) {
    const baseN = entity.normal ?? ([0, 0, 1] as const);
    const newNorm = refVec(baseN[0], baseN[1], baseN[2]);
    return createCircle({
      id: entity.id,
      center: refPt(entity.center),
      radius: entity.radius,
      normal: newNorm,
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    }) as T;
  }
  if (entity.kind === 'conic') {
    const oRef = refPt(makePoint('ref_o', 0, 0, undefined, undefined, op));
    const xRef = refPt(makePoint('ref_x', 1, 0, undefined, undefined, op));
    const yRef = refPt(makePoint('ref_y', 0, 1, undefined, undefined, op));
    return transformConicAffine(
      entity,
      oRef.x,
      xRef.x - oRef.x,
      yRef.x - oRef.x,
      oRef.y,
      xRef.y - oRef.y,
      yRef.y - oRef.y,
      op,
    ) as T;
  }
  if (entity.kind === 'arc') {
    const s = mode === 'line2d' ? 2 * lineAngle - entity.startAngle : entity.startAngle + Math.PI;
    const e = mode === 'line2d' ? 2 * lineAngle - entity.endAngle : entity.endAngle + Math.PI;
    const acw = mode === 'line2d' ? !entity.anticlockwise : entity.anticlockwise;
    return createArc(entity.id, refPt(entity.center), entity.radius, s, e, {
      anticlockwise: acw,
      meta: entity.meta,
    }) as T;
  }
  if (entity.kind === 'sector') {
    const s = mode === 'line2d' ? 2 * lineAngle - entity.startAngle : entity.startAngle + Math.PI;
    const e = mode === 'line2d' ? 2 * lineAngle - entity.endAngle : entity.endAngle + Math.PI;
    const acw = mode === 'line2d' ? !entity.anticlockwise : entity.anticlockwise;
    return createSector(entity.id, refPt(entity.center), entity.radius, s, e, {
      anticlockwise: acw,
      sectorType: entity.sectorType,
      innerRadius: entity.innerRadius,
      meta: entity.meta,
    }) as T;
  }

  return mapEntityPoints(entity, refPt, op) as T;
}

export function homothety<T extends GeoEntity>(
  entity: T,
  center: PointInput,
  k: number,
): T {
  const op = 'homothety';
  const c = coercePoint(center, op, 'center');
  const factor = validateFinite(k, op, 'k');
  if (Math.abs(factor) <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Homothety scale factor k cannot be zero.');
  }
  const scalePt = (p: PointEntity): PointEntity =>
    makePoint(
      p.id,
      c.x + factor * (p.x - c.x),
      c.y + factor * (p.y - c.y),
      p.z !== undefined || c.z !== undefined ? (c.z ?? 0) + factor * ((p.z ?? 0) - (c.z ?? 0)) : undefined,
      p.meta,
      op,
    );

  if (entity.kind === 'circle') {
    return createCircle({
      id: entity.id,
      center: scalePt(entity.center),
      radius: Math.abs(factor) * entity.radius,
      ...(entity.normal !== undefined ? { normal: entity.normal } : {}),
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    }) as T;
  }
  if (entity.kind === 'arc') {
    const shift = factor < 0 ? Math.PI : 0;
    return createArc(
      entity.id,
      scalePt(entity.center),
      Math.abs(factor) * entity.radius,
      entity.startAngle + shift,
      entity.endAngle + shift,
      { anticlockwise: entity.anticlockwise, meta: entity.meta },
    ) as T;
  }
  if (entity.kind === 'sector') {
    const shift = factor < 0 ? Math.PI : 0;
    return createSector(
      entity.id,
      scalePt(entity.center),
      Math.abs(factor) * entity.radius,
      entity.startAngle + shift,
      entity.endAngle + shift,
      {
        anticlockwise: entity.anticlockwise,
        sectorType: entity.sectorType,
        innerRadius: entity.innerRadius !== undefined ? Math.abs(factor) * entity.innerRadius : undefined,
        meta: entity.meta,
      },
    ) as T;
  }
  if (entity.kind === 'sphere') {
    return createSphere(entity.id, scalePt(entity.center), Math.abs(factor) * entity.radius, {
      meta: entity.meta,
    }) as T;
  }
  if (entity.kind === 'vector') {
    return createVector(
      entity.id,
      entity.dx * factor,
      entity.dy * factor,
      entity.dz !== undefined ? entity.dz * factor : undefined,
      { origin: entity.origin ? scalePt(entity.origin) : undefined, meta: entity.meta },
    ) as T;
  }
  if (entity.kind === 'plane') {
    return createPlane(entity.id, scalePt(entity.point), entity.normal, {
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    }) as T;
  }
  if (entity.kind === 'conic') {
    const invK = 1 / factor;
    // x = cx + (x' - cx)/k = cx*(1 - 1/k) + (1/k)*x'
    return transformConicAffine(
      entity,
      c.x * (1 - invK),
      invK,
      0,
      c.y * (1 - invK),
      0,
      invK,
      op,
    ) as T;
  }
  return mapEntityPoints(entity, scalePt, op) as T;
}

export type InvertTarget = CircleEntity | SphereEntity | InversionSpec;

function resolveInversionParams(
  target: InvertTarget,
  op: string,
): {
  readonly cx: number;
  readonly cy: number;
  readonly cz: number;
  readonly power: number;
  readonly targetIs3D: boolean;
} {
  if (isEntityOfKind(target, 'circle') || isEntityOfKind(target, 'sphere')) {
    return {
      cx: target.center.x,
      cy: target.center.y,
      cz: target.center.z ?? 0,
      power: target.radius * target.radius,
      targetIs3D: target.kind === 'sphere' || Boolean(target.center.z !== undefined),
    };
  }
  assertPlainObject(target, op);
  rejectUnknownKeys(target, ['center', 'radius', 'power'], op);
  const spec = target as InversionSpec;
  if (spec.center === undefined) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Inversion spec requires "center".');
  }
  const c = coercePoint(spec.center, op, 'center');
  let power: number;
  if (spec.power !== undefined) {
    power = validateFinite(spec.power, op, 'power');
    if (Math.abs(power) <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Inversion power cannot be zero.');
    }
  } else if (spec.radius !== undefined) {
    const r = validateFinite(spec.radius, op, 'radius');
    if (r <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Inversion radius must be positive.');
    }
    power = r * r;
  } else {
    throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'Inversion spec requires "radius" or "power".');
  }
  return { cx: c.x, cy: c.y, cz: c.z ?? 0, power, targetIs3D: c.z !== undefined };
}

export function invert(
  entity: PointEntity | LineEntity | CircleEntity | PlaneEntity | SphereEntity,
  circleOrSphere: InvertTarget,
): PointEntity | LineEntity | CircleEntity | PlaneEntity | SphereEntity {
  const op = 'invert';
  validateEntityKind(entity, ['point', 'line', 'circle', 'plane', 'sphere'], op);
  const { cx, cy, cz, power, targetIs3D } = resolveInversionParams(circleOrSphere, op);

  const invertPt = (p: PointEntity, force3D: boolean): PointEntity => {
    const pz = p.z ?? 0;
    const dx = p.x - cx;
    const dy = p.y - cy;
    const dz = force3D ? pz - cz : 0;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 <= EPSILON * EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Inversion of the center of inversion is at infinity.',
        { reason: 'inversion-at-center' },
      );
    }
    const scale = power / d2;
    const useZ = force3D || p.z !== undefined || targetIs3D;
    return makePoint(
      p.id,
      cx + dx * scale,
      cy + dy * scale,
      useZ ? cz + dz * scale : undefined,
      p.meta,
      op,
    );
  };

  if (entity.kind === 'point') {
    const is3D = targetIs3D || entity.z !== undefined;
    return invertPt(entity, is3D);
  }

  if (entity.kind === 'line') {
    const lineIs3D = Boolean(entity.is3D) || entity.p1.z !== undefined || entity.p2.z !== undefined || targetIs3D;
    if (lineIs3D) {
      const u = lineDirection3DVec(entity, op);
      const apx = cx - entity.p1.x;
      const apy = cy - entity.p1.y;
      const apz = cz - (entity.p1.z ?? 0);
      const t = apx * u[0] + apy * u[1] + apz * u[2];
      const fx = entity.p1.x + t * u[0];
      const fy = entity.p1.y + t * u[1];
      const fz = (entity.p1.z ?? 0) + t * u[2];
      const dfx = fx - cx;
      const dfy = fy - cy;
      const dfz = fz - cz;
      const dist = Math.hypot(dfx, dfy, dfz);
      if (dist <= EPSILON) return entity;
      const fInv = invertPt(makePoint(`${entity.id}_f`, fx, fy, fz, undefined, op), true);
      const midX = (cx + fInv.x) / 2;
      const midY = (cy + fInv.y) / 2;
      const midZ = (cz + (fInv.z ?? 0)) / 2;
      const rad = Math.hypot(fInv.x - cx, fInv.y - cy, (fInv.z ?? 0) - cz) / 2;
      const nVec: Point3D = [
        u[1] * dfz - u[2] * dfy,
        u[2] * dfx - u[0] * dfz,
        u[0] * dfy - u[1] * dfx,
      ];
      return createCircle({
        id: entity.id,
        center: [midX, midY, midZ],
        radius: rad,
        normal: nVec,
        ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
      });
    }
    const footDist = entity.a * cx + entity.b * cy + entity.c;
    if (Math.abs(footDist) <= EPSILON) {
      return entity;
    }
    const fx = cx - entity.a * footDist;
    const fy = cy - entity.b * footDist;
    const fInv = invertPt(makePoint(`${entity.id}_f`, fx, fy, undefined, undefined, op), false);
    const midX = (cx + fInv.x) / 2;
    const midY = (cy + fInv.y) / 2;
    const rad = Math.hypot(fInv.x - cx, fInv.y - cy) / 2;
    return createCircle(entity.id, [midX, midY], rad, { meta: entity.meta });
  }

  if (entity.kind === 'plane') {
    const [nx, ny, nz] = entity.normal;
    const norm2 = nx * nx + ny * ny + nz * nz;
    const norm = Math.sqrt(norm2);
    const s = (nx * cx + ny * cy + nz * cz + entity.d) / norm2;
    if (Math.abs(s) * norm <= EPSILON) {
      return entity;
    }
    const fx = cx - nx * s;
    const fy = cy - ny * s;
    const fz = cz - nz * s;
    const fInv = invertPt(makePoint(`${entity.id}_f`, fx, fy, fz, undefined, op), true);
    const midX = (cx + fInv.x) / 2;
    const midY = (cy + fInv.y) / 2;
    const midZ = (cz + (fInv.z ?? 0)) / 2;
    const rad = Math.hypot(fInv.x - cx, fInv.y - cy, (fInv.z ?? 0) - cz) / 2;
    return createSphere(entity.id, [midX, midY, midZ], rad, {
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    });
  }

  if (entity.kind === 'sphere') {
    const ox = entity.center.x;
    const oy = entity.center.y;
    const oz = entity.center.z ?? 0;
    const dx = ox - cx;
    const dy = oy - cy;
    const dz = oz - cz;
    const d = Math.hypot(dx, dy, dz);
    const R = entity.radius;
    if (Math.abs(d - R) <= EPSILON) {
      if (d <= EPSILON) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate sphere.');
      }
      const opp = invertPt(
        makePoint(`${entity.id}_opp`, cx + 2 * dx, cy + 2 * dy, cz + 2 * dz, undefined, op),
        true,
      );
      return createPlane(entity.id, opp, [dx, dy, dz], {
        ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
      });
    }
    const k = power / (d * d - R * R);
    return createSphere(entity.id, [cx + k * dx, cy + k * dy, cz + k * dz], Math.abs(k) * R, {
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    });
  }

  // entity.kind === 'circle'
  const circleIs3D = Boolean(entity.is3D) || entity.center.z !== undefined || targetIs3D;
  if (circleIs3D) {
    const ox = entity.center.x;
    const oy = entity.center.y;
    const oz = entity.center.z ?? 0;
    const nRaw = entity.normal ?? ([0, 0, 1] as const);
    const nLen = Math.hypot(nRaw[0], nRaw[1], nRaw[2]) || 1;
    const n: Point3D = [nRaw[0] / nLen, nRaw[1] / nLen, nRaw[2] / nLen];
    const planeDist = Math.abs((cx - ox) * n[0] + (cy - oy) * n[1] + (cz - oz) * n[2]);
    if (planeDist <= EPSILON) {
      const dx = ox - cx;
      const dy = oy - cy;
      const dz = oz - cz;
      const d = Math.hypot(dx, dy, dz);
      const R = entity.radius;
      if (Math.abs(d - R) <= EPSILON) {
        if (d <= EPSILON) {
          throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate circle.');
        }
        const opp = invertPt(
          makePoint(`${entity.id}_opp`, cx + 2 * dx, cy + 2 * dy, cz + 2 * dz, undefined, op),
          true,
        );
        const dirVec: Point3D = [
          n[1] * dz - n[2] * dy,
          n[2] * dx - n[0] * dz,
          n[0] * dy - n[1] * dx,
        ];
        return makeLineFromPoints(
          entity.id,
          opp,
          makePoint(`${entity.id}_dir`, opp.x + dirVec[0], opp.y + dirVec[1], (opp.z ?? 0) + dirVec[2], undefined, op),
          undefined,
          entity.meta,
          op,
        );
      }
      const k = power / (d * d - R * R);
      return createCircle({
        id: entity.id,
        center: [cx + k * dx, cy + k * dy, cz + k * dz],
        radius: Math.abs(k) * R,
        normal: n,
        ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
      });
    }
    // Off-plane 3D circle inverted wrt sphere: invert 3 orthonormal points on circle & fit 3D circle
    const ref: Point3D = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const e1Raw: Point3D = [
      n[1] * ref[2] - n[2] * ref[1],
      n[2] * ref[0] - n[0] * ref[2],
      n[0] * ref[1] - n[1] * ref[0],
    ];
    const e1Len = Math.hypot(e1Raw[0], e1Raw[1], e1Raw[2]);
    const e1: Point3D = [e1Raw[0] / e1Len, e1Raw[1] / e1Len, e1Raw[2] / e1Len];
    const e2: Point3D = [
      n[1] * e1[2] - n[2] * e1[1],
      n[2] * e1[0] - n[0] * e1[2],
      n[0] * e1[1] - n[1] * e1[0],
    ];
    const R = entity.radius;
    const Q1 = invertPt(makePoint(`${entity.id}_1`, ox + R * e1[0], oy + R * e1[1], oz + R * e1[2], undefined, op), true);
    const Q2 = invertPt(makePoint(`${entity.id}_2`, ox + R * e2[0], oy + R * e2[1], oz + R * e2[2], undefined, op), true);
    const Q3 = invertPt(makePoint(`${entity.id}_3`, ox - R * e1[0], oy - R * e1[1], oz - R * e1[2], undefined, op), true);
    const u: Point3D = [Q2.x - Q1.x, Q2.y - Q1.y, (Q2.z ?? 0) - (Q1.z ?? 0)];
    const v: Point3D = [Q3.x - Q1.x, Q3.y - Q1.y, (Q3.z ?? 0) - (Q1.z ?? 0)];
    const u2 = u[0] * u[0] + u[1] * u[1] + u[2] * u[2];
    const v2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
    const cr: Point3D = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const cr2 = cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2];
    const crLen = Math.sqrt(cr2);
    const vCrossN: Point3D = [
      v[1] * cr[2] - v[2] * cr[1],
      v[2] * cr[0] - v[0] * cr[2],
      v[0] * cr[1] - v[1] * cr[0],
    ];
    const nCrossU: Point3D = [
      cr[1] * u[2] - cr[2] * u[1],
      cr[2] * u[0] - cr[0] * u[2],
      cr[0] * u[1] - cr[1] * u[0],
    ];
    const denom = 2 * cr2;
    const ncx = Q1.x + (u2 * vCrossN[0] + v2 * nCrossU[0]) / denom;
    const ncy = Q1.y + (u2 * vCrossN[1] + v2 * nCrossU[1]) / denom;
    const ncz = (Q1.z ?? 0) + (u2 * vCrossN[2] + v2 * nCrossU[2]) / denom;
    const newR = Math.hypot(ncx - Q1.x, ncy - Q1.y, ncz - (Q1.z ?? 0));
    return createCircle({
      id: entity.id,
      center: [ncx, ncy, ncz],
      radius: newR,
      normal: [cr[0] / crLen, cr[1] / crLen, cr[2] / crLen],
      ...(entity.meta !== undefined ? { meta: entity.meta } : {}),
    });
  }

  const dx = entity.center.x - cx;
  const dy = entity.center.y - cy;
  const d = Math.hypot(dx, dy);
  const R = entity.radius;
  if (Math.abs(d - R) <= EPSILON) {
    if (d <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate circle.');
    }
    const opp = invertPt(makePoint(`${entity.id}_opp`, cx + 2 * dx, cy + 2 * dy, undefined, undefined, op), false);
    const dir = makePoint(`${entity.id}_dir`, opp.x - dy, opp.y + dx, undefined, undefined, op);
    return makeLineFromPoints(entity.id, opp, dir, undefined, entity.meta, op);
  }
  const k = power / (d * d - R * R);
  const newCx = cx + k * dx;
  const newCy = cy + k * dy;
  const newR = Math.abs(k) * R;
  return createCircle(entity.id, [newCx, newCy], newR, { meta: entity.meta });
}

export type TransformSpec =
  | { readonly type: 'translate'; readonly dx?: number | undefined; readonly dy?: number | undefined; readonly dz?: number | undefined; readonly vector?: VectorInput | undefined }
  | { readonly type: 'rotate'; readonly angleRad?: number | undefined; readonly angle?: number | undefined; readonly unit?: AngleUnit | undefined; readonly center?: PointInput | undefined; readonly axis?: LineEntity | VectorEntity | Point3D | RotateAxisSpec | undefined }
  | { readonly type: 'reflect'; readonly axis: ReflectTarget }
  | { readonly type: 'homothety'; readonly center: PointInput; readonly k: number }
  | { readonly type: 'invert'; readonly circle?: CircleEntity | undefined; readonly sphere?: SphereEntity | undefined; readonly wrt?: InvertTarget | undefined; readonly center?: PointInput | undefined; readonly radius?: number | undefined; readonly power?: number | undefined }
  | { readonly type: 'spiral'; readonly center: PointInput; readonly ratio: number; readonly angleRad?: number | undefined; readonly angle?: number | undefined; readonly unit?: AngleUnit | undefined; readonly axis?: LineEntity | VectorEntity | Point3D | RotateAxisSpec | undefined }
  | { readonly type: 'glide-reflection'; readonly axis: ReflectTarget; readonly vector?: VectorInput | undefined; readonly distance?: number | undefined }
  | { readonly type: 'angle-copy'; readonly between: readonly [PointInput, PointInput, PointInput]; readonly vertex?: PointInput | undefined; readonly sign?: 1 | -1 | undefined };

export function transformGeo(entity: GeoEntity, spec: TransformSpec): GeoEntity {
  const op = 'transformGeo';
  assertPlainObject(spec, op);
  switch (spec.type) {
    case 'translate': {
      rejectUnknownKeys(spec, ['type', 'dx', 'dy', 'dz', 'vector'], op);
      if (spec.vector !== undefined) {
        return translate(entity, spec.vector);
      }
      if (spec.dx === undefined || spec.dy === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'translate requires dx, dy or vector.');
      }
      return translate(entity, spec.dx, spec.dy, spec.dz);
    }
    case 'rotate': {
      rejectUnknownKeys(spec, ['type', 'angleRad', 'angle', 'unit', 'center', 'axis'], op);
      const ang = spec.angleRad ?? spec.angle;
      if (ang === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'rotate requires angleRad or angle.');
      }
      return rotate(entity, ang, {
        ...(spec.center !== undefined ? { center: spec.center } : {}),
        ...(spec.axis !== undefined ? { axis: spec.axis } : {}),
        ...(spec.unit !== undefined ? { unit: spec.unit } : {}),
      });
    }
    case 'reflect':
      rejectUnknownKeys(spec, ['type', 'axis'], op);
      return reflect(entity, spec.axis);
    case 'homothety':
      rejectUnknownKeys(spec, ['type', 'center', 'k'], op);
      return homothety(entity, spec.center, spec.k);
    case 'invert': {
      rejectUnknownKeys(spec, ['type', 'circle', 'sphere', 'wrt', 'center', 'radius', 'power'], op);
      const target: InvertTarget =
        spec.wrt ??
        spec.circle ??
        spec.sphere ??
        (spec.center !== undefined
          ? {
              center: spec.center,
              ...(spec.radius !== undefined ? { radius: spec.radius } : {}),
              ...(spec.power !== undefined ? { power: spec.power } : {}),
            }
          : (() => {
              throw new FastGeoError(
                FASTGEO_ERROR_CODES.MISSING_FIELD,
                op,
                'invert requires circle, sphere, wrt, or { center, radius | power }.',
              );
            })());
      return invert(entity as PointEntity | LineEntity | CircleEntity | PlaneEntity | SphereEntity, target);
    }
    case 'spiral': {
      rejectUnknownKeys(spec, ['type', 'center', 'ratio', 'angleRad', 'angle', 'unit', 'axis'], op);
      const ang = spec.angleRad ?? spec.angle;
      if (ang === undefined) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'spiral requires angleRad or angle.');
      }
      const scaled = homothety(entity, spec.center, spec.ratio);
      return rotate(scaled, ang, {
        center: spec.center,
        ...(spec.axis !== undefined ? { axis: spec.axis } : {}),
        ...(spec.unit !== undefined ? { unit: spec.unit } : {}),
      });
    }
    case 'glide-reflection': {
      rejectUnknownKeys(spec, ['type', 'axis', 'vector', 'distance'], op);
      const reflected = reflect(entity, spec.axis);
      if (spec.vector === undefined && spec.distance === undefined) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.MISSING_FIELD,
          op,
          'glide-reflection requires vector or distance.',
        );
      }
      let tx = 0, ty = 0, tz = 0;
      let shiftIs3D = false;
      const ax = spec.axis;
      if (!Array.isArray(ax) && typeof ax === 'object' && ax !== null && 'kind' in ax && ax.kind === 'plane') {
        if (spec.vector === undefined) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.MISSING_FIELD,
            op,
            'Plane glide-reflection requires a tangent vector.',
          );
        }
        const pl = ax as PlaneEntity;
        const v = extractDirection3D(spec.vector, op);
        const nLen = Math.hypot(pl.normal[0], pl.normal[1], pl.normal[2]) || 1;
        const nx = pl.normal[0] / nLen;
        const ny = pl.normal[1] / nLen;
        const nz = pl.normal[2] / nLen;
        const dot = v.vec[0] * nx + v.vec[1] * ny + v.vec[2] * nz;
        tx = v.vec[0] - dot * nx;
        ty = v.vec[1] - dot * ny;
        tz = v.vec[2] - dot * nz;
        shiftIs3D = true;
      } else if (
        (!Array.isArray(ax) && typeof ax === 'object' && ax !== null && 'kind' in ax && ax.kind === 'line') ||
        isRotateAxisObject(ax)
      ) {
        let ux: number, uy: number, uz: number;
        if (!Array.isArray(ax) && typeof ax === 'object' && ax !== null && 'kind' in ax && ax.kind === 'line') {
          const ln = ax as LineEntity;
          shiftIs3D = Boolean(ln.is3D) || ln.p1.z !== undefined || ln.p2.z !== undefined;
          const dxL = ln.p2.x - ln.p1.x;
          const dyL = ln.p2.y - ln.p1.y;
          const dzL = (ln.p2.z ?? 0) - (ln.p1.z ?? 0);
          const lenL = Math.hypot(dxL, dyL, dzL);
          if (ln.direction) {
            const d = lineDirection3DVec(ln, op);
            ux = d[0];
            uy = d[1];
            uz = d[2];
          } else if (lenL > EPSILON) {
            ux = dxL / lenL;
            uy = dyL / lenL;
            uz = dzL / lenL;
          } else {
            const d = lineDirection3DVec(ln, op);
            ux = d[0];
            uy = d[1];
            uz = d[2];
          }
        } else {
          const r3 = ax as ReflectAxis3D;
          const dir = extractDirection3D(r3.direction, op);
          const len = Math.hypot(dir.vec[0], dir.vec[1], dir.vec[2]);
          if (len <= EPSILON) {
            throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Glide axis direction cannot be zero.');
          }
          ux = dir.vec[0] / len;
          uy = dir.vec[1] / len;
          uz = dir.vec[2] / len;
          shiftIs3D = true;
        }
        let proj = 0;
        if (spec.vector !== undefined) {
          const v = extractDirection3D(spec.vector, op);
          proj += v.vec[0] * ux + v.vec[1] * uy + v.vec[2] * uz;
        }
        if (spec.distance !== undefined) {
          proj += validateFinite(spec.distance, op, 'distance');
        }
        tx = proj * ux;
        ty = proj * uy;
        tz = proj * uz;
      } else {
        if (spec.vector === undefined) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.INVALID_INPUT,
            op,
            'Point glide-reflection requires vector.',
          );
        }
        const v = extractDirection3D(spec.vector, op);
        tx = v.vec[0];
        ty = v.vec[1];
        tz = v.vec[2];
        shiftIs3D = v.hasZ;
      }
      return shiftIs3D ? translate(reflected, tx, ty, tz) : translate(reflected, tx, ty);
    }
    case 'angle-copy': {
      rejectUnknownKeys(spec, ['type', 'between', 'vertex', 'sign'], op);
      if (!Array.isArray(spec.between) || spec.between.length !== 3) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.INVALID_INPUT,
          op,
          'angle-copy requires between: [A, B, C].',
        );
      }
      const pA = coercePoint(spec.between[0], op, 'between[0]');
      const pB = coercePoint(spec.between[1], op, 'between[1]');
      const pC = coercePoint(spec.between[2], op, 'between[2]');
      const sgn = spec.sign ?? 1;
      if (sgn !== 1 && sgn !== -1) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, 'angle-copy sign must be 1 or -1.');
      }
      const vertex = spec.vertex !== undefined ? spec.vertex : pB;
      const is3D = pA.z !== undefined || pB.z !== undefined || pC.z !== undefined;
      if (!is3D) {
        const uax = pA.x - pB.x;
        const uay = pA.y - pB.y;
        const vcx = pC.x - pB.x;
        const vcy = pC.y - pB.y;
        if (Math.hypot(uax, uay) <= EPSILON || Math.hypot(vcx, vcy) <= EPSILON) {
          throw new FastGeoError(
            FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
            op,
            'Zero-length ray in angle-copy.',
          );
        }
        const theta = Math.atan2(uax * vcy - uay * vcx, uax * vcx + uay * vcy) * sgn;
        return rotate(entity, theta, vertex);
      }
      const ua: Point3D = [pA.x - pB.x, pA.y - pB.y, (pA.z ?? 0) - (pB.z ?? 0)];
      const vc: Point3D = [pC.x - pB.x, pC.y - pB.y, (pC.z ?? 0) - (pB.z ?? 0)];
      const l1 = Math.hypot(ua[0], ua[1], ua[2]);
      const l2 = Math.hypot(vc[0], vc[1], vc[2]);
      if (l1 <= EPSILON || l2 <= EPSILON) {
        throw new FastGeoError(
          FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
          op,
          'Zero-length ray in angle-copy.',
        );
      }
      const dot = Math.max(-1, Math.min(1, (ua[0] * vc[0] + ua[1] * vc[1] + ua[2] * vc[2]) / (l1 * l2)));
      const theta = Math.acos(dot) * sgn;
      const cr: Point3D = [
        ua[1] * vc[2] - ua[2] * vc[1],
        ua[2] * vc[0] - ua[0] * vc[2],
        ua[0] * vc[1] - ua[1] * vc[0],
      ];
      const crLen = Math.hypot(cr[0], cr[1], cr[2]);
      if (crLen <= EPSILON) {
        if (dot > 0) return entity;
        // 180-degree opposite vectors: pick orthogonal axis
        const cand: Point3D = Math.abs(ua[0]) < 0.9 * l1 ? [1, 0, 0] : [0, 1, 0];
        const orth: Point3D = [
          ua[1] * cand[2] - ua[2] * cand[1],
          ua[2] * cand[0] - ua[0] * cand[2],
          ua[0] * cand[1] - ua[1] * cand[0],
        ];
        return rotate(entity, Math.PI * sgn, { center: vertex, axis: orth });
      }
      return rotate(entity, theta, { center: vertex, axis: [cr[0] / crLen, cr[1] / crLen, cr[2] / crLen] });
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported transform type "${String((spec as { type?: unknown }).type)}".`,
      );
  }
}

// ============================================================================
// 6: Entity Formatter
// ============================================================================

export interface FormatGeoOptions {
  readonly precision?: number | undefined;
  readonly locale?: 'vi' | 'en' | undefined;
  readonly format?: ValueFormatKind | undefined;
  readonly parenthesized?: boolean | undefined;
  readonly maxDenominator?: number | undefined;
}

export function formatGeo(
  entityOrValue: GeoEntity | MathValue | number,
  options: FormatGeoOptions = {},
): string {
  const op = 'formatGeo';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['precision', 'locale', 'format', 'parenthesized', 'maxDenominator'], op);
  const precision =
    options.precision !== undefined
      ? Math.max(0, Math.min(12, Math.floor(validateFinite(options.precision, op, 'precision'))))
      : 3;
  const format = options.format ?? 'dec';
  if (format !== 'dec' && format !== 'frac' && format !== 'surd' && format !== 'raw') {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_OPTION,
      op,
      `format must be one of "dec", "frac", "surd", or "raw".`,
    );
  }
  const maxDenominator =
    options.maxDenominator !== undefined
      ? Math.max(1, Math.floor(validateFinite(options.maxDenominator, op, 'maxDenominator')))
      : 10000;
  const fmt = (n: number, exact?: string): string =>
    formatNumericValue(n, {
      format,
      precision,
      parenthesized: options.parenthesized,
      maxDenominator,
      exact,
    });

  if (typeof entityOrValue === 'number') {
    return fmt(entityOrValue);
  }
  if (
    entityOrValue !== null &&
    typeof entityOrValue === 'object' &&
    'value' in entityOrValue &&
    'display' in entityOrValue &&
    !('kind' in entityOrValue)
  ) {
    const mv = entityOrValue as MathValue;
    return fmt(mv.value ?? NaN, mv.exact);
  }

  const entity = entityOrValue as GeoEntity;
  switch (entity.kind) {
    case 'point':
      return entity.z !== undefined
        ? `${entity.id}(${fmt(entity.x)}, ${fmt(entity.y)}, ${fmt(entity.z)})`
        : `${entity.id}(${fmt(entity.x)}, ${fmt(entity.y)})`;
    case 'line': {
      if (entity.is3D || entity.p1.z !== undefined || entity.p2.z !== undefined) {
        const dx = entity.p2.x - entity.p1.x;
        const dy = entity.p2.y - entity.p1.y;
        const dz = (entity.p2.z ?? 0) - (entity.p1.z ?? 0);
        const len = Math.hypot(dx, dy, dz) || 1;
        const dir = entity.direction ?? [dx / len, dy / len, dz / len];
        return `Line3D ${entity.id}: (${fmt(entity.p1.x)}, ${fmt(entity.p1.y)}, ${fmt(entity.p1.z ?? 0)}) + t<${fmt(dir[0])}, ${fmt(dir[1])}, ${fmt(dir[2])}>`;
      }
      return `Line ${entity.id}: ${fmt(entity.a)}x + ${fmt(entity.b)}y + ${fmt(entity.c)} = 0`;
    }
    case 'circle':
      if (entity.is3D || entity.normal !== undefined || entity.center.z !== undefined) {
        const n = entity.normal ?? [0, 0, 1];
        return `Circle3D ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}, ${fmt(entity.center.z ?? 0)}), r=${fmt(entity.radius)}, n=<${fmt(n[0])}, ${fmt(n[1])}, ${fmt(n[2])}>)`;
      }
      return `Circle ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}), r=${fmt(entity.radius)})`;
    case 'arc':
      return `Arc ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}), r=${fmt(entity.radius)}, [${fmt(entity.startAngle)}, ${fmt(entity.endAngle)}])`;
    case 'sector':
      if (entity.sectorType === 'annulus') {
        return `Annulus ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}), R=${fmt(entity.radius)}, r=${fmt(entity.innerRadius ?? 0)})`;
      }
      if (entity.sectorType === 'segment') {
        return `Segment ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}), r=${fmt(entity.radius)}, [${fmt(entity.startAngle)}, ${fmt(entity.endAngle)}])`;
      }
      return `Sector ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}), r=${fmt(entity.radius)}, [${fmt(entity.startAngle)}, ${fmt(entity.endAngle)}])`;
    case 'triangle': {
      const [A, B, C] = entity.vertices;
      return `Triangle ${entity.id}(${A.id}, ${B.id}, ${C.id})`;
    }
    case 'vector':
      return entity.dz !== undefined
        ? `Vector ${entity.id}<${fmt(entity.dx)}, ${fmt(entity.dy)}, ${fmt(entity.dz)}>`
        : `Vector ${entity.id}<${fmt(entity.dx)}, ${fmt(entity.dy)}>`;
    case 'conic':
      return `Conic ${entity.id}[${entity.conicType}]`;
    case 'plane':
      return `Plane ${entity.id}: ${fmt(entity.normal[0])}x + ${fmt(entity.normal[1])}y + ${fmt(entity.normal[2])}z + ${fmt(entity.d)} = 0`;
    case 'sphere':
      return `Sphere ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}, ${fmt(entity.center.z ?? 0)}), r=${fmt(entity.radius)})`;
  }
}
