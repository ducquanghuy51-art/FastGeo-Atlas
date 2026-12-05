import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import { EPSILON } from '../internal/math/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateEntityKind,
  validateFinite,
  validateId,
} from '../internal/validation/index.js';
import type {
  ArcEntity,
  CircleEntity,
  ConicEntity,
  ConicType,
  ConjugateKind,
  CoordinateSystemKind,
  GeoEntity,
  Identifier,
  LineEntity,
  PlaneEntity,
  Point2D,
  Point3D,
  PointEntity,
  SectorEntity,
  SpecialCircleKind,
  SphereEntity,
  TheoremLineKind,
  TriangleCenterKind,
  TriangleEntity,
  VectorEntity,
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
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dz = (p2.z ?? 0) - (p1.z ?? 0);
  const len2d = Math.hypot(dx, dy);
  const len3d = Math.hypot(dx, dy, dz);
  if (len3d <= EPSILON) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      operation,
      'Cannot create a line from two coincident points.',
      { reason: 'coincident-points', p1: p1.id, p2: p2.id },
    );
  }
  const a = len2d > EPSILON ? -dy / len2d : 0;
  const b = len2d > EPSILON ? dx / len2d : 0;
  const c = -(a * p1.x + b * p1.y);
  const validMeta = validateMeta(meta, operation);
  return deepFreeze({
    kind: 'line',
    id: validId,
    p1,
    p2,
    a,
    b,
    c,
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
  readonly x: number;
  readonly y: number;
  readonly z?: number | undefined;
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
    rejectUnknownKeys(idOrOpts, ['id', 'x', 'y', 'z', 'meta'], op);
    const o = idOrOpts as CreatePointOptions;
    return makePoint(o.id, o.x, o.y, o.z, o.meta, op);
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

export interface CreateLineOptions extends BaseOpts {
  readonly id: Identifier;
  readonly p1?: PointInput | undefined;
  readonly p2?: PointInput | undefined;
  readonly a?: number | undefined;
  readonly b?: number | undefined;
  readonly c?: number | undefined;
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
    rejectUnknownKeys(idOrOpts, ['id', 'p1', 'p2', 'a', 'b', 'c', 'segment', 'meta'], op);
    const o = idOrOpts as CreateLineOptions;
    if (o.p1 !== undefined && o.p2 !== undefined) {
      return makeLineFromPoints(
        o.id,
        coercePoint(o.p1, op, `${o.id}_p1`),
        coercePoint(o.p2, op, `${o.id}_p2`),
        o.segment,
        o.meta,
        op,
      );
    }
    if (o.a !== undefined && o.b !== undefined && o.c !== undefined) {
      return makeLineFromCoeffs(o.id, o.a, o.b, o.c, o.meta, op);
    }
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.MISSING_FIELD,
      op,
      'createLine requires either (p1, p2) or (a, b, c).',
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

export interface CreateCircleOptions extends BaseOpts {
  readonly id: Identifier;
  readonly center: PointInput;
  readonly radius: number;
}

export function createCircle(options: CreateCircleOptions): CircleEntity;
export function createCircle(
  id: Identifier,
  center: PointInput,
  radius: number,
  options?: BaseOpts,
): CircleEntity;
export function createCircle(
  idOrOpts: Identifier | CreateCircleOptions,
  center?: PointInput,
  radius?: number,
  options?: BaseOpts,
): CircleEntity {
  const op = 'createCircle';
  let id: Identifier;
  let cInput: PointInput;
  let rInput: number;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(idOrOpts, ['id', 'center', 'radius', 'meta'], op);
    const o = idOrOpts as CreateCircleOptions;
    id = o.id;
    cInput = o.center;
    rInput = o.radius;
    meta = o.meta;
  } else {
    id = idOrOpts;
    cInput = center as PointInput;
    rInput = radius as number;
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['meta'], op);
      meta = options.meta;
    }
  }

  const validId = validateId(id, op);
  const c = coercePoint(cInput, op, `${validId}_center`);
  const r = validateFinite(rInput, op, 'radius');
  if (r <= 0) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      `Circle radius must be > 0 (received ${r}).`,
      { reason: 'non-positive-radius', radius: r },
    );
  }
  const validMeta = validateMeta(meta, op);
  return deepFreeze({
    kind: 'circle',
    id: validId,
    center: c,
    radius: r,
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export interface CreateArcOrSectorOptions extends BaseOpts {
  readonly id: Identifier;
  readonly center: PointInput;
  readonly radius: number;
  readonly startAngle: number;
  readonly endAngle: number;
  readonly anticlockwise?: boolean | undefined;
}

function makeArcOrSector<K extends 'arc' | 'sector'>(
  kind: K,
  op: string,
  idOrOpts: Identifier | CreateArcOrSectorOptions,
  center?: PointInput,
  radius?: number,
  startAngle?: number,
  endAngle?: number,
  options?: BaseOpts & { readonly anticlockwise?: boolean | undefined },
): K extends 'arc' ? ArcEntity : SectorEntity {
  let id: Identifier;
  let cIn: PointInput;
  let rIn: number;
  let sIn: number;
  let eIn: number;
  let anticlockwise: boolean | undefined;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(
      idOrOpts,
      ['id', 'center', 'radius', 'startAngle', 'endAngle', 'anticlockwise', 'meta'],
      op,
    );
    const o = idOrOpts as CreateArcOrSectorOptions;
    id = o.id;
    cIn = o.center;
    rIn = o.radius;
    sIn = o.startAngle;
    eIn = o.endAngle;
    anticlockwise = o.anticlockwise;
    meta = o.meta;
  } else {
    id = idOrOpts;
    cIn = center as PointInput;
    rIn = radius as number;
    sIn = startAngle as number;
    eIn = endAngle as number;
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['anticlockwise', 'meta'], op);
      anticlockwise = options.anticlockwise;
      meta = options.meta;
    }
  }

  const validId = validateId(id, op);
  const c = coercePoint(cIn, op, `${validId}_center`);
  const r = validateFinite(rIn, op, 'radius');
  if (r <= 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Radius must be > 0.', { radius: r });
  }
  const sa = validateFinite(sIn, op, 'startAngle');
  const ea = validateFinite(eIn, op, 'endAngle');
  const validMeta = validateMeta(meta, op);

  return deepFreeze({
    kind,
    id: validId,
    center: c,
    radius: r,
    startAngle: sa,
    endAngle: ea,
    ...(anticlockwise !== undefined ? { anticlockwise } : {}),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  }) as unknown as K extends 'arc' ? ArcEntity : SectorEntity;
}

