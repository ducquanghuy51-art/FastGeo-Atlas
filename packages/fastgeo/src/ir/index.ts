import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import { resolveTheme } from '../themes/index.js';
import type {
  BaseEntity,
  Bounds,
  CirclePrimitive,
  CoreEntityKind,
  GeoEntity,
  HitTestResult,
  LatexLabel,
  Layer,
  LegendItem,
  LinePrimitive,
  Point2D,
  Point3D,
  PointEntity,
  PolylinePrimitive,
  Projector3D,
  Projector3DOptions,
  RectPrimitive,
  SceneIR,
  SceneOptions,
  ScenePrimitive,
  TextPrimitive,
  ThemeSpec,
  TickSet,
  Viewport,
  ViewportOptions,
} from '../types/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateFinite,
  validateRange,
} from '../internal/validation/index.js';

function niceStep(rawStep: number): number {
  if (rawStep <= 0 || !Number.isFinite(rawStep)) return 1;
  const exp = Math.floor(Math.log10(rawStep));
  const pow = 10 ** exp;
  const frac = rawStep / pow;
  let niceFrac = 1;
  if (frac <= 1) niceFrac = 1;
  else if (frac <= 2) niceFrac = 2;
  else if (frac <= 5) niceFrac = 5;
  else niceFrac = 10;
  return niceFrac * pow;
}

/** Generate clean human-readable axis ticks for a numeric interval. */
export function niceTicks(span: readonly [number, number], count = 6): TickSet {
  const [min, max] = validateRange(span, 'niceTicks');
  const targetCount = Math.max(2, Math.floor(validateFinite(count, 'niceTicks', 'count')));
  const step = niceStep((max - min) / (targetCount - 1));
  const start = Math.ceil(min / step - 1e-9) * step;
  const values: number[] = [];
  for (let v = start; v <= max + step * 1e-9; v += step) {
    const rounded = Number(v.toFixed(10));
    values.push(Object.is(rounded, -0) ? 0 : rounded);
    if (values.length > 64) break;
  }
  return deepFreeze({ step, values });
}

function isBounds(input: Bounds | readonly Point2D[]): input is Bounds {
  return !Array.isArray(input) && typeof input === 'object' && input !== null && 'x' in input && 'y' in input;
}

/** Compute an immutable Viewport with ticks and padding from bounds or 2D points. */
export function fitViewport(
  boundsOrPoints: Bounds | readonly Point2D[],
  options: ViewportOptions = {},
): Viewport {
  assertPlainObject(options, 'fitViewport');
  rejectUnknownKeys(
    options,
    ['width', 'height', 'padding', 'xMin', 'xMax', 'yMin', 'yMax', 'grid'],
    'fitViewport',
  );

  let xMin = -5;
  let xMax = 5;
  let yMin = -5;
  let yMax = 5;

  if (isBounds(boundsOrPoints)) {
    const [bx0, bx1] = validateRange(boundsOrPoints.x, 'fitViewport');
    const [by0, by1] = validateRange(boundsOrPoints.y, 'fitViewport');
    xMin = bx0;
    xMax = bx1;
    yMin = by0;
    yMax = by1;
  } else if (Array.isArray(boundsOrPoints) && boundsOrPoints.length > 0) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < boundsOrPoints.length; i += 1) {
      const pt = boundsOrPoints[i];
      if (!pt) continue;
      const px = validateFinite(pt[0], 'fitViewport', 'pt[0]');
      const py = validateFinite(pt[1], 'fitViewport', 'pt[1]');
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const dx = maxX - minX || 2;
    const dy = maxY - minY || 2;
    xMin = minX - dx * 0.1;
    xMax = maxX + dx * 0.1;
    yMin = minY - dy * 0.1;
    yMax = maxY + dy * 0.1;
  }

  if (options.xMin !== undefined) xMin = validateFinite(options.xMin, 'fitViewport', 'xMin');
  if (options.xMax !== undefined) xMax = validateFinite(options.xMax, 'fitViewport', 'xMax');
  if (options.yMin !== undefined) yMin = validateFinite(options.yMin, 'fitViewport', 'yMin');
  if (options.yMax !== undefined) yMax = validateFinite(options.yMax, 'fitViewport', 'yMax');
  if (xMin >= xMax || yMin >= yMax) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      'fitViewport',
      'Viewport bounds must satisfy xMin < xMax and yMin < yMax.',
      { reason: 'degenerate-bounds', xMin, xMax, yMin, yMax },
    );
  }

  const width = options.width !== undefined ? validateFinite(options.width, 'fitViewport', 'width') : 640;
  const height = options.height !== undefined ? validateFinite(options.height, 'fitViewport', 'height') : 400;
  const padding = options.padding !== undefined ? validateFinite(options.padding, 'fitViewport', 'padding') : 36;
  if (width <= 0 || height <= 0 || padding < 0 || padding * 2 >= Math.min(width, height)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      'fitViewport',
      'Invalid viewport dimensions or padding.',
      { reason: 'invalid-viewport-size', width, height, padding },
    );
  }

  return deepFreeze({
    width,
    height,
    padding,
    bounds: { x: [xMin, xMax], y: [yMin, yMax] },
    grid: options.grid ?? true,
    xTicks: niceTicks([xMin, xMax]),
    yTicks: niceTicks([yMin, yMax]),
  });
}

