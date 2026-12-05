/** Valid identifier matching /^[A-Za-z][A-Za-z0-9_-]*$/. */
export type Identifier = string;

/** Supported core entity kinds for fastgeo. */
export type CoreEntityKind = 'point' | 'line' | 'circle' | 'arc' | 'sector' | 'triangle' | 'vector' | 'conic' | 'plane' | 'sphere';

/** Base immutable entity contract shared across all packages. */
export interface BaseEntity<K extends string = CoreEntityKind> {
  readonly kind: K;
  readonly id: Identifier;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

/** Generic discriminated immutable payload. */
export type Payload<K extends string, T extends Record<string, unknown>> = Readonly<
  { readonly kind: K } & T
>;

/** Standardized numeric/exact output wrapper. */
export interface MathValue {
  readonly value: number | null;
  readonly exact?: string | undefined;
  readonly display: string;
}

/** Exact rational representation using arbitrary-precision integers. */
export interface BigRat {
  readonly num: bigint;
  readonly den: bigint;
}

/** Standard abort signal interface for long-running algorithms. */
export interface AbortSignalLike {
  readonly aborted: boolean;
}

/** Unified 12 error codes shared across all v2 packages. */
export type ErrorCode =
  | 'INVALID_OPTION'
  | 'INVALID_ID'
  | 'MISSING_FIELD'
  | 'NOT_FOUND'
  | 'DUPLICATE_ID'
  | 'WRONG_KIND'
  | 'INVALID_INPUT'
  | 'PARSE_ERROR'
  | 'COMPUTATION_FAILED'
  | 'LIMIT_EXCEEDED'
  | 'ABORTED'
  | 'IO_ERROR';

export type ErrorDetails = Readonly<Record<string, unknown>>;

export interface GlobalSetupOptions {
  readonly locale?: 'vi' | 'en' | undefined;
  readonly theme?: string | undefined;
  readonly tolerance?: number | undefined;
  readonly seed?: number | null | undefined;
  readonly angleUnit?: AngleUnit | undefined;
  readonly precision?: number | undefined;
}

export interface ContextOptions {
  readonly locale?: 'vi' | 'en' | undefined;
  readonly theme?: string | undefined;
  readonly tolerance?: number | undefined;
  readonly seed?: number | null | undefined;
  readonly angleUnit?: AngleUnit | undefined;
  readonly precision?: number | undefined;
}

export interface ContextSettings {
  readonly locale: 'vi' | 'en';
  readonly theme: string;
  readonly tolerance: number;
  readonly seed?: number | undefined;
  readonly angleUnit?: AngleUnit | undefined;
  readonly precision?: number | undefined;
}

export interface ScopeOptions {
  readonly restoreSetup?: boolean | undefined;
  readonly isolateSeed?: boolean | undefined;
}

export interface ConfigureGlobalFn {
  (options: GlobalSetupOptions): ContextSettings;
  push(options?: GlobalSetupOptions): ContextSettings;
  pop(): ContextSettings;
  withSetup<R>(options: GlobalSetupOptions, fn: (settings: ContextSettings) => R): R;
  setSeed(seed: number | null): number | undefined;
  nextRandom(): number;
  getDepth(): number;
  reset(): ContextSettings;
}

/** Standard Thin Context Store + Workspace Scope/Setup/PRNG contract. */
export interface ContextStore<T extends BaseEntity<string>> {
  register(entity: T): T;
  set(id: Identifier, entity: T): T;
  get(id: Identifier): T | undefined;
  has(id: Identifier): boolean;
  delete(id: Identifier): boolean;
  list(): readonly Identifier[];
  clear(): void;
  clone(): ContextStore<T>;
  configure(options: ContextOptions): ContextSettings;
  getSettings(): ContextSettings;
  pushSetup(options?: ContextOptions): ContextSettings;
  popSetup(): ContextSettings;
  withSetup<R>(options: ContextOptions, fn: (settings: ContextSettings, ctx: this) => R): R;
  getSetupDepth(): number;
  beginScope(options?: ScopeOptions): number;
  endScope(): number;
  withScope<R>(fn: (ctx: this) => R, options?: ScopeOptions): R;
  getScopeDepth(): number;
  setSeed(seed: number | null): number | undefined;
  nextRandom(): number;
}

export interface Stroke {
  readonly stroke?: string | undefined;
  readonly fill?: string | undefined;
  readonly width?: number | undefined;
  readonly dash?: readonly number[] | undefined;
  readonly opacity?: number | undefined;
}

export type ThemeSlot =
  | 'canvas'
  | 'grid'
  | 'axis'
  | 'ink'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'highlight'
  | 'muted'
  | 'series';

export interface ThemeMeta {
  readonly name: string;
  readonly mode: 'light' | 'dark';
  readonly printSafe: boolean;
  readonly colorblindSafe: boolean;
  readonly category: 'editorial' | 'textbook' | 'technical' | 'presentation';
}

export interface ThemeSlots {
  readonly canvas: string;
  readonly grid: string;
  readonly axis: string;
  readonly ink: string;
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly highlight: string;
  readonly muted: string;
  readonly series: readonly string[];
}

export interface ThemeSpec {
  readonly id: string;
  readonly meta: ThemeMeta;
  readonly showBackground: boolean;
  readonly slots: ThemeSlots;
}

export type ThemeId =
  | 'sgk-vietnam'
  | 'nordic-textbook'
  | 'ams-classic'
  | 'swiss-editorial'
  | 'architect-sketch'
  | 'blueprint-cad'
  | 'chalkboard-atelier'
  | 'cinema-dark'
  | 'obsidian-glass'
  | 'risograph-studio'
  | 'manuscript-parchment'
  | 'exam-universal';

/** 2D mathematical or pixel coordinate tuple. */
export type Point2D = readonly [x: number, y: number];

/** Axis-aligned mathematical bounding box. */
export interface Bounds {
  readonly x: readonly [number, number];
  readonly y: readonly [number, number];
}

/** Generated nice axis tick values and step size. */
export interface TickSet {
  readonly step: number;
  readonly values: readonly number[];
}

export interface ViewportOptions {
  readonly width?: number | undefined;
  readonly height?: number | undefined;
  readonly padding?: number | undefined;
  readonly xMin?: number | undefined;
  readonly xMax?: number | undefined;
  readonly yMin?: number | undefined;
  readonly yMax?: number | undefined;
  readonly grid?: boolean | undefined;
}

export interface Viewport {
  readonly width: number;
  readonly height: number;
  readonly padding: number;
  readonly bounds: Bounds;
  readonly grid: boolean;
  readonly xTicks: TickSet;
  readonly yTicks: TickSet;
}

export interface LinePrimitive {
  readonly kind: 'line';
  readonly id?: Identifier | undefined;
  readonly from: Point2D;
  readonly to: Point2D;
  readonly stroke?: string | undefined;
  readonly width?: number | undefined;
  readonly dash?: readonly number[] | undefined;
  readonly opacity?: number | undefined;
}

export interface PolylinePrimitive {
  readonly kind: 'polyline';
  readonly id?: Identifier | undefined;
  readonly points: readonly Point2D[];
  readonly closed?: boolean | undefined;
  readonly stroke?: string | undefined;
  readonly fill?: string | undefined;
  readonly width?: number | undefined;
  readonly dash?: readonly number[] | undefined;
  readonly opacity?: number | undefined;
}

export interface CirclePrimitive {
  readonly kind: 'circle';
  readonly id?: Identifier | undefined;
  readonly center: Point2D;
  readonly radiusPx: number;
  readonly stroke?: string | undefined;
  readonly fill?: string | undefined;
  readonly width?: number | undefined;
  readonly opacity?: number | undefined;
}

export interface RectPrimitive {
  readonly kind: 'rect';
  readonly id?: Identifier | undefined;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly isPixelSpace?: boolean | undefined;
  readonly stroke?: string | undefined;
  readonly fill?: string | undefined;
  readonly strokeWidth?: number | undefined;
  readonly opacity?: number | undefined;
}

export interface TextPrimitive {
  readonly kind: 'text';
  readonly id?: Identifier | undefined;
  readonly at: Point2D;
  readonly text: string;
  readonly latex?: string | undefined;
  readonly fill?: string | undefined;
  readonly fontSize?: number | undefined;
  readonly align?: 'start' | 'middle' | 'end' | undefined;
  readonly dx?: number | undefined;
  readonly dy?: number | undefined;
}

export type ScenePrimitive =
  | LinePrimitive
  | PolylinePrimitive
  | CirclePrimitive
  | RectPrimitive
  | TextPrimitive;

export interface Layer {
  readonly kind: 'layer';
  readonly id: string;
  readonly primitives: readonly ScenePrimitive[];
}

export interface LegendItem {
  readonly label: string;
  readonly color: string;
  readonly dash?: readonly number[] | undefined;
}

export interface SceneOptions {
  readonly theme?: string | ThemeSpec | undefined;
  readonly title?: string | undefined;
  readonly width?: number | undefined;
  readonly height?: number | undefined;
  readonly bounds?: Bounds | undefined;
  readonly grid?: boolean | undefined;
  readonly showAxes?: boolean | undefined;
}

/** Unified immutable Scene Intermediate Representation across all 4 packages. */
export interface SceneIR {
  readonly kind: 'scene';
  readonly theme: string;
  readonly title?: string | undefined;
  readonly width: number;
  readonly height: number;
  readonly viewport: Viewport;
  readonly layers: readonly Layer[];
}

export interface HitTestResult {
  readonly hit: boolean;
  readonly layerId?: string | undefined;
  readonly targetId?: Identifier | undefined;
  readonly primitiveKind?: ScenePrimitive['kind'] | undefined;
  readonly distance: number;
}

export interface LatexLabel {
  readonly id?: Identifier | undefined;
  readonly layerId: string;
  readonly latex: string;
  readonly text: string;
  readonly pixel: Point2D;
}

export interface SvgRenderOptions {
  readonly theme?: string | ThemeSpec | undefined;
  readonly includeBackground?: boolean | undefined;
  readonly ariaLabel?: string | undefined;
  readonly className?: string | undefined;
}

export interface Canvas2DContextLike {
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  lineCap?: string | undefined;
  lineJoin?: string | undefined;
  globalAlpha?: number | undefined;
  font: string;
  textAlign: string;
  textBaseline: string;
  save(): void;
  restore(): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  arc(x: number, y: number, r: number, startAngle: number, endAngle: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  clip(): void;
  fill(): void;
  stroke(): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  fillText(text: string, x: number, y: number): void;
  setLineDash(segments: number[]): void;
}

export interface CanvasLike {
  getContext(contextId: '2d'): Canvas2DContextLike | null;
  setAttribute?(name: string, value: string): void;
}

export interface CanvasRenderOptions {
  readonly theme?: string | ThemeSpec | undefined;
  readonly dpr?: number | undefined;
  readonly clear?: boolean | undefined;
  readonly includeBackground?: boolean | undefined;
  readonly ariaLabel?: string | undefined;
}

export interface CanvasRenderSummary {
  readonly width: number;
  readonly height: number;
  readonly drawCalls: number;
}

export interface Table {
  readonly kind: 'table';
  readonly headers: readonly string[];
  readonly rows: readonly (readonly (string | number | boolean | null)[])[];
}

export interface TableOptions {
  readonly columns?: readonly string[] | undefined;
  readonly headers?: readonly string[] | undefined;
}

export interface DelimitedOptions {
  readonly delimiter?: string | undefined;
  readonly includeHeader?: boolean | undefined;
}

/** Alias for CoreEntityKind representing all 10 fastgeo geometry kinds. */
export type GeoEntityKind = CoreEntityKind;

/** 3D mathematical coordinate tuple. */
export type Point3D = readonly [x: number, y: number, z: number];

export interface PointEntity extends BaseEntity<'point'> {
  readonly x: number;
  readonly y: number;
  readonly z?: number | undefined;
  readonly coords: Point2D | Point3D;
}

export interface LineEntity extends BaseEntity<'line'> {
  readonly p1: PointEntity;
  readonly p2: PointEntity;
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly direction?: Point3D | undefined;
  readonly is3D?: boolean | undefined;
  readonly segment?: boolean | undefined;
}

export interface CircleEntity extends BaseEntity<'circle'> {
  readonly center: PointEntity;
  readonly radius: number;
  readonly normal?: Point3D | undefined;
  readonly is3D?: boolean | undefined;
}

export interface ArcEntity extends BaseEntity<'arc'> {
  readonly center: PointEntity;
  readonly radius: number;
  readonly startAngle: number;
  readonly endAngle: number;
  readonly anticlockwise?: boolean | undefined;
}

export type SectorKind = 'sector' | 'segment' | 'annulus';

export interface SectorEntity extends BaseEntity<'sector'> {
  readonly center: PointEntity;
  readonly radius: number;
  readonly startAngle: number;
  readonly endAngle: number;
  readonly anticlockwise?: boolean | undefined;
  readonly sectorType?: SectorKind | undefined;
  readonly innerRadius?: number | undefined;
}

export interface TriangleEntity extends BaseEntity<'triangle'> {
  readonly vertices: readonly [PointEntity, PointEntity, PointEntity];
}

export interface VectorEntity extends BaseEntity<'vector'> {
  readonly dx: number;
  readonly dy: number;
  readonly dz?: number | undefined;
  readonly origin?: PointEntity | undefined;
}

export type ConicType = 'ellipse' | 'hyperbola' | 'parabola' | 'general';

export interface ConicEntity extends BaseEntity<'conic'> {
  readonly conicType: ConicType;
  readonly center: PointEntity;
  readonly semiMajor?: number | undefined;
  readonly semiMinor?: number | undefined;
  readonly focalLength?: number | undefined;
  readonly rotation?: number | undefined;
  readonly coefficients?: readonly [number, number, number, number, number, number] | undefined;
}

export interface PlaneEntity extends BaseEntity<'plane'> {
  readonly normal: Point3D;
  readonly d: number;
  readonly point: PointEntity;
}

export interface SphereEntity extends BaseEntity<'sphere'> {
  readonly center: PointEntity;
  readonly radius: number;
}

export type GeoEntity =
  | PointEntity
  | LineEntity
  | CircleEntity
  | ArcEntity
  | SectorEntity
  | TriangleEntity
  | VectorEntity
  | ConicEntity
  | PlaneEntity
  | SphereEntity;

export type TriangleCenterKind =
  | 'centroid'
  | 'circumcenter'
  | 'incenter'
  | 'excenter'
  | 'orthocenter'
  | 'nine-point'
  | 'gergonne'
  | 'nagel'
  | 'symmedian'
  | 'feuerbach'
  | 'fermat'
  | 'fermat-1'
  | 'fermat-2'
  | 'spieker'
  | 'bevan'
  | 'brocard-1'
  | 'brocard-2'
  | 'schiffler'
  | 'kosnita'
  | 'steiner'
  | 'tarry'
  | 'taylor'
  | 'isodynamic'
  | 'isodynamic-1'
  | 'isodynamic-2'
  | 'isodynamic1'
  | 'isodynamic2'
  | 'terquem'
  | 'terquem-point'
  | 'musselman'
  | 'johnson';

export type SpecialCircleKind =
  | 'circumcircle'
  | 'incircle'
  | 'nine-point'
  | 'excircle'
  | 'apollonius'
  | 'orthogonal'
  | 'mixtilinear'
  | 'mixtilinear-excircle'
  | 'spieker'
  | 'fuhrmann'
  | 'brocard'
  | 'first-lemoine'
  | 'second-lemoine'
  | 'taylor'
  | 'tucker'
  | 'adams'
  | 'hagge'
  | 'pedal'
  | 'terquem-circle'
  | 'coaxial'
  | 'tangent-ppl'
  | 'tangent-pll'
  | 'tangent-ppc'
  | 'tangent-llr'
  | 'tangent-ccc';

export type TangentCircleProblemKind = 'ppl' | 'pll' | 'ppc' | 'llr' | 'ccc';

export type ApolloniusContactMode = 'external' | 'internal' | 1 | -1;

export type TriangleVertexKind = 'A' | 'B' | 'C';

export type TriangleSideKind = 'BC' | 'CA' | 'AB';

export type TouchpointCircleKind = 'incircle' | 'excircle';

export type TheoremLineKind =
  | 'euler'
  | 'simson'
  | 'polar'
  | 'radical-axis'
  | 'steiner'
  | 'newton'
  | 'pascal'
  | 'pappus'
  | 'desargues'
  | 'lemoine-axis'
  | 'orthic-axis'
  | 'droz-farny'
  | 'monge'
  | 'chord-of-contact'
  | 'butterfly-chord'
  | 'trilinear-polar'
  | 'isogonal-line'
  | 'splitter'
  | 'cleaver'
  | 'external-bisector-axis'
  | 'common-perpendicular';

export type BitangentBranch = 'all' | 'external' | 'internal';

export type ConjugateKind =
  | 'isogonal'
  | 'isotomic'
  | 'harmonic'
  | 'pole'
  | 'cyclocevian'
  | 'terquem'
  | 'terquem-point';

export type RandomPointMode =
  | 'on-segment'
  | 'on-line'
  | 'on-circle'
  | 'in-circle'
  | 'on-triangle'
  | 'in-triangle'
  | 'on-arc'
  | 'on-conic'
  | 'in-conic'
  | 'in-box'
  | 'on-sphere'
  | 'in-sphere';

export interface RandomPointsSpec {
  readonly mode?: RandomPointMode | undefined;
  readonly on?: GeoEntity | undefined;
  readonly in?:
    | GeoEntity
    | {
        readonly rangeX: readonly [number, number];
        readonly rangeY: readonly [number, number];
        readonly rangeZ?: readonly [number, number] | undefined;
      }
    | undefined;
  readonly segment?:
    | LineEntity
    | readonly [PointEntity | Point2D | Point3D, PointEntity | Point2D | Point3D]
    | undefined;
  readonly line?: LineEntity | undefined;
  readonly circle?: CircleEntity | undefined;
  readonly triangle?: TriangleEntity | undefined;
  readonly arc?: ArcEntity | undefined;
  readonly conic?: ConicEntity | undefined;
  readonly sphere?: SphereEntity | undefined;
  readonly rangeX?: readonly [number, number] | undefined;
  readonly rangeY?: readonly [number, number] | undefined;
  readonly rangeZ?: readonly [number, number] | undefined;
  readonly tRange?: readonly [number, number] | undefined;
  readonly seed?: number | undefined;
  readonly id?: Identifier | undefined;
  readonly idPrefix?: string | undefined;
}

export type SimilarityCenterKind = 'external' | 'internal' | 'spiral' | 'direct';

export interface RotateAxisSpec {
  readonly point: PointEntity | Point2D | Point3D;
  readonly direction: VectorEntity | Point3D;
}

export interface RotateOptions {
  readonly center?: PointEntity | Point2D | Point3D | undefined;
  readonly axis?: LineEntity | VectorEntity | Point3D | RotateAxisSpec | undefined;
  readonly unit?: AngleUnit | undefined;
}

export interface InversionSpec {
  readonly center: PointEntity | Point2D | Point3D;
  readonly radius?: number | undefined;
  readonly power?: number | undefined;
}

export type CoordinateSystemKind = 'barycentric' | 'trilinear';

export type RelationKind =
  | 'collinear'
  | 'concurrent'
  | 'concyclic'
  | 'parallel'
  | 'perpendicular'
  | 'orthogonal'
  | 'tangent'
  | 'inside'
  | 'between'
  | 'on-segment'
  | 'midpoint'
  | 'equal'
  | 'equal-distances'
  | 'power'
  | 'equal-power'
  | 'bisector'
  | 'supplementary';

export interface InsideOptions {
  readonly tolerance?: number | undefined;
  readonly strict?: boolean | undefined;
}

export interface CheckValueOptions {
  readonly tolerance?: number | undefined;
  readonly relative?: boolean | undefined;
}

export interface AssertRelationOptions {
  readonly tolerance?: number | undefined;
  readonly strict?: boolean | undefined;
  readonly external?: boolean | undefined;
  readonly relative?: boolean | undefined;
  readonly unit?: AngleUnit | undefined;
}

export interface AssertResult {
  readonly kind: 'assert-result';
  readonly relation: string;
  readonly passed: boolean;
  readonly residual: number;
  readonly tolerance: number;
  readonly message: string;
}

export interface Projector3DOptions {
  readonly yaw?: number | undefined;
  readonly pitch?: number | undefined;
  readonly zoom?: number | undefined;
  readonly distance?: number | undefined;
  readonly perspective?: boolean | undefined;
  readonly center?: Point3D | undefined;
}

export interface Projector3D {
  readonly kind: 'projector-3d';
  readonly yaw: number;
  readonly pitch: number;
  readonly zoom: number;
  readonly distance: number;
  readonly perspective: boolean;
  readonly center: Point3D;
}

export interface LegendSpec {
  readonly kind: 'legend';
  readonly title?: string | undefined;
  readonly items: readonly LegendItem[];
}

export type TriangleLengthKind =
  | 'side'
  | 'altitude'
  | 'median'
  | 'bisector'
  | 'external-bisector';

export type SpecialQuadrilateralKind =
  | 'square'
  | 'rectangle'
  | 'parallelogram'
  | 'rhombus'
  | 'trapezoid';

export interface TrigRatiosResult {
  readonly kind: 'trig-ratios';
  readonly angle: MathValue;
  readonly sin: MathValue;
  readonly cos: MathValue;
  readonly tan: MathValue;
  readonly cot: MathValue;
}

export interface RightTriangleInput {
  readonly a?: number | undefined;
  readonly b?: number | undefined;
  readonly c?: number | undefined;
  readonly h?: number | undefined;
  readonly bPrime?: number | undefined;
  readonly cPrime?: number | undefined;
  readonly angleB?: number | undefined;
  readonly angleC?: number | undefined;
  readonly triangle?: TriangleEntity | undefined;
  readonly tolerance?: number | undefined;
}

export interface RightTriangleMetrics {
  readonly kind: 'right-triangle-metrics';
  readonly a: MathValue;
  readonly b: MathValue;
  readonly c: MathValue;
  readonly h: MathValue;
  readonly bPrime: MathValue;
  readonly cPrime: MathValue;
  readonly angleB: MathValue;
  readonly angleC: MathValue;
  readonly area: MathValue;
  readonly perimeter: MathValue;
}

export interface RegularPolygonSpec {
  readonly side?: number | undefined;
  readonly circumradius?: number | undefined;
  readonly inradius?: number | undefined;
}

export interface RegularPolygonMetrics {
  readonly kind: 'regular-polygon-metrics';
  readonly sides: number;
  readonly sideLength: MathValue;
  readonly circumradius: MathValue;
  readonly inradius: MathValue;
  readonly perimeter: MathValue;
  readonly area: MathValue;
  readonly interiorAngle: MathValue;
  readonly exteriorAngle: MathValue;
}

export interface SpecialQuadrilateralSpec {
  readonly side?: number | undefined;
  readonly diagonal?: number | undefined;
  readonly width?: number | undefined;
  readonly height?: number | undefined;
  readonly length?: number | undefined;
  readonly base?: number | undefined;
  readonly a?: number | undefined;
  readonly b?: number | undefined;
  readonly angle?: number | undefined;
  readonly d1?: number | undefined;
  readonly d2?: number | undefined;
  readonly base1?: number | undefined;
  readonly base2?: number | undefined;
  readonly leg1?: number | undefined;
  readonly leg2?: number | undefined;
  readonly isosceles?: boolean | undefined;
  readonly tolerance?: number | undefined;
}

export interface QuadrilateralMetrics {
  readonly kind: 'quadrilateral-metrics';
  readonly shape: SpecialQuadrilateralKind;
  readonly area: MathValue;
  readonly perimeter: MathValue;
  readonly diagonal?: MathValue | undefined;
  readonly side?: MathValue | undefined;
  readonly height?: MathValue | undefined;
  readonly midsegment?: MathValue | undefined;
}

export type VectorInput = VectorEntity | Point2D | Point3D;

export type SolidKind =
  | 'cone'
  | 'cylinder'
  | 'frustum'
  | 'sphere'
  | 'cube'
  | 'cuboid'
  | 'prism'
  | 'pyramid'
  | 'tetrahedron';

export interface SolidSpec {
  readonly radius?: number | undefined;
  readonly diameter?: number | undefined;
  readonly radius1?: number | undefined;
  readonly radius2?: number | undefined;
  readonly r1?: number | undefined;
  readonly r2?: number | undefined;
  readonly height?: number | undefined;
  readonly slantHeight?: number | undefined;
  readonly apexAngle?: number | undefined;
  readonly halfAngle?: number | undefined;
  readonly side?: number | undefined;
  readonly a?: number | undefined;
  readonly b?: number | undefined;
  readonly c?: number | undefined;
  readonly length?: number | undefined;
  readonly width?: number | undefined;
  readonly diagonal?: number | undefined;
  readonly volume?: number | undefined;
  readonly surfaceArea?: number | undefined;
  readonly totalArea?: number | undefined;
  readonly lateralArea?: number | undefined;
  readonly baseArea?: number | undefined;
  readonly basePerimeter?: number | undefined;
  readonly basePoints?: readonly (PointEntity | Point2D | Point3D)[] | undefined;
  readonly topOffset?: VectorInput | undefined;
  readonly apex?: PointEntity | Point2D | Point3D | undefined;
  readonly vertices?:
    | readonly [
        PointEntity | Point2D | Point3D,
        PointEntity | Point2D | Point3D,
        PointEntity | Point2D | Point3D,
        PointEntity | Point2D | Point3D,
      ]
    | undefined;
  readonly tolerance?: number | undefined;
}

export interface SolidMetrics {
  readonly kind: 'solid-metrics';
  readonly shape: SolidKind;
  readonly volume: MathValue;
  readonly totalArea?: MathValue | undefined;
  readonly lateralArea?: MathValue | undefined;
  readonly baseArea?: MathValue | undefined;
  readonly topArea?: MathValue | undefined;
  readonly height?: MathValue | undefined;
  readonly slantHeight?: MathValue | undefined;
  readonly radius?: MathValue | undefined;
  readonly radius2?: MathValue | undefined;
  readonly diagonal?: MathValue | undefined;
}

export interface DistanceExtremaResult {
  readonly kind: 'distance-extrema';
  readonly minDistance: MathValue;
  readonly closestPoint: PointEntity;
  readonly maxDistance?: MathValue | undefined;
  readonly farthestPoint?: PointEntity | undefined;
}

export type LinePlaneExtremaObjective =
  | 'sum-distances'
  | 'diff-distances'
  | 'weighted-sq'
  | 'weighted-vector';

export interface LinePlaneExtremaOptions {
  readonly objective?: LinePlaneExtremaObjective | undefined;
  readonly weights?: readonly number[] | undefined;
  readonly id?: Identifier | undefined;
  readonly tolerance?: number | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface LinePlaneExtremaResult {
  readonly kind: 'line-plane-extrema';
  readonly objective: LinePlaneExtremaObjective;
  readonly mode: 'min' | 'max';
  readonly value: MathValue;
  readonly point: PointEntity;
  readonly weights: readonly number[];
}

export interface OptimizeOptions {
  readonly tolerance?: number | undefined;
  readonly maxIterations?: number | undefined;
  readonly signal?: AbortSignalLike | undefined;
  readonly mode?: 'min' | 'max' | undefined;
  readonly samples?: number | undefined;
}

export type IntersectionDomain = 'line' | 'segment' | 'ray';

export type IntersectionSelector =
  | 'all'
  | 'first'
  | 'second'
  | 'near'
  | 'far'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 0
  | 1;

export type AngleUnit = 'rad' | 'deg';

export interface ComputeAngleOptions {
  readonly unit?: AngleUnit | undefined;
  readonly signed?: boolean | undefined;
  readonly directed?: boolean | undefined;
  readonly normal?: VectorInput | undefined;
}

export interface AreaOptions {
  readonly signed?: boolean | undefined;
  readonly normal?: VectorInput | undefined;
}

export type SegmentRatioMode = 'ratio' | 'signed' | 'cross-ratio' | 'simple-ratio';

export interface SegmentRatioOptions {
  readonly mode?: SegmentRatioMode | undefined;
  readonly signed?: boolean | undefined;
  readonly tolerance?: number | undefined;
}

export type ValueFormatKind = 'dec' | 'frac' | 'surd' | 'raw';

export interface GetValueOptions {
  readonly strict?: boolean | undefined;
  readonly unit?: AngleUnit | undefined;
  readonly format?: ValueFormatKind | undefined;
  readonly precision?: number | undefined;
  readonly parenthesized?: boolean | undefined;
  readonly maxDenominator?: number | undefined;
}

export type ExprScopeValue = number | MathValue | GeoEntity;

export type GeoSolveSpec =
  | {
      readonly type: 'distance';
      readonly from: PointEntity | Point2D | Point3D | LineEntity | PlaneEntity;
      readonly to: PointEntity | Point2D | Point3D | LineEntity | PlaneEntity;
    }
  | {
      readonly type: 'angle';
      readonly between:
        | readonly [PointEntity | Point2D | Point3D, PointEntity | Point2D | Point3D, PointEntity | Point2D | Point3D]
        | readonly [VectorEntity | LineEntity | PlaneEntity, VectorEntity | LineEntity | PlaneEntity];
      readonly unit?: AngleUnit | undefined;
      readonly signed?: boolean | undefined;
      readonly directed?: boolean | undefined;
      readonly normal?: VectorInput | undefined;
    }
  | {
      readonly type: 'triangle-area' | 'area' | 'polygon-area';
      readonly of?: TriangleEntity | CircleEntity | SectorEntity | ConicEntity | undefined;
      readonly points?: readonly (PointEntity | Point2D | Point3D)[] | undefined;
      readonly vertices?: readonly (PointEntity | Point2D | Point3D)[] | undefined;
      readonly signed?: boolean | undefined;
      readonly normal?: VectorInput | undefined;
    }
  | {
      readonly type: 'perimeter';
      readonly of?: TriangleEntity | CircleEntity | SectorEntity | ConicEntity | SphereEntity | undefined;
      readonly points?: readonly (PointEntity | Point2D | Point3D)[] | undefined;
      readonly vertices?: readonly (PointEntity | Point2D | Point3D)[] | undefined;
    }
  | {
      readonly type: 'tetrahedron-volume';
      readonly points: readonly [
        PointEntity | Point2D | Point3D,
        PointEntity | Point2D | Point3D,
        PointEntity | Point2D | Point3D,
        PointEntity | Point2D | Point3D,
      ];
      readonly signed?: boolean | undefined;
    }
  | {
      readonly type: 'power' | 'tangent-length';
      readonly point: PointEntity | Point2D | Point3D;
      readonly circle?: CircleEntity | undefined;
      readonly sphere?: SphereEntity | undefined;
    }
  | {
      readonly type: 'barycentric-coords';
      readonly point: PointEntity | Point2D | Point3D;
      readonly triangle: TriangleEntity;
    };

export interface RealizeTriangleSpec {
  readonly kind?: 'triangle' | undefined;
  readonly id: Identifier;
  readonly a?: number | undefined;
  readonly b?: number | undefined;
  readonly c?: number | undefined;
  readonly sides?: readonly [number, number, number] | undefined;
  readonly angleA?: number | undefined;
  readonly angleB?: number | undefined;
  readonly angleC?: number | undefined;
  readonly equilateral?: number | undefined;
  readonly unit?: AngleUnit | undefined;
  readonly anchor?: PointEntity | Point2D | Point3D | undefined;
  readonly rotation?: number | undefined;
  readonly orientation?: 'ccw' | 'cw' | undefined;
  readonly register?: boolean | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface RealizeCircleSpec {
  readonly kind: 'circle';
  readonly id: Identifier;
  readonly center?: PointEntity | Point2D | Point3D | undefined;
  readonly radius?: number | undefined;
  readonly diameter?: number | undefined;
  readonly area?: number | undefined;
  readonly circumference?: number | undefined;
  readonly normal?: Point3D | undefined;
  readonly register?: boolean | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface RealizeSphereSpec {
  readonly kind: 'sphere';
  readonly id: Identifier;
  readonly center?: PointEntity | Point2D | Point3D | undefined;
  readonly radius?: number | undefined;
  readonly diameter?: number | undefined;
  readonly surfaceArea?: number | undefined;
  readonly volume?: number | undefined;
  readonly register?: boolean | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface RealizeRegularPolygonSpec {
  readonly kind: 'regular-polygon';
  readonly idPrefix?: string | undefined;
  readonly sides: number;
  readonly sideLength?: number | undefined;
  readonly circumradius?: number | undefined;
  readonly radius?: number | undefined;
  readonly apothem?: number | undefined;
  readonly area?: number | undefined;
  readonly center?: PointEntity | Point2D | Point3D | undefined;
  readonly rotation?: number | undefined;
  readonly unit?: AngleUnit | undefined;
  readonly register?: boolean | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export interface RealizePointSpec {
  readonly kind: 'point';
  readonly id: Identifier;
  readonly point?: PointEntity | Point2D | Point3D | undefined;
  readonly random?: RandomPointsSpec | undefined;
  readonly register?: boolean | undefined;
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
}

export type RealizeSpec =
  | RealizeTriangleSpec
  | RealizeCircleSpec
  | RealizeSphereSpec
  | RealizeRegularPolygonSpec
  | RealizePointSpec;