export function createArc(options: CreateArcOrSectorOptions): ArcEntity;
export function createArc(
  id: Identifier,
  center: PointInput,
  radius: number,
  startAngle: number,
  endAngle: number,
  options?: BaseOpts & { readonly anticlockwise?: boolean | undefined },
): ArcEntity;
export function createArc(
  idOrOpts: Identifier | CreateArcOrSectorOptions,
  center?: PointInput,
  radius?: number,
  startAngle?: number,
  endAngle?: number,
  options?: BaseOpts & { readonly anticlockwise?: boolean | undefined },
): ArcEntity {
  return makeArcOrSector('arc', 'createArc', idOrOpts, center, radius, startAngle, endAngle, options);
}

export function createSector(options: CreateArcOrSectorOptions): SectorEntity;
export function createSector(
  id: Identifier,
  center: PointInput,
  radius: number,
  startAngle: number,
  endAngle: number,
  options?: BaseOpts & { readonly anticlockwise?: boolean | undefined },
): SectorEntity;
export function createSector(
  idOrOpts: Identifier | CreateArcOrSectorOptions,
  center?: PointInput,
  radius?: number,
  startAngle?: number,
  endAngle?: number,
  options?: BaseOpts & { readonly anticlockwise?: boolean | undefined },
): SectorEntity {
  return makeArcOrSector('sector', 'createSector', idOrOpts, center, radius, startAngle, endAngle, options);
}

export interface CreateTriangleOptions extends BaseOpts {
  readonly id: Identifier;
  readonly vertices: readonly [PointInput, PointInput, PointInput];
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
    rejectUnknownKeys(idOrOpts, ['id', 'vertices', 'meta'], op);
    const o = idOrOpts as CreateTriangleOptions;
    if (!Array.isArray(o.vertices) || o.vertices.length !== 3) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Triangle requires 3 vertices.');
    }
    id = o.id;
    verts = o.vertices;
    meta = o.meta;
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
  readonly conicType: ConicType;
  readonly center?: PointInput | undefined;
  readonly semiMajor?: number | undefined;
  readonly semiMinor?: number | undefined;
  readonly focalLength?: number | undefined;
  readonly rotation?: number | undefined;
  readonly coefficients?: readonly [number, number, number, number, number, number] | undefined;
}