/** Map mathematical 2D coordinates to SVG/Canvas pixel coordinates. */
export function toViewportPoint(viewport: Viewport, pt: Point2D): Point2D {
  const [xMin, xMax] = viewport.bounds.x;
  const [yMin, yMax] = viewport.bounds.y;
  const innerW = viewport.width - 2 * viewport.padding;
  const innerH = viewport.height - 2 * viewport.padding;
  const px = viewport.padding + ((pt[0] - xMin) / (xMax - xMin)) * innerW;
  const py = viewport.padding + ((yMax - pt[1]) / (yMax - yMin)) * innerH;
  return Object.freeze([Number(px.toFixed(3)), Number(py.toFixed(3))]);
}

/** Build standard grid + coordinate axes + tick labels layer. */
export function axesLayer(viewport: Viewport, themeOrId: string | ThemeSpec = 'sgk-vietnam'): Layer {
  const theme = resolveTheme(themeOrId);
  const [xMin, xMax] = viewport.bounds.x;
  const [yMin, yMax] = viewport.bounds.y;
  const primitives: ScenePrimitive[] = [];

  if (viewport.grid) {
    for (const tx of viewport.xTicks.values) {
      primitives.push({
        kind: 'line',
        from: [tx, yMin],
        to: [tx, yMax],
        stroke: theme.slots.grid,
        width: 0.75,
      });
    }
    for (const ty of viewport.yTicks.values) {
      primitives.push({
        kind: 'line',
        from: [xMin, ty],
        to: [xMax, ty],
        stroke: theme.slots.grid,
        width: 0.75,
      });
    }
  }

  const yAxisX = xMin <= 0 && xMax >= 0 ? 0 : xMin;
  const xAxisY = yMin <= 0 && yMax >= 0 ? 0 : yMin;

  primitives.push(
    { kind: 'line', id: 'axis-x', from: [xMin, xAxisY], to: [xMax, xAxisY], stroke: theme.slots.axis, width: 1.5 },
    { kind: 'line', id: 'axis-y', from: [yAxisX, yMin], to: [yAxisX, yMax], stroke: theme.slots.axis, width: 1.5 },
  );

  for (const tx of viewport.xTicks.values) {
    if (tx === 0) continue;
    primitives.push({
      kind: 'text',
      at: [tx, xAxisY],
      text: String(tx),
      fill: theme.slots.muted,
      fontSize: 10,
      align: 'middle',
      dy: 14,
    });
  }
  for (const ty of viewport.yTicks.values) {
    if (ty === 0) continue;
    primitives.push({
      kind: 'text',
      at: [yAxisX, ty],
      text: String(ty),
      fill: theme.slots.muted,
      fontSize: 10,
      align: 'end',
      dx: -6,
      dy: 3,
    });
  }

  return deepFreeze({ kind: 'layer', id: 'axes', primitives });
}

