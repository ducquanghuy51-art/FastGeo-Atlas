import test from 'node:test';
import assert from 'node:assert/strict';

import {
  // 2a
  createPoint,
  createLine,
  createCircle,
  createArc,
  createSector,
  createTriangle,
  createVector,
  createConic,
  createPlane,
  createSphere,
  // 2b
  createMidpoint,
  createDivideSegment,
  createAngleBisector,
  createPerpendicularLine,
  createRealizedTriangle,
  createPointCoordinates,
  createTriangleCenter,
  createSpecialCircle,
  createTheoremLine,
  createConjugatePoint,
  // 2c
  transformGeo,
  translate,
  rotate,
  reflect,
  homothety,
  invert,
  formatGeo,
  // 3a
  computeDistance,
  computeAngle,
  computeArea,
  computePolygonArea,
  computePower,
  computeTangentLength,
  evalExpr,
  getValue,
  getTypeOf,
  toBarycentric,
  // 3b
  computeBitangents,
  computeLocusSamples,
  computeRadicalAxis,
  computeRadicalCenter,
  computeSweep,
  solveGeo,
  solveOptimization,
  // 3c
  isCollinear,
  isConcurrent,
  isConcyclic,
  isDefined,
  isInside,
  isParallel,
  isPerpendicular,
  isTangent,
  isType,
  checkValue,
  assertRelation,
  // IR & Serialization
  createProjector3D,
  project3D,
  shapeLayer,
  markLayer,
  labelLayer,
  buildScene,
  buildLegend,
  renderLegend,
} from '../src/index.js';
import { isFastGeoError } from '../src/errors/index.js';

test('wave3 2a: all 10 2D/3D entity constructors + deepFreeze + formatGeo', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 4, 0);
  const C = createPoint('C', 0, 3);
  const P3 = createPoint('P3', 1, 2, 3);
  const L = createLine('L', A, B);
  const Cir = createCircle('Cir', A, 5);
  const Arc = createArc('Arc', A, 2, 0, Math.PI / 2);
  const Sec = createSector('Sec', A, 2, 0, Math.PI / 2);
  const Tri = createTriangle('Tri', A, B, C);
  const Vec = createVector('Vec', 3, 4);
  const Con = createConic({ id: 'Ell', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
  const Pl = createPlane('Pl', [0, 0, 1], [0, 0, 1]);
  const Sph = createSphere('Sph', P3, 2);

  for (const e of [A, B, C, P3, L, Cir, Arc, Sec, Tri, Vec, Con, Pl, Sph]) {
    assert.ok(Object.isFrozen(e));
    assert.equal(isDefined(e), true);
    assert.equal(isType(e, e.kind), true);
    assert.equal(getTypeOf(e), e.kind);
  }
  assert.ok(Object.isFrozen(Tri.vertices));
  assert.ok(Object.isFrozen(Pl.normal));

  assert.equal(getValue(Vec, 'length').value, 5);
  assert.equal(getValue(Tri, 'area').value, 6);
  assert.equal(getValue(Tri, 'perimeter').value, 12);
  assert.ok(checkValue(computeArea(Sec), Math.PI));
  assert.ok(checkValue(computeArea(Con), 15 * Math.PI));
  assert.ok(checkValue(getValue(Sph, 'volume'), (32 / 3) * Math.PI));
  assert.ok(formatGeo(A).includes('A(0, 0)'));
  assert.ok(formatGeo(P3).includes('P3(1, 2, 3)'));
});