export function createConic(options: CreateConicOptions): ConicEntity {
  const op = 'createConic';
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options,
    ['id', 'conicType', 'center', 'semiMajor', 'semiMinor', 'focalLength', 'rotation', 'coefficients', 'meta'],
    op,
  );
  const validId = validateId(options.id, op);
  const allowedTypes: readonly ConicType[] = ['ellipse', 'hyperbola', 'parabola', 'general'];
  if (!allowedTypes.includes(options.conicType)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      `Unsupported conicType "${String(options.conicType)}".`,
      { conicType: options.conicType },
    );
  }
  const center =
    options.center !== undefined
      ? coercePoint(options.center, op, `${validId}_center`)
      : makePoint(`${validId}_center`, 0, 0, undefined, undefined, op);

  let semiMajor: number | undefined;
  let semiMinor: number | undefined;
  let focalLength: number | undefined;
  let rotation: number | undefined;
  let coefficients: readonly [number, number, number, number, number, number] | undefined;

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
  const validMeta = validateMeta(options.meta, op);

  return deepFreeze({
    kind: 'conic',
    id: validId,
    conicType: options.conicType,
    center,
    ...(semiMajor !== undefined ? { semiMajor } : {}),
    ...(semiMinor !== undefined ? { semiMinor } : {}),
    ...(focalLength !== undefined ? { focalLength } : {}),
    ...(rotation !== undefined ? { rotation } : {}),
    ...(coefficients !== undefined ? { coefficients } : {}),
    ...(validMeta !== undefined ? { meta: validMeta } : {}),
  });
}

export interface CreatePlaneOptions extends BaseOpts {
  readonly id: Identifier;
  readonly point?: PointInput | undefined;
  readonly normal?: Point3D | undefined;
  readonly d?: number | undefined;
  readonly p1?: PointInput | undefined;
  readonly p2?: PointInput | undefined;
  readonly p3?: PointInput | undefined;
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
    rejectUnknownKeys(idOrOpts, ['id', 'point', 'normal', 'd', 'p1', 'p2', 'p3', 'meta'], op);
    const o = idOrOpts as CreatePlaneOptions;
    id = o.id;
    meta = o.meta;
    if (o.p1 !== undefined && o.p2 !== undefined && o.p3 !== undefined) {
      const p1 = coercePoint(o.p1, op, `${id}_p1`);
      const p2 = coercePoint(o.p2, op, `${id}_p2`);
      const p3 = coercePoint(o.p3, op, `${id}_p3`);
      const u: Point3D = [p2.x - p1.x, p2.y - p1.y, (p2.z ?? 0) - (p1.z ?? 0)];
      const v: Point3D = [p3.x - p1.x, p3.y - p1.y, (p3.z ?? 0) - (p1.z ?? 0)];
      nVec = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      pt = p1;
    } else if (o.normal !== undefined) {
      if (!Array.isArray(o.normal) || o.normal.length !== 3) {
        throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Plane normal must be a 3-tuple.');
      }
      nVec = [
        validateFinite(o.normal[0], op, 'normal[0]'),
        validateFinite(o.normal[1], op, 'normal[1]'),
        validateFinite(o.normal[2], op, 'normal[2]'),
      ];
      if (o.point !== undefined) {
        pt = coercePoint(o.point, op, `${id}_pt`);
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
        pt = makePoint(`${id}_pt`, -nx * nd, -ny * nd, -nz * nd, undefined, op);
      } else {
        pt = makePoint(`${id}_pt`, 0, 0, 0, undefined, op);
      }
    } else {
      throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, 'createPlane requires normal or (p1, p2, p3).');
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
  readonly center: PointInput;
  readonly radius: number;
}