/** Build a legend layer anchored at the top-right corner of the viewport. */
export function legendLayer(
  items: readonly LegendItem[],
  viewport: Viewport,
  themeOrId: string | ThemeSpec = 'sgk-vietnam',
): Layer {
  const theme = resolveTheme(themeOrId);
  const boxW = 150;
  const rowH = 20;
  const boxH = Math.max(28, items.length * rowH + 12);
  const x0 = viewport.width - viewport.padding - boxW - 8;
  const y0 = viewport.padding + 8;

  const primitives: ScenePrimitive[] = [
    {
      kind: 'rect',
      id: 'legend-box',
      x: x0,
      y: y0,
      width: boxW,
      height: boxH,
      isPixelSpace: true,
      fill: theme.slots.canvas,
      stroke: theme.slots.grid,
      strokeWidth: 1,
      opacity: 0.92,
    },
  ];

  // Reverse-map pixel anchors for legend entries
  const [xMin, xMax] = viewport.bounds.x;
  const [yMin, yMax] = viewport.bounds.y;
  const innerW = viewport.width - 2 * viewport.padding;
  const innerH = viewport.height - 2 * viewport.padding;
  const toMath = (px: number, py: number): Point2D => [
    xMin + ((px - viewport.padding) / innerW) * (xMax - xMin),
    yMax - ((py - viewport.padding) / innerH) * (yMax - yMin),
  ];

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!item) continue;
    const rowY = y0 + 18 + i * rowH;
    primitives.push({
      kind: 'line',
      id: `legend-swatch-${i}`,
      from: toMath(x0 + 10, rowY - 4),
      to: toMath(x0 + 30, rowY - 4),
      stroke: item.color,
      width: 2.2,
      dash: item.dash,
    });
    primitives.push({
      kind: 'text',
      id: `legend-label-${i}`,
      at: toMath(x0 + 38, rowY),
      text: item.label,
      fill: theme.slots.ink,
      fontSize: 11,
      align: 'start',
    });
  }

  return deepFreeze({ kind: 'layer', id: 'legend', primitives });
}

function isSceneIR(val: unknown): val is SceneIR {
  return val !== null && typeof val === 'object' && !Array.isArray(val) && (val as { kind?: unknown }).kind === 'scene';
}

function isLayer(val: unknown): val is Layer {
  return val !== null && typeof val === 'object' && !Array.isArray(val) && (val as { kind?: unknown }).kind === 'layer';
}

function entityPreviewLayer(entities: readonly BaseEntity<CoreEntityKind>[], theme: ThemeSpec): Layer {
  const primitives: ScenePrimitive[] = entities.map((e, idx) => ({
    kind: 'circle',
    id: e.id,
    center: [(idx - (entities.length - 1) / 2) * 1.5, 0],
    radiusPx: 6,
    fill: theme.slots.series[idx % theme.slots.series.length] ?? theme.slots.primary,
    stroke: theme.slots.ink,
    width: 1.5,
  }));
  for (let i = 0; i < entities.length; i += 1) {
    const e = entities[i];
    if (!e) continue;
    primitives.push({
      kind: 'text',
      id: `${e.id}-label`,
      at: [(i - (entities.length - 1) / 2) * 1.5, 0],
      text: `${e.id} (${e.kind})`,
      fill: theme.slots.ink,
      fontSize: 11,
      align: 'middle',
      dy: -12,
    });
  }
  return deepFreeze({ kind: 'layer', id: 'entities', primitives });
}

