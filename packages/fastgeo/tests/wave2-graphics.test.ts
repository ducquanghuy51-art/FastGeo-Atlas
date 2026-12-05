import test from 'node:test';
import assert from 'node:assert/strict';

import {
  axesLayer,
  buildScene,
  createSceneBuilder,
  fitViewport,
  getSceneLatexLabels,
  hitTestScene,
  legendLayer,
  niceTicks,
  toViewportPoint,
  createFigure,
} from '../src/ir/index.js';
import { renderSvg, SvgDriver } from '../src/drivers/svg/index.js';
import { CanvasDriver, renderCanvas } from '../src/drivers/canvas/index.js';
import { isFastGeoError } from '../src/errors/index.js';
import type { Canvas2DContextLike, CoreEntityKind, BaseEntity } from '../src/types/index.js';

function createMockCtx() {
  const ops: string[] = [];
  const noop = () => {};
  const ctx: Canvas2DContextLike = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '12px sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    save: () => ops.push('save'),
    restore: () => ops.push('restore'),
    setTransform: () => ops.push('setTransform'),
    clearRect: () => ops.push('clearRect'),
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    rect: noop,
    clip: () => ops.push('clip'),
    fill: () => ops.push('fill'),
    stroke: () => ops.push('stroke'),
    fillRect: () => ops.push('fillRect'),
    strokeRect: () => ops.push('strokeRect'),
    fillText: () => ops.push('fillText'),
    setLineDash: noop,
  };
  return { ctx, ops };
}

test('fastgeo v2 niceTicks, fitViewport & toViewportPoint', () => {
  const ticks = niceTicks([-3.2, 7.8], 6);
  assert.ok(ticks.step > 0);
  assert.ok(ticks.values.length >= 2);
  assert.ok(Object.isFrozen(ticks));

  const vp = fitViewport([[0, 0], [4, 3]], { width: 400, height: 300, padding: 20 });
  assert.ok(Object.isFrozen(vp));
  const px = toViewportPoint(vp, [2, 1.5]);
  assert.equal(px.length, 2);
  assert.ok(px[0] > 20 && px[0] < 380);
});

test('fastgeo v2 buildScene, createSceneBuilder, hitTestScene & getSceneLatexLabels', () => {
  const scene = createSceneBuilder({ title: 'Demo <Scene>', bounds: { x: [-4, 4], y: [-4, 4] } })
    .addCircle({ id: 'C1', center: [0, 0], radiusPx: 10, stroke: '#1d4ed8', fill: '#93c5fd' })
    .addLine({ id: 'L1', from: [-2, -2], to: [2, 2], stroke: '#b91c1c' })
    .addText({ id: 'T1', at: [1, 1], text: 'f(x)', latex: 'f(x) = x^2' })
    .addLegend([{ label: 'Series 1', color: '#1d4ed8' }])
    .build();

  assert.equal(scene.kind, 'scene');
  assert.ok(Object.isFrozen(scene));
  assert.ok(scene.layers.length >= 3);

  const centerPx = toViewportPoint(scene.viewport, [0, 0]);
  const hit = hitTestScene(scene, centerPx, 12);
  assert.equal(hit.hit, true);
  assert.equal(hit.targetId, 'C1');

  const miss = hitTestScene(scene, [5, 5], 2);
  assert.equal(miss.hit, false);

  const labels = getSceneLatexLabels(scene);
  assert.equal(labels.length, 1);
  assert.equal(labels[0]?.latex, 'f(x) = x^2');
  assert.ok(Object.isFrozen(labels));

  assert.throws(
    () => buildScene([], { unknownOpt: true } as unknown as Record<string, unknown>),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_OPTION',
  );
  const figScene = createFigure().addCircle({ id: 'P1', center: [1, 1], radiusPx: 5 }).build();
  assert.equal(figScene.kind, 'scene');

  const vp = fitViewport({ x: [-2, 2], y: [-2, 2] });
  assert.equal(axesLayer(vp).id, 'axes');
  assert.equal(legendLayer([{ label: 'A', color: '#000' }], vp).id, 'legend');
});

test('fastgeo v2 SvgDriver & renderSvg (SSR-safe + direct entity)', () => {
  const scene = createSceneBuilder({ title: 'A & B <Test>' })
    .addPolyline({ id: 'Poly', points: [[-2, 0], [0, 2], [2, 0]], closed: true })
    .build();
  const svg = new SvgDriver().renderToString(scene);
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes('A &amp; B &lt;Test&gt;'));
  assert.ok(svg.endsWith('</svg>'));

  const entity = { kind: 'function', id: 'E1' } as unknown as BaseEntity<CoreEntityKind>;
  const directSvg = renderSvg(entity);
  assert.ok(directSvg.includes('<circle'));
});

test('fastgeo v2 CanvasDriver & renderCanvas (CanvasLike & direct Context2D)', () => {
  const scene = createSceneBuilder()
    .addLine({ id: 'L', from: [-1, 0], to: [1, 0] })
    .build();

  const m1 = createMockCtx();
  const res1 = renderCanvas(scene, { getContext: () => m1.ctx, setAttribute: () => {} });
  assert.ok(res1.drawCalls > 0);
  assert.ok(m1.ops.includes('save'));
  assert.ok(m1.ops.includes('setTransform'));
  assert.ok(m1.ops.includes('clip'));
  assert.ok(m1.ops.includes('restore'));

  const m2 = createMockCtx();
  const res2 = new CanvasDriver({ dpr: 2 }).render(scene, m2.ctx);
  assert.ok(res2.drawCalls > 0);

  assert.throws(
    () => renderCanvas(scene, {} as unknown as Canvas2DContextLike),
    (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_OPTION',
  );
});