export function createSphere(options: CreateSphereOptions): SphereEntity;
export function createSphere(
  id: Identifier,
  center: PointInput,
  radius: number,
  options?: BaseOpts,
): SphereEntity;
export function createSphere(
  idOrOpts: Identifier | CreateSphereOptions,
  center?: PointInput,
  radius?: number,
  options?: BaseOpts,
): SphereEntity {
  const op = 'createSphere';
  let id: Identifier;
  let cIn: PointInput;
  let rIn: number;
  let meta: Readonly<Record<string, unknown>> | undefined;

  if (typeof idOrOpts !== 'string') {
    assertPlainObject(idOrOpts, op);
    rejectUnknownKeys(idOrOpts, ['id', 'center', 'radius', 'meta'], op);
    const o = idOrOpts as CreateSphereOptions;
    id = o.id;
    cIn = o.center;
    rIn = o.radius;
    meta = o.meta;
  } else {
    id = idOrOpts;
    cIn = center as PointInput;
    rIn = radius as number;
    if (options !== undefined) {
      assertPlainObject(options, op);
      rejectUnknownKeys(options, ['meta'], op);
      meta = options.meta;
    }
  }

  const validId = validateId(id, op);
  const cRaw = coercePoint(cIn, op, `${validId}_center`);
  const c = cRaw.z === undefined ? makePoint(cRaw.id, cRaw.x, cRaw.y, 0, cRaw.meta, op) : cRaw;
  const r = validateFinite(rIn, op, 'radius');
  if (r <= 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Sphere radius must be > 0.', { radius: r });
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
 * Orthogonal projection (foot of the perpendicular) of a point onto a line, as a `PointEntity`.
 * Works in the XY plane; `z` of the input point is preserved when present.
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

export function createAngleBisector(
  id: Identifier,
  aInput: PointInput,
  bVertexInput: PointInput,
  cInput: PointInput,
  options: BaseOpts & { readonly external?: boolean | undefined } = {},
): LineEntity {
  const op = 'createAngleBisector';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['external', 'meta'], op);
  const A = coercePoint(aInput, op, 'A');
  const B = coercePoint(bVertexInput, op, 'B');
  const C = coercePoint(cInput, op, 'C');
  const ux = A.x - B.x;
  const uy = A.y - B.y;
  const vx = C.x - B.x;
  const vy = C.y - B.y;
  const lu = Math.hypot(ux, uy);
  const lv = Math.hypot(vx, vy);
  if (lu <= EPSILON || lv <= EPSILON) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Angle rays cannot have zero length.');
  }
  const sign = options.external ? -1 : 1;
  const dx = ux / lu + sign * (vx / lv);
  const dy = uy / lu + sign * (vy / lv);
  if (Math.hypot(dx, dy) <= EPSILON) {
    // Straight angle (180 deg) internal bisector is perpendicular to AC
    const px = -uy / lu;
    const py = ux / lu;
    const target = makePoint(`${id}_dir`, B.x + px, B.y + py, undefined, undefined, op);
    return makeLineFromPoints(id, B, target, undefined, options.meta, op);
  }
  const target = makePoint(`${id}_dir`, B.x + dx, B.y + dy, undefined, undefined, op);
  return makeLineFromPoints(id, B, target, undefined, options.meta, op);
}