export type BuildSceneInput =
  | SceneIR
  | Layer
  | readonly Layer[]
  | BaseEntity<CoreEntityKind>
  | readonly BaseEntity<CoreEntityKind>[];

/** Build an immutable SceneIR from layers, entities, or an existing SceneIR. */
export function buildScene(input: BuildSceneInput = [], options: SceneOptions = {}): SceneIR {
  assertPlainObject(options, 'buildScene');
  rejectUnknownKeys(
    options,
    ['theme', 'title', 'width', 'height', 'bounds', 'grid', 'showAxes'],
    'buildScene',
  );

  if (isSceneIR(input)) {
    const theme = options.theme ? resolveTheme(options.theme) : resolveTheme(input.theme);
    return deepFreeze({
      ...input,
      theme: theme.id,
      title: options.title ?? input.title,
    });
  }

  const theme = resolveTheme(options.theme ?? 'sgk-vietnam');
  const viewport = fitViewport(options.bounds ?? { x: [-5, 5], y: [-5, 5] }, {
    width: options.width,
    height: options.height,
    grid: options.grid,
  });

  const layers: Layer[] = [];
  if (options.showAxes ?? true) {
    layers.push(axesLayer(viewport, theme));
  }

  if (isLayer(input)) {
    layers.push(input);
  } else if (Array.isArray(input)) {
    if (input.length > 0) {
      const first = input[0];
      if (isLayer(first)) {
        for (const l of input) {
          if (isLayer(l)) layers.push(l);
        }
      } else {
        layers.push(entityPreviewLayer(input as readonly BaseEntity<CoreEntityKind>[], theme));
      }
    }
  } else if (input !== null && typeof input === 'object' && 'kind' in input && 'id' in input) {
    layers.push(entityPreviewLayer([input as BaseEntity<CoreEntityKind>], theme));
  }

  return deepFreeze({
    kind: 'scene',
    theme: theme.id,
    title: options.title,
    width: viewport.width,
    height: viewport.height,
    viewport,
    layers,
  });
}

export interface SceneBuilder {
  setViewport(boundsOrPoints: Bounds | readonly Point2D[], options?: ViewportOptions): SceneBuilder;
  addLayer(layer: Layer): SceneBuilder;
  addLine(line: Omit<LinePrimitive, 'kind'>): SceneBuilder;
  addPolyline(polyline: Omit<PolylinePrimitive, 'kind'>): SceneBuilder;
  addCircle(circle: Omit<CirclePrimitive, 'kind'>): SceneBuilder;
  addRect(rect: Omit<RectPrimitive, 'kind'>): SceneBuilder;
  addText(text: Omit<TextPrimitive, 'kind'>): SceneBuilder;
  addLegend(items: readonly LegendItem[]): SceneBuilder;
  build(): SceneIR;
}

/** Unified fluent SceneIR builder shared across all 4 packages. */
export function createSceneBuilder(options: SceneOptions = {}): SceneBuilder {
  assertPlainObject(options, 'createSceneBuilder');
  rejectUnknownKeys(
    options,
    ['theme', 'title', 'width', 'height', 'bounds', 'grid', 'showAxes'],
    'createSceneBuilder',
  );
  const theme = resolveTheme(options.theme ?? 'sgk-vietnam');
  let viewport = fitViewport(options.bounds ?? { x: [-5, 5], y: [-5, 5] }, {
    width: options.width,
    height: options.height,
    grid: options.grid,
  });
  const customLayers: Layer[] = [];
  const draftPrimitives: ScenePrimitive[] = [];
  let legendItems: readonly LegendItem[] | undefined;

  const builder: SceneBuilder = {
    setViewport(boundsOrPoints, vpOpts = {}) {
      viewport = fitViewport(boundsOrPoints, {
        width: options.width,
        height: options.height,
        grid: options.grid,
        ...vpOpts,
      });
      return builder;
    },
    addLayer(layer) {
      customLayers.push(layer);
      return builder;
    },
    addLine(line) {
      draftPrimitives.push({ kind: 'line', ...line });
      return builder;
    },
    addPolyline(polyline) {
      draftPrimitives.push({ kind: 'polyline', ...polyline });
      return builder;
    },
    addCircle(circle) {
      draftPrimitives.push({ kind: 'circle', ...circle });
      return builder;
    },
    addRect(rect) {
      draftPrimitives.push({ kind: 'rect', ...rect });
      return builder;
    },
    addText(text) {
      draftPrimitives.push({ kind: 'text', ...text });
      return builder;
    },
    addLegend(items) {
      legendItems = items;
      return builder;
    },
    build() {
      const layers: Layer[] = [...customLayers];
      if (draftPrimitives.length > 0) {
        layers.push(deepFreeze({ kind: 'layer', id: 'builder', primitives: [...draftPrimitives] }));
      }
      if (legendItems && legendItems.length > 0) {
        layers.push(legendLayer(legendItems, viewport, theme));
      }
      return buildScene(layers, {
        theme,
        title: options.title,
        width: viewport.width,
        height: viewport.height,
        bounds: viewport.bounds,
        grid: viewport.grid,
        showAxes: options.showAxes,
      });
    },
  };
  return builder;
}