test('wave3 Olympic theorems: Euler line, 9-point circle, radical axis, power, inversion', () => {
  // Non-isosceles scalene triangle: A(1, 5), B(0, 0), C(6, 0)
  const A = createPoint('A', 1, 5);
  const B = createPoint('B', 0, 0);
  const C = createPoint('C', 6, 0);
  const tri = createTriangle('T', A, B, C);

  const O = createTriangleCenter('O', tri, 'circumcenter');
  const G = createTriangleCenter('G', tri, 'centroid');
  const H = createTriangleCenter('H', tri, 'orthocenter');
  const N = createTriangleCenter('N', tri, 'nine-point');

  // Euler line collinearity: O, G, H, N are collinear and |HG| = 2 |GO|
  assert.equal(isCollinear(O, G, H), true);
  assert.equal(isCollinear(O, G, N), true);
  const euler = createTheoremLine('Euler', tri, 'euler');
  assert.ok(checkValue(computeDistance(H, euler), 0));
  assert.ok(checkValue(computeDistance(H, G), 2 * (computeDistance(G, O).value ?? 0)));

  const eulerCheck = assertRelation('collinear', [O, G, H]);
  assert.ok(Object.isFrozen(eulerCheck));
  assert.equal(eulerCheck.passed, true);

  // 9-point circle concyclicity: midpoints Ma, Mb, Mc and N-circle radius = R/2
  const Ma = createMidpoint('Ma', B, C);
  const Mb = createMidpoint('Mb', C, A);
  const Mc = createMidpoint('Mc', A, B);
  const Ha = createPoint('Ha', 1, 0); // altitude foot from A(1,5) onto BC (y=0)
  assert.equal(isConcyclic(Ma, Mb, Mc, Ha), true);
  const ninePtCircle = createSpecialCircle('NinePt', tri, 'nine-point');
  const circumCircle = createSpecialCircle('Circum', tri, 'circumcircle');
  assert.ok(checkValue(ninePtCircle.radius * 2, circumCircle.radius));
  assert.ok(checkValue(computeDistance(Ma, ninePtCircle.center), ninePtCircle.radius));
  assert.ok(checkValue(computeDistance(Ha, ninePtCircle.center), ninePtCircle.radius));

  // Radical axis orthogonality & radical center
  const c1 = createCircle('C1', [0, 0], 3);
  const c2 = createCircle('C2', [5, 0], 4);
  const c3 = createCircle('C3', [2, 6], 2);
  const radAxis12 = computeRadicalAxis(c1, c2);
  const centersLine = createLine('L12', c1.center, c2.center);
  assert.equal(isPerpendicular(radAxis12, centersLine), true);
  assert.equal(assertRelation('perpendicular', [radAxis12, centersLine]).passed, true);

  const rc = computeRadicalCenter(c1, c2, c3);
  const p1 = computePower(rc, c1).value!;
  const p2 = computePower(rc, c2).value!;
  const p3 = computePower(rc, c3).value!;
  assert.ok(checkValue(p1, p2));
  assert.ok(checkValue(p2, p3));

  // Power of a point & tangent length
  const extP = createPoint('P', 5, 0);
  assert.ok(checkValue(computePower(extP, c1), 16));
  assert.ok(checkValue(computeTangentLength(extP, c1), 4));

  // Inversion: point & circle through center -> line
  const invCircle = createCircle('Inv', [0, 0], 4);
  const pOrig = createPoint('Porig', 2, 0);
  const pImg = invert(pOrig, invCircle);
  assert.equal(pImg.kind, 'point');
  if (pImg.kind === 'point') {
    assert.ok(checkValue(pImg.x, 8));
    assert.ok(checkValue(pImg.y, 0));
  }
  const thruCenter = createCircle('Thru', [3, 0], 3);
  const lineImg = invert(thruCenter, invCircle);
  assert.equal(lineImg.kind, 'line');
  if (lineImg.kind === 'line') {
    // Diameter opposite (0,0) is (6,0) -> inverts to (16/6, 0) = (8/3, 0), vertical line
    assert.ok(checkValue(computeDistance([16 / 6, 5], lineImg), 0));
  }
});

test('wave3 2b & 2c: realized triangle, coordinates, conjugates, bitangents, transforms', () => {
  const tri345 = createRealizedTriangle('T345', 3, 4, 5);
  assert.ok(checkValue(computeArea(tri345), 6));
  const [A, B, C] = tri345.vertices;
  assert.ok(checkValue(computeAngle(A, C, B), Math.PI / 2));

  const I = createTriangleCenter('I', tri345, 'incenter');
  const I_trilin = createPointCoordinates('I_tr', tri345, [1, 1, 1], 'trilinear');
  assert.ok(checkValue(computeDistance(I, I_trilin), 0));

  const G = createTriangleCenter('G', tri345, 'centroid');
  const K = createTriangleCenter('K', tri345, 'symmedian');
  const G_iso = createConjugatePoint('G_iso', { triangle: tri345, point: G }, 'isogonal');
  assert.ok(checkValue(computeDistance(K, G_iso), 0));

  const baryG = toBarycentric(tri345, G);
  assert.ok(checkValue(baryG[0], 1 / 3));

  const bisector = createAngleBisector('Bis', A, B, C);
  assert.ok(checkValue(computeDistance(I, bisector), 0));

  const perp = createPerpendicularLine('Perp', bisector, A);
  assert.equal(isPerpendicular(bisector, perp), true);

  const divP = createDivideSegment('Div', [0, 0], [10, 0], 0.3);
  assert.ok(checkValue(divP.x, 3));

  // Bitangents of two separated circles -> 4 tangents (2 ext, 2 int)
  const c1 = createCircle('B1', [0, 0], 1);
  const c2 = createCircle('B2', [6, 0], 2);
  const bitangents = computeBitangents(c1, c2);
  assert.equal(bitangents.length, 4);
  for (const t of bitangents) {
    assert.equal(isTangent(t, c1, 1e-7), true);
    assert.equal(isTangent(t, c2, 1e-7), true);
  }

  // Transforms
  const p = createPoint('P', 1, 0);
  const pT = translate(p, 2, 3);
  assert.ok(checkValue(pT.x, 3) && checkValue(pT.y, 3));
  const pR = rotate(p, Math.PI / 2);
  assert.ok(checkValue(pR.x, 0) && checkValue(pR.y, 1));
  const pRef = reflect(p, [0, 0]);
  assert.ok(checkValue(pRef.x, -1));
  const pH = homothety(p, [0, 0], 3);
  assert.ok(checkValue(pH.x, 3));
  const pDisp = transformGeo(p, { type: 'translate', dx: 4, dy: -1 });
  assert.equal(pDisp.kind, 'point');
  if (pDisp.kind === 'point') {
    assert.ok(checkValue(pDisp.x, 5) && checkValue(pDisp.y, -1));
  }

  // Concurrency of medians
  const mA = createLine('mA', A, createMidpoint('ma', B, C));
  const mB = createLine('mB', B, createMidpoint('mb', C, A));
  const mC = createLine('mC', C, createMidpoint('mc', A, B));
  assert.equal(isConcurrent(mA, mB, mC), true);
  assert.equal(isInside(G, tri345), true);
  assert.equal(isParallel(bisector, bisector), true);
  assert.ok(checkValue(computePolygonArea([[0, 0], [4, 0], [4, 3], [0, 3]]), 12));
});

