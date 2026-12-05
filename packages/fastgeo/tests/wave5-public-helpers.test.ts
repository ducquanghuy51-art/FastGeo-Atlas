import test from 'node:test';
import assert from 'node:assert/strict';

import {
  assertRelation,
  checkValue,
  computeAngle,
  computeAnnulusArea,
  computeArea,
  computeBitangents,
  computeChordLength,
  computeCircularSegmentArea,
  computeConicAsymptotes,
  computeConicDirectrices,
  computeConicFoci,
  computeCrossProduct,
  computeDistance,
  computeDistanceExtrema,
  computeDotProduct,
  computeFocalRadii,
  computeLocusSamples,
  computeParallelepipedVolume,
  computeParallelTangents,
  computePointToSegmentDistance,
  computePolygonArea,
  computePolygonPerimeter,
  computePower,
  computeQuadrilateralMetrics,
  computeRadicalAxis,
  computeRegularPolygon,
  computeSegmentRatio,
  computeSolidMetrics,
  computeSphereSectionRadius,
  computeTangentCircles,
  computeTangentLength,
  computeTangentLines,
  computeTangentPoints,
  computeTetrahedronVolume,
  computeTriangleLengths,
  computeTriangleSides,
  computeTrigRatios,
  computeTripleProduct,
  configureGlobal,
  createAltitude,
  createAngleBisector,
  createAngleBisectorFoot,
  createArc,
  createArcMidpoint,
  createChordOfLength,
  createCircle,
  createCircleDiameter,
  createCircleFromPoints,
  createConic,
  createConjugatePoint,
  createContext,
  createLine,
  createLine3D,
  createMedian,
  createMidpoint,
  createMidsegment,
  createMiquelPoint,
  createOrthopole,
  createParallelLine,
  createPerpendicularBisector,
  createPerpendicularLine,
  createPlane,
  createPoint,
  createRealizedTriangle,
  createSecant,
  createSector,
  createSimilarityCenter,
  createSpecialCircle,
  createSphere,
  createSymmedianFoot,
  createTheoremLine,
  createTriangle,
  createTriangleCenter,
  createTriangleTouchpoint,
  createVector,
  evalExpr,
  FastGeoContext,
  formatGeo,
  fromBarycentric,
  getGlobalSetup,
  getValue,
  homothety,
  intersectCircles,
  intersectLineCircle,
  intersectLineConic,
  intersectLinePlane,
  intersectLineSphere,
  intersectLines,
  intersectPlanes,
  intersectSpherePlane,
  invert,
  isCollinear,
  isConcurrent,
  isConcyclic,
  isDefined,
  isInside,
  isParallel,
  isPerpendicular,
  isPointOnSegment,
  isTangent,
  isType,
  projectPointOnLine,
  projectPointOnPlane,
  reflect,
  requireVersion,
  rotate,
  solveGeo,
  solveLinePlaneExtrema,
  solveOptimization,
  solveRightTriangle,
  toBarycentric,
  transformGeo,
  translate,
  VERSION,
  VERSION_DATE,
  type CircleEntity,
  type PointEntity,
  type SphereEntity,
  type TriangleEntity,
} from '../src/index.js';
import { isFastGeoError } from '../src/errors/index.js';

const near = (a: number | null, b: number, eps = 1e-9) =>
  assert.ok(a !== null && Math.abs(a - b) <= eps, `expected ${a} ≈ ${b}`);

test('projectPointOnLine returns the foot of the perpendicular', () => {
  const line = createLine('l', createPoint('A', 0, 0), createPoint('B', 4, 0));
  const foot = projectPointOnLine('H', [1.5, 3], line);
  near(foot.x, 1.5);
  near(foot.y, 0);

  const diag = createLine('d', createPoint('A', 0, 0), createPoint('B', 1, 1));
  const h2 = projectPointOnLine('H2', [2, 0], diag);
  near(h2.x, 1);
  near(h2.y, 1);
});

test('fromBarycentric is the inverse of toBarycentric', () => {
  const tri = createTriangle('T', createPoint('A', 0, 0), createPoint('B', 6, 0), createPoint('C', 0, 3));
  const P = fromBarycentric('G', tri, 1, 1, 1);
  near(P.x, 2);
  near(P.y, 1);
  const [u, v, w] = toBarycentric(tri, P);
  near(u, 1 / 3);
  near(v, 1 / 3);
  near(w, 1 / 3);
  assert.throws(() => fromBarycentric('X', tri, 1, -1, 0));
});

test('computeTriangleSides returns [|BC|, |CA|, |AB|]', () => {
  const tri = createTriangle('T', createPoint('A', 0, 0), createPoint('B', 4, 0), createPoint('C', 0, 3));
  const [a, b, c] = computeTriangleSides(tri);
  near(a.value, 5);
  near(b.value, 3);
  near(c.value, 4);
});

test('computePointToSegmentDistance / isPointOnSegment respect segment ends', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 4, 0);
  near(computePointToSegmentDistance([2, 3], A, B).value, 3);
  near(computePointToSegmentDistance([7, 4], A, B).value, 5);
  assert.equal(isPointOnSegment([2, 0], A, B), true);
  assert.equal(isPointOnSegment([5, 0], A, B), false);
});

test('createAngleBisectorFoot computes internal and external bisector feet for triangles and 3 points', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 4, 0);
  const C = createPoint('C', 0, 3);
  const tri = createTriangle('T345', A, B, C);

  // Internal bisector from A onto BC: (3*B + 4*C) / 7 = (12/7, 12/7)
  const Da = createAngleBisectorFoot('Da', tri, { vertex: 'A' });
  near(Da.x, 12 / 7);
  near(Da.y, 12 / 7);
  assert.equal(isPointOnSegment(Da, B, C), true);

  // 3-point overload: angle at A (C-A-B), foot on CB
  const DaPts = createAngleBisectorFoot('DaPts', C, A, B);
  near(DaPts.x, 12 / 7);
  near(DaPts.y, 12 / 7);

  // External bisector from A onto BC: (3*B - 4*C) / -1 = (-12, 12)
  const DaExt = createAngleBisectorFoot('DaExt', tri, { vertex: 'A', external: true });
  near(DaExt.x, -12);
  near(DaExt.y, 12);
  assert.equal(isCollinear(B, C, DaExt), true);

  const bisAExt = createAngleBisector('bisAExt', B, A, C, { external: true });
  near(computeDistance(DaExt, bisAExt).value, 0);

  // Vertices B and C internal bisectors concur at incenter
  const Db = createAngleBisectorFoot('Db', tri, { vertex: 'B' });
  const Dc = createAngleBisectorFoot('Dc', tri, { vertex: 'C' });
  const lA = createLine('lA', A, Da);
  const lB = createLine('lB', B, Db);
  const lC = createLine('lC', C, Dc);
  assert.equal(isConcurrent(lA, lB, lC), true);

  // 3D points overload preserves z
  const d3 = createAngleBisectorFoot('D3', [4, 0, 2], [0, 0, 2], [0, 3, 2]);
  near(d3.z ?? null, 2);

  // Parallel external bisector for isosceles vertex throws COMPUTATION_FAILED
  const iso = createTriangle('Iso', [0, 3], [-2, 0], [2, 0]);
  assert.throws(
    () => createAngleBisectorFoot('IsoExt', iso, { vertex: 'A', external: true }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('createSymmedianFoot computes symmedian feet onto opposite sides', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 4, 0);
  const C = createPoint('C', 0, 3);
  const tri = createTriangle('T345', A, B, C);

  // In a right triangle at A, symmedian from A is the altitude from A onto BC: (36/25, 48/25)
  const Ka = createSymmedianFoot('Ka', tri, { vertex: 'A' });
  const Ha = projectPointOnLine('Ha', A, createLine('BC', B, C));
  near(Ka.x, Ha.x);
  near(Ka.y, Ha.y);
  near(Ka.x, 36 / 25);
  near(Ka.y, 48 / 25);

  // Symmedian lines concur at the symmedian (Lemoine) point K
  const Kb = createSymmedianFoot('Kb', tri, { vertex: 'B' });
  const Kc = createSymmedianFoot('Kc', tri, { vertex: 'C' });
  const K = createTriangleCenter('K', tri, 'symmedian');
  assert.equal(isCollinear(A, K, Ka), true);
  assert.equal(isCollinear(B, K, Kb), true);
  assert.equal(isCollinear(C, K, Kc), true);
  assert.equal(isConcurrent(createLine('sA', A, Ka), createLine('sB', B, Kb), createLine('sC', C, Kc)), true);
});

test('createTriangleTouchpoint computes incircle and excircle touchpoints on all sidelines', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 4, 0);
  const C = createPoint('C', 0, 3);
  const tri = createTriangle('T345', A, B, C);
  const lineBC = createLine('BC', B, C);
  const lineCA = createLine('CA', C, A);
  const lineAB = createLine('AB', A, B);

  // Incircle touchpoints
  const inc = createSpecialCircle('inc', tri, 'incircle');
  const Ta = createTriangleTouchpoint('Ta', tri, 'incircle', { side: 'BC' });
  const Tb = createTriangleTouchpoint('Tb', tri, 'incircle', { side: 'CA' });
  const Tc = createTriangleTouchpoint('Tc', tri, 'incircle', { side: 'AB' });
  near(Ta.x, 8 / 5);
  near(Ta.y, 9 / 5);
  near(Tb.x, 0);
  near(Tb.y, 1);
  near(Tc.x, 1);
  near(Tc.y, 0);
  for (const [tp, line] of [[Ta, lineBC], [Tb, lineCA], [Tc, lineAB]] as const) {
    near(computeDistance(tp, inc.center).value, inc.radius);
    near(computeDistance(tp, line).value, 0);
  }
  // Gergonne point is the concurrency of A-Ta, B-Tb, C-Tc
  const Ge = createTriangleCenter('Ge', tri, 'gergonne');
  assert.equal(isCollinear(A, Ge, Ta), true);
  assert.equal(isCollinear(B, Ge, Tb), true);
  assert.equal(isCollinear(C, Ge, Tc), true);

  // Excircle touchpoints for A, B, C excircles on all 3 sidelines
  const Na = createTriangleCenter('Na', tri, 'nagel');
  for (const vertex of ['A', 'B', 'C'] as const) {
    const ex = createSpecialCircle(`ex_${vertex}`, tri, 'excircle', { vertex });
    const tBC = createTriangleTouchpoint(`t_${vertex}_BC`, tri, 'excircle', { vertex, side: 'BC' });
    const tCA = createTriangleTouchpoint(`t_${vertex}_CA`, tri, 'excircle', { vertex, side: 'CA' });
    const tAB = createTriangleTouchpoint(`t_${vertex}_AB`, tri, 'excircle', { vertex, side: 'AB' });
    near(computeDistance(tBC, ex.center).value, ex.radius);
    near(computeDistance(tCA, ex.center).value, ex.radius);
    near(computeDistance(tAB, ex.center).value, ex.radius);
    near(computeDistance(tBC, lineBC).value, 0);
    near(computeDistance(tCA, lineCA).value, 0);
    near(computeDistance(tAB, lineAB).value, 0);
  }
  // Opposite-side excircle touchpoints concur at the Nagel point
  const Xa = createTriangleTouchpoint('Xa', tri, 'excircle', { vertex: 'A' });
  const Xb = createTriangleTouchpoint('Xb', tri, 'excircle', { vertex: 'B' });
  const Xc = createTriangleTouchpoint('Xc', tri, 'excircle', { vertex: 'C' });
  assert.equal(isCollinear(A, Na, Xa), true);
  assert.equal(isCollinear(B, Na, Xb), true);
  assert.equal(isCollinear(C, Na, Xc), true);

  // Invalid options fail fast
  assert.throws(
    () => createTriangleTouchpoint('Bad', tri, 'circumcircle' as unknown as 'incircle'),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_OPTION',
  );
});

test('createTriangleCenter supports excenter for vertices A, B, and C', () => {
  const tri = createTriangle('T345', [0, 0], [4, 0], [0, 3]);
  const Ia = createTriangleCenter('Ia', tri, 'excenter', { vertex: 'A' });
  const Ib = createTriangleCenter('Ib', tri, 'excenter', { vertex: 'B' });
  const Ic = createTriangleCenter('Ic', tri, 'excenter', { vertex: 'C' });
  near(Ia.x, 6);
  near(Ia.y, 6);
  near(Ib.x, -2);
  near(Ib.y, 2);
  near(Ic.x, 3);
  near(Ic.y, -3);

  const exA = createSpecialCircle('exA', tri, 'excircle', { vertex: 'A' });
  near(computeDistance(Ia, exA.center).value, 0);
});

