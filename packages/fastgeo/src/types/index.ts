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
}

export interface ContextOptions {
  readonly locale?: 'vi' | 'en' | undefined;
  readonly theme?: string | undefined;
  readonly tolerance?: number | undefined;
}

export interface ContextSettings {
  readonly locale: 'vi' | 'en';
  readonly theme: string;
  readonly tolerance: number;
}

/** Standard 10-method Thin Context Store contract. */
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
  readonly segment?: boolean | undefined;
}

export interface CircleEntity extends BaseEntity<'circle'> {
  readonly center: PointEntity;
  readonly radius: number;
}

export interface ArcEntity extends BaseEntity<'arc'> {
  readonly center: PointEntity;
  readonly radius: number;
  readonly startAngle: number;
  readonly endAngle: number;
  readonly anticlockwise?: boolean | undefined;
}

export interface SectorEntity extends BaseEntity<'sector'> {
  readonly center: PointEntity;
  readonly radius: number;
  readonly startAngle: number;
  readonly endAngle: number;
  readonly anticlockwise?: boolean | undefined;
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
  | 'orthocenter'
  | 'nine-point'
  | 'gergonne'
  | 'nagel'
  | 'symmedian';

export type SpecialCircleKind = 'circumcircle' | 'incircle' | 'nine-point' | 'excircle';

export type TheoremLineKind = 'euler' | 'simson' | 'polar' | 'radical-axis';

export type ConjugateKind = 'isogonal' | 'isotomic' | 'harmonic' | 'pole';

export type CoordinateSystemKind = 'barycentric' | 'trilinear';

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