export function createPerpendicularLine(
  id: Identifier,
  line: LineEntity,
  throughPoint: PointInput,
  options: BaseOpts = {},
): LineEntity {
  const op = 'createPerpendicularLine';
  validateEntityKind(line, ['line'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  const P = coercePoint(throughPoint, op, 'throughPoint');
  // Perpendicular to ax + by + c = 0 has direction (a, b)
  const target = makePoint(`${id}_dir`, P.x + line.a, P.y + line.b, undefined, undefined, op);
  return makeLineFromPoints(id, P, target, undefined, options.meta, op);
}

export function createRealizedTriangle(
  id: Identifier,
  a: number,
  b: number,
  c: number,
  options: BaseOpts = {},
): TriangleEntity {
  const op = 'createRealizedTriangle';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  const validId = validateId(id, op);
  const sa = validateFinite(a, op, 'a');
  const sb = validateFinite(b, op, 'b');
  const sc = validateFinite(c, op, 'c');
  if (sa <= 0 || sb <= 0 || sc <= 0 || sa + sb <= sc || sa + sc <= sb || sb + sc <= sa) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      op,
      `Side lengths (${sa}, ${sb}, ${sc}) violate the triangle inequality.`,
      { reason: 'triangle-inequality', a: sa, b: sb, c: sc },
    );
  }
  const pB = makePoint(`${validId}_B`, 0, 0, undefined, undefined, op);
  const pC = makePoint(`${validId}_C`, sa, 0, undefined, undefined, op);
  const xA = (sa * sa + sc * sc - sb * sb) / (2 * sa);
  const yA = Math.sqrt(Math.max(0, sc * sc - xA * xA));
  const pA = makePoint(`${validId}_A`, xA, yA, undefined, undefined, op);
  return createTriangle(validId, pA, pB, pC, options);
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
  options: BaseOpts = {},
): PointEntity {
  const op = 'createTriangleCenter';
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
  const [a, b, c] = triangleSides(triangle);
  const [A, B, C] = triangle.vertices;
  const s = (a + b + c) / 2;

  switch (centerType) {
    case 'centroid':
      return barycentricPoint(id, triangle, 1, 1, 1, op, options.meta);
    case 'incenter':
      return barycentricPoint(id, triangle, a, b, c, op, options.meta);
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
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported triangle center "${String(centerType)}".`,
      );
  }
}

export function createSpecialCircle(
  id: Identifier,
  triangle: TriangleEntity,
  circleType: SpecialCircleKind,
  options: BaseOpts & { readonly vertex?: 'A' | 'B' | 'C' | undefined } = {},
): CircleEntity {
  const op = 'createSpecialCircle';
  validateEntityKind(triangle, ['triangle'], op);
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['vertex', 'meta'], op);
  const validId = validateId(id, op);
  const [A] = triangle.vertices;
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
      return createCircle(validId, O, R, { meta: options.meta });
    }
    case 'incircle': {
      const I = createTriangleCenter(`${validId}_center`, triangle, 'incenter');
      const r = area / s;
      return createCircle(validId, I, r, { meta: options.meta });
    }
    case 'nine-point': {
      const N = createTriangleCenter(`${validId}_center`, triangle, 'nine-point');
      const O = circumcenterPoint(`${validId}_O`, triangle, op);
      const R = Math.hypot(A.x - O.x, A.y - O.y);
      return createCircle(validId, N, R / 2, { meta: options.meta });
    }
    case 'excircle': {
      const v = options.vertex ?? 'A';
      if (v === 'A') {
        const center = barycentricPoint(`${validId}_center`, triangle, -a, b, c, op);
        return createCircle(validId, center, area / (s - a), { meta: options.meta });
      }
      if (v === 'B') {
        const center = barycentricPoint(`${validId}_center`, triangle, a, -b, c, op);
        return createCircle(validId, center, area / (s - b), { meta: options.meta });
      }
      if (v === 'C') {
        const center = barycentricPoint(`${validId}_center`, triangle, a, b, -c, op);
        return createCircle(validId, center, area / (s - c), { meta: options.meta });
      }
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `Invalid excircle vertex "${String(v)}".`);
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
  | { readonly triangle: TriangleEntity; readonly point: PointInput }
  | { readonly circle: CircleEntity; readonly point: PointInput }
  | { readonly c1: CircleEntity; readonly c2: CircleEntity };

export function createTheoremLine(
  id: Identifier,
  target: TheoremLineTarget,
  lineType: TheoremLineKind,
  options: BaseOpts = {},
): LineEntity {
  const op = 'createTheoremLine';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['meta'], op);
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
    case 'polar': {
      assertPlainObject(target, op);
      const t = target as { readonly circle: CircleEntity; readonly point: PointInput };
      validateEntityKind(t.circle, ['circle'], op);
      const P = coercePoint(t.point, op, 'point');
      const cx = t.circle.center.x;
      const cy = t.circle.center.y;
      const r = t.circle.radius;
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
  | { readonly circle: CircleEntity; readonly line: LineEntity };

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
      const t = target as { readonly circle: CircleEntity; readonly line: LineEntity };
      validateEntityKind(t.circle, ['circle'], op);
      validateEntityKind(t.line, ['line'], op);
      const cx = t.circle.center.x;
      const cy = t.circle.center.y;
      const r = t.circle.radius;
      const d = t.line.a * cx + t.line.b * cy + t.line.c;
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
        cx - (t.line.a * r * r) / d,
        cy - (t.line.b * r * r) / d,
        undefined,
        options.meta,
        op,
      );
    }
    default:
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.INVALID_OPTION,
        op,
        `Unsupported conjugate type "${String(conjugateType)}".`,
      );
  }
}

// ============================================================================
// 2c: 6 Geometric Transformations
// ============================================================================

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
      return createCircle(entity.id, fn(entity.center), entity.radius, { meta: entity.meta });
    case 'arc':
      return createArc(entity.id, fn(entity.center), entity.radius, entity.startAngle, entity.endAngle, {
        anticlockwise: entity.anticlockwise,
        meta: entity.meta,
      });
    case 'sector':
      return createSector(entity.id, fn(entity.center), entity.radius, entity.startAngle, entity.endAngle, {
        anticlockwise: entity.anticlockwise,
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

export function translate<T extends GeoEntity>(entity: T, dx: number, dy: number, dz?: number): T {
  const op = 'translate';
  const fdx = validateFinite(dx, op, 'dx');
  const fdy = validateFinite(dy, op, 'dy');
  const fdz = dz !== undefined ? validateFinite(dz, op, 'dz') : undefined;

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

export function rotate<T extends GeoEntity>(
  entity: T,
  angleRad: number,
  center: PointInput = [0, 0],
): T {
  const op = 'rotate';
  const theta = validateFinite(angleRad, op, 'angleRad');
  const c = coercePoint(center, op, 'center');
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);

  const rotPt = (p: PointEntity): PointEntity => {
    const rx = p.x - c.x;
    const ry = p.y - c.y;
    return makePoint(p.id, c.x + rx * cos - ry * sin, c.y + rx * sin + ry * cos, p.z, p.meta, op);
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
      { anticlockwise: entity.anticlockwise, meta: entity.meta },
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

  return mapEntityPoints(entity, rotPt, op) as T;
}

export function reflect<T extends GeoEntity>(entity: T, axis: LineEntity | PointInput): T {
  const op = 'reflect';
  let refPt: (p: PointEntity) => PointEntity;

  if (!Array.isArray(axis) && typeof axis === 'object' && axis !== null && 'kind' in axis && axis.kind === 'line') {
    const line = axis as LineEntity;
    refPt = (p: PointEntity): PointEntity => {
      const d = line.a * p.x + line.b * p.y + line.c;
      return makePoint(p.id, p.x - 2 * line.a * d, p.y - 2 * line.b * d, p.z, p.meta, op);
    };
  } else {
    const c = coercePoint(axis as PointInput, op, 'center');
    refPt = (p: PointEntity): PointEntity =>
      makePoint(p.id, 2 * c.x - p.x, 2 * c.y - p.y, p.z !== undefined ? 2 * (c.z ?? 0) - p.z : undefined, p.meta, op);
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
      p.z !== undefined ? (c.z ?? 0) + factor * (p.z - (c.z ?? 0)) : undefined,
      p.meta,
      op,
    );

  if (entity.kind === 'circle') {
    return createCircle(entity.id, scalePt(entity.center), Math.abs(factor) * entity.radius, {
      meta: entity.meta,
    }) as T;
  }
  if (entity.kind === 'sphere') {
    return createSphere(entity.id, scalePt(entity.center), Math.abs(factor) * entity.radius, {
      meta: entity.meta,
    }) as T;
  }
  return mapEntityPoints(entity, scalePt, op) as T;
}

export function invert(entity: PointEntity | LineEntity | CircleEntity, circle: CircleEntity): PointEntity | LineEntity | CircleEntity {
  const op = 'invert';
  validateEntityKind(circle, ['circle'], op);
  validateEntityKind(entity, ['point', 'line', 'circle'], op);
  const cx = circle.center.x;
  const cy = circle.center.y;
  const r2 = circle.radius * circle.radius;

  const invertPt = (p: PointEntity): PointEntity => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 <= EPSILON * EPSILON) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Inversion of the center of inversion is at infinity.',
        { reason: 'inversion-at-center' },
      );
    }
    const scale = r2 / d2;
    return makePoint(p.id, cx + dx * scale, cy + dy * scale, undefined, p.meta, op);
  };

  if (entity.kind === 'point') {
    return invertPt(entity);
  }
  if (entity.kind === 'line') {
    const dist = Math.abs(entity.a * cx + entity.b * cy + entity.c);
    if (dist <= EPSILON) {
      return entity;
    }
    // Image is a circle passing through (cx, cy) and the inversion of the foot of the perpendicular
    const footDist = entity.a * cx + entity.b * cy + entity.c;
    const fx = cx - entity.a * footDist;
    const fy = cy - entity.b * footDist;
    const fInv = invertPt(makePoint(`${entity.id}_f`, fx, fy, undefined, undefined, op));
    const midX = (cx + fInv.x) / 2;
    const midY = (cy + fInv.y) / 2;
    const rad = Math.hypot(fInv.x - cx, fInv.y - cy) / 2;
    return createCircle(entity.id, [midX, midY], rad, { meta: entity.meta });
  }

  // entity.kind === 'circle'
  const dx = entity.center.x - cx;
  const dy = entity.center.y - cy;
  const d = Math.hypot(dx, dy);
  const R = entity.radius;
  if (Math.abs(d - R) <= EPSILON) {
    // Circle passes through center of inversion -> maps to a line
    if (d <= EPSILON) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.COMPUTATION_FAILED, op, 'Degenerate circle.');
    }
    // Diameter opposite to (cx, cy) is at (cx + 2*dx, cy + 2*dy)
    const opp = invertPt(makePoint(`${entity.id}_opp`, cx + 2 * dx, cy + 2 * dy, undefined, undefined, op));
    // Line through opp perpendicular to (dx, dy)
    const dir = makePoint(`${entity.id}_dir`, opp.x - dy, opp.y + dx, undefined, undefined, op);
    return makeLineFromPoints(entity.id, opp, dir, undefined, entity.meta, op);
  }
  const k = r2 / (d * d - R * R);
  const newCx = cx + k * dx;
  const newCy = cy + k * dy;
  const newR = Math.abs(k) * R;
  return createCircle(entity.id, [newCx, newCy], newR, { meta: entity.meta });
}

export type TransformSpec =
  | { readonly type: 'translate'; readonly dx: number; readonly dy: number; readonly dz?: number | undefined }
  | { readonly type: 'rotate'; readonly angleRad: number; readonly center?: PointInput | undefined }
  | { readonly type: 'reflect'; readonly axis: LineEntity | PointInput }
  | { readonly type: 'homothety'; readonly center: PointInput; readonly k: number }
  | { readonly type: 'invert'; readonly circle: CircleEntity };

export function transformGeo(entity: GeoEntity, spec: TransformSpec): GeoEntity {
  const op = 'transformGeo';
  assertPlainObject(spec, op);
  switch (spec.type) {
    case 'translate':
      rejectUnknownKeys(spec, ['type', 'dx', 'dy', 'dz'], op);
      return translate(entity, spec.dx, spec.dy, spec.dz);
    case 'rotate':
      rejectUnknownKeys(spec, ['type', 'angleRad', 'center'], op);
      return rotate(entity, spec.angleRad, spec.center);
    case 'reflect':
      rejectUnknownKeys(spec, ['type', 'axis'], op);
      return reflect(entity, spec.axis);
    case 'homothety':
      rejectUnknownKeys(spec, ['type', 'center', 'k'], op);
      return homothety(entity, spec.center, spec.k);
    case 'invert':
      rejectUnknownKeys(spec, ['type', 'circle'], op);
      return invert(entity as PointEntity | LineEntity | CircleEntity, spec.circle);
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
}

export function formatGeo(entity: GeoEntity, options: FormatGeoOptions = {}): string {
  const op = 'formatGeo';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['precision', 'locale'], op);
  const precision =
    options.precision !== undefined
      ? Math.max(0, Math.min(12, Math.floor(validateFinite(options.precision, op, 'precision'))))
      : 3;
  const fmt = (n: number): string => {
    const rounded = Number(n.toFixed(precision));
    return String(Object.is(rounded, -0) ? 0 : rounded);
  };

  switch (entity.kind) {
    case 'point':
      return entity.z !== undefined
        ? `${entity.id}(${fmt(entity.x)}, ${fmt(entity.y)}, ${fmt(entity.z)})`
        : `${entity.id}(${fmt(entity.x)}, ${fmt(entity.y)})`;
    case 'line':
      return `Line ${entity.id}: ${fmt(entity.a)}x + ${fmt(entity.b)}y + ${fmt(entity.c)} = 0`;
    case 'circle':
      return `Circle ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}), r=${fmt(entity.radius)})`;
    case 'arc':
      return `Arc ${entity.id}((${fmt(entity.center.x)}, ${fmt(entity.center.y)}), r=${fmt(entity.radius)}, [${fmt(entity.startAngle)}, ${fmt(entity.endAngle)}])`;
    case 'sector':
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
