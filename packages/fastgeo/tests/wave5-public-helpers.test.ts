import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computePointToSegmentDistance,
  computeTriangleSides,
  createLine,
  createPoint,
  createTriangle,
  fromBarycentric,
  isPointOnSegment,
  projectPointOnLine,
  toBarycentric,
} from '../src/index.js';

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