/** Domain alias for fluent geometry scene construction. */
export const createFigure = createSceneBuilder;

function distPointToSegment(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function primitiveDistancePx(scene: SceneIR, prim: ScenePrimitive, pxPt: Point2D): number {
  const vp = scene.viewport;
  switch (prim.kind) {
    case 'circle': {
      const c = toViewportPoint(vp, prim.center);
      const d = Math.hypot(pxPt[0] - c[0], pxPt[1] - c[1]);
      return Math.max(0, d - prim.radiusPx);
    }
    case 'line': {
      return distPointToSegment(pxPt, toViewportPoint(vp, prim.from), toViewportPoint(vp, prim.to));
    }
    case 'polyline': {
      let best = Infinity;
      for (let i = 1; i < prim.points.length; i += 1) {
        const p0 = prim.points[i - 1];
        const p1 = prim.points[i];
        if (!p0 || !p1) continue;
        const d = distPointToSegment(pxPt, toViewportPoint(vp, p0), toViewportPoint(vp, p1));
        if (d < best) best = d;
      }
      return best;
    }
    case 'rect': {
      const rx = prim.isPixelSpace ? prim.x : toViewportPoint(vp, [prim.x, prim.y])[0];
      const ry = prim.isPixelSpace ? prim.y : toViewportPoint(vp, [prim.x, prim.y])[1];
      const dx = Math.max(rx - pxPt[0], 0, pxPt[0] - (rx + prim.width));
      const dy = Math.max(ry - pxPt[1], 0, pxPt[1] - (ry + prim.height));
      return Math.hypot(dx, dy);
    }
    case 'text': {
      const p = toViewportPoint(vp, prim.at);
      return Math.hypot(pxPt[0] - (p[0] + (prim.dx ?? 0)), pxPt[1] - (p[1] + (prim.dy ?? 0)));
    }
  }
}

/** Hit-test interactive SceneIR primitives in pixel coordinates. */
export function hitTestScene(
  scene: SceneIR,
  pixelPoint: Point2D,
  tolerance = 8,
): HitTestResult {
  const tol = validateFinite(tolerance, 'hitTestScene', 'tolerance');
  let bestDist = Infinity;
  let bestHit: HitTestResult = { hit: false, distance: Infinity };

  for (const layer of scene.layers) {
    if (layer.id === 'axes') continue;
    for (const prim of layer.primitives) {
      const d = primitiveDistancePx(scene, prim, pixelPoint);
      if (d <= tol && d < bestDist) {
        bestDist = d;
        bestHit = {
          hit: true,
          layerId: layer.id,
          targetId: prim.id,
          primitiveKind: prim.kind,
          distance: Number(d.toFixed(3)),
        };
      }
    }
  }
  return deepFreeze(bestHit);
}

/** Extract all LaTeX labels from a SceneIR with resolved pixel coordinates. */
export function getSceneLatexLabels(scene: SceneIR): readonly LatexLabel[] {
  const labels: LatexLabel[] = [];
  for (const layer of scene.layers) {
    for (const prim of layer.primitives) {
      if (prim.kind === 'text' && prim.latex !== undefined) {
        const basePx = toViewportPoint(scene.viewport, prim.at);
        labels.push({
          id: prim.id,
          layerId: layer.id,
          latex: prim.latex,
          text: prim.text,
          pixel: [basePx[0] + (prim.dx ?? 0), basePx[1] + (prim.dy ?? 0)],
        });
      }
    }
  }
  return deepFreeze(labels);
}

// ============================================================================
// Wave 3 IR Extensions: 3D Projection & Domain Layers
// ============================================================================

/** Create an immutable 3D-to-2D orthographic/perspective projector. */
export function createProjector3D(options: Projector3DOptions = {}): Projector3D {
  const op = 'createProjector3D';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['yaw', 'pitch', 'zoom', 'distance', 'perspective', 'center'], op);
  const yaw = options.yaw !== undefined ? validateFinite(options.yaw, op, 'yaw') : Math.PI / 6;
  const pitch = options.pitch !== undefined ? validateFinite(options.pitch, op, 'pitch') : Math.PI / 8;
  const zoom = options.zoom !== undefined ? validateFinite(options.zoom, op, 'zoom') : 1;
  const distance = options.distance !== undefined ? validateFinite(options.distance, op, 'distance') : 10;
  if (zoom <= 0 || distance <= 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'zoom and distance must be > 0.');
  }
  const center: Point3D = options.center
    ? [
        validateFinite(options.center[0], op, 'center[0]'),
        validateFinite(options.center[1], op, 'center[1]'),
        validateFinite(options.center[2], op, 'center[2]'),
      ]
    : [0, 0, 0];

  return deepFreeze({
    kind: 'projector-3d',
    yaw,
    pitch,
    zoom,
    distance,
    perspective: options.perspective ?? false,
    center,
  });
}