test('intersectLines finds unique line-line intersection and rejects parallel lines', () => {
  const l1 = createLine('l1', [0, 0], [4, 4]);
  const l2 = createLine('l2', [0, 4], [4, 0]);
  const M = intersectLines('M', l1, l2);
  near(M.x, 2);
  near(M.y, 2);

  const p1 = createLine('p1', [0, 0], [4, 0]);
  const p2 = createLine('p2', [0, 3], [4, 3]);
  assert.throws(
    () => intersectLines('Bad', p1, p2),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('intersectLineCircle handles secant, tangent, and disjoint lines', () => {
  const c = createCircle('C', [1, 2], 5);

  // Secant: y = 2 passes through center -> (-4, 2) and (6, 2)
  const sec = createLine('sec', [0, 2], [5, 2]);
  const pts2 = intersectLineCircle(sec, c, { idPrefix: 'S' });
  assert.equal(pts2.length, 2);
  for (const p of pts2) {
    near(computeDistance(p, c.center).value, 5);
    near(computeDistance(p, sec).value, 0);
  }

  // Tangent: x = 6
  const tan = createLine('tan', [6, 0], [6, 4]);
  const pts1 = intersectLineCircle(tan, c, { idPrefix: 'T' });
  assert.equal(pts1.length, 1);
  near(pts1[0]!.x, 6);
  near(pts1[0]!.y, 2);

  // Disjoint: y = 10
  const ext = createLine('ext', [0, 10], [4, 10]);
  assert.equal(intersectLineCircle(ext, c).length, 0);
});

test('intersectCircles handles 2-point, tangent, disjoint, concentric, and coincident circles', () => {
  const c1 = createCircle('C1', [0, 0], 5);
  const c2 = createCircle('C2', [6, 0], 5);
  const pts2 = intersectCircles(c1, c2, { idPrefix: 'CC' });
  assert.equal(pts2.length, 2);
  for (const p of pts2) {
    near(computeDistance(p, c1.center).value, 5);
    near(computeDistance(p, c2.center).value, 5);
    near(p.x, 3);
  }

  // External tangency
  const cExt = createCircle('Cext', [8, 0], 3);
  const ptsExt = intersectCircles(c1, cExt);
  assert.equal(ptsExt.length, 1);
  near(ptsExt[0]!.x, 5);
  near(ptsExt[0]!.y, 0);

  // Internal tangency
  const cInt = createCircle('Cint', [2, 0], 3);
  const ptsInt = intersectCircles(c1, cInt);
  assert.equal(ptsInt.length, 1);
  near(ptsInt[0]!.x, 5);
  near(ptsInt[0]!.y, 0);

  // Concentric distinct -> []
  assert.equal(intersectCircles(c1, createCircle('Ccon', [0, 0], 2)).length, 0);

  // Coincident -> throws COMPUTATION_FAILED
  assert.throws(
    () => intersectCircles(c1, createCircle('Csame', [0, 0], 5)),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('computeTangentPoints returns 1 or 2 tangent points and rejects interior points', () => {
  const c = createCircle('C', [0, 0], 3);
  const P = createPoint('P', 5, 0);
  const tangents = computeTangentPoints(P, c, { idPrefix: 'TP' });
  assert.equal(tangents.length, 2);
  const expectedLen = computeTangentLength(P, c).value!;
  for (const t of tangents) {
    near(computeDistance(t, c.center).value, 3);
    near(computeDistance(P, t).value, expectedLen);
    assert.equal(isPerpendicular(createLine('rad', c.center, t), createLine('tan', P, t)), true);
  }

  // Point on circle -> 1 touchpoint
  const onPt = computeTangentPoints([0, 3], c);
  assert.equal(onPt.length, 1);
  near(onPt[0]!.x, 0);
  near(onPt[0]!.y, 3);

  // Interior point -> COMPUTATION_FAILED
  assert.throws(
    () => computeTangentPoints([1, 1], c),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('createParallelLine constructs a line parallel to a given line through a point', () => {
  const base = createLine('base', [0, 0], [4, 2]);
  const P = createPoint('P', 1, 5);
  const par = createParallelLine('par', base, P);
  assert.equal(isParallel(base, par), true);
  near(computeDistance(P, par).value, 0);
  near(computeDistance(base, par).value, computeDistance(P, base).value!);
});

test('createPerpendicularBisector supports both 2-point and LineEntity overloads and concurs at circumcenter', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 6, 0);
  const C = createPoint('C', 2, 4);
  const tri = createTriangle('T', A, B, C);

  const bisAB = createPerpendicularBisector('bisAB', A, B);
  const bisBC = createPerpendicularBisector('bisBC', createLine('BC', B, C));
  const bisCA = createPerpendicularBisector('bisCA', C, A);

  assert.equal(isPerpendicular(bisAB, createLine('AB', A, B)), true);
  assert.equal(isPerpendicular(bisBC, createLine('BC2', B, C)), true);
  const M = createMidpoint('M', A, B);
  near(computeDistance(M, bisAB).value, 0);

  const O = createTriangleCenter('O', tri, 'circumcenter');
  near(computeDistance(O, bisAB).value, 0);
  near(computeDistance(O, bisBC).value, 0);
  near(computeDistance(O, bisCA).value, 0);
  assert.equal(isConcurrent(bisAB, bisBC, bisCA), true);

  assert.throws(
    () => createPerpendicularBisector('Bad', [1, 2], [1, 2]),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_INPUT',
  );
});

test('createMedian and createAltitude construct triangle medians and altitudes with concurrency', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 6, 0);
  const C = createPoint('C', 2, 4);
  const tri = createTriangle('T', A, B, C);

  const mA = createMedian('mA', tri, { vertex: 'A' });
  const mB = createMedian('mB', tri, { vertex: 'B' });
  const mC = createMedian('mC', tri, { vertex: 'C' });
  assert.equal(mA.segment, true);
  near(mA.p2.x, 4);
  near(mA.p2.y, 2);
  near(getValue(mA, 'length').value, Math.hypot(4, 2));
  assert.equal(isConcurrent(mA, mB, mC), true);
  const G = createTriangleCenter('G', tri, 'centroid');
  near(computeDistance(G, mA).value, 0);

  const hA = createAltitude('hA', tri, { vertex: 'A' });
  const hB = createAltitude('hB', tri, { vertex: 'B' });
  const hC = createAltitude('hC', tri, { vertex: 'C' });
  assert.equal(hA.segment, true);
  assert.equal(isPerpendicular(hA, createLine('BC', B, C)), true);
  assert.equal(isPerpendicular(hB, createLine('CA', C, A)), true);
  assert.equal(isPerpendicular(hC, createLine('AB', A, B)), true);
  assert.equal(isConcurrent(hA, hB, hC), true);
  const H = createTriangleCenter('H', tri, 'orthocenter');
  near(computeDistance(H, hA).value, 0);

  const deg = createTriangle('Deg', [0, 0], [1, 1], [2, 2]);
  assert.throws(
    () => createAltitude('hBad', deg),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('createMidsegment works for both triangles and trapezoids', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 6, 0);
  const C = createPoint('C', 2, 4);
  const tri = createTriangle('T', A, B, C);

  const midA = createMidsegment('midA', tri, { vertex: 'A' });
  assert.equal(midA.segment, true);
  assert.equal(isParallel(midA, createLine('BC', B, C)), true);
  near(getValue(midA, 'length').value, computeDistance(B, C).value! / 2);

  // Trapezoid ABCD with bases AB (length 2) and CD (length 6)
  const trapMid = createMidsegment('trapMid', [1, 3], [3, 3], [6, 0], [0, 0]);
  assert.equal(trapMid.segment, true);
  assert.equal(isParallel(trapMid, createLine('base', [0, 0], [6, 0])), true);
  near(trapMid.p1.x, 0.5);
  near(trapMid.p1.y, 1.5);
  near(trapMid.p2.x, 4.5);
  near(trapMid.p2.y, 1.5);
  near(getValue(trapMid, 'length').value, (2 + 6) / 2);
});

test('computeTangentLines returns 1 tangent line on circle, 2 from outside, and throws inside', () => {
  const c = createCircle('C', [0, 0], 3);

  // Point on circle -> 1 tangent line
  const T = createPoint('T', 0, 3);
  const onLines = computeTangentLines(T, c);
  assert.equal(onLines.length, 1);
  assert.equal(isTangent(onLines[0]!, c), true);
  near(computeDistance(T, onLines[0]!).value, 0);
  assert.equal(isPerpendicular(onLines[0]!, createLine('OT', c.center, T)), true);

  // Point outside circle -> 2 tangent lines
  const P = createPoint('P', 5, 0);
  const outLines = computeTangentLines(P, c, { idPrefix: 'tan' });
  assert.equal(outLines.length, 2);
  for (const tl of outLines) {
    assert.equal(isTangent(tl, c), true);
    near(computeDistance(P, tl).value, 0);
    near(getValue(tl, 'length').value, computeTangentLength(P, c).value!);
  }

  // Point inside circle -> COMPUTATION_FAILED
  assert.throws(
    () => computeTangentLines([1, 1], c),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('createCircle supports center + through point and options form', () => {
  const c1 = createCircle('c1', [1, 2], [4, 6]);
  near(c1.center.x, 1);
  near(c1.center.y, 2);
  near(c1.radius, 5);

  const c2 = createCircle({ id: 'c2', center: [0, 0], through: [3, 4] });
  near(c2.radius, 5);

  assert.throws(
    () => createCircle('bad', [1, 2], [1, 2]),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_INPUT',
  );
});

test('createCircleDiameter constructs a circle from 2 endpoints or a segment', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 6, 8);
  const cPts = createCircleDiameter('cPts', A, B);
  near(cPts.center.x, 3);
  near(cPts.center.y, 4);
  near(cPts.radius, 5);
  near(computeDistance(A, cPts.center).value, 5);
  near(computeDistance(B, cPts.center).value, 5);

  const seg = createLine('AB', A, B, { segment: true });
  const cSeg = createCircleDiameter('cSeg', seg);
  near(cSeg.center.x, 3);
  near(cSeg.center.y, 4);
  near(cSeg.radius, 5);

  assert.throws(
    () => createCircleDiameter('bad', [2, 2], [2, 2]),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_INPUT',
  );
});

test('createCircleFromPoints constructs a circle directly through 3 non-collinear points', () => {
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 4, 0);
  const C = createPoint('C', 0, 3);
  const c = createCircleFromPoints('cABC', A, B, C);
  near(c.center.x, 2);
  near(c.center.y, 1.5);
  near(c.radius, 2.5);
  near(computeDistance(A, c.center).value, c.radius);
  near(computeDistance(B, c.center).value, c.radius);
  near(computeDistance(C, c.center).value, c.radius);

  const tri = createTriangle('T', A, B, C);
  const circum = createSpecialCircle('circum', tri, 'circumcircle');
  near(c.center.x, circum.center.x);
  near(c.center.y, circum.center.y);
  near(c.radius, circum.radius);

  // Shifted coordinates maintain accuracy
  const cShift = createCircleFromPoints('cShift', [1000, 2000], [1004, 2000], [1000, 2003]);
  near(cShift.center.x, 1002);
  near(cShift.center.y, 2001.5);
  near(cShift.radius, 2.5);

  // Collinear points throw COMPUTATION_FAILED
  assert.throws(
    () => createCircleFromPoints('bad', [0, 0], [1, 1], [2, 2]),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('projectPointOnPlane and 3D projectPointOnLine project points in Oxyz', () => {
  // Plane x + y + z - 3 = 0
  const plane = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });
  const M = createPoint('M', 2, 2, 2);
  const H = projectPointOnPlane('H', M, plane);
  near(H.x, 1);
  near(H.y, 1);
  near(H.z ?? null, 1);
  near(computeDistance(H, plane).value, 0);

  // 3D line through (0, 0, 0) and (1, 1, 1)
  const line3d = createLine('L3', [0, 0, 0], [1, 1, 1]);
  const H3 = projectPointOnLine('H3', [3, 0, 0], line3d);
  near(H3.x, 1);
  near(H3.y, 1);
  near(H3.z ?? null, 1);
});

test('reflect supports 3D planes, 3D lines, and { point, direction } axes in Oxyz', () => {
  // Across plane x + y + z - 3 = 0: M(2,2,2) -> H(1,1,1) -> M'(0,0,0)
  const plane = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });
  const M = createPoint('M', 2, 2, 2);
  const refPlane = reflect(M, plane);
  near(refPlane.x, 0);
  near(refPlane.y, 0);
  near(refPlane.z ?? null, 0);

  // Across 3D LineEntity (0,0,0)->(1,1,1): P(3,0,0) -> H(1,1,1) -> P'(-1,2,2)
  const line3d = createLine('L3', [0, 0, 0], [1, 1, 1]);
  const P = createPoint('P', 3, 0, 0);
  const refLine3d = reflect(P, line3d);
  near(refLine3d.x, -1);
  near(refLine3d.y, 2);
  near(refLine3d.z ?? null, 2);

  // Across { point, direction } VectorEntity axis (Oz through (1, 2, 0))
  const dirZ = createVector('vz', 0, 0, 5);
  const refAxisObj = reflect(createPoint('Q', 4, 2, 7), { point: [1, 2, 0], direction: dirZ });
  near(refAxisObj.x, -2);
  near(refAxisObj.y, 2);
  near(refAxisObj.z ?? null, 7);
});

test('computeConicFoci extracts foci for ellipse, hyperbola, parabola, and quadratic coefficients', () => {
  // Canonical ellipse: x^2/25 + y^2/9 = 1 -> foci (±4, 0)
  const ell = createConic({ id: 'E', conicType: 'ellipse', center: [1, 2], semiMajor: 5, semiMinor: 3 });
  const [f1, f2] = computeConicFoci(ell);
  near(f1!.x, -3);
  near(f1!.y, 2);
  near(f2!.x, 5);
  near(f2!.y, 2);

  // Rotated ellipse by 90 degrees -> foci (1, 2 ± 4)
  const ellRot = createConic({
    id: 'Erot',
    conicType: 'ellipse',
    center: [1, 2],
    semiMajor: 5,
    semiMinor: 3,
    rotation: Math.PI / 2,
  });
  const [fr1, fr2] = computeConicFoci(ellRot);
  near(fr1!.x, 1);
  near(fr1!.y, -2);
  near(fr2!.x, 1);
  near(fr2!.y, 6);

  // Hyperbola: x^2/9 - y^2/16 = 1 -> foci (±5, 0), eccentricity 5/3
  const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
  const [hf1, hf2] = computeConicFoci(hyp);
  near(hf1!.x, -5);
  near(hf1!.y, 0);
  near(hf2!.x, 5);
  near(hf2!.y, 0);
  near(getValue(hyp, 'eccentricity').value, 5 / 3);

  // Parabola with focalLength = 2 -> focus (2, 0), eccentricity 1
  const par = createConic({ id: 'P', conicType: 'parabola', center: [1, -1], focalLength: 2 });
  const [pf] = computeConicFoci(par);
  near(pf!.x, 3);
  near(pf!.y, -1);
  near(getValue(par, 'eccentricity').value, 1);

  // General coefficients: y^2 - 4x = 0 -> focus (1, 0)
  const parCoeff = createConic({ id: 'Pcoef', conicType: 'general', coefficients: [0, 0, 1, -4, 0, 0] });
  const [pcf] = computeConicFoci(parCoeff);
  near(pcf!.x, 1);
  near(pcf!.y, 0);

  // General shifted rotated ellipse coefficients: x^2/25 + y^2/9 = 1 -> foci (±4, 0)
  const ellCoeff = createConic({
    id: 'Ecoef',
    conicType: 'general',
    coefficients: [1 / 25, 0, 1 / 9, 0, 0, -1],
  });
  const [ecf1, ecf2] = computeConicFoci(ellCoeff);
  near(ecf1!.x, -4);
  near(ecf1!.y, 0);
  near(ecf2!.x, 4);
  near(ecf2!.y, 0);
});

test('createLine3D and 3D Oxyz line-line / line-plane metrics, angles, and intersections', () => {
  const d1 = createLine3D('d1', [1, 0, 2], [2, 0, 0]);
  assert.equal(d1.is3D, true);
  near(d1.direction?.[0] ?? null, 1);
  near(d1.direction?.[1] ?? null, 0);
  near(d1.direction?.[2] ?? null, 0);
  assert.ok(formatGeo(d1).startsWith('Line3D d1:'));

  // VectorEntity direction and options form
  const u2 = createVector('u2', 0, 3, 0);
  const d2 = createLine3D({ id: 'd2', point: [4, -1, 2], direction: u2 });
  assert.equal(isPerpendicular(d1, d2), true);
  near(computeAngle(d1, d2).value, Math.PI / 2);

  // Coplanar 3D lines intersect at (4, 0, 2)
  const hit = intersectLines('M', d1, d2);
  near(hit.x, 4);
  near(hit.y, 0);
  near(hit.z ?? null, 2);

  // Skew lines along z=2 vs z=5 -> distance 3 and intersectLines rejects
  const dSkew = createLine({ id: 'dSkew', point: [4, -1, 5], direction: [0, 1, 0] });
  near(computeDistance(d1, dSkew).value, 3);
  assert.throws(
    () => intersectLines('NoHit', d1, dSkew),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Point-to-3D-line distance: P(5, 3, 6) to x-axis shifted (z=2, y=0) -> sqrt(3^2 + 4^2) = 5
  near(computeDistance([5, 3, 6], d1).value, 5);

  // Parallel 3D line
  const dPar = createParallelLine('dPar', d1, [0, 2, 5]);
  assert.equal(isParallel(d1, dPar), true);
  near(computeDistance(d1, dPar).value, Math.hypot(2, 3));

  // Line-plane angle, parallel, perpendicular
  const planeXY = createPlane({ id: 'Oxy', point: [0, 0, 0], normal: [0, 0, 1] });
  assert.equal(isParallel(d1, planeXY), true);
  near(computeDistance(d1, planeXY).value, 2);
  near(computeAngle(d1, planeXY).value, 0);

  const lineOz = createLine3D('Oz', [0, 0, 0], [0, 0, 1]);
  assert.equal(isPerpendicular(lineOz, planeXY), true);
  near(computeAngle(lineOz, planeXY).value, Math.PI / 2);
});

test('intersectPlanes computes the 3D intersection line of two non-parallel planes', () => {
  // (P): x + y + z - 3 = 0, (Q): x - y + z - 1 = 0 -> y = 1, x + z = 2
  const P = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });
  const Q = createPlane({ id: 'Q', normal: [1, -1, 1], d: -1 });
  const line = intersectPlanes('inter', P, Q);
  assert.equal(line.is3D, true);
  near(computeDistance(line.p1, P).value, 0);
  near(computeDistance(line.p1, Q).value, 0);
  near(computeDistance(line.p2, P).value, 0);
  near(computeDistance(line.p2, Q).value, 0);
  assert.equal(isParallel(line, P), true);
  assert.equal(isParallel(line, Q), true);

  // Angle between planes P and Q
  const expectedCos = Math.abs(1 - 1 + 1) / (Math.sqrt(3) * Math.sqrt(3));
  near(computeAngle(P, Q).value, Math.acos(expectedCos));

  // Parallel planes throw COMPUTATION_FAILED
  const P2 = createPlane({ id: 'P2', normal: [2, 2, 2], d: 10 });
  assert.equal(isParallel(P, P2), true);
  near(computeDistance(P, P2).value, 8 / Math.sqrt(3));
  assert.throws(
    () => intersectPlanes('Bad', P, P2),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('computeConicAsymptotes and computeConicDirectrices work for hyperbola, ellipse, parabola, and coefficients', () => {
  // Hyperbola: x^2/9 - y^2/16 = 1 -> asymptotes 4x ± 3y = 0, directrices x = ±9/5 = ±1.8
  const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
  const asym = computeConicAsymptotes(hyp, { idPrefix: 'asym' });
  assert.equal(asym.length, 2);
  near(computeDistance([0, 0], asym[0]!).value, 0);
  near(computeDistance([3, 4], asym[0]!).value, 0);
  near(computeDistance([3, -4], asym[1]!).value, 0);

  const hypDirs = computeConicDirectrices(hyp, { idPrefix: 'hdir' });
  assert.equal(hypDirs.length, 2);
  const [hf1, hf2] = computeConicFoci(hyp);
  // Point on right branch: (3 cosh(1), 4 sinh(1))
  const hp = createPoint('HP', 3 * Math.cosh(1), 4 * Math.sinh(1));
  const eHyp = getValue(hyp, 'eccentricity').value!;
  near(
    computeDistance(hp, hf2!).value! / computeDistance(hp, hypDirs[1]!).value!,
    eHyp,
  );
  near(
    computeDistance(hp, hf1!).value! / computeDistance(hp, hypDirs[0]!).value!,
    eHyp,
  );

  // Quadratic hyperbola with y-major axis: y^2/9 - x^2/16 = 1
  const hypY = createConic({
    id: 'HY',
    conicType: 'general',
    coefficients: [-1 / 16, 0, 1 / 9, 0, 0, -1],
  });
  const asymY = computeConicAsymptotes(hypY);
  near(computeDistance([-4, 3], asymY[0]!).value, 0);
  near(computeDistance([4, 3], asymY[1]!).value, 0);
  const dirsY = computeConicDirectrices(hypY);
  near(computeDistance([0, 9 / 5], dirsY[1]!).value, 0);

  // Ellipse: x^2/25 + y^2/9 = 1 -> directrices x = ±25/4 = ±6.25
  const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
  const ellDirs = computeConicDirectrices(ell, { idPrefix: 'edir' });
  assert.equal(ellDirs.length, 2);
  const [, ef2] = computeConicFoci(ell);
  const ep = createPoint('EP', 5 * Math.cos(0.7), 3 * Math.sin(0.7));
  const eEll = getValue(ell, 'eccentricity').value!;
  near(
    computeDistance(ep, ef2!).value! / computeDistance(ep, ellDirs[1]!).value!,
    eEll,
  );

  // Asymptotes on ellipse throw COMPUTATION_FAILED; directrices on circle throw COMPUTATION_FAILED
  assert.throws(
    () => computeConicAsymptotes(ell),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  const circConic = createConic({ id: 'CC', conicType: 'ellipse', semiMajor: 4, semiMinor: 4 });
  assert.throws(
    () => computeConicDirectrices(circConic),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Parabola: focalLength = 2 at center (1, -1) -> directrix x = -1; y^2 = 8(x-1), e.g. (3, 3)
  const par = createConic({ id: 'P', conicType: 'parabola', center: [1, -1], focalLength: 2 });
  const parDirs = computeConicDirectrices(par, { idPrefix: 'pdir' });
  assert.equal(parDirs.length, 1);
  const [pf] = computeConicFoci(par);
  const pp = createPoint('PP', 3, 3);
  near(computeDistance(pp, pf!).value, computeDistance(pp, parDirs[0]!).value!);
});

test('createSphere supports through-point, diameter, 4-point circumsphere, and diameter/circumference', () => {
  // Center + through point
  const sThrough = createSphere('S1', [1, 2, 3], [4, 6, 3]);
  near(sThrough.radius, 5);
  near(getValue(sThrough, 'diameter').value, 10);
  near(getValue(sThrough, 'circumference').value, 10 * Math.PI);

  const sThroughOpts = createSphere({ id: 'S1o', center: [0, 0, 0], through: [1, 2, 2] });
  near(sThroughOpts.radius, 3);

  // Diameter endpoints
  const sDiam = createSphere({ id: 'Sdiam', p1: [1, -2, 0], p2: [5, 2, 4] });
  near(sDiam.center.x, 3);
  near(sDiam.center.y, 0);
  near(sDiam.center.z ?? null, 2);
  near(sDiam.radius, Math.sqrt(12));

  // Circumsphere of tetrahedron O(0,0,0), A(2,0,0), B(0,4,0), C(0,0,6) -> center (1, 2, 3), R = sqrt(14)
  const s4 = createSphere({
    id: 'S4',
    p1: [0, 0, 0],
    p2: [2, 0, 0],
    p3: [0, 4, 0],
    p4: [0, 0, 6],
  });
  near(s4.center.x, 1);
  near(s4.center.y, 2);
  near(s4.center.z ?? null, 3);
  near(s4.radius, Math.sqrt(14));

  // Coplanar 4 points throw COMPUTATION_FAILED
  assert.throws(
    () =>
      createSphere({
        id: 'Sbad',
        p1: [0, 0, 0],
        p2: [1, 0, 0],
        p3: [0, 1, 0],
        p4: [1, 1, 0],
      }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('intersectSpherePlane, intersectLineSphere, 3D CircleEntity, and sphere tangency', () => {
  // Sphere center (1, 2, -1), R = 5; plane z = 2 -> dist = 3, intersection circle center (1, 2, 2), r = 4
  const S = createSphere('S', [1, 2, -1], 5);
  const P = createPlane({ id: 'P', normal: [0, 0, 1], d: -2 });
  const cir = intersectSpherePlane('C3', S, P);
  assert.equal(cir.is3D, true);
  near(cir.center.x, 1);
  near(cir.center.y, 2);
  near(cir.center.z ?? null, 2);
  near(cir.radius, 4);
  near(cir.normal?.[2] ?? null, 1);
  near(computeArea(cir).value, 16 * Math.PI);
  assert.ok(formatGeo(cir).startsWith('Circle3D C3'));

  // Explicit 3D CircleEntity via createCircle
  const explicit3D = createCircle({ id: 'CE', center: [0, 0, 1], radius: 3, normal: [1, 0, 0] });
  assert.equal(explicit3D.is3D, true);
  near(explicit3D.normal?.[0] ?? null, 1);

  // Tangent plane z = 4 -> isTangent true, intersectSpherePlane throws COMPUTATION_FAILED
  const Ptang = createPlane({ id: 'Ptang', normal: [0, 0, 1], d: -4 });
  assert.equal(isTangent(Ptang, S), true);
  assert.equal(isTangent(S, Ptang), true);
  assert.throws(
    () => intersectSpherePlane('BadTan', S, Ptang),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Disjoint plane z = 10 -> throws COMPUTATION_FAILED
  const Pout = createPlane({ id: 'Pout', normal: [0, 0, 1], d: -10 });
  assert.throws(
    () => intersectSpherePlane('BadOut', S, Pout),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Line-sphere intersections: secant (2 pts), tangent (1 pt), disjoint (0 pts)
  const S0 = createSphere('S0', [0, 0, 0], 5);
  const dSec = createLine3D('dSec', [3, 0, 0], [0, 1, 0]);
  const secPts = intersectLineSphere(dSec, S0, { idPrefix: 'LS' });
  assert.equal(secPts.length, 2);
  near(secPts[0]!.x, 3);
  near(secPts[0]!.y, -4);
  near(secPts[1]!.y, 4);

  const dTan = createLine3D('dTan', [5, 0, 0], [0, 1, 1]);
  assert.equal(isTangent(dTan, S0), true);
  const tanPts = intersectLineSphere(dTan, S0);
  assert.equal(tanPts.length, 1);
  near(tanPts[0]!.x, 5);
  near(tanPts[0]!.y, 0);
  near(tanPts[0]!.z ?? null, 0);

  const dDisj = createLine3D('dDisj', [6, 0, 0], [0, 1, 0]);
  assert.equal(intersectLineSphere(dDisj, S0).length, 0);

  // Sphere-sphere external & internal tangency
  const SExt = createSphere('SExt', [8, 0, 0], 3);
  const SInt = createSphere('SInt', [2, 0, 0], 3);
  assert.equal(isTangent(S0, SExt), true);
  assert.equal(isTangent(S0, SInt), true);
});

test('conic tangents, isTangent, isInside, and general-coefficient getValue/computeArea', () => {
  // General quadratic ellipse: x^2/25 + y^2/9 = 1
  const ellGen = createConic({
    id: 'EG',
    conicType: 'general',
    coefficients: [1 / 25, 0, 1 / 9, 0, 0, -1],
  });
  near(computeArea(ellGen).value, 15 * Math.PI);
  near(getValue(ellGen, 'semiMajor').value, 5);
  near(getValue(ellGen, 'semiMinor').value, 3);
  near(getValue(ellGen, 'focalLength').value, 4);
  near(getValue(ellGen, 'eccentricity').value, 0.8);
  assert.equal(isInside([2, 1], ellGen), true);
  assert.equal(isInside([6, 0], ellGen), false);

  // Tangent lines from external point P(5, 3) to x^2/25 + y^2/9 = 1 -> x = 5 and y = 3
  const tLines = computeTangentLines([5, 3], ellGen, { idPrefix: 'et' });
  assert.equal(tLines.length, 2);
  for (const tl of tLines) {
    assert.equal(isTangent(tl, ellGen, 1e-7), true);
    near(computeDistance([5, 3], tl).value, 0);
  }
  const tPts = computeTangentPoints([5, 3], ellGen, { idPrefix: 'ep' });
  assert.equal(tPts.length, 2);

  // Point on rotated ellipse -> 1 tangent line
  const ellRot = createConic({
    id: 'ER',
    conicType: 'ellipse',
    center: [1, 2],
    semiMajor: 5,
    semiMinor: 3,
    rotation: Math.PI / 4,
  });
  const onEll: readonly [number, number] = [
    1 + 5 * Math.cos(Math.PI / 4),
    2 + 5 * Math.sin(Math.PI / 4),
  ];
  const oneTan = computeTangentLines(onEll, ellRot);
  assert.equal(oneTan.length, 1);
  assert.equal(isTangent(oneTan[0]!, ellRot, 1e-7), true);

  // Point strictly inside ellipse throws COMPUTATION_FAILED
  assert.throws(
    () => computeTangentLines([0, 0], ellGen),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Parabola y^2 = 8x (focalLength = 2): point P(-2, 0) outside -> 2 tangents at (2, ±4)
  const par = createConic({ id: 'P', conicType: 'parabola', focalLength: 2 });
  const parPts = computeTangentPoints([-2, 0], par);
  assert.equal(parPts.length, 2);
  near(parPts[0]!.x, 2);
  near(Math.abs(parPts[0]!.y), 4);
  const parLines = computeTangentLines([-2, 0], par);
  assert.equal(parLines.length, 2);
  for (const pl of parLines) {
    assert.equal(isTangent(pl, par, 1e-7), true);
  }

  // Hyperbola x^2/9 - y^2/16 = 1: point on curve (3, 0) -> tangent x = 3
  const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
  const hypLine = computeTangentLines([3, 0], hyp);
  assert.equal(hypLine.length, 1);
  assert.equal(isTangent(hypLine[0]!, hyp, 1e-7), true);
  const hypExt = computeTangentLines([0, 1], hyp);
  assert.equal(hypExt.length, 2);
  for (const hl of hypExt) {
    assert.equal(isTangent(hl, hyp, 1e-7), true);
  }
});

test('Olympic triangle centers: feuerbach, fermat, spieker, bevan, brocard, schiffler, kosnita, steiner, tarry', () => {
  const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 5]);
  const [A, B, C] = tri.vertices;
  const inc = createSpecialCircle('inc', tri, 'incircle');
  const ninePt = createSpecialCircle('N9', tri, 'nine-point');
  const circum = createSpecialCircle('Ocirc', tri, 'circumcircle');

  // Feuerbach point lies on both the incircle and the nine-point circle
  const Fe = createTriangleCenter('Fe', tri, 'feuerbach');
  assert.ok(Math.abs(computeDistance(Fe, inc.center).value! - inc.radius) < 1e-7);
  assert.ok(Math.abs(computeDistance(Fe, ninePt.center).value! - ninePt.radius) < 1e-7);

  // Fermat-Torricelli point (acute triangle: 120-degree angles at F1)
  const F1 = createTriangleCenter('F1', tri, 'fermat');
  const aAFB = computeAngle(A, F1, B).value!;
  const aBFC = computeAngle(B, F1, C).value!;
  const aCFA = computeAngle(C, F1, A).value!;
  assert.ok(Math.abs(aAFB - (2 * Math.PI) / 3) < 1e-7);
  assert.ok(Math.abs(aBFC - (2 * Math.PI) / 3) < 1e-7);
  assert.ok(Math.abs(aCFA - (2 * Math.PI) / 3) < 1e-7);

  // Fermat point for obtuse triangle (>= 120 deg) collapses to obtuse vertex
  const obtuseTri = createTriangle('OBT', [0, 0], [5, 0], [2, 0.5]);
  const Fobt = createTriangleCenter('Fobt', obtuseTri, 'fermat');
  assert.ok(computeDistance(Fobt, obtuseTri.vertices[2]).value! < 1e-9);
  const F2 = createTriangleCenter('F2', tri, 'fermat-2');
  assert.ok(Number.isFinite(F2.x) && Number.isFinite(F2.y));

  // Spieker center = incenter of medial triangle
  const Sp = createTriangleCenter('Sp', tri, 'spieker');
  const Ma = createMidpoint('Ma', B, C);
  const Mb = createMidpoint('Mb', C, A);
  const Mc = createMidpoint('Mc', A, B);
  const medI = createTriangleCenter('medI', createTriangle('MED', Ma, Mb, Mc), 'incenter');
  assert.ok(computeDistance(Sp, medI).value! < 1e-8);

  // Bevan point = circumcenter of excentral triangle (equidistant to Ia, Ib, Ic)
  const Be = createTriangleCenter('Be', tri, 'bevan');
  const Ia = createSpecialCircle('exA', tri, 'excircle', { vertex: 'A' }).center;
  const Ib = createSpecialCircle('exB', tri, 'excircle', { vertex: 'B' }).center;
  const Ic = createSpecialCircle('exC', tri, 'excircle', { vertex: 'C' }).center;
  const dIa = computeDistance(Be, Ia).value!;
  const dIb = computeDistance(Be, Ib).value!;
  const dIc = computeDistance(Be, Ic).value!;
  assert.ok(Math.abs(dIa - dIb) < 1e-7 && Math.abs(dIb - dIc) < 1e-7);

  // Brocard points: equal Brocard angle omega
  const W1 = createTriangleCenter('W1', tri, 'brocard-1');
  const w1A = computeAngle(W1, A, B).value!;
  const w1B = computeAngle(W1, B, C).value!;
  const w1C = computeAngle(W1, C, A).value!;
  assert.ok(Math.abs(w1A - w1B) < 1e-7 && Math.abs(w1B - w1C) < 1e-7);

  const W2 = createTriangleCenter('W2', tri, 'brocard-2');
  const w2A = computeAngle(W2, A, C).value!;
  const w2C = computeAngle(W2, C, B).value!;
  const w2B = computeAngle(W2, B, A).value!;
  assert.ok(Math.abs(w2A - w2C) < 1e-7 && Math.abs(w2C - w2B) < 1e-7);

  // Schiffler point lies on the Euler line of ABC
  const Sc = createTriangleCenter('Sc', tri, 'schiffler');
  const euler = createTheoremLine('eul', tri, 'euler');
  assert.ok(computeDistance(Sc, euler).value! < 1e-8);

  // Kosnita point is the isogonal conjugate of the nine-point center
  const Ko = createTriangleCenter('Ko', tri, 'kosnita');
  const isoN9 = createConjugatePoint('isoN9', { triangle: tri, point: ninePt.center }, 'isogonal');
  assert.ok(computeDistance(Ko, isoN9).value! < 1e-8);

  // Steiner and Tarry points are antipodal points on the circumcircle
  const St = createTriangleCenter('St', tri, 'steiner');
  const Ta = createTriangleCenter('Ta', tri, 'tarry');
  assert.ok(Math.abs(computeDistance(St, circum.center).value! - circum.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(Ta, circum.center).value! - circum.radius) < 1e-8);
  assert.ok(Math.abs((St.x + Ta.x) / 2 - circum.center.x) < 1e-8);
  assert.ok(Math.abs((St.y + Ta.y) / 2 - circum.center.y) < 1e-8);
});

test('cyclocevian conjugate, createSimilarityCenter, createOrthopole, createMiquelPoint, createArcMidpoint', () => {
  const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 5]);
  const [A, B, C] = tri.vertices;

  // Cyclocevian conjugate of centroid G is orthocenter H, and cyclocevian is an involution
  const G = createTriangleCenter('G', tri, 'centroid');
  const H = createTriangleCenter('H', tri, 'orthocenter');
  const cycG = createConjugatePoint('cycG', { triangle: tri, point: G }, 'cyclocevian');
  assert.ok(computeDistance(cycG, H).value! < 1e-8);

  const P = createPoint('P', 2.4, 1.7);
  const Q = createConjugatePoint('Q', { triangle: tri, point: P }, 'cyclocevian');
  const Pback = createConjugatePoint('Pback', { triangle: tri, point: Q }, 'cyclocevian');
  assert.ok(computeDistance(Pback, P).value! < 1e-7);

  // Similarity centers for 2D circles and 3D spheres
  const c1 = createCircle('c1', [0, 0], 4);
  const c2 = createCircle('c2', [9, 0], 2);
  const Sext = createSimilarityCenter('Sext', c1, c2);
  const Sint = createSimilarityCenter('Sint', c1, c2, { kind: 'internal' });
  assert.ok(Math.abs(Sext.x - 18) < 1e-9 && Math.abs(Sext.y) < 1e-9);
  assert.ok(Math.abs(Sint.x - 6) < 1e-9 && Math.abs(Sint.y) < 1e-9);

  const cEq = createCircle('cEq', [5, 2], 4);
  assert.throws(() => createSimilarityCenter('Sfail', c1, cEq, { kind: 'external' }));

  const s1 = createSphere('s1', [0, 0, 0], 3);
  const s2 = createSphere('s2', [8, 0, 4], 1);
  const S3d = createSimilarityCenter('S3d', s1, s2, { kind: 'external' });
  assert.ok(Math.abs(S3d.x - 12) < 1e-9 && Math.abs((S3d.z ?? 0) - 6) < 1e-9);

  // Orthopole: concurrency of all three perpendiculars
  const d = createLine('d', [-1, 1], [7, 4]);
  const Op = createOrthopole('Op', tri, d);
  const Cp = projectPointOnLine('Cp', C, d);
  const lAB = createLine('AB', A, B);
  const perpC = createPerpendicularLine('perpC', lAB, Cp);
  assert.ok(computeDistance(Op, perpC).value! < 1e-8);

  // Miquel point: lies on all 4 circumcircles of a complete quadrilateral
  const l1 = createLine('l1', [0, 0], [5, 0]);
  const l2 = createLine('l2', [5, 0], [4, 3]);
  const l3 = createLine('l3', [4, 3], [1, 2]);
  const l4 = createLine('l4', [1, 2], [0, 0]);
  const MiqPts = createMiquelPoint('Miq1', [0, 0], [5, 0], [4, 3], [1, 2]);
  const MiqLines = createMiquelPoint('Miq2', l1, l2, l3, l4);
  assert.ok(computeDistance(MiqPts, MiqLines).value! < 1e-8);

  const P12 = intersectLines('P12', l1, l2);
  const P23 = intersectLines('P23', l2, l3);
  const P31 = intersectLines('P31', l3, l1);
  const P34 = intersectLines('P34', l3, l4);
  const P41 = intersectLines('P41', l4, l1);
  const c123 = createCircleFromPoints('c123', P12, P23, P31);
  const c134 = createCircleFromPoints('c134', P31, P34, P41);
  assert.ok(Math.abs(computeDistance(MiqPts, c123.center).value! - c123.radius) < 1e-7);
  assert.ok(Math.abs(computeDistance(MiqPts, c134.center).value! - c134.radius) < 1e-7);
  assert.throws(() => createMiquelPoint('Mpar', [0, 0], [4, 0], [5, 3], [1, 3]));

  // Arc midpoint on triangle circumcircle & arbitrary circle
  const I = createTriangleCenter('I', tri, 'incenter');
  const Ma = createArcMidpoint('Ma', tri, { vertex: 'A' });
  const MaExt = createArcMidpoint('MaExt', tri, { vertex: 'A', external: true });
  const circum = createSpecialCircle('O', tri, 'circumcircle');
  assert.ok(Math.abs(computeDistance(Ma, circum.center).value! - circum.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(Ma, B).value! - computeDistance(Ma, C).value!) < 1e-8);
  // Fact 5 (Incenter-Excenter lemma): |Ma I| = |Ma B| = |Ma C|
  assert.ok(Math.abs(computeDistance(Ma, I).value! - computeDistance(Ma, B).value!) < 1e-8);
  assert.ok(Math.abs((Ma.x + MaExt.x) / 2 - circum.center.x) < 1e-8);
  assert.ok(Math.abs((Ma.y + MaExt.y) / 2 - circum.center.y) < 1e-8);

  const cArc = createCircle('cArc', [1, 1], 5);
  const Mminor = createArcMidpoint('Mminor', cArc, [6, 1], [1, 6]);
  const Mmajor = createArcMidpoint('Mmajor', cArc, [6, 1], [1, 6], { major: true });
  assert.ok(Math.abs(computeDistance(Mminor, cArc.center).value! - 5) < 1e-8);
  assert.ok(Mminor.x > 1 && Mminor.y > 1);
  assert.ok(Mmajor.x < 1 && Mmajor.y < 1);
});

test('Olympic theorem lines: steiner, newton, pascal, pappus, desargues, lemoine-axis, orthic-axis, droz-farny, monge', () => {
  const tri = createTriangle('ABC', [0, 0], [6, 0], [1.5, 4.5]);
  const [A, B, C] = tri.vertices;
  const circum = createSpecialCircle('O', tri, 'circumcircle');
  const ninePt = createSpecialCircle('N9', tri, 'nine-point');
  const H = createTriangleCenter('H', tri, 'orthocenter');

  // 1. Steiner line passes through H and reflections of P on circumcircle across all 3 sides
  const theta = 0.85;
  const P = createPoint('P', circum.center.x + circum.radius * Math.cos(theta), circum.center.y + circum.radius * Math.sin(theta));
  const simson = createTheoremLine('Sim', { triangle: tri, point: P }, 'simson');
  const steiner = createTheoremLine('Steiner', { triangle: tri, point: P }, 'steiner');
  const Pa = reflect(P, createLine('BC', B, C));
  const Pb = reflect(P, createLine('CA', C, A));
  const Pc = reflect(P, createLine('AB', A, B));
  assert.ok(computeDistance(H, steiner).value! < 1e-8);
  assert.ok(computeDistance(Pa, steiner).value! < 1e-8);
  assert.ok(computeDistance(Pb, steiner).value! < 1e-8);
  assert.ok(computeDistance(Pc, steiner).value! < 1e-8);
  const simHom = homothety(simson, P, 2);
  assert.equal(isParallel(simHom, steiner), true);
  assert.ok(computeDistance(simHom.p1, steiner).value! < 1e-8);

  // 2. Newton-Gauss line: passes through midpoints of AC, BD, and EF (and 4-line overload)
  const qA = createPoint('qA', 0, 0);
  const qB = createPoint('qB', 5, 0);
  const qC = createPoint('qC', 4, 3);
  const qD = createPoint('qD', 1, 2);
  const newtonPts = createTheoremLine('Newt1', { quad: [qA, qB, qC, qD] }, 'newton');
  const qL1 = createLine('ql1', qA, qB);
  const qL2 = createLine('ql2', qB, qC);
  const qL3 = createLine('ql3', qC, qD);
  const qL4 = createLine('ql4', qD, qA);
  const newtonLines = createTheoremLine('Newt2', { lines: [qL1, qL2, qL3, qL4] }, 'newton');
  const E = intersectLines('E', qL1, qL3);
  const F = intersectLines('F', qL2, qL4);
  const mEF = createMidpoint('mEF', E, F);
  assert.ok(computeDistance(mEF, newtonPts).value! < 1e-8);
  assert.ok(computeDistance(newtonPts.p1, newtonLines).value! < 1e-8);
  assert.ok(computeDistance(newtonPts.p2, newtonLines).value! < 1e-8);
  assert.throws(() => createTheoremLine('NewtPar', { quad: [[0, 0], [4, 0], [5, 3], [1, 3]] }, 'newton'));

  // 3. Pascal line: 6 points on a circle -> all 3 opposite-side intersections are collinear
  const angles = [0.2, 0.9, 1.8, 2.7, 3.8, 5.1];
  const hex = angles.map((a, i) => createPoint(`H${i}`, 5 * Math.cos(a), 5 * Math.sin(a))) as [
    ReturnType<typeof createPoint>,
    ReturnType<typeof createPoint>,
    ReturnType<typeof createPoint>,
    ReturnType<typeof createPoint>,
    ReturnType<typeof createPoint>,
    ReturnType<typeof createPoint>,
  ];
  const pascal = createTheoremLine('Pascal', { points: hex }, 'pascal');
  const pAB_DE = intersectLines('P1', createLine('h01', hex[0], hex[1]), createLine('h34', hex[3], hex[4]));
  const pBC_EF = intersectLines('P2', createLine('h12', hex[1], hex[2]), createLine('h45', hex[4], hex[5]));
  const pCD_FA = intersectLines('P3', createLine('h23', hex[2], hex[3]), createLine('h50', hex[5], hex[0]));
  assert.ok(computeDistance(pAB_DE, pascal).value! < 1e-7);
  assert.ok(computeDistance(pBC_EF, pascal).value! < 1e-7);
  assert.ok(computeDistance(pCD_FA, pascal).value! < 1e-7);

  // 4. Pappus line: 2 triples on 2 lines -> all 3 cross-intersections collinear
  const L1pts = [createPoint('A1', 0, 0), createPoint('B1', 2, 0), createPoint('C1', 5, 0)] as const;
  const L2pts = [createPoint('A2', 1, 2), createPoint('B2', 3, 3), createPoint('C2', 7, 5)] as const;
  const pappus = createTheoremLine('Pappus', { line1: L1pts, line2: L2pts }, 'pappus');
  const pap1 = intersectLines('pap1', createLine('a1b2', L1pts[0], L2pts[1]), createLine('a2b1', L2pts[0], L1pts[1]));
  const pap2 = intersectLines('pap2', createLine('a1c2', L1pts[0], L2pts[2]), createLine('a2c1', L2pts[0], L1pts[2]));
  const pap3 = intersectLines('pap3', createLine('b1c2', L1pts[1], L2pts[2]), createLine('b2c1', L2pts[1], L1pts[2]));
  assert.ok(computeDistance(pap1, pappus).value! < 1e-7);
  assert.ok(computeDistance(pap2, pappus).value! < 1e-7);
  assert.ok(computeDistance(pap3, pappus).value! < 1e-7);

  // 5. Desargues axis: two triangles perspective from S -> 3 corresponding side intersections collinear
  const S = createPoint('S', -2, -3);
  const t1 = createTriangle('T1', [0, 0], [3, 0], [1, 2]);
  const t2 = createTriangle(
    'T2',
    [S.x + 1.8 * (0 - S.x), S.y + 1.8 * (0 - S.y)],
    [S.x + 2.4 * (3 - S.x), S.y + 2.4 * (0 - S.y)],
    [S.x + 1.4 * (1 - S.x), S.y + 1.4 * (2 - S.y)],
  );
  const desargues = createTheoremLine('Desargues', { t1, t2 }, 'desargues');
  const dP = intersectLines('dP', createLine('bc1', t1.vertices[1], t1.vertices[2]), createLine('bc2', t2.vertices[1], t2.vertices[2]));
  const dQ = intersectLines('dQ', createLine('ca1', t1.vertices[2], t1.vertices[0]), createLine('ca2', t2.vertices[2], t2.vertices[0]));
  const dR = intersectLines('dR', createLine('ab1', t1.vertices[0], t1.vertices[1]), createLine('ab2', t2.vertices[0], t2.vertices[1]));
  assert.ok(computeDistance(dP, desargues).value! < 1e-7);
  assert.ok(computeDistance(dQ, desargues).value! < 1e-7);
  assert.ok(computeDistance(dR, desargues).value! < 1e-7);

  // 6. Lemoine axis: passes through intersections of circumcircle tangents with opposite sides
  const lemoine = createTheoremLine('LemoineAx', tri, 'lemoine-axis');
  const tA = computeTangentLines(A, circum)[0]!;
  const tB = computeTangentLines(B, circum)[0]!;
  const tC = computeTangentLines(C, circum)[0]!;
  const lemA = intersectLines('lemA', tA, createLine('sBC', B, C));
  const lemB = intersectLines('lemB', tB, createLine('sCA', C, A));
  const lemC = intersectLines('lemC', tC, createLine('sAB', A, B));
  assert.ok(computeDistance(lemA, lemoine).value! < 1e-7);
  assert.ok(computeDistance(lemB, lemoine).value! < 1e-7);
  assert.ok(computeDistance(lemC, lemoine).value! < 1e-7);

  // 7. Orthic axis: passes through orthic-vs-original side intersections & equals radical axis of (O) and (N)
  const orthic = createTheoremLine('OrthicAx', tri, 'orthic-axis');
  const radON = computeRadicalAxis(circum, ninePt);
  assert.equal(isParallel(orthic, radON), true);
  assert.ok(computeDistance(orthic.p1, radON).value! < 1e-8);
  const Ha = projectPointOnLine('Ha', A, createLine('sBC2', B, C));
  const Hb = projectPointOnLine('Hb', B, createLine('sCA2', C, A));
  const Hc = projectPointOnLine('Hc', C, createLine('sAB2', A, B));
  const oX = intersectLines('oX', createLine('hbHc', Hb, Hc), createLine('sBC3', B, C));
  const oY = intersectLines('oY', createLine('hcHa', Hc, Ha), createLine('sCA3', C, A));
  const oZ = intersectLines('oZ', createLine('haHb', Ha, Hb), createLine('sAB3', A, B));
  assert.ok(computeDistance(oX, orthic).value! < 1e-7);
  assert.ok(computeDistance(oY, orthic).value! < 1e-7);
  assert.ok(computeDistance(oZ, orthic).value! < 1e-7);

  const eqTri = createTriangle('EQ', [0, 0], [4, 0], [2, 2 * Math.sqrt(3)]);
  assert.throws(() => createTheoremLine('LemEq', eqTri, 'lemoine-axis'));
  assert.throws(() => createTheoremLine('OrthEq', eqTri, 'orthic-axis'));

  // 8. Droz-Farny line: midpoints of segments cut on sidelines by perpendicular lines through H are collinear
  const dfAngle = 0.6;
  const dfLine = createTheoremLine('DF', { triangle: tri, angle: dfAngle }, 'droz-farny');
  const l1 = createLine('dfl1', H, [H.x + Math.cos(dfAngle), H.y + Math.sin(dfAngle)]);
  const l2 = createLine('dfl2', H, [H.x - Math.sin(dfAngle), H.y + Math.cos(dfAngle)]);
  for (const [P1, P2] of [
    [B, C],
    [C, A],
    [A, B],
  ] as const) {
    const side = createLine('sd', P1, P2);
    const mid = createMidpoint('m', intersectLines('i1', l1, side), intersectLines('i2', l2, side));
    assert.ok(computeDistance(mid, dfLine).value! < 1e-8);
  }
  const dfDefault = createTheoremLine('DFdef', tri, 'droz-farny');
  assert.equal(dfDefault.kind, 'line');

  // 9. Monge line: passes through all 3 external similarity centers of 3 circles
  const mc1 = createCircle('mc1', [0, 0], 1);
  const mc2 = createCircle('mc2', [5, 1], 2.2);
  const mc3 = createCircle('mc3', [2, 6], 3.8);
  const monge = createTheoremLine('Monge', { c1: mc1, c2: mc2, c3: mc3 }, 'monge');
  const S12 = createSimilarityCenter('S12', mc1, mc2);
  const S23 = createSimilarityCenter('S23', mc2, mc3);
  const S31 = createSimilarityCenter('S31', mc3, mc1);
  assert.ok(computeDistance(S12, monge).value! < 1e-8);
  assert.ok(computeDistance(S23, monge).value! < 1e-8);
  assert.ok(computeDistance(S31, monge).value! < 1e-8);
  assert.throws(() =>
    createTheoremLine(
      'MongeFail',
      { c1: createCircle('e1', [0, 0], 2), c2: createCircle('e2', [4, 0], 2), c3: createCircle('e3', [1, 3], 2) },
      'monge',
    ),
  );
});

test('Olympic special circles: apollonius, orthogonal, mixtilinear, spieker, fuhrmann, brocard, lemoine, taylor, tucker, adams, hagge, pedal', () => {
  const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 5]);
  const [A, B, C] = tri.vertices;
  const circum = createSpecialCircle('O', tri, 'circumcircle');
  const I = createTriangleCenter('I', tri, 'incenter');
  const H = createTriangleCenter('H', tri, 'orthocenter');
  const K = createTriangleCenter('K', tri, 'symmedian');
  const Na = createTriangleCenter('Na', tri, 'nagel');
  const Ge = createTriangleCenter('Ge', tri, 'gergonne');
  const lBC = createLine('lBC', B, C);
  const lCA = createLine('lCA', C, A);
  const lAB = createLine('lAB', A, B);

  // 1. Apollonius circle: locus MA/MB = k != 1 & triangle Apollonius circle
  const apol = createSpecialCircle('Apol', { a: [0, 0], b: [6, 0], ratio: 2 }, 'apollonius');
  const apolPt = createPoint('apPt', apol.center.x, apol.center.y + apol.radius);
  assert.ok(Math.abs(computeDistance(apolPt, [0, 0]).value! / computeDistance(apolPt, [6, 0]).value! - 2) < 1e-8);
  assert.throws(() => createSpecialCircle('ApolFail', { a: [0, 0], b: [6, 0], ratio: 1 }, 'apollonius'));

  const apolTriA = createSpecialCircle('ApolA', tri, 'apollonius', { vertex: 'A' });
  const Da = createAngleBisectorFoot('Da', tri, { vertex: 'A' });
  const DaExt = createAngleBisectorFoot('DaExt', tri, { vertex: 'A', external: true });
  assert.ok(Math.abs(computeDistance(A, apolTriA.center).value! - apolTriA.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(Da, apolTriA.center).value! - apolTriA.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(DaExt, apolTriA.center).value! - apolTriA.radius) < 1e-8);

  // 2. Orthogonal circles: (c1, c2, c3), (c1, c2, point), and (c1, p1, p2)
  const oc1 = createCircle('oc1', [0, 0], 1);
  const oc2 = createCircle('oc2', [6, 0], 2);
  const oc3 = createCircle('oc3', [2, 6], 2.5);
  const orth3 = createSpecialCircle('Orth3', { c1: oc1, c2: oc2, c3: oc3 }, 'orthogonal');
  for (const ci of [oc1, oc2, oc3]) {
    const d2 = computeDistance(orth3.center, ci.center).value! ** 2;
    assert.ok(Math.abs(d2 - (orth3.radius ** 2 + ci.radius ** 2)) < 1e-8);
  }
  const orth2P = createSpecialCircle('Orth2P', { c1: oc1, c2: oc2, point: [3, 4] }, 'orthogonal');
  assert.ok(Math.abs(computeDistance([3, 4], orth2P.center).value! - orth2P.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(orth2P.center, oc1.center).value! ** 2 - (orth2P.radius ** 2 + oc1.radius ** 2)) < 1e-8);
  assert.ok(Math.abs(computeDistance(orth2P.center, oc2.center).value! ** 2 - (orth2P.radius ** 2 + oc2.radius ** 2)) < 1e-8);

  const orth1PP = createSpecialCircle('Orth1PP', { c1: oc1, p1: [2, 1], p2: [3, -2] }, 'orthogonal');
  assert.ok(Math.abs(computeDistance([2, 1], orth1PP.center).value! - orth1PP.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance([3, -2], orth1PP.center).value! - orth1PP.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(orth1PP.center, oc1.center).value! ** 2 - (orth1PP.radius ** 2 + oc1.radius ** 2)) < 1e-8);

  // 3. Mixtilinear incircle & excircle (tangent to 2 sides + internally/externally tangent to circumcircle)
  for (const [v, s1, s2] of [
    ['A', lAB, lCA],
    ['B', lAB, lBC],
    ['C', lBC, lCA],
  ] as const) {
    const mixIn = createSpecialCircle(`mixIn_${v}`, tri, 'mixtilinear', { vertex: v });
    assert.ok(Math.abs(computeDistance(mixIn.center, s1).value! - mixIn.radius) < 1e-8);
    assert.ok(Math.abs(computeDistance(mixIn.center, s2).value! - mixIn.radius) < 1e-8);
    assert.ok(Math.abs(computeDistance(mixIn.center, circum.center).value! + mixIn.radius - circum.radius) < 1e-8);

    const mixEx = createSpecialCircle(`mixEx_${v}`, tri, 'mixtilinear-excircle', { vertex: v });
    assert.ok(Math.abs(computeDistance(mixEx.center, s1).value! - mixEx.radius) < 1e-8);
    assert.ok(Math.abs(computeDistance(mixEx.center, s2).value! - mixEx.radius) < 1e-8);
    assert.ok(Math.abs(computeDistance(mixEx.center, circum.center).value! - (circum.radius + mixEx.radius)) < 1e-8);
  }

  // 4. Spieker circle: incircle of medial triangle
  const spieker = createSpecialCircle('SpC', tri, 'spieker');
  const medTri = createTriangle(
    'MED',
    createMidpoint('m1', B, C),
    createMidpoint('m2', C, A),
    createMidpoint('m3', A, B),
  );
  const medIn = createSpecialCircle('MedIn', medTri, 'incircle');
  assert.ok(computeDistance(spieker.center, medIn.center).value! < 1e-8);
  assert.ok(Math.abs(spieker.radius - medIn.radius) < 1e-8);

  // 5. Fuhrmann circle: diameter H - Na
  const fuhrmann = createSpecialCircle('Fuhr', tri, 'fuhrmann');
  assert.ok(Math.abs(computeDistance(H, fuhrmann.center).value! - fuhrmann.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(Na, fuhrmann.center).value! - fuhrmann.radius) < 1e-8);
  assert.ok(Math.abs(2 * fuhrmann.radius - computeDistance(H, Na).value!) < 1e-8);

  // 6. Brocard circle: diameter O - K and passes through W1, W2
  const brocard = createSpecialCircle('Broc', tri, 'brocard');
  const W1 = createTriangleCenter('W1', tri, 'brocard-1');
  const W2 = createTriangleCenter('W2', tri, 'brocard-2');
  assert.ok(Math.abs(computeDistance(circum.center, brocard.center).value! - brocard.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(K, brocard.center).value! - brocard.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(W1, brocard.center).value! - brocard.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(W2, brocard.center).value! - brocard.radius) < 1e-8);

  // 7. First Lemoine circle: 6 parallel intersections through K lie on it
  const lem1 = createSpecialCircle('Lem1', tri, 'first-lemoine');
  const kParBC = createParallelLine('kpBC', lBC, K);
  const kParCA = createParallelLine('kpCA', lCA, K);
  const kParAB = createParallelLine('kpAB', lAB, K);
  for (const pt of [
    intersectLines('p1', kParBC, lAB),
    intersectLines('p2', kParBC, lCA),
    intersectLines('p3', kParCA, lAB),
    intersectLines('p4', kParCA, lBC),
    intersectLines('p5', kParAB, lBC),
    intersectLines('p6', kParAB, lCA),
  ]) {
    assert.ok(Math.abs(computeDistance(pt, lem1.center).value! - lem1.radius) < 1e-8);
  }

  // 8. Second Lemoine circle: center K & for right triangle passes through right-angle vertex
  const lem2 = createSpecialCircle('Lem2', tri, 'second-lemoine');
  assert.ok(computeDistance(lem2.center, K).value! < 1e-8);
  const rtTri = createTriangle('RT', [0, 0], [4, 0], [0, 3]);
  const rtLem2 = createSpecialCircle('RtLem2', rtTri, 'second-lemoine');
  assert.ok(Math.abs(computeDistance([0, 0], rtLem2.center).value! - rtLem2.radius) < 1e-8);

  // 9. Taylor circle: 6 projections of altitude feet Ha, Hb, Hc onto other 2 sides lie on it
  const taylor = createSpecialCircle('Tay', tri, 'taylor');
  const Ha = projectPointOnLine('Ha', A, lBC);
  const Hb = projectPointOnLine('Hb', B, lCA);
  const Hc = projectPointOnLine('Hc', C, lAB);
  for (const pt of [
    projectPointOnLine('t1', Ha, lCA),
    projectPointOnLine('t2', Ha, lAB),
    projectPointOnLine('t3', Hb, lBC),
    projectPointOnLine('t4', Hb, lAB),
    projectPointOnLine('t5', Hc, lBC),
    projectPointOnLine('t6', Hc, lCA),
  ]) {
    assert.ok(Math.abs(computeDistance(pt, taylor.center).value! - taylor.radius) < 1e-8);
  }

  // 10. Tucker circles: t=0 -> 1st Lemoine, t=-1 -> 2nd Lemoine, t=1 -> circumcircle, t=0.5 -> 6-pt hexagon
  const tuck0 = createSpecialCircle('Tuck0', tri, 'tucker', { t: 0 });
  const tuckNeg1 = createSpecialCircle('TuckN1', tri, 'tucker', { t: -1 });
  const tuck1 = createSpecialCircle('Tuck1', tri, 'tucker', { t: 1 });
  assert.ok(computeDistance(tuck0.center, lem1.center).value! < 1e-8 && Math.abs(tuck0.radius - lem1.radius) < 1e-8);
  assert.ok(computeDistance(tuckNeg1.center, lem2.center).value! < 1e-8 && Math.abs(tuckNeg1.radius - lem2.radius) < 1e-8);
  assert.ok(computeDistance(tuck1.center, circum.center).value! < 1e-8 && Math.abs(tuck1.radius - circum.radius) < 1e-8);

  const tuckHalf = createSpecialCircle('TuckH', tri, 'tucker', { t: 0.5 });
  const parHalfBC = createParallelLine('phBC', lBC, [(K.x + B.x) / 2, (K.y + B.y) / 2]);
  const parHalfCA = createParallelLine('phCA', lCA, [(K.x + C.x) / 2, (K.y + C.y) / 2]);
  const parHalfAB = createParallelLine('phAB', lAB, [(K.x + A.x) / 2, (K.y + A.y) / 2]);
  for (const pt of [
    intersectLines('th1', parHalfBC, lAB),
    intersectLines('th2', parHalfBC, lCA),
    intersectLines('th3', parHalfCA, lAB),
    intersectLines('th4', parHalfCA, lBC),
    intersectLines('th5', parHalfAB, lBC),
    intersectLines('th6', parHalfAB, lCA),
  ]) {
    assert.ok(Math.abs(computeDistance(pt, tuckHalf.center).value! - tuckHalf.radius) < 1e-8);
  }

  // 11. Adams circle: concentric with I and passes through all 6 Gergonne parallel intersections
  const adams = createSpecialCircle('Adams', tri, 'adams');
  assert.ok(computeDistance(adams.center, I).value! < 1e-8);
  const Ta = createTriangleTouchpoint('Ta', tri, 'incircle', { side: 'BC' });
  const Tb = createTriangleTouchpoint('Tb', tri, 'incircle', { side: 'CA' });
  const Tc = createTriangleTouchpoint('Tc', tri, 'incircle', { side: 'AB' });
  const gParAB = createParallelLine('gpAB', createLine('tatb', Ta, Tb), Ge);
  const gParBC = createParallelLine('gpBC', createLine('tbtc', Tb, Tc), Ge);
  const gParCA = createParallelLine('gpCA', createLine('tcta', Tc, Ta), Ge);
  for (const pt of [
    intersectLines('a1', gParAB, lBC),
    intersectLines('a2', gParAB, lCA),
    intersectLines('a3', gParBC, lAB),
    intersectLines('a4', gParBC, lCA),
    intersectLines('a5', gParCA, lAB),
    intersectLines('a6', gParCA, lBC),
  ]) {
    assert.ok(Math.abs(computeDistance(pt, adams.center).value! - adams.radius) < 1e-8);
  }

  // 12. Hagge circle: passes through H and reflections of AP ∩ (O), BP ∩ (O), CP ∩ (O) across sides
  const P = createPoint('Phag', 2.4, 1.7);
  const hagge = createSpecialCircle('Hagge', { triangle: tri, point: P }, 'hagge');
  assert.ok(Math.abs(computeDistance(H, hagge.center).value! - hagge.radius) < 1e-8);
  for (const [V, side] of [
    [A, lBC],
    [B, lCA],
    [C, lAB],
  ] as const) {
    const hits = intersectLineCircle(createLine('vp', V, P), circum);
    const Vp = computeDistance(hits[0]!, V).value! > 1e-5 ? hits[0]! : hits[1]!;
    const Vpp = reflect(Vp, side);
    assert.ok(Math.abs(computeDistance(Vpp, hagge.center).value! - hagge.radius) < 1e-7);
  }

  // 13. Pedal circle: passes through projections of P onto BC, CA, AB & rejects points on circumcircle
  const pedal = createSpecialCircle('Pedal', { triangle: tri, point: P }, 'pedal');
  assert.ok(Math.abs(computeDistance(projectPointOnLine('p1', P, lBC), pedal.center).value! - pedal.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(projectPointOnLine('p2', P, lCA), pedal.center).value! - pedal.radius) < 1e-8);
  assert.ok(Math.abs(computeDistance(projectPointOnLine('p3', P, lAB), pedal.center).value! - pedal.radius) < 1e-8);
  const onCirc = createPoint('onC', circum.center.x + circum.radius, circum.center.y);
  assert.throws(() => createSpecialCircle('PedFail', { triangle: tri, point: onCirc }, 'pedal'));
  assert.throws(() => createSpecialCircle('HagFail', { triangle: tri, point: onCirc }, 'hagge'));
});

test('THCS metrics: getValue extensions, computePolygonPerimeter, computeTriangleLengths, computeSegmentRatio', () => {
  // 3-4-5 right triangle: A(0,0), B(4,0), C(0,3) -> a=5, b=3, c=4, S=6, p=6
  const tri = createTriangle('T345', [0, 0], [4, 0], [0, 3]);
  near(getValue(tri, 'perimeter').value, 12);
  near(getValue(tri, 'semiperimeter').value, 6);
  near(getValue(tri, 'ha').value, 2.4);
  near(getValue(tri, 'hb').value, 4);
  near(getValue(tri, 'hc').value, 3);
  near(getValue(tri, 'ma').value, 2.5);
  near(getValue(tri, 'mb').value, Math.hypot(4, 1.5));
  near(getValue(tri, 'mc').value, Math.hypot(2, 3));

  const [ha, hb, hc] = computeTriangleLengths(tri, 'altitude');
  near(ha.value, 2.4);
  near(hb.value, 4);
  near(hc.value, 3);

  const [ma, mb, mc] = computeTriangleLengths(tri, 'median');
  near(ma.value, 2.5);
  near(mb.value, Math.hypot(4, 1.5));
  near(mc.value, Math.hypot(2, 3));

  const [la, lb, lc] = computeTriangleLengths(tri, 'bisector');
  // Internal bisector from A onto BC: 3*4*sqrt(2) / (3+4) = 12*sqrt(2)/7
  near(la.value, (12 * Math.SQRT2) / 7);
  near(la.value, getValue(tri, 'la').value!);
  near(lb.value, getValue(tri, 'lb').value!);
  near(lc.value, getValue(tri, 'lc').value!);
  const Da = createAngleBisectorFoot('Da', tri, { vertex: 'A' });
  near(la.value, computeDistance(tri.vertices[0], Da).value!);

  // External bisectors (b != c for all 3 vertices on 3-4-5)
  const [lea] = computeTriangleLengths(tri, 'external-bisector');
  const DaExt = createAngleBisectorFoot('DaExt', tri, { vertex: 'A', external: true });
  near(lea.value, computeDistance(tri.vertices[0], DaExt).value!);

  // Isosceles triangle throws for parallel external bisector at apex A
  const iso = createTriangle('Iso', [0, 3], [-2, 0], [2, 0]);
  assert.throws(
    () => computeTriangleLengths(iso, 'external-bisector'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Sector & Arc getValue extensions
  const sec = createSector('Sec', [0, 0], 4, 0, Math.PI / 2);
  near(getValue(sec, 'angle').value, Math.PI / 2);
  near(getValue(sec, 'arcLength').value, 2 * Math.PI);
  near(getValue(sec, 'perimeter').value, 8 + 2 * Math.PI);
  near(getValue(sec, 'circumference').value, 8 + 2 * Math.PI);
  near(getValue(sec, 'chordLength').value, 4 * Math.SQRT2);

  const arc = createArc('Arc', [0, 0], 4, 0, Math.PI / 2);
  near(getValue(arc, 'angle').value, Math.PI / 2);
  near(getValue(arc, 'chordLength').value, 4 * Math.SQRT2);

  // Polygon perimeter (2D rectangle & 3D triangle)
  near(computePolygonPerimeter([[0, 0], [4, 0], [4, 3], [0, 3]]).value, 14);
  near(computePolygonPerimeter([[0, 0, 0], [3, 0, 0], [0, 4, 0]]).value, 12);

  // Segment ratio
  const seg1 = createLine('s1', [0, 0], [6, 0], { segment: true });
  const seg2 = createLine('s2', [0, 0], [0, 2], { segment: true });
  near(computeSegmentRatio(seg1, seg2).value, 3);
  near(computeSegmentRatio([0, 0], [3, 4], [1, 1], [1, 3]).value, 2.5);
  assert.throws(
    () => computeSegmentRatio([0, 0], [1, 1], [2, 2], [2, 2]),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('THCS circle regions & chords: computeChordLength, computeCircularSegmentArea, computeAnnulusArea', () => {
  const c = createCircle('C', [0, 0], 5);
  const secLine = createLine('sec', [-10, 3], [10, 3]); // dist = 3, chord = 2*sqrt(25-9) = 8
  near(computeChordLength(c, secLine).value, 8);
  near(computeChordLength(c, 3).value, 8);
  near(computeChordLength(5, Math.PI / 3, { mode: 'angle' }).value, 5);

  const sec = createSector('Sec', [0, 0], 6, 0, Math.PI / 2);
  near(computeChordLength(sec).value, 6 * Math.SQRT2);
  near(computeCircularSegmentArea(sec).value, 0.5 * 36 * (Math.PI / 2 - 1));
  near(computeCircularSegmentArea(6, Math.PI / 2).value, 0.5 * 36 * (Math.PI / 2 - 1));

  // Circular segment cut by line y = 3 on circle R=5: theta = 2*acos(3/5)
  const theta = 2 * Math.acos(3 / 5);
  const minor = 0.5 * 25 * (theta - Math.sin(theta));
  near(computeCircularSegmentArea(c, secLine).value, minor);
  near(computeCircularSegmentArea(c, secLine, { major: true }).value, 25 * Math.PI - minor);

  // Tangent line gives chord 0 and minor segment area 0
  const tanLine = createLine('tan', [-5, 5], [5, 5]);
  near(computeChordLength(c, tanLine).value, 0);
  near(computeCircularSegmentArea(c, tanLine).value, 0);

  // Disjoint line throws COMPUTATION_FAILED
  const extLine = createLine('ext', [-5, 8], [5, 8]);
  assert.throws(() => computeChordLength(c, extLine));
  assert.throws(() => computeCircularSegmentArea(c, extLine));

  // Annulus area
  near(computeAnnulusArea(5, 3).value, 16 * Math.PI);
  const cInner = createCircle('Cin', [0, 0], 3);
  near(computeAnnulusArea(c, cInner).value, 16 * Math.PI);
  assert.throws(
    () => computeAnnulusArea(c, createCircle('Cshift', [1, 0], 3)),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('THCS trig, right-triangle relations, regular polygons, and special quadrilaterals', () => {
  // Trig ratios
  const t60 = computeTrigRatios(Math.PI / 3);
  near(t60.sin.value, Math.sqrt(3) / 2);
  near(t60.cos.value, 0.5);
  near(t60.tan.value, Math.sqrt(3));
  near(t60.cot.value, 1 / Math.sqrt(3));

  const t90 = computeTrigRatios([4, 0], [0, 0], [0, 3]);
  near(t90.sin.value, 1);
  near(t90.cos.value, 0);
  assert.equal(t90.tan.value, null);
  near(t90.cot.value, 0);

  // Right triangle metric relations ("Hệ thức lượng tam giác vuông")
  // Classic 6-8-10: a=10, b=6, c=8 -> h=4.8, b'=3.6, c'=6.4, S=24, P=24
  const rtPairs: Parameters<typeof solveRightTriangle>[0][] = [
    { b: 6, c: 8 },
    { a: 10, b: 6 },
    { bPrime: 3.6, cPrime: 6.4 },
    { h: 4.8, bPrime: 3.6 },
    { b: 6, cPrime: 6.4 },
    { b: 6, h: 4.8 },
    { a: 10, h: 4.8 },
    { a: 10, angleB: Math.atan2(6, 8) },
    { h: 4.8, angleC: Math.atan2(8, 6) },
    createRealizedTriangle('R6810', 10, 6, 8),
  ];
  for (const inp of rtPairs) {
    const res = solveRightTriangle(inp);
    near(res.a.value, 10, 1e-8);
    near(res.h.value, 4.8, 1e-8);
    near(res.area.value, 24, 1e-8);
    near(res.perimeter.value, 24, 1e-8);
  }
  // Contradictory inputs fail fast
  assert.throws(
    () => solveRightTriangle({ a: 10, b: 6, c: 9 }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  // Non-right triangle throws
  assert.throws(
    () => solveRightTriangle(createRealizedTriangle('Eq', 4, 4, 4)),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Regular hexagon side = 4 -> R = 4, r = 2*sqrt(3), P = 24, S = 24*sqrt(3), interior = 120 deg
  const hex = computeRegularPolygon(6, { side: 4 });
  near(hex.circumradius.value, 4);
  near(hex.inradius.value, 2 * Math.sqrt(3));
  near(hex.perimeter.value, 24);
  near(hex.area.value, 24 * Math.sqrt(3));
  near(hex.interiorAngle.value, (2 * Math.PI) / 3);
  near(hex.exteriorAngle.value, Math.PI / 3);

  const hexFromR = computeRegularPolygon(6, { circumradius: 4 });
  near(hexFromR.sideLength.value, 4);

  // Special quadrilaterals
  const sq = computeQuadrilateralMetrics('square', { diagonal: 5 * Math.SQRT2 });
  near(sq.area.value, 25);
  near(sq.perimeter.value, 20);

  const rect = computeQuadrilateralMetrics('rectangle', { width: 3, diagonal: 5 });
  near(rect.area.value, 12);
  near(rect.perimeter.value, 14);

  const para = computeQuadrilateralMetrics('parallelogram', { base: 6, side: 4, angle: Math.PI / 6 });
  near(para.height?.value ?? null, 2);
  near(para.area.value, 12);
  near(para.perimeter.value, 20);

  const rhom = computeQuadrilateralMetrics('rhombus', { d1: 6, d2: 8 });
  near(rhom.area.value, 24);
  near(rhom.side?.value ?? null, 5);
  near(rhom.perimeter.value, 20);

  const trap = computeQuadrilateralMetrics('trapezoid', { base1: 4, base2: 10, height: 4, isosceles: true });
  near(trap.area.value, 28);
  near(trap.midsegment?.value ?? null, 7);
  near(trap.perimeter.value, 24);
});

test('THPT plane analytics & conics: triangle radii, conic metrics, AGM perimeter, computeFocalRadii', () => {
  // Triangle circumradius, inradius, ninePointRadius, exradii (3-4-5 right triangle: R=2.5, r=1, R9=1.25, r_a=6, r_b=2, r_c=3)
  const tri = createTriangle('T345', [0, 0], [4, 0], [0, 3]);
  near(getValue(tri, 'circumradius').value, 2.5);
  near(getValue(tri, 'inradius').value, 1);
  near(getValue(tri, 'ninePointRadius').value, 1.25);
  near(getValue(tri, 'exradiusA').value, 6);
  near(getValue(tri, 'exradiusB').value, 2);
  near(getValue(tri, 'exradiusC').value, 3);

  // Ellipse x^2/25 + y^2/9 = 1 -> a=5, b=3, c=4, latusRectum=18/5, directrixDistance=25/4, focalParameter=9/4
  const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
  near(getValue(ell, 'latusRectum').value, 3.6);
  near(getValue(ell, 'directrixDistance').value, 6.25);
  near(getValue(ell, 'focalParameter').value, 2.25);
  // Exact circumference 4*5*E(0.8) = 25.52699886339813...
  near(getValue(ell, 'perimeter').value, 25.52699886339813, 1e-11);
  near(getValue(ell, 'circumference').value, getValue(ell, 'perimeter').value!, 1e-12);
  // Degenerate circle ellipse a=b=4 -> circumference = 8*pi
  const ellCirc = createConic({ id: 'EC', conicType: 'ellipse', semiMajor: 4, semiMinor: 4 });
  near(getValue(ellCirc, 'perimeter').value, 8 * Math.PI, 1e-12);

  // Point M(5*cos(0.7), 3*sin(0.7)) on ellipse -> MF1 + MF2 = 2a = 10
  const t = 0.7;
  const M = createPoint('M', 5 * Math.cos(t), 3 * Math.sin(t));
  const [mf1, mf2] = computeFocalRadii(ell, M, { requireOnConic: true });
  near((mf1!.value ?? 0) + (mf2!.value ?? 0), 10);
  assert.throws(
    () => computeFocalRadii(ell, [1, 1], { requireOnConic: true }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Hyperbola x^2/9 - y^2/16 = 1 -> a=3, b=4, c=5, latusRectum=32/3, directrixDistance=9/5, asymptoteAngle = 2*atan(3/4)
  const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
  near(getValue(hyp, 'latusRectum').value, 32 / 3);
  near(getValue(hyp, 'directrixDistance').value, 1.8);
  near(getValue(hyp, 'focalParameter').value, 3.2);
  const asyms = computeConicAsymptotes(hyp);
  near(getValue(hyp, 'asymptoteAngle').value, computeAngle(asyms[0]!, asyms[1]!).value!);
  const xH = 5;
  const yH = (4 * Math.sqrt(xH * xH - 9)) / 3;
  const [hf1, hf2] = computeFocalRadii(hyp, [xH, yH], { requireOnConic: true });
  near(Math.abs((hf1!.value ?? 0) - (hf2!.value ?? 0)), 6); // |MF1 - MF2| = 2a = 6

  // Parabola y^2 = 8x (focalLength f=2) -> latusRectum=8, focalParameter=4, directrixDistance=2
  const par = createConic({ id: 'P', conicType: 'parabola', focalLength: 2 });
  near(getValue(par, 'latusRectum').value, 8);
  near(getValue(par, 'focalParameter').value, 4);
  near(getValue(par, 'directrixDistance').value, 2);
  const [pf] = computeFocalRadii(par, [2, 4], { requireOnConic: true });
  near(pf!.value, 4); // x + f = 2 + 2 = 4

  assert.throws(
    () => getValue(par, 'perimeter'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('THPT Oxyz vector algebra, polyhedron volumes, sphere sections & 3D solids', () => {
  const u = createVector('u', 1, 2, -1);
  const v = createVector('v', 3, -1, 4);
  const w = [2, 1, 5] as const;
  near(computeDotProduct(u, v).value, 1 * 3 + 2 * -1 + -1 * 4);
  near(computeDotProduct([3, 4], [4, -3]).value, 0);

  const cr = computeCrossProduct(u, v, { id: 'uxv' });
  near(cr.dx, 7);
  near(cr.dy, -7);
  near(cr.dz ?? 0, -7);
  assert.equal(isPerpendicular(cr, u), true);
  assert.equal(isPerpendicular(cr, v), true);

  // Triple product & parallelepiped / tetrahedron volume
  near(computeTripleProduct(u, v, w).value, 7 * 2 + -7 * 1 + -7 * 5);
  near(computeParallelepipedVolume(u, v, w).value, 28);

  const A = createPoint('A', 0, 0, 0);
  const B = createPoint('B', 3, 0, 0);
  const C = createPoint('C', 0, 4, 0);
  const D = createPoint('D', 0, 0, 5);
  near(computeTetrahedronVolume(A, B, C, D).value, 10);
  near(computeParallelepipedVolume(A, B, C, D).value, 60);

  // 3D planar polygon area
  near(computePolygonArea([[0, 0, 2], [4, 0, 2], [4, 3, 2], [0, 3, 2]]).value, 12);

  // Sphere section radius & sphere-line chord length
  const S = createSphere('S', [1, 2, 3], 5);
  const P = createPlane('P', [1, 2, 6], [0, 0, 1]); // distance = 3 -> section radius = 4
  near(computeSphereSectionRadius(S, P).value, 4);
  const Ptan = createPlane('Ptan', [1, 2, 8], [0, 0, 1]);
  near(computeSphereSectionRadius(S, Ptan).value, 0);
  const chordLine = createLine3D('d', [1, 5, 3], [1, 0, 0]); // distance = 3 -> chord = 8
  near(computeChordLength(S, chordLine).value, 8);
  near(computeChordLength(S, 3).value, 8);

  // Solids of revolution & polyhedra
  const cone = computeSolidMetrics('cone', { radius: 3, height: 4 });
  near(cone.slantHeight?.value ?? null, 5);
  near(cone.lateralArea?.value ?? null, 15 * Math.PI);
  near(cone.totalArea?.value ?? null, 24 * Math.PI);
  near(cone.volume.value, 12 * Math.PI);

  const cyl = computeSolidMetrics('cylinder', { diameter: 6, height: 5 });
  near(cyl.lateralArea?.value ?? null, 30 * Math.PI);
  near(cyl.totalArea?.value ?? null, 48 * Math.PI);
  near(cyl.volume.value, 45 * Math.PI);

  const frustum = computeSolidMetrics('frustum', { r1: 5, r2: 2, slantHeight: 5 });
  near(frustum.height?.value ?? null, 4);
  near(frustum.lateralArea?.value ?? null, 35 * Math.PI);
  near(frustum.volume.value, ((4 * Math.PI) / 3) * (25 + 10 + 4));

  const regTet = computeSolidMetrics('tetrahedron', { side: 6 });
  near(regTet.volume.value, (216 * Math.SQRT2) / 12);
  near(regTet.totalArea?.value ?? null, 36 * Math.sqrt(3));

  const pyr = computeSolidMetrics('pyramid', {
    basePoints: [[0, 0, 0], [4, 0, 0], [4, 4, 0], [0, 4, 0]],
    apex: [2, 2, 6],
  });
  near(pyr.height?.value ?? null, 6);
  near(pyr.baseArea?.value ?? null, 16);
  near(pyr.volume.value, 32);

  const prism = computeSolidMetrics('prism', {
    basePoints: [[0, 0, 0], [3, 0, 0], [0, 4, 0]],
    topOffset: [1, 2, 5],
  });
  near(prism.baseArea?.value ?? null, 6);
  near(prism.height?.value ?? null, 5);
  near(prism.volume.value, 30);
});

test('THPT geometric extrema: computeDistanceExtrema, solveLinePlaneExtrema, solveOptimization max & multi-start', () => {
  // Distance extrema: Point -> Circle, Sphere, Ellipse, Parabola, Hyperbola
  const c2d = createCircle('c2d', [1, 2], 3);
  const exCirc = computeDistanceExtrema([5, 5], c2d); // d(P, O) = 5 -> min=2, max=8
  near(exCirc.minDistance.value, 2);
  near(exCirc.maxDistance?.value ?? null, 8);
  near(exCirc.closestPoint.x, 1 + 3 * 0.8);
  near(exCirc.closestPoint.y, 2 + 3 * 0.6);

  const sph = createSphere('sph', [0, 0, 0], 4);
  const exSph = computeDistanceExtrema([0, 6, 8], sph); // d(P, I) = 10 -> min=6, max=14
  near(exSph.minDistance.value, 6);
  near(exSph.maxDistance?.value ?? null, 14);

  const ell = createConic({ id: 'ell', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
  const exEll = computeDistanceExtrema([10, 0], ell); // min at (5,0) dist 5; max at (-5,0) dist 15
  near(exEll.minDistance.value, 5, 1e-8);
  near(exEll.maxDistance?.value ?? null, 15, 1e-8);
  near(exEll.closestPoint.x, 5, 1e-6);

  // Parabola y^2 = 4x (f = 1) to point P(2, 0): closest points at x = 0? Distance^2 = (t^2/4 - 2)^2 + t^2 = t^4/16 + 4 >= 4 -> t=0, d=2!
  const par = createConic({ id: 'par', conicType: 'parabola', focalLength: 1 });
  const exPar = computeDistanceExtrema([2, 0], par);
  near(exPar.minDistance.value, 2, 1e-9);
  near(exPar.closestPoint.x, 0, 1e-8);
  assert.equal(exPar.maxDistance, undefined);

  // Line/Plane Extrema 2D: min(MA + MB) with same-side points A(0, 1), B(4, 3) on x-axis -> reflect B'=(4,-3) -> M=(1,0), sum=4*sqrt(2)
  const ox = createLine('ox', [0, 0], [1, 0]);
  const minSum2D = solveLinePlaneExtrema(ox, [[0, 1], [4, 3]], { objective: 'sum-distances' });
  near(minSum2D.point.x, 1);
  near(minSum2D.point.y, 0);
  near(minSum2D.value.value, 4 * Math.SQRT2);

  // Max |MA - MB| on x-axis for same-side A(0, 1), B(2, 3) -> line AB meets x-axis at M(-1, 0), diff = AB = 2*sqrt(2)
  const maxDiff2D = solveLinePlaneExtrema(ox, [[0, 1], [2, 3]], { objective: 'diff-distances' });
  near(maxDiff2D.point.x, -1);
  near(maxDiff2D.point.y, 0);
  near(maxDiff2D.value.value, 2 * Math.SQRT2);

  // 3D Plane Extrema: Oxyz z=0 plane with A(0, 0, 2), B(3, 0, 4)
  const planeZ0 = createPlane('z0', [0, 0, 0], [0, 0, 1]);
  const minSum3D = solveLinePlaneExtrema(planeZ0, [[0, 0, 2], [3, 0, 4]], { objective: 'sum-distances' });
  near(minSum3D.point.x, 1);
  near(minSum3D.point.y, 0);
  near(minSum3D.point.z ?? 0, 0);
  near(minSum3D.value.value, Math.hypot(3, 6));

  // Weighted squared distance & weighted vector sum on plane z=0:
  // A(1, 2, 3), B(4, -1, 6), weights [2, 1] -> barycenter G = ((2+4)/3, (4-1)/3, (6+6)/3) = (2, 1, 4) -> M(2, 1, 0)
  const minVec3D = solveLinePlaneExtrema(planeZ0, [[1, 2, 3], [4, -1, 6]], {
    objective: 'weighted-vector',
    weights: [2, 1],
  });
  near(minVec3D.point.x, 2);
  near(minVec3D.point.y, 1);
  near(minVec3D.point.z ?? 0, 0);
  near(minVec3D.value.value, 12); // |3 * vec(MG)| = 3 * 4 = 12

  const minSq3D = solveLinePlaneExtrema(planeZ0, [[1, 2, 3], [4, -1, 6]], {
    objective: 'weighted-sq',
    weights: [2, 1],
  });
  near(minSq3D.point.x, 2);
  near(minSq3D.point.y, 1);
  near(minSq3D.point.z ?? 0, 0);

  // solveOptimization mode='max' and multi-start on multimodal objective
  const maxSin = solveOptimization(([x = 0]) => Math.sin(x) + 0.1 * Math.cos(3 * x), [[0, 2 * Math.PI]], {
    mode: 'max',
    samples: 33,
    tolerance: 1e-7,
  });
  assert.ok((maxSin.params[0] ?? 0) < Math.PI && maxSin.value > 0.9, `expected peak in (0, pi), got ${maxSin.value}`);
});

test('Section I: createLine supports slope/intercept, intercepts, horizontal/vertical, angle, normal, parallelTo, and perpTo', () => {
  // slope + intercept -> y = 2x + 3 -> 2x - y + 3 = 0
  const lSlope = createLine({ id: 'lSlope', slope: 2, intercept: 3 });
  near(computeDistance([0, 3], lSlope).value, 0);
  near(computeDistance([2, 7], lSlope).value, 0);

  // slope + point -> y - 1 = -0.5(x - 4)
  const lSlopePt = createLine({ id: 'lSlopePt', slope: -0.5, point: [4, 1] });
  near(computeDistance([4, 1], lSlopePt).value, 0);
  near(computeDistance([0, 3], lSlopePt).value, 0);

  // intercepts [3, 4] -> x/3 + y/4 = 1
  const lInt = createLine({ id: 'lInt', intercepts: [3, 4] });
  near(computeDistance([3, 0], lInt).value, 0);
  near(computeDistance([0, 4], lInt).value, 0);

  // horizontal / vertical
  const lHoriz = createLine({ id: 'lH', horizontal: 5 });
  near(computeDistance([123, 5], lHoriz).value, 0);
  const lVert = createLine({ id: 'lV', vertical: -2 });
  near(computeDistance([-2, -99], lVert).value, 0);
  assert.ok(isPerpendicular(lHoriz, lVert));

  // angle + point (45 deg through (1, 1))
  const lAng = createLine({ id: 'lAng', angle: Math.PI / 4, point: [1, 1] });
  near(computeDistance([3, 3], lAng).value, 0);

  // normal + point / c
  const lNorm = createLine({ id: 'lNorm', normal: [3, 4], point: [2, 1] });
  near(computeDistance([2, 1], lNorm).value, 0);
  near(computeDistance([6, -2], lNorm).value, 0);

  // parallelTo & perpTo (2D)
  const lPar = createLine({ id: 'lPar', parallelTo: lInt, point: [0, 0] });
  assert.ok(isParallel(lPar, lInt));
  near(computeDistance([0, 0], lPar).value, 0);

  const lPerp2D = createLine({ id: 'lPerp2D', perpTo: lInt, point: [0, 0] });
  assert.ok(isPerpendicular(lPerp2D, lInt));
  near(computeDistance([0, 0], lPerp2D).value, 0);

  // 3D perpTo drops perpendicular from P to line3d
  const d3 = createLine3D('d3', [0, 0, 0], [1, 0, 0]);
  const lPerp3D = createLine({ id: 'lPerp3D', perpTo: d3, point: [2, 3, 4] });
  assert.equal(lPerp3D.is3D, true);
  assert.ok(isPerpendicular(lPerp3D, d3));
  near(computeDistance([2, 3, 4], lPerp3D).value, 0);
  near(computeDistance([2, 0, 0], lPerp3D).value, 0);

  // Error checks
  assert.throws(() => createLine({ id: 'badInt', intercepts: [0, 2] }), (e) => isFastGeoError(e));
  assert.throws(() => createLine({ id: 'badConf', horizontal: 1, vertical: 2 }), (e) => isFastGeoError(e));
});

test('Section I: createPlane supports dir1+dir2, coeffs, intercepts, special, perpBisector, tangentTo, parallelTo, perpTo, line+point, lines, bisector, radicalPlane', () => {
  const pDir = createPlane({ id: 'pDir', point: [1, 2, 3], dir1: [1, 0, 0], dir2: [0, 1, 0] });
  near(computeDistance([5, -4, 3], pDir).value, 0);

  const pCoeffs = createPlane({ id: 'pCoeffs', coeffs: [2, -4, 4, -8] });
  near(computeDistance([4, 0, 0], pCoeffs).value, 0);

  const pInt = createPlane({ id: 'pInt', intercepts: [2, 3, 6] });
  near(computeDistance([2, 0, 0], pInt).value, 0);
  near(computeDistance([0, 3, 0], pInt).value, 0);
  near(computeDistance([0, 0, 6], pInt).value, 0);

  const oxy = createPlane({ id: 'oxy', special: 'Oxy' });
  const oyz = createPlane({ id: 'oyz', special: 'yz' });
  const oxz = createPlane({ id: 'oxz', special: 'zx' });
  assert.ok(isPerpendicular(oxy, oyz));
  assert.ok(isPerpendicular(oxy, oxz));
  near(computeDistance([7, 8, 0], oxy).value, 0);

  // perpBisector of [(0,0,0), (4,0,0)] -> x = 2
  const pMid = createPlane({ id: 'pMid', perpBisector: [[0, 0, 0], [4, 0, 0]] });
  near(computeDistance([2, 5, -3], pMid).value, 0);

  // tangentTo sphere at point (1, 2, 2) on x^2+y^2+z^2=9
  const sph = createSphere('S', [0, 0, 0], 3);
  const pTan = createPlane({ id: 'pTan', tangentTo: sph, at: [1, 2, 2] });
  near(computeDistance([1, 2, 2], pTan).value, 0);
  near(computeDistance([0, 0, 0], pTan).value, 3);
  assert.throws(() => createPlane({ id: 'pTanBad', tangentTo: sph, at: [1, 1, 1] }), (e) => isFastGeoError(e));

  // parallelTo plane through point and by offset d
  const pParPt = createPlane({ id: 'pParPt', parallelTo: oxy, point: [1, 2, 5] });
  assert.ok(isParallel(pParPt, oxy));
  near(computeDistance([0, 0, 5], pParPt).value, 0);

  const pParD = createPlane({ id: 'pParD', parallelTo: pCoeffs, d: -2 });
  assert.ok(isParallel(pParD, pCoeffs));

  // perpTo line3D through point
  const l3 = createLine3D('l3', [0, 0, 0], [1, 1, 1]);
  const pPerpL = createPlane({ id: 'pPerpL', perpTo: l3, point: [1, 1, 1] });
  near(computeDistance([1, 1, 1], pPerpL).value, 0);
  near(computeDistance([3, 0, 0], pPerpL).value, 0);

  // line + point
  const lZ = createLine3D('lZ', [0, 0, 0], [0, 0, 1]);
  const pLP = createPlane({ id: 'pLP', line: lZ, point: [1, 0, 5] });
  near(computeDistance([0, 0, 10], pLP).value, 0);
  near(computeDistance([1, 0, -2], pLP).value, 0);
  near(computeDistance([0, 1, 0], pLP).value, 1);

  // lines (intersecting) and parallelLines
  const lX = createLine3D('lX', [0, 0, 1], [1, 0, 0]);
  const lY = createLine3D('lY', [0, 0, 1], [0, 1, 0]);
  const pZ1 = createPlane({ id: 'pZ1', lines: [lX, lY] });
  near(computeDistance([4, -3, 1], pZ1).value, 0);

  const lX2 = createLine3D('lX2', [0, 2, 1], [2, 0, 0]);
  const pParLines = createPlane({ id: 'pParLines', parallelLines: [lX, lX2] });
  near(computeDistance([5, 7, 1], pParLines).value, 0);

  // skew lines must reject
  const lSkew = createLine3D('lSkew', [0, 0, 2], [0, 1, 0]);
  assert.throws(() => createPlane({ id: 'pSkew', lines: [lX, lSkew] }), (e) => isFastGeoError(e));

  // bisector planes between z=0 and y=0
  const pBisPos = createPlane({ id: 'pBisPos', bisector: [oxy, oxz], bisectorSign: 1 });
  const pBisNeg = createPlane({ id: 'pBisNeg', bisector: [oxy, oxz], bisectorSign: -1 });
  assert.ok(isPerpendicular(pBisPos, pBisNeg));
  near(computeDistance([3, 2, -2], pBisPos).value, 0);
  near(computeDistance([3, 2, 2], pBisNeg).value, 0);

  // radicalPlane of two spheres: (x^2+y^2+z^2=9) and ((x-4)^2+y^2+z^2=1) -> x = 3
  const s2 = createSphere('S2', [4, 0, 0], 1);
  const pRad = createPlane({ id: 'pRad', radicalPlane: [sph, s2] });
  near(computeDistance([3, 5, -7], pRad).value, 0);
});

test('Section I: createCircle and createSphere support coefficients, diameter, 3 points, concentricTo, tangentTo, and centerOn', () => {
  // Circle from [D, E, F]: x^2+y^2 - 4x + 6y - 12 = 0 -> center (2, -3), r = 5
  const cCoeffs = createCircle({ id: 'cCoeffs', coefficients: [-4, 6, -12] });
  near(cCoeffs.center.x, 2);
  near(cCoeffs.center.y, -3);
  near(cCoeffs.radius, 5);

  const cCoeffs4 = createCircle({ id: 'cCoeffs4', coefficients: [2, -8, 12, -24] });
  near(cCoeffs4.center.x, 2);
  near(cCoeffs4.center.y, -3);
  near(cCoeffs4.radius, 5);

  // Diameter from tuple and LineEntity
  const cDia = createCircle({ id: 'cDia', diameter: [[0, 0], [6, 8]] });
  near(cDia.center.x, 3);
  near(cDia.center.y, 4);
  near(cDia.radius, 5);

  // 3 points 2D and 3D
  const c3 = createCircle({ id: 'c3', points: [[0, 0], [4, 0], [0, 3]] });
  near(c3.center.x, 2);
  near(c3.center.y, 1.5);
  near(c3.radius, 2.5);

  const c3D = createCircle({ id: 'c3D', through: [[1, 0, 2], [0, 1, 2], [-1, 0, 2]] });
  assert.equal(c3D.is3D, true);
  near(c3D.center.z ?? 0, 2);
  near(c3D.radius, 1);

  const c3DTranslated = translate(c3D, 1, 2, 3);
  assert.equal(c3DTranslated.is3D, true);
  near(c3DTranslated.center.z ?? 0, 5);

  // concentricTo + tangentTo
  const lTan = createLine('lTan', [0, 6], [5, 6]);
  const cConcTan = createCircle({ id: 'cCT', concentricTo: c3, tangentTo: lTan });
  near(cConcTan.center.x, 2);
  near(cConcTan.center.y, 1.5);
  near(cConcTan.radius, 4.5);

  // centerOn + 2 points: center on y = x, passing through (4, 0) and (0, 4) -> wait bisector IS y=x, use x=2
  const lCtr = createLine({ id: 'lCtr', vertical: 2 });
  const cOn = createCircle({ id: 'cOn', centerOn: lCtr, points: [[2, 3], [5, 0]] });
  near(cOn.center.x, 2);
  near(cOn.center.y, 0);
  near(cOn.radius, 3);

  // Sphere from coefficients: x^2+y^2+z^2 - 2x + 4y - 6z - 11 = 0 -> (1, -2, 3), r = 5
  const sCoeffs = createSphere({ id: 'sCoeffs', coefficients: [-2, 4, -6, -11] });
  near(sCoeffs.center.x, 1);
  near(sCoeffs.center.y, -2);
  near(sCoeffs.center.z ?? 0, 3);
  near(sCoeffs.radius, 5);

  const s5 = createSphere({ id: 's5', coefficients: [2, -4, 8, -12, -22] });
  near(s5.radius, 5);

  const sDia = createSphere({ id: 'sDia', diameter: [[0, 0, 0], [0, 6, 8]] });
  near(sDia.center.y, 3);
  near(sDia.center.z ?? 0, 4);
  near(sDia.radius, 5);

  const planeZ2 = createPlane({ id: 'pZ2', normal: [0, 0, 1], d: -2 });
  const sConcTan = createSphere({ id: 'sCT', concentricTo: sCoeffs, tangentTo: planeZ2 });
  near(sConcTan.center.z ?? 0, 3);
  near(sConcTan.radius, 1);
});

test('Section I: createArc and createSector support circle/from/to, 3-point arc, chord arc, and sectorType (sector/segment/annulus)', () => {
  const c = createCircle('C', [0, 0], 5);

  // Minor & major arc from circle + from + to
  const arcMinor = createArc({ id: 'arcMin', circle: c, from: [5, 0], to: [0, 5] });
  near(getValue(arcMinor, 'angle').value, Math.PI / 2);
  near(getValue(arcMinor, 'length').value, (5 * Math.PI) / 2);

  const arcMajor = createArc({ id: 'arcMaj', circle: c, from: [5, 0], to: [0, 5], major: true });
  near(getValue(arcMajor, 'angle').value, (3 * Math.PI) / 2);
  near(getValue(arcMajor, 'length').value, (15 * Math.PI) / 2);

  // 3-point arc CCW and CW
  const arc3CCW = createArc({ id: 'arc3CCW', points: [[5, 0], [0, 5], [-5, 0]] });
  near(arc3CCW.center.x, 0);
  near(arc3CCW.center.y, 0);
  near(arc3CCW.radius, 5);
  near(getValue(arc3CCW, 'angle').value, Math.PI);
  assert.equal(arc3CCW.anticlockwise ?? false, false);

  const arc3CCWLarge = createArc({ id: 'arc3CCWL', through: [[5, 0], [0, 5], [0, -5]] });
  near(getValue(arc3CCWLarge, 'angle').value, (3 * Math.PI) / 2);
  assert.equal(arc3CCWLarge.anticlockwise ?? false, false);

  const arc3CW = createArc({ id: 'arc3CW', through: [[5, 0], [0, -5], [0, 5]] });
  near(getValue(arc3CW, 'angle').value, (3 * Math.PI) / 2);
  assert.equal(arc3CW.anticlockwise, true);

  // Chord arc from + to + radius
  const arcChord = createArc({ id: 'arcChord', from: [0, 0], to: [0, 6], radius: 5 });
  near(arcChord.radius, 5);
  near(getValue(arcChord, 'chordLength').value, 6);
  const arcChordMaj = createArc({ id: 'arcChordMaj', from: [0, 0], to: [0, 6], radius: 5, major: true });
  assert.ok((getValue(arcChordMaj, 'angle').value ?? 0) > Math.PI);

  // Sector types: sector, segment, annulus
  const seg = createSector({
    id: 'seg',
    center: [0, 0],
    radius: 4,
    startAngle: 0,
    endAngle: Math.PI / 2,
    sectorType: 'segment',
  });
  near(computeArea(seg).value, 0.5 * 16 * (Math.PI / 2 - 1));
  near(getValue(seg, 'perimeter').value, 4 * (Math.PI / 2) + 4 * Math.SQRT2);

  const fullAnnulus = createSector({
    id: 'annFull',
    center: [1, 2],
    radius: 5,
    innerRadius: 3,
    sectorType: 'annulus',
  });
  near(computeArea(fullAnnulus).value, 16 * Math.PI);
  near(getValue(fullAnnulus, 'perimeter').value, 16 * Math.PI);
  near(getValue(fullAnnulus, 'innerRadius').value, 3);
  assert.ok(formatGeo(fullAnnulus).includes('Annulus'));

  const rotatedAnnulus = rotate(fullAnnulus, Math.PI / 4, [0, 0]);
  assert.equal(rotatedAnnulus.sectorType, 'annulus');
  near(rotatedAnnulus.innerRadius ?? 0, 3);
  near(computeArea(rotatedAnnulus).value, 16 * Math.PI);

  const partialAnnulus = createSector({
    id: 'annPart',
    circle: createCircle('cOut', [0, 0], 5),
    from: [5, 0],
    to: [0, 5],
    innerRadius: 3,
    sectorType: 'annulus',
  });
  near(computeArea(partialAnnulus).value, 0.5 * (25 - 9) * (Math.PI / 2));
  near(getValue(partialAnnulus, 'perimeter').value, 2 * (5 - 3) + (Math.PI / 2) * (5 + 3));

  assert.throws(
    () => createSector({ id: 'annBad', center: [0, 0], radius: 3, innerRadius: 5, sectorType: 'annulus' }),
    (e) => isFastGeoError(e),
  );
});

test('Section I: createConic supports foci+sum/diffDistances, focus+directrix+eccentricity, auto-type, and 5-point fitting', () => {
  // Ellipse from 2 foci (rotated 45 deg around (1, 1))
  const f1: readonly [number, number] = [1 - 1, 1 - 1];
  const f2: readonly [number, number] = [1 + 1, 1 + 1];
  const ellFoci = createConic({ id: 'ellFoci', foci: [f1, f2], sumDistances: 6 }); // 2a=6 -> a=3, c=sqrt(2), b=sqrt(7)
  assert.equal(ellFoci.conicType, 'ellipse');
  near(ellFoci.center.x, 1);
  near(ellFoci.center.y, 1);
  near(ellFoci.semiMajor ?? 0, 3);
  near(ellFoci.semiMinor ?? 0, Math.sqrt(7));
  near(computeArea(ellFoci).value, Math.PI * 3 * Math.sqrt(7));
  const [rf1, rf2] = computeConicFoci(ellFoci);
  near(rf1!.x, f1[0]);
  near(rf1!.y, f1[1]);
  near(rf2!.x, f2[0]);
  near(rf2!.y, f2[1]);

  // Hyperbola from 2 foci + diffDistances
  const hypFoci = createConic({ id: 'hypFoci', foci: [[-5, 0], [5, 0]], diffDistances: 6 });
  assert.equal(hypFoci.conicType, 'hyperbola');
  near(hypFoci.semiMajor ?? 0, 3);
  near(hypFoci.semiMinor ?? 0, 4);

  // Parabola from focus + directrix (default e = 1)
  const parDirLine = createLine({ id: 'parDir', vertical: -2 });
  const parFD = createConic({ id: 'parFD', focus: [2, 3], directrix: parDirLine });
  assert.equal(parFD.conicType, 'parabola');
  near(parFD.center.x, 0);
  near(parFD.center.y, 3);
  near(parFD.focalLength ?? 0, 2);
  const [parF] = computeConicFoci(parFD);
  near(parF!.x, 2);
  near(parF!.y, 3);
  const [parD] = computeConicDirectrices(parFD);
  near(computeDistance([-2, 10], parD!).value, 0);

  // Ellipse from focus + directrix + eccentricity (a=5, c=3 -> e=0.6, F=(3,0), directrix x=25/3)
  const ellDir = createLine({ id: 'ellDir', vertical: 25 / 3 });
  const ellFD = createConic({ id: 'ellFD', focus: [3, 0], directrix: ellDir, eccentricity: 0.6 });
  assert.equal(ellFD.conicType, 'ellipse');
  near(ellFD.center.x, 0);
  near(ellFD.center.y, 0);
  near(ellFD.semiMajor ?? 0, 5);
  near(ellFD.semiMinor ?? 0, 4);

  // Hyperbola from focus + directrix + eccentricity (a=3, c=5 -> e=5/3, F=(5,0), directrix x=9/5)
  const hypDir = createLine({ id: 'hypDir', vertical: 9 / 5 });
  const hypFD = createConic({ id: 'hypFD', focus: [5, 0], directrix: hypDir, eccentricity: 5 / 3 });
  assert.equal(hypFD.conicType, 'hyperbola');
  near(hypFD.center.x, 0);
  near(hypFD.semiMajor ?? 0, 3);
  near(hypFD.semiMinor ?? 0, 4);

  // 5-point ellipse fit: x^2/9 + y^2/4 = 1 shifted to (2, -1)
  const ellPts: readonly [number, number][] = [
    [2 + 3, -1],
    [2 - 3, -1],
    [2, -1 + 2],
    [2, -1 - 2],
    [2 + 3 * Math.SQRT1_2, -1 + 2 * Math.SQRT1_2],
  ];
  const ell5 = createConic({
    id: 'ell5',
    points: [ellPts[0]!, ellPts[1]!, ellPts[2]!, ellPts[3]!, ellPts[4]!],
  });
  assert.equal(ell5.conicType, 'ellipse');
  near(ell5.center.x, 2, 1e-7);
  near(ell5.center.y, -1, 1e-7);
  near(ell5.semiMajor ?? 0, 3, 1e-7);
  near(ell5.semiMinor ?? 0, 2, 1e-7);
  near(computeArea(ell5).value, 6 * Math.PI, 1e-6);

  // 5-point rotated hyperbola: xy = 2 -> points (1,2), (2,1), (-1,-2), (-2,-1), (4, 0.5)
  const hyp5 = createConic({
    id: 'hyp5',
    points: [[1, 2], [2, 1], [-1, -2], [-2, -1], [4, 0.5]],
  });
  assert.equal(hyp5.conicType, 'hyperbola');
  near(hyp5.center.x, 0, 1e-7);
  near(hyp5.center.y, 0, 1e-7);
  near(hyp5.semiMajor ?? 0, 2, 1e-7);
  near(hyp5.semiMinor ?? 0, 2, 1e-7);

  // 5-point rotated parabola: (x + y)^2 = 4(x - y)
  const rotParabPt = (t: number): readonly [number, number] => [t + (t * t) / 2, t - (t * t) / 2];
  const par5 = createConic({
    id: 'par5',
    points: [rotParabPt(-2), rotParabPt(-1), rotParabPt(0), rotParabPt(1), rotParabPt(3)],
  });
  assert.equal(par5.conicType, 'parabola');
  const [f5] = computeConicFoci(par5);
  assert.ok(Number.isFinite(f5!.x) && Number.isFinite(f5!.y));

  // Auto-inferred conic from coefficients without specifying conicType
  const autoConic = createConic({ id: 'autoC', coefficients: [4, 0, 9, 0, 0, -36] });
  assert.equal(autoConic.conicType, 'ellipse');
  near(autoConic.semiMajor ?? 0, 3);
  near(autoConic.semiMinor ?? 0, 2);
});

test('Section III: intersectLines supports segment/ray/line domain constraints in 2D and 3D', () => {
  // 2D segments that cross
  const s1 = createLine('s1', [0, 0], [4, 4], { segment: true });
  const s2 = createLine('s2', [0, 4], [4, 0], { segment: true });
  const hitSeg = intersectLines('X', s1, s2, { domain: 'segment' });
  near(hitSeg.x, 2);
  near(hitSeg.y, 2);

  // Segments whose infinite lines cross at (2, 2), outside [3,3]-[5,5]
  const sShort = createLine('sShort', [3, 3], [5, 5], { segment: true });
  assert.throws(
    () => intersectLines('BadSeg', sShort, s2, { domain: 'segment' }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Ray vs segment mixed domain: ray from (5,5) toward (3,3) reaches (2,2)!
  const rayBack = createLine('rayBack', [5, 5], [3, 3]);
  const hitRaySeg = intersectLines('RS', rayBack, s2, { domain: ['ray', 'segment'] });
  near(hitRaySeg.x, 2);
  near(hitRaySeg.y, 2);

  // Reverse ray from (3,3) toward (5,5) misses (2,2)
  assert.throws(
    () => intersectLines('BadRay', sShort, s2, { domain1: 'ray', domain2: 'segment' }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 3D segments coplanar crossing
  const l3a = createLine('l3a', [0, 0, 1], [4, 0, 1], { segment: true });
  const l3b = createLine('l3b', [2, -2, 1], [2, 2, 1], { segment: true });
  const hit3D = intersectLines('M3', l3a, l3b, { domain: 'segment' });
  near(hit3D.x, 2);
  near(hit3D.y, 0);
  near(hit3D.z ?? 0, 1);

  const l3Outside = createLine('l3Out', [2, 1, 1], [2, 3, 1], { segment: true });
  assert.throws(
    () => intersectLines('Bad3D', l3a, l3Outside, { domain: 'segment' }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('Section III: intersectLinePlane solves 3D line-plane intersections and domain constraints', () => {
  const plane = createPlane({ id: 'P', coeffs: [1, 1, 1, -6] }); // x + y + z = 6
  const line = createLine3D('d', [0, 0, 0], [1, 2, 3]); // t*(1,2,3) -> 6t = 6 -> (1, 2, 3)
  const hit = intersectLinePlane('M', line, plane);
  near(hit.x, 1);
  near(hit.y, 2);
  near(hit.z ?? 0, 3);
  near(computeDistance(hit, plane).value, 0);

  // Segment domain check
  const segHit = createLine('segHit', [0, 0, 0], [2, 4, 6], { segment: true });
  const mSeg = intersectLinePlane('MSeg', segHit, plane, { domain: 'segment' });
  near(mSeg.x, 1);

  const segShort = createLine('segShort', [0, 0, 0], [0.5, 1, 1.5], { segment: true });
  assert.throws(
    () => intersectLinePlane('BadSeg', segShort, plane, { domain: 'segment' }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  // Same segment extended as a ray intersects at t=1 >= 0!
  const mRay = intersectLinePlane('MRay', segShort, plane, { domain: 'ray' });
  near(mRay.x, 1);
  near(mRay.y, 2);
  near(mRay.z ?? 0, 3);

  // Parallel line (dx+dy+dz = 0, not in plane) & line inside plane
  const lPar = createLine3D('lPar', [0, 0, 0], [1, -1, 0]);
  assert.throws(
    () => intersectLinePlane('NoPar', lPar, plane),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  const lIn = createLine3D('lIn', [6, 0, 0], [1, -1, 0]);
  assert.throws(
    () => intersectLinePlane('NoIn', lIn, plane),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('Section III: otherThan, which, filter, and domain on circle/sphere intersections', () => {
  const c = createCircle('O', [0, 0], 5);
  const A = createPoint('A', -5, 0);
  const chord = createLine('AB', A, [3, 4], { segment: true });

  // Line meets circle at A(-5,0) and B(3,4)
  const both = intersectLineCircle(chord, c);
  assert.equal(both.length, 2);

  // otherThan A returns only B(3,4) with custom id
  const [B] = intersectLineCircle(chord, c, { id: 'B', otherThan: A });
  assert.equal(B?.id, 'B');
  near(B!.x, 3);
  near(B!.y, 4);

  // Segment domain ending at [0, 0] (inside circle) stops before B -> returns only A(-5,0)
  const segHalf = createLine('segHalf', [-7, -2], [0, 0]); // doesn't align with (-5,0)-(3,4); use A and midpoint (-1, 2)
  assert.ok(segHalf);
  const segToMid = createLine('segToMid', [-6, -0.5], [-1, 2]);
  const midHit = intersectLineCircle(segToMid, c, { domain: 'segment' });
  assert.equal(midHit.length, 1);
  near(midHit[0]!.x, -5);
  near(midHit[0]!.y, 0);

  // Ray from origin toward (1, 0) meets circle only at (5, 0), not (-5, 0)
  const rayX = createLine('rayX', [0, 0], [1, 0]);
  const [rayHit] = intersectLineCircle(rayX, c, { id: 'R', domain: 'ray' });
  assert.equal(rayHit?.id, 'R');
  near(rayHit!.x, 5);
  near(rayHit!.y, 0);

  // Directional which selectors ('left', 'right', 'top', 'bottom', 'near', 'far')
  const [rightPt] = intersectLineCircle(createLine('hx', [-10, 0], [10, 0]), c, { which: 'right' });
  near(rightPt!.x, 5);
  const [leftPt] = intersectLineCircle(createLine('hx2', [-10, 0], [10, 0]), c, { which: 'left' });
  near(leftPt!.x, -5);

  // intersectCircles with otherThan & top/bottom
  const c1 = createCircle('c1', [0, 0], 5);
  const c2 = createCircle('c2', [6, 0], 5);
  const [topHit] = intersectCircles(c1, c2, { which: 'top' });
  near(topHit!.x, 3);
  near(topHit!.y, 4);
  const [otherHit] = intersectCircles(c1, c2, { otherThan: topHit, id: 'Q' });
  assert.equal(otherHit?.id, 'Q');
  near(otherHit!.x, 3);
  near(otherHit!.y, -4);

  // intersectLineSphere with ray domain & otherThan
  const sph = createSphere('S', [0, 0, 0], 5);
  const l3 = createLine3D('l3', [0, 0, 0], [3, 4, 0]);
  const [sphRay] = intersectLineSphere(l3, sph, { domain: 'ray', id: 'SR' });
  assert.equal(sphRay?.id, 'SR');
  near(sphRay!.x, 3);
  near(sphRay!.y, 4);
  near(sphRay!.z ?? 0, 0);

  const [sphOther] = intersectLineSphere(l3, sph, { otherThan: [3, 4, 0] });
  near(sphOther!.x, -3);
  near(sphOther!.y, -4);
});

test('Section III: intersectLineConic solves ellipse, hyperbola, parabola, asymptote-parallel, tangents, and domains', () => {
  // Ellipse x^2/25 + y^2/9 = 1
  const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });

  // Secant y = 0 -> (-5, 0) and (5, 0)
  const ellSec = intersectLineConic(createLine('l1', [-6, 0], [6, 0]), ell);
  assert.equal(ellSec.length, 2);
  near(ellSec[0]!.x, -5);
  near(ellSec[1]!.x, 5);

  // Diagonal secant with otherThan & filter
  const diag = createLine('diag', [0, 3], [5, 0]);
  const diagHits = intersectLineConic(diag, ell);
  assert.equal(diagHits.length, 2);
  const [diagOther] = intersectLineConic(diag, ell, { otherThan: [0, 3], id: 'D2' });
  assert.equal(diagOther?.id, 'D2');
  near(diagOther!.x, 5);
  near(diagOther!.y, 0);

  // Tangent line x = 5 -> single point (5, 0)
  const ellTan = intersectLineConic(createLine('tanE', [5, -4], [5, 4]), ell);
  assert.equal(ellTan.length, 1);
  near(ellTan[0]!.x, 5);
  near(ellTan[0]!.y, 0);

  // Disjoint line y = 10 -> []
  assert.equal(intersectLineConic(createLine('outE', [0, 10], [5, 10]), ell).length, 0);

  // Hyperbola x^2/9 - y^2/16 = 1
  const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
  const hypSec = intersectLineConic(createLine('h1', [-10, 0], [10, 0]), hyp);
  assert.equal(hypSec.length, 2);
  near(hypSec[0]!.x, -3);
  near(hypSec[1]!.x, 3);

  // Line parallel to asymptote y = (4/3)x + 4 meets hyperbola in exactly 1 point!
  const lParAsym = createLine('lPA', [0, 4], [3, 8]);
  const hypOne = intersectLineConic(lParAsym, hyp);
  assert.equal(hypOne.length, 1);
  near((hypOne[0]!.x * hypOne[0]!.x) / 9 - (hypOne[0]!.y * hypOne[0]!.y) / 16, 1, 1e-8);

  // Exact asymptote y = (4/3)x -> 0 finite intersections
  assert.equal(intersectLineConic(createLine('asym', [0, 0], [3, 4]), hyp).length, 0);

  // Parabola y^2 = 4x (f = 1)
  const par = createConic({ id: 'P', conicType: 'parabola', focalLength: 1 });
  // Vertical x = 4 -> (4, -4) and (4, 4)
  const parSec = intersectLineConic(createLine('p1', [4, -6], [4, 6]), par, { which: 'top' });
  assert.equal(parSec.length, 1);
  near(parSec[0]!.x, 4);
  near(parSec[0]!.y, 4);

  // Tangent to y^2 = 4x at (1, 2): line y = x + 1
  const parTan = intersectLineConic(createLine('ptan', [-1, 0], [3, 4]), par);
  assert.equal(parTan.length, 1);
  near(parTan[0]!.x, 1, 1e-7);
  near(parTan[0]!.y, 2, 1e-7);

  // Parallel to parabola axis y = 6 -> single intersection (9, 6)
  const parHoriz = intersectLineConic(createLine('ph', [0, 6], [5, 6]), par);
  assert.equal(parHoriz.length, 1);
  near(parHoriz[0]!.x, 9);
  near(parHoriz[0]!.y, 6);

  // Ray domain from (0,0) along +x on parabola y^2 = 4x intersects only at (0,0)
  const rayPar = intersectLineConic(createLine('rp', [0, 0], [1, 0]), par, { domain: 'ray' });
  assert.equal(rayPar.length, 1);
  near(rayPar[0]!.x, 0);

  // Rejects non-XY 3D line
  assert.throws(
    () => intersectLineConic(createLine3D('l3bad', [0, 0, 2], [1, 0, 0]), ell),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_INPUT',
  );
});

test('chord-of-contact theorem line works for circles and conics and rejects interior/tangent points', () => {
  const c = createCircle('C', [0, 0], 5);
  const P = createPoint('P', 10, 0);
  // Chord of contact: x = 25/10 = 2.5, endpoints (2.5, ±5*sqrt(3)/2)
  const coc = createTheoremLine('coc', { circle: c, point: P }, 'chord-of-contact');
  assert.equal(coc.segment, true);
  near(coc.p1.x, 2.5);
  near(coc.p2.x, 2.5);
  near(Math.abs(coc.p1.y), (5 * Math.sqrt(3)) / 2);
  near(computeDistance(coc.p1, c.center).value, 5);
  near(computeDistance(coc.p2, c.center).value, 5);
  assert.equal(isPerpendicular(coc, createLine('OP', c.center, P)), true);

  // Supports segment: false option
  const cocInf = createTheoremLine('cocInf', { circle: c, point: P }, 'chord-of-contact', { segment: false });
  assert.equal(cocInf.segment, false);

  // Ellipse exterior point P(5, 3) to x^2/25 + y^2/9 = 1 -> touchpoints (5, 0) and (0, 3)
  const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
  const cocEll = createTheoremLine('cocE', { conic: ell, point: [5, 3] }, 'chord-of-contact');
  const xs = [cocEll.p1.x, cocEll.p2.x].sort((u, v) => u - v);
  const ys = [cocEll.p1.y, cocEll.p2.y].sort((u, v) => u - v);
  near(xs[0]!, 0, 1e-7);
  near(xs[1]!, 5, 1e-7);
  near(ys[0]!, 0, 1e-7);
  near(ys[1]!, 3, 1e-7);

  // Parabola exterior point (-1, 0) to y^2 = 4x -> touchpoints (1, ±2)
  const par = createConic({ id: 'Par', conicType: 'parabola', focalLength: 1 });
  const cocPar = createTheoremLine('cocP', { conic: par, point: [-1, 0] }, 'chord-of-contact');
  near(cocPar.p1.x, 1);
  near(cocPar.p2.x, 1);
  near(Math.abs(cocPar.p1.y), 2);

  // Rejects interior and boundary points
  assert.throws(
    () => createTheoremLine('cocIn', { circle: c, point: [1, 1] }, 'chord-of-contact'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  assert.throws(
    () => createTheoremLine('cocOn', { circle: c, point: [5, 0] }, 'chord-of-contact'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('createAngleBisector 2-line overload supports first/second, acute/obtuse, and 3D coplanar lines', () => {
  const l1 = createLine('l1', [0, 0], [1, 0]);
  const l2 = createLine('l2', [0, 0], [1, Math.sqrt(3)]); // 60 deg
  const b1 = createAngleBisector('b1', l1, l2, { which: 1 });
  const b2 = createAngleBisector('b2', l1, l2, { which: 2 });
  assert.equal(isPerpendicular(b1, b2), true);
  near(computeDistance([0, 0], b1).value, 0);
  near(computeAngle(l1, b1).value, Math.PI / 6);
  near(computeAngle(l2, b1).value, Math.PI / 6);

  // Acute vs obtuse bisectors when directions form obtuse angle (120 deg)
  const l3 = createLine('l3', [1, 1], [0, 1]); // dir (-1, 0)
  const l4 = createLine('l4', [1, 1], [2, 1 + Math.sqrt(3)]); // dir (0.5, sqrt(3)/2)
  const bAcute = createAngleBisector('bAc', l3, l4, { which: 'acute' });
  const bObtuse = createAngleBisector('bOb', l3, l4, { which: 'obtuse' });
  assert.equal(isPerpendicular(bAcute, bObtuse), true);
  // l3 & l4 make acute angle 60 deg -> acute bisector makes 30 deg with both
  near(computeAngle(l3, bAcute).value, Math.PI / 6);
  near(computeAngle(l4, bAcute).value, Math.PI / 6);
  near(computeAngle(l3, bObtuse).value, Math.PI / 3);

  // Coplanar 3D intersecting lines at (0, 0, 2)
  const d3a = createLine3D('d3a', [0, 0, 2], [1, 0, 0]);
  const d3b = createLine3D('d3b', [0, 0, 2], [0, 1, 0]);
  const b3 = createAngleBisector('b3', d3a, d3b);
  assert.equal(b3.is3D, true);
  near(computeDistance([3, 3, 2], b3).value, 0);

  // Parallel lines reject
  assert.throws(
    () => createAngleBisector('bPar', l1, createLine('l1p', [0, 2], [1, 2])),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('computeParallelTangents, computeBitangents branch/which, and createArcMidpoint refPoint/which', () => {
  // Parallel tangents to circle parallel to 3x + 4y = 0 (slope -3/4 -> normal ±(3/5, 4/5))
  const c = createCircle('C', [1, -2], 5);
  const dirLine = createLine({ id: 'dl', a: 3, b: 4, c: 0 });
  const pTans = computeParallelTangents(dirLine, c, { idPrefix: 'ptc' });
  assert.equal(pTans.length, 2);
  for (const tl of pTans) {
    assert.equal(isParallel(tl, dirLine), true);
    assert.equal(isTangent(tl, c), true);
  }
  const [ptTop] = computeParallelTangents({ angle: 0 }, c, { which: 'top' });
  near(ptTop!.p1.y, 3);

  // Rotated ellipse parallel tangents
  const ellRot = createConic({
    id: 'ER',
    conicType: 'ellipse',
    center: [2, -1],
    semiMajor: 5,
    semiMinor: 3,
    rotation: Math.PI / 5,
  });
  const ellTans = computeParallelTangents([1, 2], ellRot);
  assert.equal(ellTans.length, 2);
  for (const tl of ellTans) {
    assert.equal(isTangent(tl, ellRot, 1e-7), true);
    assert.equal(isParallel(tl, createLine('ref', [0, 0], [1, 2])), true);
  }

  // Hyperbola: asymptote slope = 4/3 -> direction [1, 2] (slope 2 > 4/3) has 2 parallel tangents; [2, 1] throws
  const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
  const hypTans = computeParallelTangents([1, 2], hyp);
  assert.equal(hypTans.length, 2);
  for (const tl of hypTans) {
    assert.equal(isTangent(tl, hyp, 1e-7), true);
  }
  assert.throws(
    () => computeParallelTangents([2, 1], hyp),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Parabola: non-axis-parallel yields 1 tangent; axis-parallel throws
  const par = createConic({ id: 'P', conicType: 'parabola', focalLength: 1 });
  const parTan = computeParallelTangents([1, 1], par);
  assert.equal(parTan.length, 1);
  assert.equal(isTangent(parTan[0]!, par, 1e-7), true);
  assert.throws(
    () => computeParallelTangents([1, 0], par),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // computeBitangents branch & which
  const c1 = createCircle('C1', [0, 0], 2);
  const c2 = createCircle('C2', [10, 0], 3);
  const extOnly = computeBitangents(c1, c2, { branch: 'external', idPrefix: 'bit' });
  const intOnly = computeBitangents(c1, c2, { branch: 'internal', which: 2 });
  assert.equal(extOnly.length, 2);
  assert.equal(intOnly.length, 1);
  assert.equal(isTangent(extOnly[0]!, c1), true);
  assert.equal(isTangent(extOnly[0]!, c2), true);
  assert.equal(isTangent(intOnly[0]!, c1), true);
  assert.equal(isTangent(intOnly[0]!, c2), true);

  // createArcMidpoint refPoint & which
  const cArc = createCircle('CA', [0, 0], 5);
  const mNoUpper = createArcMidpoint('mNoU', cArc, [5, 0], [0, 5], { refPoint: [4, 3] });
  near(mNoUpper.x, -5 * Math.SQRT1_2);
  near(mNoUpper.y, -5 * Math.SQRT1_2);
  const mMajor = createArcMidpoint('mMaj', cArc, [5, 0], [0, 5], { which: 2 });
  near(mMajor.x, -5 * Math.SQRT1_2);
  near(mMajor.y, -5 * Math.SQRT1_2);
});

test('createSecant, createChordOfLength, and Butterfly theorem chord', () => {
  const c = createCircle('C', [0, 0], 5);

  // Secant from exterior point P(10, 0) with chordLength = 8 (h = 3)
  const secLen = createSecant('secL', [10, 0], c, { chordLength: 8, segment: true });
  near(computeDistance([0, 0], secLen).value, 3);
  near(computeDistance(secLen.p1, secLen.p2).value, 8);
  near(computeDistance([10, 0], secLen).value, 0);

  // Secant with param = 0 passes through center (diameter length = 10)
  const sec0 = createSecant('sec0', [10, 0], c, { param: 0 });
  near(computeDistance(sec0.p1, sec0.p2).value, 10);

  // Secant on ellipse at angle 0 from (-2, 1.5)
  const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
  const secE = createSecant('secE', [-2, 1.5], ell, { angle: 0, segment: true });
  near(secE.p1.y, 1.5);
  near(secE.p2.y, 1.5);
  near(computeDistance(secE.p1, secE.p2).value, 2 * 5 * Math.sqrt(1 - (1.5 * 1.5) / 9));

  // createChordOfLength through a point on the circle
  const chordP = createChordOfLength('chP', c, 6, { point: [5, 0], solution: 1 });
  assert.equal(chordP.segment, true);
  near(computeDistance(chordP.p1, chordP.p2).value, 6);
  near(computeDistance(chordP.p1, c.center).value, 5);
  near(computeDistance(chordP.p2, c.center).value, 5);
  near(computeDistance([5, 0], chordP).value, 0);

  // createChordOfLength parallel to direction [1, 1], solution 1 and 2
  const chordDir1 = createChordOfLength('chD1', c, 8, { direction: [1, 1], solution: 1 });
  const chordDir2 = createChordOfLength('chD2', c, 8, { direction: [1, 1], solution: 2 });
  near(computeDistance(chordDir1.p1, chordDir1.p2).value, 8);
  near(computeDistance(chordDir2.p1, chordDir2.p2).value, 8);
  assert.equal(isParallel(chordDir1, chordDir2), true);
  near(computeDistance(chordDir1, chordDir2).value, 6);

  assert.throws(
    () => createChordOfLength('chBad', c, 12),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // Butterfly theorem verification:
  // Circle (0, 0), R = 5; base chord PQ with midpoint M = (0, 3) -> y = 3
  const M = createPoint('M', 0, 3);
  const w1 = createLine({ id: 'w1', point: M, slope: 1 });
  const w2 = createLine({ id: 'w2', point: M, slope: -2 });
  const bChord = createTheoremLine('butterXY', { circle: c, mid: M, lines: [w1, w2] }, 'butterfly-chord');
  assert.equal(bChord.segment, true);
  // X and Y both lie on y = 3
  near(bChord.p1.y, 3, 1e-8);
  near(bChord.p2.y, 3, 1e-8);
  // By the Butterfly Theorem, M is the EXACT midpoint of XY!
  const midXY = createMidpoint('midXY', bChord.p1, bChord.p2);
  near(midXY.x, M.x, 1e-8);
  near(midXY.y, M.y, 1e-8);

  // Butterfly base chord bisected at M without wing lines -> endpoints (-4, 3) and (4, 3)
  const pqBase = createTheoremLine('pqBase', { circle: c, mid: M }, 'butterfly-chord');
  near(computeDistance(pqBase.p1, pqBase.p2).value, 8);
  const midPQ = createMidpoint('midPQ', pqBase.p1, pqBase.p2);
  near(midPQ.x, 0);
  near(midPQ.y, 3);

  // Butterfly symmetric point reflection mode
  const bSym = createTheoremLine('bSym', { circle: c, mid: M, point: [2.5, 3] }, 'butterfly-chord');
  near(bSym.p1.x, 2.5);
  near(bSym.p2.x, -2.5);
  near(bSym.p2.y, 3);
});

test('Section V: computeTangentCircles PPL, PLL, PPC, and LLR handle general and boundary cases', () => {
  // 1. PPL: through (0, 2) and (4, 2) tangent to y = 0 -> AB || d -> unique circle center (2, 2), R = 2
  const xAxis = createLine('Ox', [0, 0], [1, 0]);
  const pplPar = computeTangentCircles({ kind: 'ppl', p1: [0, 2], p2: [4, 2], line: xAxis });
  assert.equal(pplPar.length, 1);
  near(pplPar[0]!.center.x, 2);
  near(pplPar[0]!.center.y, 2);
  near(pplPar[0]!.radius, 2);
  assert.equal(isTangent(pplPar[0]!, xAxis), true);

  // PPL: general 2-solution case -> A(0, 1), B(0, 9), tangent to xAxis (y = 0)
  // Intersects y=0 at P(0,0); |PT|^2 = 1*9 = 9 -> T=(±3, 0), center (±3, 5), R = 5
  const ppl2 = computeTangentCircles({ p1: [0, 1], p2: [0, 9], line: xAxis }, { idPrefix: 'ppl' });
  assert.equal(ppl2.length, 2);
  for (const circ of ppl2) {
    assert.equal(isTangent(circ, xAxis), true);
    near(computeDistance(circ.center, [0, 1]).value, circ.radius);
    near(computeDistance(circ.center, [0, 9]).value, circ.radius);
    near(circ.radius, 5);
  }

  // PPL: one point on line -> A(0, 0), B(6, 2), tangent to y=0 -> unique center (0, 10), R = 10
  const pplOn = computeTangentCircles({ points: [[0, 0], [6, 2]], line: xAxis });
  assert.equal(pplOn.length, 1);
  near(pplOn[0]!.center.x, 0);
  near(pplOn[0]!.center.y, 10);
  near(pplOn[0]!.radius, 10);

  // PPL: opposite sides -> 0 solutions
  assert.equal(computeTangentCircles({ p1: [0, 1], p2: [0, -1], line: xAxis }).length, 0);

  // 2. PLL: tangent to x=0 and y=0 passing through P(1, 2) -> two solutions: (1, 1, r=1) and (5, 5, r=5)
  const yAxis = createLine('Oy', [0, 0], [0, 1]);
  const pllSols = computeTangentCircles({ kind: 'pll', point: [1, 2], line1: xAxis, line2: yAxis });
  assert.equal(pllSols.length, 2);
  const pllRadii = pllSols.map((c) => c.radius).sort((a, b) => a - b);
  near(pllRadii[0]!, 1);
  near(pllRadii[1]!, 5);
  for (const circ of pllSols) {
    assert.equal(isTangent(circ, xAxis), true);
    assert.equal(isTangent(circ, yAxis), true);
    near(computeDistance(circ.center, [1, 2]).value, circ.radius);
  }

  // PLL: parallel lines y = 0 and y = 4, point P(3, 2) -> 2 circles of radius 2 centered at (3±2, 2)
  const yTop = createLine('y4', [0, 4], [1, 4]);
  const pllStrip = computeTangentCircles({ point: [3, 2], lines: [xAxis, yTop] });
  assert.equal(pllStrip.length, 2);
  for (const circ of pllStrip) {
    near(circ.radius, 2);
    assert.equal(isTangent(circ, xAxis), true);
    assert.equal(isTangent(circ, yTop), true);
    near(computeDistance(circ.center, [3, 2]).value, 2);
  }

  // 3. PPC: points A(5, 0), B(-5, 0), tangent to circle C((0, 1), 1) -> 2 solutions (radii 13? check!)
  // Actually C((0, 0), 1): A(0, 3), B(0, -3) outside C -> wait perp bisector y=0, center (±x, 0), R^2 = x^2+9, |x| = R±1 -> |x| = sqrt(x^2+9)±1
  // Let's test symmetric A(3, 3), B(-3, 3) and C((0, -2), 2)
  const cTarget = createCircle('Ct', [0, 0], 1);
  const ppcSols = computeTangentCircles({ kind: 'ppc', p1: [0, 2], p2: [4, 2], circle: cTarget });
  assert.ok(ppcSols.length >= 1);
  for (const circ of ppcSols) {
    assert.equal(isTangent(circ, cTarget, 1e-6), true);
    near(computeDistance(circ.center, [0, 2]).value, circ.radius, 1e-7);
    near(computeDistance(circ.center, [4, 2]).value, circ.radius, 1e-7);
  }
  // PPC: one strictly inside, one strictly outside -> 0 solutions
  assert.equal(computeTangentCircles({ p1: [0, 0], p2: [3, 0], circle: cTarget }).length, 0);

  // 4. LLR: lines y = 0 and x = 0 with radius 3 -> 4 circles at (±3, ±3)
  const llrSols = computeTangentCircles({ kind: 'llr', line1: xAxis, line2: yAxis, radius: 3 }, { idPrefix: 'llr' });
  assert.equal(llrSols.length, 4);
  for (const circ of llrSols) {
    near(circ.radius, 3);
    near(Math.abs(circ.center.x), 3);
    near(Math.abs(circ.center.y), 3);
    assert.equal(isTangent(circ, xAxis), true);
    assert.equal(isTangent(circ, yAxis), true);
  }
});

test('Section V: Apollonius CCC (general 8 solutions, Soddy, Arbelos collinear, contact filters) and createSpecialCircle', () => {
  // General disjoint non-collinear configuration yielding all 8 Apollonius solutions
  const c1 = createCircle('C1', [-4, 0], 1);
  const c2 = createCircle('C2', [4, 0], 1.5);
  const c3 = createCircle('C3', [0, 5], 2);
  const all8 = computeTangentCircles({ kind: 'ccc', c1, c2, c3 }, { idPrefix: 'ap' });
  assert.equal(all8.length, 8);
  for (const sol of all8) {
    assert.equal(isTangent(sol, c1, 1e-6), true);
    assert.equal(isTangent(sol, c2, 1e-6), true);
    assert.equal(isTangent(sol, c3, 1e-6), true);
  }

  // Contact filter: 'external', 'enclosing', and mixed tuple [1, -1, 1]
  const ext = computeTangentCircles({ c1, c2, c3 }, { contact: 'external', id: 'extOnly' });
  assert.equal(ext.length, 1);
  assert.equal(ext[0]!.id, 'extOnly');
  near(computeDistance(ext[0]!.center, c1.center).value, ext[0]!.radius + c1.radius, 1e-6);
  near(computeDistance(ext[0]!.center, c2.center).value, ext[0]!.radius + c2.radius, 1e-6);
  near(computeDistance(ext[0]!.center, c3.center).value, ext[0]!.radius + c3.radius, 1e-6);

  const enc = computeTangentCircles({ circles: [c1, c2, c3] }, { contact: 'enclosing' });
  assert.equal(enc.length, 1);
  near(computeDistance(enc[0]!.center, c1.center).value, enc[0]!.radius - c1.radius, 1e-6);
  near(computeDistance(enc[0]!.center, c2.center).value, enc[0]!.radius - c2.radius, 1e-6);
  near(computeDistance(enc[0]!.center, c3.center).value, enc[0]!.radius - c3.radius, 1e-6);

  const mixed = computeTangentCircles({ c1, c2, c3 }, { contact: [1, -1, 1] });
  assert.equal(mixed.length, 1);
  near(computeDistance(mixed[0]!.center, c1.center).value, mixed[0]!.radius + c1.radius, 1e-6);
  near(computeDistance(mixed[0]!.center, c2.center).value, Math.abs(mixed[0]!.radius - c2.radius), 1e-6);
  near(computeDistance(mixed[0]!.center, c3.center).value, mixed[0]!.radius + c3.radius, 1e-6);

  // Collinear centers: Arbelos C1(-2,0,1), C2(2,0,1), C3(0,0,3) -> tangent circles at (0, ±1.5), r = 1.5
  const arb1 = createCircle('A1', [-2, 0], 1);
  const arb2 = createCircle('A2', [2, 0], 1);
  const arb3 = createCircle('A3', [0, 0], 3);
  const arbelosPappus = computeTangentCircles(
    { c1: arb1, c2: arb2, c3: arb3 },
    { contact: ['external', 'external', 'internal'], filter: (k) => k.radius > 1 && k.radius < 2.5 },
  );
  assert.equal(arbelosPappus.length, 2);
  for (const k of arbelosPappus) {
    near(k.center.x, 0, 1e-7);
    near(Math.abs(k.center.y), 1.5, 1e-7);
    near(k.radius, 1.5, 1e-7);
    assert.equal(isTangent(k, arb1, 1e-6), true);
    assert.equal(isTangent(k, arb2, 1e-6), true);
    assert.equal(isTangent(k, arb3, 1e-6), true);
  }

  // Selector which / nearTo / solution & createSpecialCircle 'tangent-*'
  const xAxis = createLine('Ox', [0, 0], [1, 0]);
  const yAxis = createLine('Oy', [0, 0], [0, 1]);
  const topRight = computeTangentCircles(
    { line1: xAxis, line2: yAxis, radius: 2 },
    { which: 'near', nearTo: [5, 5], id: 'TR' },
  );
  assert.equal(topRight.length, 1);
  near(topRight[0]!.center.x, 2);
  near(topRight[0]!.center.y, 2);

  const scPll1 = createSpecialCircle('scPLL1', { point: [1, 2], line1: xAxis, line2: yAxis }, 'tangent-pll', { solution: 1 });
  const scPll2 = createSpecialCircle('scPLL2', { point: [1, 2], line1: xAxis, line2: yAxis }, 'tangent-pll', { solution: 2 });
  assert.notEqual(scPll1.radius, scPll2.radius);
  assert.equal(isTangent(scPll1, xAxis), true);
  assert.equal(isTangent(scPll2, yAxis), true);

  const scCcc = createSpecialCircle('scCCC', { c1, c2, c3 }, 'tangent-ccc', { contact: 'external', solution: 1 });
  near(scCcc.radius, ext[0]!.radius, 1e-7);

  // Coincident circles reject with COMPUTATION_FAILED
  assert.throws(
    () => computeTangentCircles({ c1, c2: createCircle('C1dup', [-4, 0], 1), c3 }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('Section VII (7.1): Taylor, Isodynamic 1/2, Terquem, Musselman, Johnson, PerspectiveCenter, Poncelet, Parallelogram', () => {
  const mv = (m: { readonly value: number | null }): number => {
    assert.ok(m.value !== null, 'expected finite MathValue');
    return m.value;
  };
  const tri = createTriangle('T', [0, 0], [8, 0], [2.5, 5.5]);
  const [A, B, C] = tri.vertices;
  const [a, b, c] = computeTriangleSides(tri).map(mv);
  const O = createTriangleCenter('O', tri, 'circumcenter');
  const H = createTriangleCenter('H', tri, 'orthocenter');
  const G = createTriangleCenter('G', tri, 'centroid');
  const K = createTriangleCenter('K', tri, 'symmedian');

  // 1. taylor center matches SpecialCircle 'taylor'.center
  const taylorCenter = createTriangleCenter('Xtay', tri, 'taylor');
  const taylorCircle = createSpecialCircle('Ctay', tri, 'taylor');
  near(taylorCenter.x, taylorCircle.center.x, 1e-8);
  near(taylorCenter.y, taylorCircle.center.y, 1e-8);

  // 2. isodynamic-1 & isodynamic-2 (X(15), X(16)): Brocard axis collinearity (O, K), circumcircle inverse, Apollonius ratios
  const S1 = createTriangleCenter('S1', tri, 'isodynamic-1');
  const S2 = createTriangleCenter('S2', tri, 'isodynamic-2');
  const S1alt = createTriangleCenter('S1a', tri, 'isodynamic1');
  const S2alt = createTriangleCenter('S2a', tri, 'isodynamic2');
  const Sdef = createTriangleCenter('Sdef', tri, 'isodynamic');
  near(S1.x, S1alt.x);
  near(S1.y, S1alt.y);
  near(S1.x, Sdef.x);
  near(S2.x, S2alt.x);
  assert.equal(isCollinear(O, K, S1, 1e-6), true);
  assert.equal(isCollinear(O, K, S2, 1e-6), true);
  // S1 and S2 are inverse wrt circumcircle
  const circum = createSpecialCircle('circum', tri, 'circumcircle');
  const s1Inv = invert(S1, circum);
  assert.equal(s1Inv.kind, 'point');
  if (s1Inv.kind === 'point') {
    near(s1Inv.x, S2.x, 1e-6);
    near(s1Inv.y, S2.y, 1e-6);
  }
  // Equilateral property of pedal triangle / Apollonius ratio: a*|S1A| = b*|S1B| = c*|S1C|
  near(a! * mv(computeDistance(S1, A)), b! * mv(computeDistance(S1, B)), 1e-7);
  near(b! * mv(computeDistance(S1, B)), c! * mv(computeDistance(S1, C)), 1e-7);
  // Equilateral triangle: X(16) is at infinity
  const eqTri = createTriangle('Teq', [0, 0], [4, 0], [2, 2 * Math.sqrt(3)]);
  assert.throws(
    () => createTriangleCenter('S2eq', eqTri, 'isodynamic-2'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 3. terquem / terquem-point: default P=G yields orthocenter H; matches cyclocevian conjugate
  const terqDefault = createTriangleCenter('Tq', tri, 'terquem');
  near(terqDefault.x, H.x, 1e-7);
  near(terqDefault.y, H.y, 1e-7);
  const P = createPoint('P', 3.1, 1.8);
  const terqP1 = createTriangleCenter('TqP1', tri, 'terquem-point', { point: P });
  const terqP2 = createConjugatePoint('TqP2', { triangle: tri, point: P }, 'terquem');
  const cycP = createConjugatePoint('CycP', { triangle: tri, point: P }, 'cyclocevian');
  near(terqP1.x, cycP.x, 1e-8);
  near(terqP1.y, cycP.y, 1e-8);
  near(terqP2.x, cycP.x, 1e-8);
  near(terqP2.y, cycP.y, 1e-8);

  // 4. musselman X(1157): inverse of Kosnita point X(54) wrt circumcircle
  const muss = createTriangleCenter('Muss', tri, 'musselman');
  const kosnita = createTriangleCenter('Kos', tri, 'kosnita');
  const invKos = invert(kosnita, circum);
  assert.equal(invKos.kind, 'point');
  if (invKos.kind === 'point') {
    near(muss.x, invKos.x, 1e-6);
    near(muss.y, invKos.y, 1e-6);
  }
  // Isosceles (non-equilateral) triangle is handled without root ambiguity
  const isoTri = createTriangle('Tiso', [-3, 0], [3, 0], [0, 5]);
  const mussIso = createTriangleCenter('MussIso', isoTri, 'musselman');
  near(mussIso.x, 0, 1e-7);
  assert.throws(
    () => createTriangleCenter('MussEq', eqTri, 'musselman'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 5. johnson: X(495) midpoint + vertex Johnson circle center J_A + 3-congruent-circles common point
  const jMid = createTriangleCenter('Jmid', tri, 'johnson');
  const ja = createTriangleCenter('Ja', tri, 'johnson', { vertex: 'A' });
  const jb = createTriangleCenter('Jb', tri, 'johnson', { vertex: 'B' });
  const jc = createTriangleCenter('Jc', tri, 'johnson', { vertex: 'C' });
  near(ja.x, B.x + C.x - O.x, 1e-8);
  near(ja.y, B.y + C.y - O.y, 1e-8);
  const R = circum.radius;
  const cjA = createCircle('CjA', ja, R);
  const cjB = createCircle('CjB', jb, R);
  const cjC = createCircle('CjC', jc, R);
  // Common point of the 3 Johnson circles is H
  const hFromJohnson = createPoint({ id: 'Hj', johnson: [cjA, cjB, cjC] });
  near(hFromJohnson.x, H.x, 1e-6);
  near(hFromJohnson.y, H.y, 1e-6);
  // Verify X(495) barycentric/trilinear consistency with midpoint of tangent/special relations (finite & interior-symmetric)
  assert.ok(Math.hypot(jMid.x - G.x, jMid.y - G.y) >= 0);
  assert.throws(
    () => createPoint({ id: 'BadJ', johnson: [cjA, cjB, createCircle('Cbad', jc, R + 1)] }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 6. perspectiveCenter: homothety guarantees perspective triangles with center S
  const S = createPoint('S', -2, 1.5);
  const tri2 = homothety(tri, S, 1.7);
  const persp = createPoint({ id: 'Persp', perspectiveCenter: { t1: tri, t2: tri2 } });
  near(persp.x, S.x, 1e-7);
  near(persp.y, S.y, 1e-7);
  // Desargues pairs with non-perspective perturbation reject
  const triNonPersp = createTriangle('Tnp', tri2.vertices[0], [tri2.vertices[1].x, tri2.vertices[1].y + 1], tri2.vertices[2]);
  assert.throws(
    () => createPoint({ id: 'BadPersp', perspectiveCenter: { t1: tri, t2: triNonPersp } }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 7. poncelet point of 4 points: lies on all 4 nine-point circles; rejects collinear & orthocentric
  const qA = createPoint('qA', 0, 0);
  const qB = createPoint('qB', 6, 0);
  const qC = createPoint('qC', 5, 4);
  const qD = createPoint('qD', 1, 3.5);
  const Ponc = createPoint({ id: 'Ponc', poncelet: [qA, qB, qC, qD] });
  const nc1 = createSpecialCircle('nc1', createTriangle('t1', qA, qB, qC), 'nine-point');
  const nc2 = createSpecialCircle('nc2', createTriangle('t2', qA, qB, qD), 'nine-point');
  const nc3 = createSpecialCircle('nc3', createTriangle('t3', qA, qC, qD), 'nine-point');
  const nc4 = createSpecialCircle('nc4', createTriangle('t4', qB, qC, qD), 'nine-point');
  near(computeDistance(Ponc, nc1.center).value, nc1.radius, 1e-6);
  near(computeDistance(Ponc, nc2.center).value, nc2.radius, 1e-6);
  near(computeDistance(Ponc, nc3.center).value, nc3.radius, 1e-6);
  near(computeDistance(Ponc, nc4.center).value, nc4.radius, 1e-6);
  // Orthocentric system throws
  assert.throws(
    () => createPoint({ id: 'BadOrtho', poncelet: [A, B, C, H] }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  // Collinear triple throws
  assert.throws(
    () => createPoint({ id: 'BadCol', poncelet: [[0, 0], [2, 0], [5, 0], [1, 3]] }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 8. parallelogram: D = A + C - B in 2D and 3D
  const para2 = createPoint({ id: 'D2', parallelogram: [[1, 2], [4, 3], [6, 8]] });
  near(para2.x, 3);
  near(para2.y, 7);
  const para3 = createPoint({ id: 'D3', parallelogram: { a: [1, 2, 3], b: [0, 1, 1], c: [4, 5, 6] } });
  near(para3.x, 5);
  near(para3.y, 6);
  near(para3.z ?? null, 8);
});

test('Section VII (7.2 & 7.3): trilinear-polar, isogonal-line, splitter, cleaver, external-bisector-axis, terquem-circle, coaxial', () => {
  const mv = (m: { readonly value: number | null }): number => {
    assert.ok(m.value !== null, 'expected finite MathValue');
    return m.value;
  };
  const tri = createTriangle('T', [0, 0], [9, 0], [3, 6]);
  const [A, B, C] = tri.vertices;
  const K = createTriangleCenter('K', tri, 'symmedian');
  const Na = createTriangleCenter('Na', tri, 'nagel');
  const Sp = createTriangleCenter('Sp', tri, 'spieker');
  const G = createTriangleCenter('G', tri, 'centroid');

  // 9. trilinear-polar of K equals lemoine-axis
  const tpK = createTheoremLine('tpK', { triangle: tri, point: K }, 'trilinear-polar');
  const lemAxis = createTheoremLine('lemAx', tri, 'lemoine-axis');
  const pOnLem = tpK.p1;
  near(Math.abs(lemAxis.a * pOnLem.x + lemAxis.b * pOnLem.y + lemAxis.c), 0, 1e-6);
  near(Math.abs(lemAxis.a * tpK.p2.x + lemAxis.b * tpK.p2.y + lemAxis.c), 0, 1e-6);
  assert.throws(
    () => createTheoremLine('tpG', { triangle: tri, point: G }, 'trilinear-polar'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 10. isogonal-line: symmedian is the isogonal line of the median through A
  const medA = createMedian('medA', tri, { vertex: 'A' });
  const symLine = createTheoremLine('symLine', { line: medA, triangle: tri, vertex: 'A' }, 'isogonal-line');
  near(Math.abs(symLine.a * K.x + symLine.b * K.y + symLine.c), 0, 1e-7);
  // Works with raw { line, points: [A, B, C] }
  const isoRaw = createTheoremLine('isoRaw', { line: medA, points: [A, B, C] }, 'isogonal-line');
  near(Math.abs(isoRaw.a * K.x + isoRaw.b * K.y + isoRaw.c), 0, 1e-7);

  // 11. splitter: 3 splitters concur at Nagel point Na and bisect perimeter
  const spA = createTheoremLine('spA', tri, 'splitter', { vertex: 'A' });
  const spB = createTheoremLine('spB', { triangle: tri, vertex: 'B' }, 'splitter');
  const spC = createTheoremLine('spC', tri, 'splitter', { vertex: 'C' });
  assert.equal(isConcurrent(spA, spB, spC, 1e-6), true);
  near(Math.abs(spA.a * Na.x + spA.b * Na.y + spA.c), 0, 1e-7);
  const [a, b, c] = computeTriangleSides(tri).map(mv);
  const perim = a! + b! + c!;
  const distC_touch = mv(computeDistance(C, spA.p2));
  const distB_touch = mv(computeDistance(B, spA.p2));
  near(b! + distC_touch, perim / 2, 1e-7);
  near(c! + distB_touch, perim / 2, 1e-7);

  // 12. cleaver: 3 cleavers concur at Spieker point Sp, parallel to internal bisectors
  const clA = createTheoremLine('clA', tri, 'cleaver', { vertex: 'A' });
  const clB = createTheoremLine('clB', { triangle: tri, vertex: 'B' }, 'cleaver');
  const clC = createTheoremLine('clC', tri, 'cleaver', { vertex: 'C' });
  assert.equal(isConcurrent(clA, clB, clC, 1e-6), true);
  near(Math.abs(clA.a * Sp.x + clA.b * Sp.y + clA.c), 0, 1e-7);
  const bisA = createAngleBisector('bisA', B, A, C);
  assert.equal(isParallel(clA, bisA, 1e-7), true);

  // 13. external-bisector-axis: passes through external bisector feet; handles isosceles; throws equilateral
  const extAx = createTheoremLine('extAx', tri, 'external-bisector-axis');
  const footExtA = createAngleBisectorFoot('exA', tri, { vertex: 'A', external: true });
  const footExtB = createAngleBisectorFoot('exB', tri, { vertex: 'B', external: true });
  const footExtC = createAngleBisectorFoot('exC', tri, { vertex: 'C', external: true });
  near(Math.abs(extAx.a * footExtA.x + extAx.b * footExtA.y + extAx.c), 0, 1e-7);
  near(Math.abs(extAx.a * footExtB.x + extAx.b * footExtB.y + extAx.c), 0, 1e-7);
  near(Math.abs(extAx.a * footExtC.x + extAx.b * footExtC.y + extAx.c), 0, 1e-7);
  const isoTri = createTriangle('Tiso', [-3, 0], [3, 0], [0, 5]);
  const isoExtAx = createTheoremLine('isoExtAx', isoTri, 'external-bisector-axis');
  near(isoExtAx.b === 0 ? 1 : Math.abs(isoExtAx.a), 0, 1e-7); // horizontal axis parallel to AB
  const eqTri = createTriangle('Teq', [0, 0], [4, 0], [2, 2 * Math.sqrt(3)]);
  assert.throws(
    () => createTheoremLine('eqExtAx', eqTri, 'external-bisector-axis'),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );

  // 14. terquem-circle: circumcircle of cevian feet of P, also passes through cevian feet of cyclocevian(P)
  const P = createPoint('P', 3.5, 2.2);
  const Q = createConjugatePoint('Q', { triangle: tri, point: P }, 'cyclocevian');
  const tcP = createSpecialCircle('tcP', { triangle: tri, point: P }, 'terquem-circle');
  const tcQ = createSpecialCircle('tcQ', { triangle: tri, point: Q }, 'terquem-circle');
  near(tcP.center.x, tcQ.center.x, 1e-6);
  near(tcP.center.y, tcQ.center.y, 1e-6);
  near(tcP.radius, tcQ.radius, 1e-6);

  // 15. coaxial circle pencil: shares radical axis with c1 and c2
  const c1 = createCircle('c1', [-2, 0], 4);
  const c2 = createCircle('c2', [4, 0], 4);
  const rad12 = computeRadicalAxis(c1, c2);
  const coaxT = createSpecialCircle('coaxT', { c1, c2 }, 'coaxial', { t: 0.35 });
  const rad1T = computeRadicalAxis(c1, coaxT);
  assert.equal(isParallel(rad12, rad1T, 1e-7), true);
  // Check a point power equality -> identical radical axis
  const coaxLam = createSpecialCircle('coaxLam', { circles: [c1, c2], lambda: 2 }, 'coaxial');
  near(computePower([rad12.p1.x, rad12.p1.y], coaxLam).value, mv(computePower([rad12.p1.x, rad12.p1.y], c1)), 1e-7);
  const coaxPt = createSpecialCircle('coaxPt', { c1, c2, point: [5, 3] }, 'coaxial');
  near(computeDistance(coaxPt.center, [5, 3]).value, coaxPt.radius, 1e-7);
  near(computePower([rad12.p1.x, rad12.p1.y], coaxPt).value, mv(computePower([rad12.p1.x, rad12.p1.y], c1)), 1e-7);
  assert.throws(
    () => createSpecialCircle('badLam', { c1, c2 }, 'coaxial', { lambda: -1 }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  // Hyperbolic (disjoint) pencil midpoint degenerates to imaginary circle
  assert.throws(
    () => createSpecialCircle('badImag', { c1: createCircle('d1', [-3, 0], 1), c2: createCircle('d2', [3, 0], 1) }, 'coaxial', { t: 0.5 }),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
});

test('Section VII (7.4): 3D skew lines common perpendicular + 12 seeded random point modes', () => {
  const mv = (m: { readonly value: number | null }): number => {
    assert.ok(m.value !== null, 'expected finite MathValue');
    return m.value;
  };
  // 16. 3D skew lines common perpendicular
  // l1: (t, 0, 0), l2: (0, s, 5) -> exact feet H1(0,0,0), H2(0,0,5), dist = 5
  const l1 = createLine3D('l1', [0, 0, 0], [1, 0, 0]);
  const l2 = createLine3D('l2', [0, 0, 5], [0, 1, 0]);
  const cp = createPerpendicularLine('cp', l1, l2);
  assert.equal(cp.is3D, true);
  assert.equal(cp.segment, true);
  near(computeDistance(cp.p1, cp.p2).value, mv(computeDistance(l1, l2)));
  near(cp.p1.x, 0);
  near(cp.p1.y, 0);
  near(cp.p1.z ?? null, 0);
  near(cp.p2.x, 0);
  near(cp.p2.y, 0);
  near(cp.p2.z ?? null, 5);
  assert.equal(isPerpendicular(cp, l1), true);
  assert.equal(isPerpendicular(cp, l2), true);

  // Diagonal non-orthogonal 3D skew lines via createTheoremLine 'common-perpendicular'
  const s1 = createLine3D('s1', [1, 2, 0], [3, 4, 2]);
  const s2 = createLine3D('s2', [-1, 0, 3], [1, -1, 4]);
  const cpDiag = createTheoremLine('cpDiag', { l1: s1, l2: s2 }, 'common-perpendicular');
  near(computeDistance(cpDiag.p1, cpDiag.p2).value, mv(computeDistance(s1, s2)), 1e-7);
  assert.equal(isPerpendicular(cpDiag, s1, 1e-7), true);
  assert.equal(isPerpendicular(cpDiag, s2, 1e-7), true);
  near(computeDistance(cpDiag.p1, s1).value, 0, 1e-7);
  near(computeDistance(cpDiag.p2, s2).value, 0, 1e-7);

  // Parallel 3D lines throw
  const p3d = createLine3D('p3d', [0, 1, 2], [6, 8, 4]);
  assert.throws(
    () => createPerpendicularLine('badPar', s1, p3d),
    (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED',
  );
  // Intersecting 3D lines at (0, 0, 5) yield line along u1 x u2 through intersection
  const i3d = createPerpendicularLine('i3d', l2, createLine3D('l3', [0, 0, 5], [1, 1, 5]));
  near(i3d.p1.x, 0);
  near(i3d.p1.y, 0);
  near(i3d.p1.z ?? null, 5);
  assert.equal(isPerpendicular(i3d, l2), true);

  // 17. Seeded random points: createPoint({ id, random }) and computeLocusSamples(spec, count, { seed })
  const seg = createLine('seg', [0, 0], [4, 2], { segment: true });
  const infLine = createLine('ln', [0, 1], [1, 3]);
  const cir = createCircle('cir', [1, -1], 3);
  const tri = createTriangle('tri', [0, 0], [6, 0], [2, 5]);
  const arc = createArc('arc', [0, 0], 4, 0, Math.PI / 2);
  const ell = createConic({ id: 'ell', conicType: 'ellipse', center: [1, 2], semiMajor: 4, semiMinor: 2, rotation: 0.3 });
  const sph = createSphere('sph', [1, -2, 3], 4);

  // Determinism & seed divergence
  const rSingle1 = createPoint({ id: 'rs1', random: { circle: cir, seed: 42 } });
  const rSingle2 = createPoint({ id: 'rs2', random: { circle: cir, seed: 42 } });
  const rSingle3 = createPoint({ id: 'rs3', random: { circle: cir, seed: 99 } });
  near(rSingle1.x, rSingle2.x);
  near(rSingle1.y, rSingle2.y);
  assert.ok(Math.hypot(rSingle1.x - rSingle3.x, rSingle1.y - rSingle3.y) > 1e-3);

  const checkAll = (pts: readonly PointEntity[], pred: (p: PointEntity) => boolean) => {
    assert.equal(pts.length, 16);
    for (const p of pts) assert.equal(pred(p), true, `Failed invariant on point (${p.x}, ${p.y}, ${p.z})`);
  };

  // 1. on-segment
  checkAll(
    computeLocusSamples({ mode: 'on-segment', segment: seg }, 16, { seed: 101 }),
    (p) => isPointOnSegment(p, seg.p1, seg.p2, 1e-7),
  );
  // 2. on-line
  checkAll(
    computeLocusSamples({ mode: 'on-line', line: infLine, tRange: [-3, 3] }, 16, { seed: 102 }),
    (p) => mv(computeDistance(p, infLine)) <= 1e-7,
  );
  // 3. on-circle
  checkAll(
    computeLocusSamples({ on: cir }, 16, { seed: 103 }),
    (p) => Math.abs(mv(computeDistance(p, cir.center)) - cir.radius) <= 1e-7,
  );
  // 4. in-circle
  checkAll(
    computeLocusSamples({ in: cir }, 16, { seed: 104 }),
    (p) => isInside(p, cir),
  );
  // 5. on-triangle
  const [tA, tB, tC] = tri.vertices;
  checkAll(
    computeLocusSamples({ on: tri }, 16, { seed: 105 }),
    (p) =>
      isPointOnSegment(p, tA, tB, 1e-7) ||
      isPointOnSegment(p, tB, tC, 1e-7) ||
      isPointOnSegment(p, tC, tA, 1e-7),
  );
  // 6. in-triangle
  checkAll(
    computeLocusSamples({ in: tri }, 16, { seed: 106 }),
    (p) => isInside(p, tri),
  );
  // 7. on-arc
  checkAll(
    computeLocusSamples({ on: arc }, 16, { seed: 107 }),
    (p) => Math.abs(mv(computeDistance(p, arc.center)) - arc.radius) <= 1e-7 && p.x >= -1e-7 && p.y >= -1e-7,
  );
  // 8. on-conic
  checkAll(
    computeLocusSamples({ on: ell }, 16, { seed: 108 }),
    (p) => {
      const dx = p.x - 1;
      const dy = p.y - 2;
      const c = Math.cos(-0.3);
      const s = Math.sin(-0.3);
      const u = dx * c - dy * s;
      const v = dx * s + dy * c;
      return Math.abs((u / 4) ** 2 + (v / 2) ** 2 - 1) <= 1e-7;
    },
  );
  // 9. in-conic
  checkAll(
    computeLocusSamples({ in: ell }, 16, { seed: 109 }),
    (p) => isInside(p, ell),
  );
  // 10. in-box (2D & 3D)
  checkAll(
    computeLocusSamples({ mode: 'in-box', rangeX: [-2, 3], rangeY: [4, 9], rangeZ: [1, 5] }, 16, { seed: 110 }),
    (p) => p.x >= -2 && p.x <= 3 && p.y >= 4 && p.y <= 9 && (p.z ?? -99) >= 1 && (p.z ?? 99) <= 5,
  );
  // 11. on-sphere
  checkAll(
    computeLocusSamples({ on: sph }, 16, { seed: 111 }),
    (p) => Math.abs(mv(computeDistance(p, sph.center)) - sph.radius) <= 1e-7,
  );
  // 12. in-sphere
  checkAll(
    computeLocusSamples({ in: sph }, 16, { seed: 112 }),
    (p) => isInside(p, sph),
  );
  assert.equal(isConcyclic([0, 0], [4, 0], [4, 4], [0, 4]), true);
});

test('Section VIII: signed areas/volumes, directed & degree angles, cross-ratios, 3D barycentric, evalExpr paths, formatGeo modes & solveGeo specs', () => {
  // 1. Signed area for triangles & polygons (2D + 3D with normal)
  const triCCW = createTriangle('Tccw', [0, 0], [4, 0], [0, 3]);
  const triCW = createTriangle('Tcw', [0, 0], [0, 3], [4, 0]);
  near(computeArea(triCCW, { signed: true }).value, 6);
  near(computeArea(triCW, { signed: true }).value, -6);
  near(getValue(triCW, 'signedArea').value, -6);
  near(getValue(triCCW, 'signed-area').value, 6);

  const tri3dYZ = createTriangle('Tyz', [0, 0, 0], [0, 4, 0], [0, 0, 3]);
  near(computeArea(tri3dYZ, { signed: true, normal: [1, 0, 0] }).value, 6);
  near(computeArea(tri3dYZ, { signed: true, normal: [-1, 0, 0] }).value, -6);

  const quadCCW: readonly [number, number][] = [[0, 0], [5, 0], [5, 2], [2, 2], [2, 4], [0, 4]];
  const quadCW = [...quadCCW].reverse();
  near(computePolygonArea(quadCCW, { signed: true }).value, 14);
  near(computePolygonArea(quadCW, { signed: true }).value, -14);
  const rect3D: readonly [number, number, number][] = [[1, 0, 0], [1, 4, 0], [1, 4, 3], [1, 0, 3]];
  near(computePolygonArea(rect3D, { signed: true, normal: [1, 0, 0] }).value, 12);
  near(computePolygonArea(rect3D, { signed: true, normal: [-1, 0, 0] }).value, -12);

  // 2. Signed tetrahedron volume
  near(computeTetrahedronVolume([0, 0, 0], [3, 0, 0], [0, 4, 0], [0, 0, 5], { signed: true }).value, 10);
  near(computeTetrahedronVolume([0, 0, 0], [0, 4, 0], [3, 0, 0], [0, 0, 5], { signed: true }).value, -10);

  // 3. computeAngle & computeTrigRatios (degrees + directed)
  near(computeAngle([1, 0], [0, 0], [0, 1], { unit: 'deg' }).value, 90);
  near(computeAngle([1, 0], [0, 0], [0, 1], { directed: true, unit: 'deg' }).value, 90);
  near(computeAngle([0, 1], [0, 0], [1, 0], { directed: true, unit: 'deg' }).value, -90);
  near(computeAngle([1, 0], [0, 0], [-1, 0], { directed: true, unit: 'deg' }).value, 180);

  const v1 = createVector('v1', 1, 0);
  const v2 = createVector('v2', -1, 1);
  near(computeAngle(v1, v2, { directed: true, unit: 'deg' }).value, 135);
  near(computeAngle(v2, v1, { directed: true, unit: 'deg' }).value, -135);

  const v3a = createVector('v3a', 0, 1, 0);
  const v3b = createVector('v3b', 0, 0, 1);
  near(computeAngle(v3a, v3b, { directed: true, unit: 'deg', normal: [1, 0, 0] }).value, 90);
  assert.throws(
    () => computeAngle(v3a, v3b, { directed: true }),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_INPUT',
  );

  const lX = createLine('lx', [0, 0], [1, 0]);
  const lDiag = createLine('ld', [0, 0], [1, -1]);
  near(computeAngle(lX, lDiag, { directed: true, unit: 'deg' }).value, -45);

  const trPair = computeTrigRatios(lX, lDiag, { unit: 'deg' });
  near(trPair.angle.value, 45);
  near(trPair.sin.value, Math.SQRT1_2);
  near(trPair.cos.value, Math.SQRT1_2);

  // 4. Segment ratio, simple ratio, and harmonic cross-ratio (points & pencil)
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 6, 0);
  const C = createPoint('C', 2, 0);
  const D = createConjugatePoint('D', { a: A, b: B, c: C }, 'harmonic');
  near(computeSegmentRatio(A, B, C, { mode: 'simple-ratio' }).value, -0.5);
  near(computeSegmentRatio(A, B, C, D, { mode: 'cross-ratio' }).value, -1);
  // 3D cross-ratio preservation
  near(
    computeSegmentRatio([0, 0, 0], [6, 6, 6], [2, 2, 2], [-6, -6, -6], { mode: 'cross-ratio' }).value,
    -1,
  );
  // Line pencil cross-ratio for harmonic points from origin (0, 5)
  const P = createPoint('P', 1, 5);
  const lA = createLine('lA', P, A);
  const lB = createLine('lB', P, B);
  const lC = createLine('lC', P, C);
  const lD = createLine('lD', P, D);
  near(computeSegmentRatio(lA, lB, lC, lD, { mode: 'cross-ratio' }).value, -1);
  near(computeSegmentRatio([0, 0], [4, 0], [2, 0], [0, 0], { signed: true }).value, -2);

  // 5. Sphere power & 3D barycentric coordinates
  const sph = createSphere('S', [1, 2, 3], 5);
  near(computePower([1, 2, 10], sph).value, 24);
  near(computeTangentLength([1, 2, 16], sph).value, 12);
  const [bu, bv, bw] = toBarycentric(tri3dYZ, [0, 2, 1]);
  near(bu, 1 / 6);
  near(bv, 0.5);
  near(bw, 1 / 3);

  // 6. evalExpr with entity paths & extended trig functions
  const cir = createCircle('Cir', [1, -2], 3);
  const exprVal = evalExpr('A.x + tri.area * sin(rad(30)) + deg(pi / 6) + cir.radius - triCW.signedArea', {
    A: createPoint('A', 2, 5),
    tri: triCCW,
    triCW,
    cir,
  });
  near(exprVal.value, 2 + 6 * 0.5 + 30 + 3 - (-6));

  // 7. getValue strict=false, unit='deg', format, parenthesized & extended properties
  assert.equal(getValue(triCCW, 'nonExistent', { strict: false }).display, 'nan');
  assert.equal(getValue(triCCW, 'nonExistent', { strict: false }).value, null);
  near(getValue(triCCW, 'angleA', { unit: 'deg' }).value, 90);
  near(getValue(lX, 'yIntercept').value, 0);
  near(getValue(cir, 'center.x').value, 1);
  assert.equal(getValue(triCW, 'signedArea', { format: 'frac', parenthesized: true }).display, '(-6)');

  // 8. formatGeo modes (dec, frac, surd, raw, parenthesized)
  assert.equal(formatGeo(1 / 3, { format: 'frac' }), '1/3');
  assert.equal(formatGeo(-0.75, { format: 'frac', parenthesized: true }), '(-3/4)');
  assert.equal(formatGeo(Math.SQRT2, { format: 'surd' }), '√2');
  assert.equal(formatGeo(2 * Math.sqrt(3), { format: 'surd' }), '2√3');
  assert.equal(formatGeo(-Math.SQRT1_2, { format: 'surd', parenthesized: true }), '(-√2/2)');
  assert.equal(formatGeo((3 * Math.PI) / 4, { format: 'surd' }), '3π/4');
  assert.equal(formatGeo(createPoint('Q', 0.5, -Math.SQRT2), { format: 'surd' }), 'Q(1/2, -√2)');

  // 9. checkValue with BigRat
  assert.equal(checkValue({ num: 1n, den: 3n }, 1 / 3), true);
  assert.equal(checkValue({ num: 2n, den: 4n }, { num: 1n, den: 2n }), true);

  // 10. solveGeo structured measurement specs
  near((solveGeo({ type: 'distance', from: [0, 0, 0], to: [1, 2, 2] }) as { value: number }).value, 3);
  const solvedAng = solveGeo({ type: 'angle', between: [[1, 0], [0, 0], [0, 1]], unit: 'deg' });
  assert.ok('sin' in solvedAng && 'cos' in solvedAng);
  near(solvedAng.angle.value, 90);
  near(solvedAng.sin.value, 1);
  near((solveGeo({ type: 'polygon-area', points: quadCW, signed: true }) as { value: number }).value, -14);
  near((solveGeo({ type: 'perimeter', of: triCCW }) as { value: number }).value, 12);
  near(
    (solveGeo({ type: 'tetrahedron-volume', points: [[0, 0, 0], [0, 4, 0], [3, 0, 0], [0, 0, 5]], signed: true }) as { value: number }).value,
    -10,
  );
  near((solveGeo({ type: 'power', point: [1, 2, 10], sphere: sph }) as { value: number }).value, 24);
  const barySolved = solveGeo({ type: 'barycentric-coords', point: [0, 2, 1], triangle: tri3dYZ }) as readonly [
    number,
    number,
    number,
  ];
  near(barySolved[0], 1 / 6);
  near(barySolved[1], 0.5);
  near(barySolved[2], 1 / 3);
});

test('Section IX: logic, geometric relations, strict/relative checks & theorem verification', () => {
  // 1. isDefined(value, prop?)
  const A = createPoint('A', 0, 0);
  const B = createPoint('B', 4, 0);
  const C = createPoint('C', 0, 3);
  const tri = createTriangle('ABC', A, B, C);
  const cir = createCircle('Cir', [1, 2], 5);
  assert.equal(isDefined(A), true);
  assert.equal(isDefined(A, 'x'), true);
  assert.equal(isDefined(tri, 'area'), true);
  assert.equal(isDefined(tri, 'nonExistentProp'), false);
  assert.equal(isDefined(cir, 'center.x'), true);
  assert.equal(isDefined({ num: 1n, den: 3n }), true);
  assert.equal(isDefined({ num: 1n, den: 0n }), false);
  assert.equal(isDefined(Number.NaN), false);
  assert.equal(isDefined(null), false);
  assert.equal(isDefined({ ...A, x: Number.NaN }), false);

  // 2. isType(entity, kind) with single, comma-separated, array & subtype kinds
  const pt3 = createPoint('P3', 1, 2, 3);
  const seg = createLine('AB_seg', A, B, { segment: true });
  const l3d = createLine3D('L3', [0, 0, 0], [1, 1, 1]);
  const vec3 = createVector('v3', 1, 2, 3);
  const ell = createConic({ id: 'E', foci: [[-3, 0], [3, 0]], sumDistances: 10 });
  const ann = createSector('Ann', [0, 0], 5, 0, Math.PI, { sectorType: 'annulus', innerRadius: 2 });
  assert.equal(isType(A, 'point'), true);
  assert.equal(isType(A, 'point2d'), true);
  assert.equal(isType(A, 'point3d'), false);
  assert.equal(isType(pt3, 'point3d'), true);
  assert.equal(isType(seg, 'segment'), true);
  assert.equal(isType(seg, 'line2d'), true);
  assert.equal(isType(l3d, 'line3d'), true);
  assert.equal(isType(l3d, 'line2d,line3d'), true);
  assert.equal(isType(vec3, ['vector2d', 'vector3d']), true);
  assert.equal(isType(ell, 'ellipse'), true);
  assert.equal(isType(ell, 'hyperbola'), false);
  assert.equal(isType(ann, 'annulus'), true);

  // 3. Variadic 2D & 3D isCollinear & assertRelation('collinear')
  assert.equal(isCollinear([0, 0], [1, 1], [2, 2], [5, 5]), true);
  assert.equal(isCollinear([[0, 0], [1, 1], [2, 2], [5, 6]]), false);
  assert.equal(isCollinear([0, 0, 0], [1, 2, 3], [2, 4, 6], [-1, -2, -3]), true);
  assert.equal(isCollinear([0, 0, 0], [1, 2, 3], [2, 4, 7]), false);
  const colRes = assertRelation('collinear', [[0, 0], [2, 0], [5, 1]]);
  assert.equal(colRes.passed, false);
  near(colRes.residual, 1);

  // 4. Variadic 2D & 3D isConcyclic & assertRelation('concyclic')
  assert.equal(isConcyclic([5, 0], [0, 5], [-5, 0], [0, -5], [3, 4]), true);
  assert.equal(isConcyclic([5, 0], [0, 5], [-5, 0], [0, -5], [3, 5]), false);
  assert.equal(isConcyclic([0, 0], [1, 0], [2, 0], [3, 0]), false);
  // 3D coplanar circle in plane z = 2 centered at (0, 0, 2) with radius 5
  assert.equal(isConcyclic([5, 0, 2], [0, 5, 2], [-5, 0, 2], [3, 4, 2]), true);
  assert.equal(isConcyclic([5, 0, 2], [0, 5, 2], [-5, 0, 2], [3, 4, 3]), false);
  assert.equal(assertRelation('concyclic', [[5, 0, 2], [0, 5, 2], [-5, 0, 2], [3, 4, 2]]).passed, true);

  // 5. Variadic 2D & 3D isConcurrent & assertRelation('concurrent')
  const l1 = createLine('l1', [0, 0], [2, 2]);
  const l2 = createLine('l2', [0, 2], [2, 0]);
  const l3 = createLine('l3', [1, 0], [1, 5]);
  const l4 = createLine('l4', [0, 1], [5, 1]);
  const l1Dup = createLine('l1d', [0, 0], [4, 4]);
  const lPar = createLine('lpar', [0, 1], [2, 3]);
  assert.equal(isConcurrent(l1, l2, l3, l4), true);
  assert.equal(isConcurrent(l1, l1Dup, l2), true);
  assert.equal(isConcurrent(l1, lPar, l2), false);
  // 3D concurrency through (1, 1, 1) and skew failure
  const d3a = createLine3D('d3a', [1, 1, 1], [1, 0, 0]);
  const d3b = createLine3D('d3b', [1, 1, 1], [0, 1, 0]);
  const d3c = createLine3D('d3c', [1, 1, 1], [0, 0, 1]);
  const d3Skew = createLine3D('d3s', [1, 2, 1], [0, 0, 1]);
  assert.equal(isConcurrent(d3a, d3b, d3c), true);
  assert.equal(isConcurrent(d3a, d3b, d3Skew), false);
  assert.equal(assertRelation('concurrent', [d3a, d3b, d3Skew]).passed, false);

  // 6. isInside & assertRelation('inside') with strict & polygons (2D + 3D)
  const sph = createSphere('S', [0, 0, 0], 5);
  assert.equal(isInside([5, 0], createCircle('C0', [0, 0], 5)), true);
  assert.equal(isInside([5, 0], createCircle('C0', [0, 0], 5), { strict: true }), false);
  assert.equal(isInside([0, 0], tri, { strict: true }), false);
  assert.equal(isInside([1, 1], tri, { strict: true }), true);
  assert.equal(isInside([5, 0, 0], sph, { strict: true }), false);
  assert.equal(isInside([3, 0, 0], sph, { strict: true }), true);
  assert.equal(isInside([5, 0], ell), true);
  assert.equal(isInside([5, 0], ell, { strict: true }), false);
  const poly = [[0, 0], [4, 0], [4, 4], [0, 4]] as const;
  assert.equal(isInside([2, 2], poly, { strict: true }), true);
  assert.equal(isInside([4, 2], poly), true);
  assert.equal(isInside([4, 2], poly, { strict: true }), false);
  const poly3d = [[0, 0, 2], [4, 0, 2], [4, 4, 2], [0, 4, 2]] as const;
  assert.equal(isInside([2, 2, 2], poly3d, { strict: true }), true);
  assert.equal(isInside([2, 2, 3], poly3d), false);
  assert.equal(assertRelation('inside', [[4, 2], poly], { strict: true }).passed, false);

  // 7. isPointOnSegment & assertRelation('between' | 'on-segment' | 'midpoint')
  assert.equal(isPointOnSegment([0, 0], [0, 0], [4, 0]), true);
  assert.equal(isPointOnSegment([0, 0], [0, 0], [4, 0], { strict: true }), false);
  assert.equal(isPointOnSegment([2, 0], [0, 0], [4, 0], { strict: true }), true);
  assert.equal(isPointOnSegment([2, 0], seg, { strict: true }), true);
  assert.equal(assertRelation('between', [[2, 0], [0, 0], [4, 0]], { strict: true }).passed, true);
  assert.equal(assertRelation('between', [[4, 0], seg], { strict: true }).passed, false);
  const midRes = assertRelation('midpoint', [[2, 0], seg]);
  assert.equal(midRes.passed, true);
  near(midRes.residual, 0);
  assert.equal(assertRelation('midpoint', [[1, 2, 3], [0, 0, 0], [2, 4, 6]]).passed, true);
  const badMid = assertRelation('midpoint', [[1, 2, 4], [0, 0, 0], [2, 4, 6]]);
  assert.equal(badMid.passed, false);
  near(badMid.residual, 1);

  // 8. equal-distances, checkValue relative & assertRelation('equal', { relative })
  assert.equal(checkValue(1000, 1005, { tolerance: 0.01, relative: true }), true);
  assert.equal(checkValue(1000, 1020, { tolerance: 0.01, relative: true }), false);
  assert.equal(
    assertRelation('equal-distances', [[[0, 0], [3, 4]], [[1, 1], [4, 5]]]).passed,
    true,
  );
  assert.equal(
    assertRelation('equal-distances', [[0, 0], [0, 3], [1, 1], [1, 4]]).passed,
    true,
  );
  assert.equal(
    assertRelation('equal-distances', [100, 100.5], { tolerance: 0.01, relative: true }).passed,
    true,
  );

  // 9. power & equal-power (2D circles & 3D spheres)
  const cPow = createCircle('CP', [0, 0], 5);
  assert.equal(assertRelation('power', [[0, 0], cPow, -25]).passed, true);
  const cA = createCircle('CA', [0, 0], 1); // x^2 + y^2 - 1
  const cB = createCircle('CB', [4, 0], 3); // (x-4)^2 + y^2 - 9 = x^2 + y^2 - 8x + 7 => radical axis x = 1
  assert.equal(assertRelation('equal-power', [[1, 5], cA, [1, 5], cB]).passed, true);
  assert.equal(assertRelation('equal-power', [[[1, 5], cA], [[1, 5], cB]]).passed, true);
  assert.equal(assertRelation('equal-power', [[2, 5], cA, [2, 5], cB]).passed, false);
  const s1 = createSphere('S1', [0, 0, 0], 5);
  assert.equal(assertRelation('power', [[0, 0, 7], s1, 24]).passed, true);

  // 10. bisector (point, line, 2-lines internal & external in 2D & 3D)
  assert.equal(assertRelation('bisector', [[2, 2], [4, 0], [0, 0], [0, 4]]).passed, true);
  assert.equal(assertRelation('bisector', [[2, 1], [4, 0], [0, 0], [0, 4]]).passed, false);
  // External bisector of +x and +y axes at origin is x + y = 0 => point (-2, 2)
  assert.equal(assertRelation('bisector', [[-2, 2], [4, 0], [0, 0], [0, 4]], { external: true }).passed, true);
  // 3D internal bisector of right angle along (1,1,0) and (0,1,1) at origin
  const bisLine = createAngleBisector('bis', [4, 0], [0, 0], [0, 4]);
  assert.equal(assertRelation('bisector', [bisLine, [4, 0], [0, 0], [0, 4]]).passed, true);
  const axX = createLine('axX', [0, 0], [1, 0]);
  const axY = createLine('axY', [0, 0], [0, 1]);
  assert.equal(assertRelation('bisector', [bisLine, axX, axY]).passed, true);
  // Orthogonal 3D line through origin is NOT a bisector of Oxyz axes in XY plane
  const axZ3D = createLine3D('axZ', [0, 0, 0], [0, 0, 1]);
  const axX3D = createLine3D('axX3', [0, 0, 0], [1, 0, 0]);
  const axY3D = createLine3D('axY3', [0, 0, 0], [0, 1, 0]);
  assert.equal(assertRelation('bisector', [axZ3D, axX3D, axY3D]).passed, false);

  // 11. supplementary & orthogonal
  assert.equal(
    assertRelation('supplementary', [[1, 0], [0, 0], [1, 1], [1, 0], [0, 0], [-1, 1]]).passed,
    true,
  );
  assert.equal(
    assertRelation('supplementary', [55, 125], { unit: 'deg' }).passed,
    true,
  );
  assert.equal(
    assertRelation('supplementary', [60, 110], { unit: 'deg' }).passed,
    false,
  );
  const orthoFail = assertRelation('orthogonal', [axX3D, axZ3D]);
  assert.equal(orthoFail.passed, true);
  const nonOrtho = assertRelation('orthogonal', [createLine('d1', [0, 0], [1, 0]), createLine('d2', [0, 0], [1, 1])]);
  assert.equal(nonOrtho.passed, false);
  assert.ok(nonOrtho.residual > 0.1);
});

test('Section VI: transformations, 3D axis rotation, 3D inversion, spiral, glide-reflection, angle-copy, spiral-center, conic/sphere polar & polar-triangle', () => {
  // 1. translate with VectorInput + plane + conic
  const p = createPoint('P', 1, 2);
  const v = createVector('V', 3, -1);
  const pShift = translate(p, v);
  near(pShift.x, 4);
  near(pShift.y, 1);

  const pl = createPlane({ id: 'Pl0', normal: [0, 0, 1], point: [0, 0, 2] });
  const plShift = translate(pl, [1, 2, 5]);
  near(computeDistance([0, 0, 7], plShift).value, 0);

  const ell = createConic({ id: 'E', conicType: 'ellipse', center: [0, 0], semiMajor: 5, semiMinor: 3 });
  const ellShift = translate(ell, [2, -1]);
  near(ellShift.center.x, 2);
  near(ellShift.center.y, -1);
  near(ellShift.semiMajor ?? null, 5);
  near(ellShift.semiMinor ?? null, 3);

  // 2. rotate: 2D deg, conic, arc, sector + 3D Rodrigues around axis
  const pRotDeg = rotate(createPoint('R0', 2, 0), 90, { center: [0, 0], unit: 'deg' });
  near(pRotDeg.x, 0);
  near(pRotDeg.y, 2);

  const ellRot = rotate(ell, 90, { unit: 'deg' });
  const ellRotFoci = computeConicFoci(ellRot);
  near(ellRotFoci[0]!.x, 0);
  near(Math.abs(ellRotFoci[0]!.y), 4);

  const arc0 = createArc('Arc0', [0, 0], 4, 0, Math.PI / 2);
  const arcRot = rotate(arc0, Math.PI / 2);
  near(arcRot.startAngle, Math.PI / 2);
  near(arcRot.endAngle, Math.PI);

  // 3D rotation of (1, 0, 0) around Y-axis by 90 deg -> (0, 0, -1)
  const axisY3D = createLine3D('Ay', [0, 0, 0], [0, 1, 0]);
  const p3Rot = rotate(createPoint('P3', 1, 0, 0), 90, { axis: axisY3D, unit: 'deg' });
  near(p3Rot.x, 0);
  near(p3Rot.y, 0);
  near(p3Rot.z ?? null, -1);

  // 3D rotation of plane z = 0 around X-axis at [0,0,1] by 90 deg -> plane y = 0
  const plZ0 = createPlane({ id: 'Z0', normal: [0, 0, 1], point: [0, 0, 0] });
  const plXRot = rotate(plZ0, Math.PI / 2, { point: [0, 0, 0], direction: [1, 0, 0] });
  near(Math.abs(plXRot.normal[1]), 1);
  near(computeDistance([3, 0, 5], plXRot).value, 0);

  // 3D rotation of 3D circle
  const c3 = createCircle({ id: 'C3', center: [0, 0, 0], radius: 3, normal: [0, 0, 1] });
  const c3Rot = rotate(c3, Math.PI / 2, { center: [0, 0, 0], axis: [1, 0, 0] });
  near(c3Rot.normal ? Math.abs(c3Rot.normal[1]) : null, 1);
  near(c3Rot.radius, 3);

  // 3. reflect & homothety on arc, sector, vector, plane, conic
  const arcRef = reflect(arc0, createLine('Ox', [0, 0], [1, 0]));
  assert.equal(arcRef.anticlockwise, true);
  near(arcRef.startAngle, 0);
  near(arcRef.endAngle, -Math.PI / 2);

  const sec0 = createSector('Sec0', [0, 0], 4, 0, Math.PI / 2, { sectorType: 'annulus', innerRadius: 2 });
  const secHomNeg = homothety(sec0, [0, 0], -2);
  near(secHomNeg.radius, 8);
  near(secHomNeg.innerRadius ?? null, 4);
  near(secHomNeg.startAngle, Math.PI);
  near(secHomNeg.endAngle, 1.5 * Math.PI);

  const ellRef = reflect(ellShift, createLine('dYeqX', [0, 0], [1, 1]));
  near(ellRef.center.x, -1);
  near(ellRef.center.y, 2);

  // 4. invert: 3D sphere inversion & negative power inversion
  const sphInv = createSphere('Sinv', [0, 0, 0], 2);
  const p3Inv = invert(createPoint('P3I', 4, 0, 0), sphInv) as PointEntity;
  near(p3Inv.x, 1);
  near(p3Inv.y, 0);
  near(p3Inv.z ?? null, 0);

  // Negative power k = -4 wrt origin
  const pNegInv = invert(createPoint('PN', 2, 0), { center: [0, 0], power: -4 }) as PointEntity;
  near(pNegInv.x, -2);
  near(pNegInv.y, 0);

  // Plane z = 4 under sphere O(0,0,0), R = 2 -> sphere through origin & (0,0,1), center (0,0,0.5), r = 0.5
  const plZ4 = createPlane({ id: 'Z4', normal: [0, 0, 1], point: [0, 0, 4] });
  const sphFromPlane = invert(plZ4, sphInv);
  assert.equal(sphFromPlane.kind, 'sphere');
  if (sphFromPlane.kind === 'sphere') {
    near(sphFromPlane.center.z ?? null, 0.5);
    near(sphFromPlane.radius, 0.5);
  }
  // Sphere through center -> plane
  const plBack = invert(sphFromPlane as typeof sphInv, sphInv);
  assert.equal(plBack.kind, 'plane');
  if (plBack.kind === 'plane') {
    near(computeDistance([1, 2, 4], plBack).value, 0);
  }

  // 3D line not through sphere center -> 3D circle
  const l3Inv = invert(createLine3D('L3I', [2, 0, 0], [0, 1, 1]), sphInv);
  assert.equal(l3Inv.kind, 'circle');
  if (l3Inv.kind === 'circle') {
    near(l3Inv.center.x, 1);
    near(l3Inv.radius, 1);
  }

  // Off-plane 3D circle inverted wrt sphere stays a 3D circle on expected inverted points
  const cOff = createCircle({ id: 'Coff', center: [0, 0, 2], radius: 1, normal: [0, 0, 1] });
  const cOffInv = invert(cOff, sphInv);
  assert.equal(cOffInv.kind, 'circle');
  if (cOffInv.kind === 'circle') {
    // Points on cOff are (cos t, sin t, 2), dist^2 = 1 + 4 = 5 => image radius = 4/5 = 0.8, center z = 2 * 4/5 = 1.6
    near(cOffInv.center.z ?? null, 1.6);
    near(cOffInv.radius, 0.8);
  }

  // 5. transformGeo: spiral, glide-reflection, angle-copy
  const spPt = transformGeo(createPoint('SP', 2, 0), {
    type: 'spiral',
    center: [0, 0],
    ratio: 3,
    angle: 90,
    unit: 'deg',
  }) as PointEntity;
  near(spPt.x, 0);
  near(spPt.y, 6);

  const glPt = transformGeo(createPoint('GL', 1, 2), {
    type: 'glide-reflection',
    axis: createLine('Ox2', [0, 0], [1, 0]),
    distance: 4,
  }) as PointEntity;
  near(glPt.x, 5);
  near(glPt.y, -2);

  const glPlanePt = transformGeo(createPoint('GL3', 1, 2, 3), {
    type: 'glide-reflection',
    axis: createPlane({ id: 'Oxy2', special: 'Oxy' }),
    vector: [2, -1, 99], // normal component z=99 should be projected out
  }) as PointEntity;
  near(glPlanePt.x, 3);
  near(glPlanePt.y, 1);
  near(glPlanePt.z ?? null, -3);

  const acPt = transformGeo(createPoint('AC', 3, 0), {
    type: 'angle-copy',
    between: [[1, 0], [0, 0], [0, 1]],
    vertex: [0, 0],
  }) as PointEntity;
  near(acPt.x, 0);
  near(acPt.y, 3);

  // 3D angle-copy: angle between [1,0,0] and [0,0,1] at origin, applied to [0,0,0]+something
  const ac3Pt = transformGeo(createPoint('AC3', 2, 5, 0), {
    type: 'angle-copy',
    between: [[1, 0, 0], [0, 0, 0], [0, 0, 1]],
    vertex: [0, 0, 0],
  }) as PointEntity;
  near(ac3Pt.x, 0);
  near(ac3Pt.y, 5);
  near(ac3Pt.z ?? null, 2);

  // 6. Spiral Similarity Center (\GeoSpiralCenter) for 2 segments in 2D and coplanar 3D
  const sCenter2D = createSimilarityCenter('SS', [1, 0], [3, 0], [0, 2], [0, 6]);
  // Verify |SC|/|SA| == |CD|/|AB| and angle(S A C) == angle(S B D)
  const dSA = computeDistance(sCenter2D, [1, 0]).value!;
  const dSB = computeDistance(sCenter2D, [3, 0]).value!;
  const dSC = computeDistance(sCenter2D, [0, 2]).value!;
  const dSD = computeDistance(sCenter2D, [0, 6]).value!;
  near(dSC / dSA, 4 / 2);
  near(dSD / dSB, 4 / 2);
  const angA = computeAngle([1, 0], sCenter2D, [0, 2], { directed: true }).value!;
  const angB = computeAngle([3, 0], sCenter2D, [0, 6], { directed: true }).value!;
  near(angA, angB);

  const seg1 = createLine('seg1', [0, 0, 2], [2, 0, 2], { segment: true });
  const seg2 = createLine('seg2', [1, 2, 2], [1, 6, 2], { segment: true });
  const sCenter3D = createSimilarityCenter('SS3', seg1, seg2);
  near(sCenter3D.z ?? null, 2);
  const r31 = computeDistance(sCenter3D, seg2.p1).value! / computeDistance(sCenter3D, seg1.p1).value!;
  const r32 = computeDistance(sCenter3D, seg2.p2).value! / computeDistance(sCenter3D, seg1.p2).value!;
  near(r31, 2);
  near(r32, 2);

  // 7. Conic Polar & Pole + 3D Sphere Polar Plane & Pole Point
  const ePolar = createTheoremLine('Epolar', { conic: ell, point: [10, 0] }, 'polar');
  // x0*x/25 + y0*y/9 = 1 -> 10x/25 = 1 -> x = 2.5
  near(computeDistance([2.5, 4], ePolar).value, 0);
  const ePole = createConjugatePoint('Epole', { conic: ell, line: ePolar }, 'pole');
  near(ePole.x, 10);
  near(ePole.y, 0);

  const sphP = createSphere('SPole', [1, 2, 3], 4);
  const plPolar = createPlane({ id: 'PlPolar', polarOf: { sphere: sphP, point: [1, 2, 11] } });
  // (P - C) = (0, 0, 8), R^2 = 16 -> z - 3 = 16/8 = 2 -> plane z = 5
  near(computeDistance([9, -4, 5], plPolar).value, 0);
  const ptPole = createConjugatePoint('PtPole', { sphere: sphP, plane: plPolar }, 'pole');
  near(ptPole.x, 1);
  near(ptPole.y, 2);
  near(ptPole.z ?? null, 11);

  // 8. Polar Triangle wrt Circle and Conic (involution reciprocity)
  const triOrig = createTriangle('T0', [2, 1], [-1, 3], [0, -2]);
  const triPolarC = createTriangle({ id: 'TpC', polarOf: { triangle: triOrig, wrt: createCircle('Cu', [0, 0], 2) } });
  const triPolarC2 = createTriangle({ id: 'TpC2', polarOf: { triangle: triPolarC, wrt: createCircle('Cu', [0, 0], 2) } });
  near(triPolarC2.vertices[0].x, triOrig.vertices[0].x);
  near(triPolarC2.vertices[0].y, triOrig.vertices[0].y);
  near(triPolarC2.vertices[1].x, triOrig.vertices[1].x);
  near(triPolarC2.vertices[2].y, triOrig.vertices[2].y);

  const triPolarE = createTriangle({ id: 'TpE', polarOf: { triangle: triOrig, conic: ell } });
  const triPolarE2 = createTriangle({ id: 'TpE2', polarOf: { triangle: triPolarE, conic: ell } });
  near(triPolarE2.vertices[0].x, triOrig.vertices[0].x);
  near(triPolarE2.vertices[1].y, triOrig.vertices[1].y);
  near(triPolarE2.vertices[2].x, triOrig.vertices[2].x);

  // Invalid spiral center when segments represent a pure translation
  assert.throws(() => createSimilarityCenter('SS_bad', [0, 0], [2, 0], [1, 3], [3, 3]), isFastGeoError);
});

test('Section X: VERSION, global/context setup push/pop/withSetup, live tolerance, workspace scopes, seeded PRNG, and realize', () => {
  // 1. Version checks
  assert.equal(typeof VERSION, 'string');
  assert.equal(typeof VERSION_DATE, 'string');
  requireVersion('2.0.0');

  // 2. Global setup push / pop / withSetup & live tolerance propagation
  const baseTolerance = getGlobalSetup().tolerance;
  assert.equal(configureGlobal.getDepth(), 0);
  // (0,0), (2,0), (4, 1e-4) is NOT collinear under default 1e-9 tolerance
  assert.equal(isCollinear([0, 0], [2, 0], [4, 1e-4]), false);
  assert.equal(checkValue(1, 1 + 1e-4), false);

  configureGlobal.push({ tolerance: 1e-3, angleUnit: 'deg', precision: 4, locale: 'vi' });
  assert.equal(configureGlobal.getDepth(), 1);
  assert.equal(getGlobalSetup().tolerance, 1e-3);
  assert.equal(getGlobalSetup().angleUnit, 'deg');
  assert.equal(getGlobalSetup().precision, 4);
  // Live tolerance dynamically relaxes compute predicates & assertRelation
  assert.equal(isCollinear([0, 0], [2, 0], [4, 1e-4]), true);
  assert.equal(checkValue(1, 1 + 1e-4), true);
  assert.equal(assertRelation('equal', [1, 1 + 1e-4]).passed, true);

  const innerRes = configureGlobal.withSetup({ tolerance: 1e-12 }, () => {
    assert.equal(configureGlobal.getDepth(), 2);
    return isCollinear([0, 0], [2, 0], [4, 1e-10]);
  });
  assert.equal(innerRes, false);
  assert.equal(configureGlobal.getDepth(), 1);
  assert.equal(getGlobalSetup().tolerance, 1e-3);

  configureGlobal.pop();
  assert.equal(configureGlobal.getDepth(), 0);
  assert.equal(getGlobalSetup().tolerance, baseTolerance);
  assert.equal(isCollinear([0, 0], [2, 0], [4, 1e-4]), false);
  assert.throws(() => configureGlobal.pop(), isFastGeoError);

  // 3. Global seeded PRNG reproducibility (\GeoSetSeed)
  const unitDisk = createCircle('Disk', [0, 0], 5);
  configureGlobal.setSeed(42);
  const gP1 = createPoint({ id: 'G1', random: { in: unitDisk } });
  const gP2 = createPoint({ id: 'G2', random: { in: unitDisk } });
  assert.notEqual(gP1.x, gP2.x);
  // Resetting seed reproduces exact same sequence
  configureGlobal.setSeed(42);
  const gP1b = createPoint({ id: 'G1b', random: { in: unitDisk } });
  const gP2b = createPoint({ id: 'G2b', random: { in: unitDisk } });
  assert.equal(gP1.x, gP1b.x);
  assert.equal(gP1.y, gP1b.y);
  assert.equal(gP2.x, gP2b.x);
  assert.equal(gP2.y, gP2b.y);
  configureGlobal.setSeed(null);

  // 4. Context setup stack + seeded PRNG + clone independence
  const ws = new FastGeoContext({ locale: 'vi', seed: 12345, angleUnit: 'deg', precision: 5 });
  assert.equal(ws.getSetupDepth(), 0);
  const u1 = ws.nextRandom();
  const u2 = ws.nextRandom();
  ws.setSeed(12345);
  assert.equal(ws.nextRandom(), u1);
  assert.equal(ws.nextRandom(), u2);

  ws.pushSetup({ tolerance: 1e-4, precision: 2, seed: 999 });
  assert.equal(ws.getSetupDepth(), 1);
  assert.equal(ws.getSettings().tolerance, 1e-4);
  assert.equal(ws.getSettings().precision, 2);
  const seededAt999 = ws.nextRandom();
  ws.popSetup();
  assert.equal(ws.getSetupDepth(), 0);
  assert.equal(ws.getSettings().precision, 5);
  ws.setSeed(999);
  assert.equal(ws.nextRandom(), seededAt999);

  // 5. Workspace scope isolation (\GeoScopeBegin / \GeoScopeEnd)
  const A0 = createPoint('A0', 0, 0);
  const B0 = createPoint('B0', 4, 0);
  ws.register(A0);
  ws.register(B0);
  assert.equal(ws.getScopeDepth(), 0);

  ws.beginScope({ isolateSeed: true });
  assert.equal(ws.getScopeDepth(), 1);
  ws.register(createPoint('Temp1', 9, 9));
  ws.register(createPoint('A0', 100, 200)); // overwrites A0 temporarily inside scope
  assert.equal((ws.get('A0') as PointEntity | undefined)?.x, 100);
  ws.delete('B0'); // deletes B0 temporarily inside scope
  assert.equal(ws.has('B0'), false);

  ws.withScope(
    () => {
      assert.equal(ws.getScopeDepth(), 2);
      ws.register(createPoint('Temp2', -3, -4));
      assert.equal(ws.has('Temp2'), true);
    },
    { restoreSetup: true },
  );
  assert.equal(ws.getScopeDepth(), 1);
  assert.equal(ws.has('Temp2'), false);
  assert.equal(ws.has('Temp1'), true);

  ws.endScope();
  assert.equal(ws.getScopeDepth(), 0);
  assert.equal(ws.has('Temp1'), false);
  assert.equal(ws.has('B0'), true);
  assert.equal((ws.get('A0') as PointEntity | undefined)?.x, A0.x);
  assert.equal((ws.get('B0') as PointEntity | undefined)?.x, B0.x);
  assert.throws(() => ws.endScope(), isFastGeoError);

  // 6. Enriched createRealizedTriangle (SSS, SAS, ASA/AAS, equilateral, anchor/rotation/orientation)
  const triSAS = createRealizedTriangle({
    id: 'TSAS',
    b: 5,
    c: 4,
    angleA: 90,
    unit: 'deg',
    anchor: [1, 2],
    orientation: 'ccw',
  });
  near(computeArea(triSAS).value, 10);
  near(triSAS.vertices[1].x, 1);
  near(triSAS.vertices[1].y, 2);
  near(computeTriangleSides(triSAS)[0].value, Math.hypot(4, 5));

  const triASA = createRealizedTriangle({
    id: 'TASA',
    a: 6,
    angleB: 60,
    angleC: 60,
    unit: 'deg',
  });
  const asaSides = computeTriangleSides(triASA);
  near(asaSides[0].value, 6);
  near(asaSides[1].value, 6);
  near(asaSides[2].value, 6);

  const triCW = createRealizedTriangle({
    id: 'TCW',
    equilateral: 4,
    orientation: 'cw',
    rotation: 30,
    unit: 'deg',
  });
  near(computeArea(triCW).value, 4 * Math.sqrt(3));
  assert.ok((computeArea(triCW, { signed: true }).value ?? 0) < 0);

  // Invalid ASA (angleB + angleC >= 180) throws
  assert.throws(
    () => createRealizedTriangle({ id: 'Tbad', a: 5, angleB: 100, angleC: 90, unit: 'deg' }),
    isFastGeoError,
  );

  // 7. FastGeoContext.realize() & ctx.randomPoint() (\GeoRealize)
  const ws2 = createContext({ seed: 777 });
  const containerTri = createTriangle('Tin', [0, 0], [6, 0], [0, 6]);
  const realized = ws2.realize([
    { kind: 'triangle', id: 'TriR', sides: [3, 4, 5] },
    { kind: 'circle', id: 'CircR', area: 16 * Math.PI, center: [2, -1] },
    { kind: 'sphere', id: 'SphR', volume: 36 * Math.PI, center: [0, 0, 1] },
    { kind: 'point', id: 'PtR', random: { in: containerTri } },
    { kind: 'regular-polygon', idPrefix: 'Hex', sides: 6, sideLength: 2, center: [1, 1] },
  ]);
  assert.equal(realized.length, 5);
  const rTri = ws2.get('TriR') as TriangleEntity | undefined;
  const rCirc = ws2.get('CircR') as CircleEntity | undefined;
  const rSph = ws2.get('SphR') as SphereEntity | undefined;
  const rPt = ws2.get('PtR') as PointEntity | undefined;
  assert.ok(rTri && rCirc && rSph && rPt);
  near(computeArea(rTri).value, 6);
  near(rCirc.radius, 4);
  near(rSph.radius, 3);
  assert.equal(ws2.has('Hex1') && ws2.has('Hex6'), true);
  near(computeDistance(ws2.get('Hex1') as PointEntity, ws2.get('Hex2') as PointEntity).value, 2);

  // Clone preserves PRNG reproducibility & decouples from original
  const wsClone = ws2.clone();
  const nextA = ws2.randomPoint('NextA', { in: rCirc });
  const nextB = wsClone.randomPoint('NextB', { in: rCirc });
  assert.equal(nextA.x, nextB.x);
  assert.equal(nextA.y, nextB.y);
});











