export const FASTGEO_ALL_MWES = {
  // 1. Config, Version & Context (8)
  VERSION: `import { VERSION } from 'fastgeo';

return { version: VERSION };`,

  VERSION_DATE: `import { VERSION_DATE } from 'fastgeo';

return { releaseDate: VERSION_DATE };`,

  requireVersion: `import { requireVersion, VERSION } from 'fastgeo';

requireVersion('2.0.0');
return { satisfied: true, current: VERSION };`,

  configureGlobal: `import { configureGlobal, getGlobalSetup } from 'fastgeo';

const updated = configureGlobal({ locale: 'vi', theme: 'sgk-vietnam', tolerance: 1e-7 });
const active = getGlobalSetup();
return { locale: updated.locale, theme: active.theme, tolerance: active.tolerance };`,

  getGlobalSetup: `import { getGlobalSetup } from 'fastgeo';

const setup = getGlobalSetup();
return { locale: setup.locale, theme: setup.theme, tolerance: setup.tolerance };`,

  FastGeoContext: `import { FastGeoContext, createPoint, createCircle } from 'fastgeo';

const store = new FastGeoContext({ locale: 'vi' });
const P = store.register(createPoint('P0', 2, 5));
const c = store.register(createCircle('C0', P, 3));
return { keys: store.list(), hasC0: store.has('C0'), radius: c.radius };`,

  createContext: `import { createContext, createPoint, createTriangle } from 'fastgeo';

const ws = createContext({ locale: 'vi' });
const A = ws.register(createPoint({ id: 'A', x: 0, y: 0 }));
const B = ws.register(createPoint({ id: 'B', x: 6, y: 0 }));
const C = ws.register(createPoint({ id: 'C', x: 2, y: 4 }));
const tri = ws.register(createTriangle('ABC', A, B, C));
return { stored: ws.list(), perimeter: tri.perimeter };`,

  defaultContext: `import { createPoint, defaultContext } from 'fastgeo';

const pt = createPoint('DefPt', 3.5, -1.5);
defaultContext.set('DefPt', pt);
const exists = defaultContext.has('DefPt');
defaultContext.delete('DefPt');
return { hadDefPt: exists, afterDelete: defaultContext.has('DefPt') };`,

  // 2. Core Entities & Constructions (20)
  createPoint: `import { createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const P = createPoint('P', 2.5, 4.0);
const Q = createPoint({ id: 'Q', x: -1.5, y: 2.0, z: 3.0 });
return { p2d: [P.x, P.y], q3d: [Q.x, Q.y, Q.z], svg: renderSvg([P, Q]) };`,

  createLine: `import { createLine, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const A = createPoint('A', -2, 1);
const B = createPoint('B', 4, 3);
const seg = createLine('AB', A, B, { segment: true });
return { length: seg.length, slope: seg.slope, svg: renderSvg([A, B, seg]) };`,

  createCircle: `import { createCircle, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const O = createPoint('O', 1, 2);
const c = createCircle('cO', O, 3.5);
return { center: [c.center.x, c.center.y], radius: c.radius, circumference: c.circumference, svg: renderSvg([O, c]) };`,

  createArc: `import { createArc } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const arc = createArc('Arc1', [0, 0], 4, 0, Math.PI * 0.75);
return { radius: arc.radius, length: arc.length, svg: renderSvg([arc]) };`,

  createSector: `import { createSector } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const sec = createSector('Sec1', [1, 1], 5, 0, Math.PI / 3);
return { radius: sec.radius, area: sec.area, svg: renderSvg([sec]) };`,

  createTriangle: `import { createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('Tri1', [0, 0], [5, 0], [1.5, 3.5]);
return { area: tri.area, perimeter: tri.perimeter, sides: tri.sides, svg: renderSvg([tri]) };`,

  createVector: `import { createVector } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const v = createVector('v1', 3, 4, { origin: [1, 1] });
return { dx: v.dx, dy: v.dy, magnitude: v.magnitude, svg: renderSvg([v]) };`,

  createConic: `import { createConic } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const el = createConic({ id: 'E1', conicType: 'ellipse', center: [0, 0], semiMajor: 5, semiMinor: 3, rotation: 0.2 });
return { conicType: el.conicType, eccentricity: el.eccentricity, svg: renderSvg([el]) };`,

  createPlane: `import { createPlane } from 'fastgeo';

const pl = createPlane('Pi', [1, 2, 0], [2, -1, 2]);
return { normal: pl.normal, d: pl.d, equation: pl.equation };`,

  createSphere: `import { createSphere } from 'fastgeo';

const sp = createSphere('S1', [0, 1, -2], 3);
return { radius: sp.radius, volume: sp.volume, surfaceArea: sp.surfaceArea };`,

  createMidpoint: `import { createMidpoint, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const A = createPoint('A', -2, 0);
const B = createPoint('B', 6, 4);
const M = createMidpoint('M', A, B);
return { midpoint: [M.x, M.y], svg: renderSvg([A, B, M]) };`,

  createDivideSegment: `import { createDivideSegment, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const P = createPoint('P', 0, 0);
const Q = createPoint('Q', 9, 3);
const D = createDivideSegment('D', P, Q, 1 / 3);
return { point: [D.x, D.y], svg: renderSvg([P, Q, D]) };`,

  createAngleBisector: `import { createAngleBisector } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const bis = createAngleBisector('bisB', [4, 0], [0, 0], [0, 3]);
return { slope: bis.slope, angleRad: bis.angleRad, svg: renderSvg([bis]) };`,

  createPerpendicularLine: `import { createLine, createPerpendicularLine, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const base = createLine('L0', [0, 0], [4, 2]);
const P = createPoint('P', 1, 4);
const perp = createPerpendicularLine('Lperp', base, P);
return { baseSlope: base.slope, perpSlope: perp.slope, svg: renderSvg([base, P, perp]) };`,

  createRealizedTriangle: `import { createRealizedTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createRealizedTriangle('T345', 3, 4, 5);
return { sides: tri.sides, area: tri.area, svg: renderSvg([tri]) };`,

  createPointCoordinates: `import { createPointCoordinates, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);
const P = createPointCoordinates('P', tri, [1, 2, 1], 'barycentric');
return { coords: [P.x, P.y], svg: renderSvg([tri, P]) };`,

  createTriangleCenter: `import { createTriangle, createTriangleCenter } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [1.5, 4.5]);
const G = createTriangleCenter('G', tri, 'centroid');
const O = createTriangleCenter('O', tri, 'circumcenter');
return { centroid: [G.x, G.y], circumcenter: [O.x, O.y], svg: renderSvg([tri, G, O]) };`,

  createSpecialCircle: `import { createSpecialCircle, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [5, 0], [2, 4]);
const inc = createSpecialCircle('inc', tri, 'incircle');
return { center: [inc.center.x, inc.center.y], radius: inc.radius, svg: renderSvg([tri, inc]) };`,

  createTheoremLine: `import { createTheoremLine, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [1.2, 4.2]);
const euler = createTheoremLine('Euler', tri, 'euler');
return { equation: euler.equation, svg: renderSvg([tri, euler]) };`,

  createConjugatePoint: `import { createConjugatePoint, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 5]);
const iso = createConjugatePoint('P_iso', { triangle: tri, point: [2.2, 1.5] }, 'isogonal');
return { conjugate: [iso.x, iso.y], svg: renderSvg([tri, iso]) };`,

  // 3. Transformations & Formatting (7)
  translate: `import { createTriangle, translate } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('T1', [0, 0], [3, 0], [1, 2]);
const shifted = translate(tri, 4, 1.5);
return { originalArea: tri.area, shiftedArea: shifted.area, svg: renderSvg([tri, shifted]) };`,

  rotate: `import { createLine, rotate } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const seg = createLine('S1', [1, 0], [4, 0], { segment: true });
const rotated = rotate(seg, Math.PI / 3, [1, 0]);
return { p2: [rotated.p2.x, rotated.p2.y], svg: renderSvg([seg, rotated]) };`,

  reflect: `import { createLine, createPoint, reflect } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const axis = createLine('Axis', [0, 0], [1, 1]);
const P = createPoint('P', 3, 1);
const Pprime = reflect(P, axis);
return { reflected: [Pprime.x, Pprime.y], svg: renderSvg([axis, P, Pprime]) };`,

  homothety: `import { createCircle, homothety } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c1 = createCircle('C1', [2, 1], 1.5);
const c2 = homothety(c1, [0, 0], 2);
return { r1: c1.radius, r2: c2.radius, c2Center: [c2.center.x, c2.center.y], svg: renderSvg([c1, c2]) };`,

  invert: `import { createCircle, createPoint, invert } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const invC = createCircle('Inv', [0, 0], 3);
const P = createPoint('P', 6, 0);
const Pinv = invert(P, invC);
return { inverted: [Pinv.x, Pinv.y], svg: renderSvg([invC, P, Pinv]) };`,

  transformGeo: `import { createPoint, transformGeo } from 'fastgeo';

const P = createPoint('P', 2, 0);
const Q = transformGeo(P, { type: 'rotate', angleRad: Math.PI / 2, center: [0, 0] });
return { transformed: [Q.x, Q.y] };`,

  formatGeo: `import { createCircle, formatGeo } from 'fastgeo';

const c = createCircle('C_fmt', [2, -3], 4);
return { text: formatGeo(c, { precision: 2 }) };`,

  // 4. Compute, Solvers & Predicates (28)
  computeDistance: `import { computeDistance, createLine, createPoint } from 'fastgeo';

const L = createLine('L', [0, 0], [3, 4]);
const P = createPoint('P', 0, 5);
const dist = computeDistance(P, L);
return { distance: dist.value, display: dist.display };`,

  computeAngle: `import { computeAngle } from 'fastgeo';

const angle = computeAngle([3, 0], [0, 0], [0, 4]);
return { radians: angle.value, display: angle.display };`,

  computeArea: `import { computeArea, createCircle } from 'fastgeo';

const c = createCircle('C', [0, 0], 5);
const area = computeArea(c);
return { area: area.value, display: area.display };`,

  computePolygonArea: `import { computePolygonArea } from 'fastgeo';

const area = computePolygonArea([[0, 0], [4, 0], [5, 3], [1, 4]]);
return { polygonArea: area.value, display: area.display };`,

  computePower: `import { computePower, createCircle, createPoint } from 'fastgeo';

const c = createCircle('C', [1, 1], 3);
const P = createPoint('P', 5, 4);
const pwr = computePower(P, c);
return { power: pwr.value, display: pwr.display };`,

  computeTangentLength: `import { computeTangentLength, createCircle, createPoint } from 'fastgeo';

const c = createCircle('C', [0, 0], 3);
const P = createPoint('P', 5, 0);
const len = computeTangentLength(P, c);
return { tangentLength: len.value, display: len.display };`,

  evalExpr: `import { evalExpr } from 'fastgeo';

const res = evalExpr('sqrt(a^2 + b^2)', { a: 5, b: 12 });
return { value: res.value, display: res.display };`,

  getValue: `import { createTriangle, getValue } from 'fastgeo';

const tri = createTriangle('T', [0, 0], [6, 0], [0, 8]);
const area = getValue(tri, 'area');
const perim = getValue(tri, 'perimeter');
return { area: area.value, perimeter: perim.value };`,

  getTypeOf: `import { createCircle, createPoint, getTypeOf } from 'fastgeo';

const P = createPoint('P', 1, 2);
const C = createCircle('C', P, 4);
return { pKind: getTypeOf(P), cKind: getTypeOf(C), unknownKind: getTypeOf({}) };`,

  toBarycentric: `import { createTriangle, toBarycentric } from 'fastgeo';

const tri = createTriangle('ABC', [0, 0], [6, 0], [0, 6]);
const bary = toBarycentric(tri, [2, 2]);
return { barycentric: bary };`,

  computeBitangents: `import { computeBitangents, createCircle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c1 = createCircle('C1', [-3, 0], 1.5);
const c2 = createCircle('C2', [3, 0], 2.5);
const lines = computeBitangents(c1, c2);
return { bitangentCount: lines.length, svg: renderSvg([c1, c2, ...lines]) };`,

  computeLocusSamples: `import { computeLocusSamples } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const pts = computeLocusSamples((t) => [3 * Math.cos(t), 2 * Math.sin(t)], [0, Math.PI], 12);
return { sampleCount: pts.length, first: [pts[0].x, pts[0].y], svg: renderSvg(pts) };`,

  computeRadicalAxis: `import { computeRadicalAxis, createCircle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c1 = createCircle('C1', [-2, 0], 2.5);
const c2 = createCircle('C2', [2, 0], 1.5);
const axis = computeRadicalAxis(c1, c2);
return { equation: axis.equation, svg: renderSvg([c1, c2, axis]) };`,

  computeRadicalCenter: `import { computeRadicalCenter, createCircle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c1 = createCircle('C1', [0, 0], 2);
const c2 = createCircle('C2', [4, 0], 2);
const c3 = createCircle('C3', [2, 3], 1.5);
const rc = computeRadicalCenter(c1, c2, c3);
return { radicalCenter: [rc.x, rc.y], svg: renderSvg([c1, c2, c3, rc]) };`,

  computeSweep: `import { computeSweep } from 'fastgeo';

const rows = computeSweep((t) => ({ radius: t, area: Math.PI * t * t }), [1, 4], 4);
return { steps: rows.length, lastArea: rows[rows.length - 1].value.area };`,

  solveGeo: `import { solveGeo } from 'fastgeo';

const sol = solveGeo(([x, y]) => (x - 3) ** 2 + (y + 2) ** 2, [0, 0], { tolerance: 1e-8 });
return { converged: sol.converged, params: sol.params, residual: sol.residual };`,

  solveOptimization: `import { solveOptimization } from 'fastgeo';

const opt = solveOptimization(([x]) => (x - 2.5) ** 2 + 4, [[0, 5]], { tolerance: 1e-6 });
return { bestParams: opt.params, bestValue: opt.value };`,

  isCollinear: `import { isCollinear } from 'fastgeo';

return {
  collinear: isCollinear([0, 0], [2, 2], [5, 5]),
  nonCollinear: isCollinear([0, 0], [2, 2], [5, 6]),
};`,

  isConcurrent: `import { createLine, isConcurrent } from 'fastgeo';

const l1 = createLine('L1', [0, 0], [2, 2]);
const l2 = createLine('L2', [0, 2], [2, 0]);
const l3 = createLine('L3', [1, -1], [1, 3]);
return { concurrent: isConcurrent(l1, l2, l3) };`,

  isConcyclic: `import { isConcyclic } from 'fastgeo';

return {
  onUnitCircle: isConcyclic([1, 0], [0, 1], [-1, 0], [0, -1]),
  offCircle: isConcyclic([1, 0], [0, 1], [-1, 0], [0, -2]),
};`,

  isDefined: `import { createPoint, isDefined } from 'fastgeo';

const P = createPoint('P', 1, 2);
return { pointDefined: isDefined(P), nullDefined: isDefined(null) };`,

  isInside: `import { createCircle, isInside } from 'fastgeo';

const disk = createCircle('D', [0, 0], 5);
return { inside: isInside([3, 3], disk), outside: isInside([4, 4], disk) };`,

  isParallel: `import { createLine, isParallel } from 'fastgeo';

const l1 = createLine('L1', [0, 1], [3, 3]);
const l2 = createLine('L2', [0, -2], [6, 2]);
return { parallel: isParallel(l1, l2) };`,

  isPerpendicular: `import { createLine, isPerpendicular } from 'fastgeo';

const l1 = createLine('L1', [0, 0], [2, 4]);
const l2 = createLine('L2', [0, 0], [-4, 2]);
return { perpendicular: isPerpendicular(l1, l2) };`,

  isTangent: `import { createCircle, createLine, isTangent } from 'fastgeo';

const c = createCircle('C', [0, 0], 3);
const tangent = createLine('T', [3, -2], [3, 4]);
return { tangent: isTangent(tangent, c) };`,

  isType: `import { createTriangle, isType } from 'fastgeo';

const tri = createTriangle('T', [0, 0], [3, 0], [0, 4]);
return { isTriangle: isType(tri, 'triangle'), isCircle: isType(tri, 'circle') };`,

  checkValue: `import { checkValue, computeDistance } from 'fastgeo';

const d = computeDistance([0, 0], [3, 4]);
return { exact5: checkValue(d, 5, 1e-9), close: checkValue(3.14159, Math.PI, 1e-4) };`,

  assertRelation: `import { assertRelation, createLine } from 'fastgeo';

const l1 = createLine('L1', [0, 0], [4, 2]);
const l2 = createLine('L2', [1, 3], [5, 5]);
const res = assertRelation('parallel', [l1, l2]);
return { passed: res.passed, residual: res.residual, message: res.message };`,

  // 5. IR & Scene Building (15)
  niceTicks: `import { niceTicks } from 'fastgeo/ir';

const ticks = niceTicks([-3.2, 7.8], 6);
return { step: ticks.step, values: ticks.values };`,

  fitViewport: `import { fitViewport } from 'fastgeo/ir';

const vp = fitViewport([[0, 0], [5, 2], [2, 6]], { width: 400, height: 300, padding: 24 });
return { width: vp.width, height: vp.height, bounds: vp.bounds };`,

  toViewportPoint: `import { fitViewport, toViewportPoint } from 'fastgeo/ir';

const vp = fitViewport([[-2, -2], [4, 4]], { width: 300, height: 300 });
const px = toViewportPoint(vp, [1, 1]);
return { pixel: px };`,

  axesLayer: `import { axesLayer, fitViewport } from 'fastgeo/ir';

const vp = fitViewport([[-4, -3], [4, 3]], { width: 320, height: 240 });
const layer = axesLayer(vp, 'sgk-vietnam');
return { layerId: layer.id, primitiveCount: layer.primitives.length };`,

  legendLayer: `import { fitViewport, legendLayer } from 'fastgeo/ir';

const vp = fitViewport([[0, 0], [4, 4]], { width: 360, height: 240 });
const layer = legendLayer([
  { label: 'Triangle ABC', color: '#1d4ed8' },
  { label: 'Circumcircle', color: '#dc2626', dash: [4, 3] },
], vp);
return { layerId: layer.id, primitiveCount: layer.primitives.length };`,

  buildScene: `import { createCircle, createTriangle } from 'fastgeo';
import { buildScene } from 'fastgeo/ir';

const tri = createTriangle('ABC', [0, 0], [4, 0], [1, 3]);
const c = createCircle('C', [2, 1], 2.2);
const scene = buildScene([tri, c], { title: 'Triangle & Circle', theme: 'sgk-vietnam' });
return { title: scene.title, layerCount: scene.layers.length };`,

  createSceneBuilder: `import { createSceneBuilder } from 'fastgeo/ir';
import { renderSvg } from 'fastgeo/svg';

const scene = createSceneBuilder({ title: 'Builder Demo', bounds: { x: [-1, 5], y: [-1, 4] } })
  .addPolyline({ id: 'poly', points: [[0, 0], [4, 0], [2, 3]], closed: true, stroke: '#1d4ed8' })
  .addCircle({ id: 'dot', center: [2, 1], radiusPx: 4, fill: '#b91c1c' })
  .build();
return { layers: scene.layers.length, svg: renderSvg(scene) };`,

  createFigure: `import { createFigure } from 'fastgeo/ir';
import { SvgDriver } from 'fastgeo/svg';

const scene = createFigure({ title: 'Triangle ABC', bounds: { x: [-1, 5], y: [-1, 4] } })
  .addPolyline({ id: 'ABC', points: [[0, 0], [4, 0], [1.4, 2.8]], closed: true, stroke: '#1d4ed8' })
  .addCircle({ id: 'A', center: [0, 0], radiusPx: 4, fill: '#b91c1c' })
  .build();
return { svg: new SvgDriver().renderToString(scene) };`,

  hitTestScene: `import { createFigure, hitTestScene, toViewportPoint } from 'fastgeo/ir';

const scene = createFigure({ bounds: { x: [-2, 6], y: [-2, 6] } })
  .addCircle({ id: 'VertexA', center: [1, 2], radiusPx: 6, fill: '#1d4ed8' })
  .build();
const ptPx = toViewportPoint(scene.viewport, [1, 2]);
const hit = hitTestScene(scene, ptPx, 10);
return { hitId: hit.hit?.id ?? null, distance: hit.distance };`,

  getSceneLatexLabels: `import { createFigure, getSceneLatexLabels } from 'fastgeo/ir';

const scene = createFigure({ bounds: { x: [-1, 5], y: [-1, 5] } })
  .addText({ id: 'lblA', at: [0, 0], text: 'A', latex: 'A(0,0)' })
  .addText({ id: 'lblB', at: [4, 0], text: 'B', latex: 'B(4,0)' })
  .build();
const labels = getSceneLatexLabels(scene);
return { count: labels.length, latexList: labels.map((l) => l.latex) };`,

  createProjector3D: `import { createProjector3D, project3D } from 'fastgeo/ir';

const proj = createProjector3D({ yaw: 0.6, pitch: 0.4, zoom: 1.2 });
const p2d = project3D([2, 3, 4], proj);
return { projected: p2d };`,

  project3D: `import { createPoint } from 'fastgeo';
import { createProjector3D, project3D } from 'fastgeo/ir';

const P3 = createPoint('P3', 1, 2, 3);
const proj = createProjector3D({ yaw: 0.5, pitch: 0.35 });
return { projected: project3D(P3, proj) };`,

  shapeLayer: `import { createCircle, createLine } from 'fastgeo';
import { shapeLayer } from 'fastgeo/ir';

const seg = createLine('S', [0, 0], [3, 2], { segment: true });
const c = createCircle('C', [1.5, 1], 1.2);
const layer = shapeLayer([seg, c], 'sgk-vietnam');
return { layerId: layer.id, count: layer.primitives.length };`,

  markLayer: `import { createPoint } from 'fastgeo';
import { markLayer } from 'fastgeo/ir';

const A = createPoint('A', 0, 0);
const layer = markLayer([A, { id: 'M1', at: [2, 3], radiusPx: 5, color: '#dc2626' }]);
return { layerId: layer.id, count: layer.primitives.length };`,

  labelLayer: `import { labelLayer } from 'fastgeo/ir';

const layer = labelLayer([
  { id: 'lA', at: [0, 0], text: 'A', dx: -8, dy: 12 },
  { id: 'lB', at: [4, 0], text: 'B', latex: 'B(4,0)', dx: 6, dy: 12 },
]);
return { layerId: layer.id, count: layer.primitives.length };`,

  // 6. Drivers (SVG & Canvas) (4)
  SvgDriver: `import { createCircle, createTriangle } from 'fastgeo';
import { buildScene } from 'fastgeo/ir';
import { SvgDriver } from 'fastgeo/svg';

const driver = new SvgDriver({ theme: 'sgk-vietnam', includeBackground: true });
const scene = buildScene([createTriangle('T', [0, 0], [5, 0], [2, 3]), createCircle('C', [2.5, 1], 1.5)]);
const svg = driver.renderToString(scene);
return { length: svg.length, startsWithSvg: svg.startsWith('<svg') };`,

  renderSvg: `import { createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [4, 0], [1, 3]);
const svg = renderSvg([tri], { theme: 'sgk-vietnam' });
return { length: svg.length, hasPathOrPoly: svg.includes('<path') || svg.includes('<polygon') };`,

  CanvasDriver: `import { createCircle } from 'fastgeo';
import { CanvasDriver } from 'fastgeo/canvas';

const ops = [];
const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic',
  save() {}, restore() {}, setTransform() {}, clearRect() {},
  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
  arc() { ops.push('arc'); }, rect() {}, clip() {},
  fill() {}, stroke() { ops.push('stroke'); },
  fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},
};
const driver = new CanvasDriver({ theme: 'sgk-vietnam' });
const summary = driver.render([createCircle('C', [0, 0], 2)], mockCtx);
return { drawnOps: ops.length, primitivesDrawn: summary.primitivesDrawn };`,

  renderCanvas: `import { createTriangle } from 'fastgeo';
import { renderCanvas } from 'fastgeo/canvas';

const calls = [];
const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic',
  save() {}, restore() {}, setTransform() {}, clearRect() {},
  beginPath() {}, closePath() {}, moveTo() { calls.push('moveTo'); }, lineTo() { calls.push('lineTo'); },
  arc() {}, rect() {}, clip() {},
  fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},
};
const summary = renderCanvas([createTriangle('T', [0, 0], [4, 0], [2, 3])], mockCtx, { dpr: 1 });
return { moveAndLineCalls: calls.length, primitivesDrawn: summary.primitivesDrawn };`,

  // 7. Themes (10)
  THEME_IDS: `import { THEME_IDS } from 'fastgeo/themes';

return { count: THEME_IDS.length, ids: THEME_IDS };`,

  THEMES: `import { THEMES } from 'fastgeo/themes';

const sgk = THEMES['sgk-vietnam'];
return { available: Object.keys(THEMES), sgkBackground: sgk.slots.background };`,

  relativeLuminance: `import { relativeLuminance } from 'fastgeo/themes';

return {
  white: relativeLuminance('#ffffff'),
  black: relativeLuminance('#000000'),
  blue: relativeLuminance('#1d4ed8'),
};`,

  contrastRatio: `import { contrastRatio } from 'fastgeo/themes';

return {
  blackOnWhite: contrastRatio('#000000', '#ffffff'),
  blueOnWhite: contrastRatio('#1d4ed8', '#ffffff'),
};`,

  resolveContrastSafeColor: `import { resolveContrastSafeColor } from 'fastgeo/themes';

const safe = resolveContrastSafeColor('#e5e7eb', '#111827', '#ffffff', 4.5);
return { chosenColor: safe };`,

  getTheme: `import { getTheme } from 'fastgeo/themes';

const theme = getTheme('sgk-vietnam');
return { id: theme.id, name: theme.name, primary: theme.slots.primary };`,

  defineTheme: `import { THEMES, defineTheme, getTheme } from 'fastgeo/themes';

const base = THEMES['sgk-vietnam'];
const custom = defineTheme('custom-emerald', {
  ...base,
  name: 'Custom Emerald',
  slots: { ...base.slots, primary: '#047857' },
});
return { id: custom.id, primary: getTheme('custom-emerald').slots.primary };`,

  resolveTheme: `import { resolveTheme } from 'fastgeo/themes';

const resolved = resolveTheme('sgk-vietnam', { slots: { primary: '#9333ea' } });
return { id: resolved.id, overriddenPrimary: resolved.slots.primary };`,

  withTheme: `import { withTheme } from 'fastgeo/themes';

const result = withTheme('sgk-vietnam', (active) => ({
  id: active.id,
  strokeWidth: active.strokeWidth,
  accent: active.slots.accent,
}));
return result;`,

  toThemeCssVars: `import { toThemeCssVars } from 'fastgeo/themes';

const vars = toThemeCssVars('sgk-vietnam');
return { varCount: Object.keys(vars).length, backgroundVar: vars['--fg-background'] };`,

  // 8. Errors (4)
  FASTGEO_ERROR_CODES: `import { FASTGEO_ERROR_CODES } from 'fastgeo/errors';

return { codes: Object.values(FASTGEO_ERROR_CODES), count: Object.keys(FASTGEO_ERROR_CODES).length };`,

  FastGeoError: `import { FASTGEO_ERROR_CODES, FastGeoError } from 'fastgeo/errors';

const err = new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, 'createCircle', 'Radius must be positive.');
return { name: err.name, code: err.code, message: err.message };`,

  isFastGeoError: `import { FASTGEO_ERROR_CODES, FastGeoError, isFastGeoError } from 'fastgeo/errors';

const err = new FastGeoError(FASTGEO_ERROR_CODES.NOT_FOUND, 'getTheme', 'Missing theme');
return { isFgErr: isFastGeoError(err), isPlainErr: isFastGeoError(new Error('x')) };`,

  isFastGeoErrorCode: `import { isFastGeoErrorCode } from 'fastgeo/errors';

return { valid: isFastGeoErrorCode('INVALID_INPUT'), invalid: isFastGeoErrorCode('UNKNOWN_CODE') };`,

  // 9. Serialization & Legends (6)
  encodeJson: `import { createPoint } from 'fastgeo';
import { encodeJson } from 'fastgeo/serialization';

const P = createPoint('P', 3, 4);
const json = encodeJson(P);
return { length: json.length, preview: json.slice(0, 60) };`,

  decodeJson: `import { createCircle } from 'fastgeo';
import { decodeJson, encodeJson } from 'fastgeo/serialization';

const c = createCircle('C', [1, 2], 5);
const restored = decodeJson(encodeJson(c));
return { id: restored.id, kind: restored.kind, radius: restored.radius };`,

  exportTable: `import { exportTable } from 'fastgeo/serialization';

const table = exportTable([
  { shape: 'Triangle', area: 6, perimeter: 12 },
  { shape: 'Circle', area: 12.57, perimeter: 12.57 },
]);
return { headers: table.headers, rowCount: table.rows.length };`,

  exportDelimited: `import { exportDelimited } from 'fastgeo/serialization';

const csv = exportDelimited([
  { vertex: 'A', x: 0, y: 0 },
  { vertex: 'B', x: 4, y: 3 },
], { delimiter: ',' });
return { lines: csv.split('\\n').length, csv };`,

  buildLegend: `import { buildLegend } from 'fastgeo/serialization';

const legend = buildLegend([
  { label: 'Median', color: '#2563eb' },
  { label: 'Altitude', color: '#dc2626', dash: [4, 2] },
], { title: 'Triangle Lines' });
return { title: legend.title, itemCount: legend.items.length };`,

  renderLegend: `import { buildLegend, renderLegend } from 'fastgeo/serialization';

const legend = buildLegend([
  { label: 'Circumcircle', color: '#059669' },
  { label: 'Euler Line', color: '#7c3aed' },
]);
const md = renderLegend(legend, 'markdown');
const svg = renderLegend(legend, 'svg');
return { markdown: md, hasSvg: svg.includes('<svg') };`,
};