/** Project a 3D point or PointEntity into 2D coordinates using a Projector3D. */
export function project3D(
  point: Point3D | PointEntity,
  projector: Projector3D = createProjector3D(),
): Point2D {
  const op = 'project3D';
  let x: number;
  let y: number;
  let z: number;
  if (Array.isArray(point)) {
    x = validateFinite(point[0], op, 'x');
    y = validateFinite(point[1], op, 'y');
    z = validateFinite(point[2], op, 'z');
  } else {
    const p = point as PointEntity;
    x = validateFinite(p.x, op, 'x');
    y = validateFinite(p.y, op, 'y');
    z = validateFinite(p.z ?? 0, op, 'z');
  }

  const dx = x - projector.center[0];
  const dy = y - projector.center[1];
  const dz = z - projector.center[2];

  const cy = Math.cos(projector.yaw);
  const sy = Math.sin(projector.yaw);
  const cp = Math.cos(projector.pitch);
  const sp = Math.sin(projector.pitch);

  // Rotate around Y (yaw) then X (pitch)
  const x1 = dx * cy - dz * sy;
  const z1 = dx * sy + dz * cy;
  const y2 = dy * cp - z1 * sp;
  const z2 = dy * sp + z1 * cp;

  const scale = projector.perspective
    ? (projector.distance / Math.max(0.1, projector.distance - z2)) * projector.zoom
    : projector.zoom;

  return Object.freeze([x1 * scale, y2 * scale] as const);
}