test('wave3 3a/3b: evalExpr, locus, sweep, solvers, and AbortSignal', () => {
  const val = evalExpr('2 + 3 * sin(pi / 6) + x^2', { x: 4 });
  assert.ok(checkValue(val, 2 + 1.5 + 16));
  assert.throws(
    () => evalExpr('1 / 0'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  assert.throws(
    () => evalExpr('unknownVar + 1'),
    (e: unknown) => isFastGeoError(e) && e.code === 'PARSE_ERROR',
  );

  const locus = computeLocusSamples((t) => [Math.cos(t), Math.sin(t)], [0, Math.PI], 8);
  assert.equal(locus.length, 9);
  assert.ok(Object.isFrozen(locus));

  const sweep = computeSweep((t) => t * t, [0, 2], 4);
  assert.equal(sweep.length, 5);
  assert.equal(sweep[4]?.value, 4);

  const root = solveGeo(([x = 0]) => x * x - 9, [1.5]);
  assert.equal(root.converged, true);
  assert.ok(checkValue(root.params[0] ?? 0, 3, 1e-6));

  const opt = solveOptimization(([x = 0]) => (x - 2.5) ** 2 + 1, [[0, 5]]);
  assert.ok(checkValue(opt.params[0] ?? 0, 2.5, 1e-5));
  assert.ok(checkValue(opt.value, 1, 1e-5));

  assert.throws(
    () => computeLocusSamples((t) => [t, t], [0, 1], 10, { signal: { aborted: true } }),
    (e: unknown) => isFastGeoError(e) && e.code === 'ABORTED',
  );
});

test('wave3 IR (3D projection + layers) & Serialization (legend) + fail-fast errors', () => {
  const proj = createProjector3D({ yaw: 0, pitch: 0, zoom: 2 });
  assert.ok(Object.isFrozen(proj));
  const p2 = project3D([3, 4, 5], proj);
  assert.ok(checkValue(p2[0], 6) && checkValue(p2[1], 8));

  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 2, 0);
  const C = createPoint('C', 1, 2);
  const tri = createTriangle('T', A, B, C);
  const sLayer = shapeLayer([tri, A]);
  const mLayer = markLayer([A, B, C]);
  const lLayer = labelLayer([{ at: [1, 2], text: 'C', latex: 'C(1,2)' }]);
  const scene = buildScene([sLayer, mLayer, lLayer], { title: 'Wave 3 Scene' });
  assert.equal(scene.kind, 'scene');
  assert.ok(Object.isFrozen(scene));

  const legend = buildLegend([{ label: 'Euler Line', color: '#1d4ed8', dash: [4, 2] }], { title: 'Key' });
  assert.ok(Object.isFrozen(legend));
  const svgLegend = renderLegend(legend, 'svg');
  assert.ok(svgLegend.includes('<g class="fastgeo-legend"'));
  assert.ok(svgLegend.includes('Euler Line'));
  assert.ok(renderLegend(legend, 'markdown').includes('**Euler Line**'));
  assert.ok(renderLegend(legend, 'text').includes('- Euler Line (#1d4ed8)'));

  // Fail-fast validation checks
  assert.throws(
    () => createPoint('123bad', 0, 0),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_ID',
  );
  assert.throws(
    () => createCircle('C', [0, 0], -2),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_INPUT',
  );
  assert.throws(
    () => createRealizedTriangle('Bad', 1, 2, 10),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_INPUT',
  );
  assert.throws(
    () => createPoint({ id: 'P', x: 0, y: 0, extra: 1 } as unknown as { id: string; x: number; y: number }),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_OPTION',
  );
});