/** Build a scene layer rendering geometric entities (points, lines, circles, triangles, etc.). */
export function shapeLayer(
  entities: readonly GeoEntity[],
  themeOrId: string | ThemeSpec = 'sgk-vietnam',
): Layer {
  const theme = resolveTheme(themeOrId);
  const primitives: ScenePrimitive[] = [];

  for (let i = 0; i < entities.length; i += 1) {
    const e = entities[i];
    if (!e) continue;
    const color = theme.slots.series[i % theme.slots.series.length] ?? theme.slots.primary;
    switch (e.kind) {
      case 'point':
        primitives.push({
          kind: 'circle',
          id: e.id,
          center: [e.x, e.y],
          radiusPx: 4,
          fill: color,
          stroke: theme.slots.ink,
          width: 1.5,
        });
        break;
      case 'line':
        primitives.push({
          kind: 'line',
          id: e.id,
          from: [e.p1.x, e.p1.y],
          to: [e.p2.x, e.p2.y],
          stroke: color,
          width: 1.8,
        });
        break;
      case 'circle':
        primitives.push({
          kind: 'circle',
          id: e.id,
          center: [e.center.x, e.center.y],
          radiusPx: e.radius * 24,
          stroke: color,
          width: 1.8,
        });
        break;
      case 'triangle': {
        const [A, B, C] = e.vertices;
        primitives.push({
          kind: 'polyline',
          id: e.id,
          points: [[A.x, A.y], [B.x, B.y], [C.x, C.y]],
          closed: true,
          stroke: color,
          width: 1.8,
        });
        break;
      }
      case 'vector': {
        const ox = e.origin?.x ?? 0;
        const oy = e.origin?.y ?? 0;
        primitives.push({
          kind: 'line',
          id: e.id,
          from: [ox, oy],
          to: [ox + e.dx, oy + e.dy],
          stroke: color,
          width: 2,
        });
        break;
      }
      default:
        break;
    }
  }

  return deepFreeze({ kind: 'layer', id: 'shapes', primitives });
}

export interface MarkSpec {
  readonly id?: string | undefined;
  readonly at: Point2D;
  readonly radiusPx?: number | undefined;
  readonly color?: string | undefined;
}

/** Build a scene layer for geometric markers (vertices, intersections, right-angle ticks). */
export function markLayer(
  marks: readonly (MarkSpec | PointEntity)[],
  themeOrId: string | ThemeSpec = 'sgk-vietnam',
): Layer {
  const theme = resolveTheme(themeOrId);
  const primitives: ScenePrimitive[] = marks.map((m, idx) => {
    if ('kind' in m && m.kind === 'point') {
      return {
        kind: 'circle',
        id: m.id,
        center: [m.x, m.y],
        radiusPx: 4,
        fill: theme.slots.accent,
        stroke: theme.slots.ink,
        width: 1.2,
      };
    }
    const spec = m as MarkSpec;
    return {
      kind: 'circle',
      id: spec.id ?? `mark-${idx}`,
      center: spec.at,
      radiusPx: spec.radiusPx ?? 4,
      fill: spec.color ?? theme.slots.accent,
      stroke: theme.slots.ink,
      width: 1.2,
    };
  });
  return deepFreeze({ kind: 'layer', id: 'marks', primitives });
}

export interface LabelSpec {
  readonly id?: string | undefined;
  readonly at: Point2D;
  readonly text: string;
  readonly latex?: string | undefined;
  readonly dx?: number | undefined;
  readonly dy?: number | undefined;
}

/** Build a scene layer for text and LaTeX annotations. */
export function labelLayer(
  labels: readonly LabelSpec[],
  themeOrId: string | ThemeSpec = 'sgk-vietnam',
): Layer {
  const theme = resolveTheme(themeOrId);
  const primitives: ScenePrimitive[] = labels.map((l, idx) => ({
    kind: 'text',
    id: l.id ?? `label-${idx}`,
    at: l.at,
    text: l.text,
    latex: l.latex,
    fill: theme.slots.ink,
    fontSize: 12,
    align: 'middle',
    dx: l.dx ?? 0,
    dy: l.dy ?? -10,
  }));
  return deepFreeze({ kind: 'layer', id: 'labels', primitives });
}
