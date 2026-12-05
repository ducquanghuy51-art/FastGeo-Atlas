// Full 94-symbol Section-6 compliant MWE registry for fastcalc (v2.0.0)
// Every public runtime symbol directly imports & invokes itself on a distinct mathematical scenario.

export const FASTCALC_ALL_MWES = {
  // === 1. Configuration, Version & Context (8) ===
  VERSION: `import { VERSION } from 'fastcalc';

return { package: 'fastcalc', version: VERSION, major: Number(VERSION.split('.')[0]) };`,

  VERSION_DATE: `import { VERSION_DATE } from 'fastcalc';

return { releaseDate: VERSION_DATE, year: Number(VERSION_DATE.slice(0, 4)) };`,

  requireVersion: `import { requireVersion, VERSION } from 'fastcalc';

requireVersion('2.0.0');
return { verifiedMin: '2.0.0', activeVersion: VERSION, compatible: true };`,

  configureGlobal: `import { configureGlobal, getGlobalSetup } from 'fastcalc';

const updated = configureGlobal({ theme: 'nordic-textbook', tolerance: 1e-7 });
return { appliedTheme: updated.theme, tolerance: getGlobalSetup().tolerance };`,

  getGlobalSetup: `import { getGlobalSetup } from 'fastcalc';

const cfg = getGlobalSetup();
return { locale: cfg.locale, theme: cfg.theme, tolerance: cfg.tolerance };`,

  FastCalcContext: `import { FastCalcContext, createFunction, computeSummary } from 'fastcalc';

const isolated = new FastCalcContext({ locale: 'en' });
createFunction('x^3 - 3*x', { id: 'isoCubic', context: isolated });
const summary = computeSummary(isolated.get('isoCubic'), { range: [-2, 2] });
return { stored: isolated.list(), range: summary.range, roots: summary.roots };`,

  createContext: `import { createContext, createFunction, computeDomain } from 'fastcalc';

const calcCtx = createContext({ locale: 'vi' });
const fn = createFunction('sqrt(x - 2)', { id: 'ctxSqrt', context: calcCtx });
const dom = computeDomain(fn, { range: [0, 8] });
return { id: fn.id, intervals: dom.intervals, contextType: calcCtx.constructor.name };`,

  defaultContext: `import { defaultContext, createFunction } from 'fastcalc';

const fn = createFunction('x^2 - 4*x + 3', { id: 'defQuad', context: defaultContext });
return { registeredId: fn.id, hasDefault: defaultContext.has('defQuad') };`,

  // === 2. Parser & AST (6) ===
  MAX_AST_DEPTH: `import { MAX_AST_DEPTH, parseExpression } from 'fastcalc';

const ast = parseExpression('sin(x^2 + 1)');
return { maxDepth: MAX_AST_DEPTH, rootKind: ast.kind };`,

  MAX_EXPRESSION_LENGTH: `import { MAX_EXPRESSION_LENGTH, parseExpression } from 'fastcalc';

const expr = 'x^3 - 2*x + 5';
const ast = parseExpression(expr);
return { maxLen: MAX_EXPRESSION_LENGTH, exprLen: expr.length, parsedKind: ast.kind };`,

  parseExpression: `import { parseExpression } from 'fastcalc';

const ast = parseExpression('2*x^2 + 3*x - 7');
return { kind: ast.kind, op: ast.kind === 'binary' ? ast.op : null };`,

  evaluateAst: `import { parseExpression, evaluateAst } from 'fastcalc';

const ast = parseExpression('a*x^2 + b*x + c');
const value = evaluateAst(ast, { a: 2, b: -3, c: 4, x: 5 });
return { value, expected: 39 };`,

  compileExpression: `import { compileExpression } from 'fastcalc';

const evalPoly = compileExpression('x^3 - 6*x + 1');
return { atZero: evalPoly({ x: 0 }), atTwo: evalPoly({ x: 2 }) };`,

  extractVariables: `import { parseExpression, extractVariables } from 'fastcalc';

const ast = parseExpression('m*x + n*sin(t)');
const vars = extractVariables(ast);
return { variables: [...vars] };`,

  // === 3. Core Factories & Helpers (14) ===
  createFunction: `import { createFunction } from 'fastcalc';

const quad = createFunction('2*x^2 - 8*x + 6', { id: 'parabola' });
return { id: quad.id, kind: quad.kind, atThree: quad.evaluate(3) };`,

  createPiecewise: `import { createPiecewise } from 'fastcalc';

const pw = createPiecewise([
  { range: [-5, 0], expr: '-x + 1' },
  { range: [0, 5], expr: 'x^2 + 1' },
], { id: 'pwRamp' });
return { id: pw.id, atNeg2: pw.evaluate(-2), atTwo: pw.evaluate(2) };`,

  createParametric: `import { createParametric } from 'fastcalc';

const lissajous = createParametric('3*cos(t)', '2*sin(2*t)', {
  id: 'lissajous',
  tRange: [0, 2 * Math.PI],
});
return { id: lissajous.id, start: lissajous.evaluate(0) };`,

  createPolar: `import { createPolar } from 'fastcalc';

const rose = createPolar('2*cos(3*t)', {
  id: 'rose3',
  thetaRange: [0, Math.PI],
});
return { id: rose.id, rAtZero: rose.evaluateRadius(0), ptAtZero: rose.evaluate(0) };`,

  createImplicit: `import { createImplicit } from 'fastcalc';

const folium = createImplicit('x^3 + y^3 - 3*x*y', {
  id: 'folium',
  bounds: { x: [-3, 3], y: [-3, 3] },
});
return { id: folium.id, residualAtOrigin: folium.evaluate(0, 0) };`,

  createConic: `import { createConic } from 'fastcalc';

const ellipse = createConic({ type: 'ellipse', center: [1, -1], a: 4, b: 2 }, { id: 'ell1' });
return { id: ellipse.id, conicType: ellipse.conicType, atCenter: ellipse.evaluate(1, -1) };`,

  createPolyline: `import { createPolyline } from 'fastcalc';

const tri = createPolyline([[0, 0], [4, 0], [2, 3]], { id: 'triWave', closed: true });
return { id: tri.id, vertexCount: tri.points.length, closed: tri.closed };`,

  createSpline: `import { createSpline } from 'fastcalc';

const sp = createSpline([[0, 0], [1, 2], [3, 1], [4, 3]], { id: 'smoothSp', tension: 0.5 });
return { id: sp.id, midpoint: sp.evaluate(0.5) };`,

  createAccumulation: `import { createAccumulation } from 'fastcalc';

const acc = createAccumulation('x^2', { id: 'accCubic', lowerBound: 0, steps: 100 });
return { id: acc.id, atThree: Number(acc.evaluate(3).toFixed(4)) };`,

  createComposite: `import { createComposite } from 'fastcalc';

const comp = createComposite('sin(x)', 'x^2 + 1', { id: 'sinQuad' });
return { id: comp.id, atZero: Number(comp.evaluate(0).toFixed(4)) };`,

  createTransform: `import { createTransform } from 'fastcalc';

const absFold = createTransform('x^2 - 4', 'absY', { id: 'absParabola' });
return { id: absFold.id, atZero: absFold.evaluate(0), atTwo: absFold.evaluate(2) };`,

  derivePiecewiseBranch: `import { createPiecewise, derivePiecewiseBranch } from 'fastcalc';

const pw = createPiecewise([
  { range: [-3, 1], expr: '2*x + 3' },
  { range: [1, 5], expr: 'x^2 + 4' },
], { id: 'pwSrc' });
const branch = derivePiecewiseBranch(pw, 1, { id: 'secondBranch' });
return { id: branch.id, atThree: branch.evaluate(3) };`,

  deriveParams: `import { createFunction, deriveParams } from 'fastcalc';

const parametricFn = createFunction('a*x^2 + b*x + c', {
  id: 'paramQuad',
  params: { a: 2 },
});
const derived = deriveParams(parametricFn, { b: -5 });
return { names: derived.names, unbound: derived.unbound };`,

  formatNumber: `import { formatNumber } from 'fastcalc';

return {
  cleanZero: formatNumber(-0),
  rounded: formatNumber(Math.PI, { decimals: 3, trimTrailingZeros: true }),
};`,

  // === 4. Compute Functions (32) ===
  computeArcLength: `import { createFunction, computeArcLength } from 'fastcalc';

const lineFn = createFunction('0.75*x + 1', { id: 'arcLine' });
const res = computeArcLength(lineFn, { range: [0, 4], steps: 100 });
return { length: Number(res.length.toFixed(4)), expected: 5 };`,

  computeArea: `import { createFunction, computeArea } from 'fastcalc';

const upper = createFunction('4 - x^2', { id: 'upperCap' });
const lower = createFunction('x^2', { id: 'lowerBowl' });
const res = computeArea(upper, { range: [-1.4142, 1.4142], second: lower, steps: 200 });
return { area: Number(res.area.toFixed(3)), signed: res.signed };`,

  computeAsymptotes: `import { createFunction, computeAsymptotes } from 'fastcalc';

const rat = createFunction('(2*x^2 + 1) / (x - 1)', { id: 'ratAsymp' });
const res = computeAsymptotes(rat, { range: [-10, 10] });
return { vertical: res.vertical, oblique: res.oblique };`,

  computeCentroid: `import { createFunction, computeCentroid } from 'fastcalc';

const semi = createFunction('sqrt(4 - x^2)', { id: 'semiDisk' });
const res = computeCentroid(semi, { range: [-2, 2], steps: 200 });
return { cx: Number(res.centroid[0].toFixed(3)), cy: Number(res.centroid[1].toFixed(3)) };`,

  computeConcavity: `import { createFunction, computeConcavity } from 'fastcalc';

const cubic = createFunction('x^3 - 3*x^2 + 2', { id: 'concCubic' });
const res = computeConcavity(cubic, { range: [-1, 3], samples: 120 });
return { intervals: res.intervals.length, inflectionPoints: res.inflectionPoints };`,

  computeConic: `import { createConic, computeConic } from 'fastcalc';

const hyp = createConic({ type: 'hyperbola', center: [0, 0], a: 3, b: 4 }, { id: 'hyp1' });
const info = computeConic(hyp);
return { conicType: info.conicType, eccentricity: info.eccentricity, fociCount: info.foci.length };`,

  computeContinuity: `import { createPiecewise, computeContinuity } from 'fastcalc';

const stepFn = createPiecewise([
  { range: [-3, 1], expr: 'x + 1' },
  { range: [1, 4], expr: 'x + 3' },
], { id: 'jumpFn' });
const res = computeContinuity(stepFn, { at: 1 });
return { continuous: res.continuous, discontinuityType: res.discontinuityType };`,

  computeCurveIntersections: `import { createFunction, computeCurveIntersections } from 'fastcalc';

const f1 = createFunction('x^2', { id: 'parab' });
const f2 = createFunction('2*x + 3', { id: 'secant' });
const pts = computeCurveIntersections(f1, f2, { range: [-2, 4], samples: 200 });
return { count: pts.length, points: pts };`,

  computeCurvePath: `import { createFunction, computeCurvePath } from 'fastcalc';

const wave = createFunction('cos(2*x)', { id: 'cosWave' });
const pts = computeCurvePath(wave, { range: [0, Math.PI], samples: 16 });
return { pointCount: pts.length, first: pts[0], last: pts[pts.length - 1] };`,

  computeDifferentiability: `import { createFunction, computeDifferentiability } from 'fastcalc';

const cusp = createFunction('abs(x - 2)', { id: 'absCorner' });
const res = computeDifferentiability(cusp, { at: 2 });
return {
  differentiable: res.differentiable,
  leftDerivative: res.leftDerivative,
  rightDerivative: res.rightDerivative,
};`,

  computeDomain: `import { createFunction, computeDomain } from 'fastcalc';

const invSqrt = createFunction('1 / sqrt(9 - x^2)', { id: 'domInvSqrt' });
const dom = computeDomain(invSqrt, { range: [-5, 5], samples: 200 });
return { intervals: dom.intervals, excludedCount: dom.excludedPoints.length };`,

  computeIntegral: `import { createFunction, computeIntegral } from 'fastcalc';

const expBell = createFunction('exp(-x^2)', { id: 'gaussIntegrand' });
const res = computeIntegral(expBell, { range: [0, 1], steps: 100 });
return { value: Number(res.value.toFixed(4)), steps: res.steps };`,

  computeInverse: `import { createFunction, computeInverse } from 'fastcalc';

const mono = createFunction('x^3 + x', { id: 'monoCube' });
const inv = computeInverse(mono, { range: [-2, 2], samples: 100 });
return {
  isMonotonic: inv.isMonotonic,
  direction: inv.direction,
  invAtTen: inv.evaluateInverse(10),
};`,

  computeKinematics: `import { createParametric, computeKinematics } from 'fastcalc';

const helix2d = createParametric('2*cos(t)', '2*sin(t)', { id: 'orbit', tRange: [0, 2 * Math.PI] });
const kin = computeKinematics(helix2d, { at: Math.PI / 4 });
return { speed: Number(kin.speed.toFixed(4)), curvature: Number(kin.curvature.toFixed(4)) };`,

  computeLimit: `import { createFunction, computeLimit } from 'fastcalc';

const sinc = createFunction('sin(x) / x', { id: 'sincFn' });
const lim = computeLimit(sinc, { at: 0, direction: 'both' });
return { exists: lim.exists, value: lim.value };`,

  computeLineRelation: `import { createFunction, computeLineRelation } from 'fastcalc';

const f = createFunction('x^2', { id: 'relParab' });
const res = computeLineRelation(f, { line: { slope: 2, intercept: -1 }, range: [-2, 4] });
return { relation: res.relation, intersections: res.intersections };`,

  computeNormal: `import { createFunction, computeNormal } from 'fastcalc';

const curve = createFunction('x^2', { id: 'normParab' });
const norm = computeNormal(curve, { at: 1 });
return { slope: Number(norm.slope.toFixed(3)), equation: norm.equation };`,

  computeOptimum: `import { createFunction, computeOptimum } from 'fastcalc';

const quartic = createFunction('x^4 - 4*x^2 + 1', { id: 'doubleWell' });
const opt = computeOptimum(quartic, { range: [-2.5, 2.5], samples: 200 });
return { min: opt.min, max: opt.max, localMinCount: opt.localMinima.length };`,

  computeParamCondition: `import { computeParamCondition } from 'fastcalc';

const res = computeParamCondition('x^2 - m*x + 1', {
  paramName: 'm',
  paramRange: [-4, 4],
  xRange: [-5, 5],
  paramSteps: 16,
  predicate: (rootsCount) => rootsCount === 2,
});
return { paramName: res.paramName, matchingCount: res.matchingValues.length, totalTested: res.totalTested };`,

  computeParametricAnalysis: `import { createParametric, computeParametricAnalysis } from 'fastcalc';

const cycloid = createParametric('t - sin(t)', '1 - cos(t)', {
  id: 'cycloid',
  tRange: [0, 2 * Math.PI],
});
const info = computeParametricAnalysis(cycloid, { steps: 120 });
return { arcLength: Number(info.arcLength.toFixed(3)), endPoint: info.endPoint };`,

  computeSolid: `import { createFunction, computeSolid } from 'fastcalc';

const coneLine = createFunction('0.5*x', { id: 'coneGen' });
const solid = computeSolid(coneLine, { range: [0, 4], axis: 'x', steps: 100 });
return { volume: Number(solid.volume.toFixed(3)), axis: solid.axis };`,

  computeSolutionsAt: `import { createFunction, computeSolutionsAt } from 'fastcalc';

const trig = createFunction('sin(x)', { id: 'trigWave' });
const roots = computeSolutionsAt(trig, { range: [0, 7], y: 0.5, samples: 200 });
return { solutionCount: roots.length, firstRoot: roots[0] };`,

  computeSpecialPoints: `import { createFunction, computeSpecialPoints } from 'fastcalc';

const poly = createFunction('x^3 - 3*x', { id: 'specCubic' });
const pts = computeSpecialPoints(poly, { range: [-2.5, 2.5] });
return {
  xIntercepts: pts.xIntercepts.length,
  yIntercept: pts.yIntercept,
  extrema: pts.extrema.length,
};`,

  computeSummary: `import { createFunction, computeSummary } from 'fastcalc';

const fn = createFunction('x^2 - 2*x - 3', { id: 'sumQuad' });
const summary = computeSummary(fn, { range: [-2, 4] });
return { roots: summary.roots, yIntercept: summary.yIntercept, min: summary.min };`,

  computeSurfaceArea: `import { createFunction, computeSurfaceArea } from 'fastcalc';

const frustum = createFunction('x + 1', { id: 'frustumLine' });
const res = computeSurfaceArea(frustum, { range: [0, 2], steps: 100 });
return { surfaceArea: Number(res.surfaceArea.toFixed(3)), range: res.range };`,

  computeSymmetry: `import { createFunction, computeSymmetry } from 'fastcalc';

const oddFn = createFunction('x^3 - 5*x', { id: 'oddCubic' });
const sym = computeSymmetry(oddFn, { range: [-4, 4] });
return { symmetry: sym.symmetry, isEven: sym.isEven, isOdd: sym.isOdd };`,

  computeTangents: `import { createFunction, computeTangents } from 'fastcalc';

const expFn = createFunction('exp(x)', { id: 'expCurve' });
const tan = computeTangents(expFn, { at: 0 });
return { slope: Number(tan.slope.toFixed(3)), equation: tan.equation };`,

  computeTaylor: `import { createFunction, computeTaylor } from 'fastcalc';

const cosFn = createFunction('cos(x)', { id: 'cosTaylor' });
const taylor = computeTaylor(cosFn, { at: 0, degree: 4 });
return { degree: taylor.degree, coeffs: taylor.coefficients.map((c) => Number(c.toFixed(3))) };`,

  computeValueTable: `import { createFunction, computeValueTable } from 'fastcalc';

const recip = createFunction('1 / (x - 1)', { id: 'recipFn' });
const tbl = computeValueTable(recip, { xValues: [-1, 0, 1, 2, 3] });
return { rowCount: tbl.rows.length, atOne: tbl.rows[2].y };`,

  computeVariationTable: `import { createFunction, computeVariationTable } from 'fastcalc';

const cubic = createFunction('x^3 - 3*x + 2', { id: 'varCubic' });
const vt = computeVariationTable(cubic, { range: [-2, 2], samples: 120 });
return { pointCount: vt.points.length, intervalCount: vt.intervals.length };`,

  solveOde: `import { solveOde } from 'fastcalc';

const sol = solveOde((x, y) => x - y, { x0: 0, y0: 1, xEnd: 2, steps: 40, method: 'rk4' });
return { method: sol.method, finalPoint: sol.finalPoint };`,

  solveOdeRk4: `import { solveOdeRk4 } from 'fastcalc';

const sol = solveOdeRk4('-2*x*y', { x0: 0, y0: 1, xEnd: 1, steps: 50 });
return { steps: sol.steps, finalY: Number(sol.finalPoint[1].toFixed(4)) };`,

  // === 5. Scene IR (9) ===
  niceTicks: `import { niceTicks } from 'fastcalc/ir';

const ticks = niceTicks([-3.7, 8.2], 6);
return { step: ticks.step, values: ticks.values };`,

  fitViewport: `import { fitViewport } from 'fastcalc/ir';

const vp = fitViewport({ x: [-4, 4], y: [-2, 6] }, { width: 480, height: 320, padding: 32 });
return { width: vp.width, height: vp.height, xStep: vp.xTicks.step };`,

  toViewportPoint: `import { fitViewport, toViewportPoint } from 'fastcalc/ir';

const vp = fitViewport({ x: [0, 10], y: [0, 10] }, { width: 400, height: 400, padding: 20 });
const px = toViewportPoint(vp, [5, 5]);
return { pixelX: px[0], pixelY: px[1] };`,

  axesLayer: `import { fitViewport, axesLayer } from 'fastcalc/ir';

const vp = fitViewport({ x: [-5, 5], y: [-5, 5] }, { width: 400, height: 300 });
const layer = axesLayer(vp, 'nordic-textbook');
return { id: layer.id, primitiveCount: layer.primitives.length };`,

  legendLayer: `import { fitViewport, legendLayer } from 'fastcalc/ir';

const vp = fitViewport({ x: [-3, 3], y: [-2, 2] }, { width: 420, height: 280 });
const layer = legendLayer([
  { label: 'f(x) = sin(x)', color: '#1d4ed8' },
  { label: 'g(x) = cos(x)', color: '#dc2626', dash: [4, 4] },
], vp);
return { id: layer.id, primitiveCount: layer.primitives.length };`,

  buildScene: `import { createFunction } from 'fastcalc';
import { buildScene } from 'fastcalc/ir';

const f = createFunction('x^2 - 2', { id: 'sceneParabola' });
const scene = buildScene([f], { title: 'Parabola', width: 480, height: 320 });
return { kind: scene.kind, layerCount: scene.layers.length, theme: scene.theme };`,

  createSceneBuilder: `import { createSceneBuilder } from 'fastcalc/ir';

const scene = createSceneBuilder({ title: 'Builder Demo', width: 400, height: 300 })
  .setViewport({ x: [-2, 2], y: [-1, 4] })
  .addPolyline({ id: 'curve', points: [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]], stroke: '#2563eb' })
  .addLegend([{ label: 'y = x^2', color: '#2563eb' }])
  .build();
return { kind: scene.kind, layers: scene.layers.map((l) => l.id) };`,

  hitTestScene: `import { createSceneBuilder, hitTestScene, toViewportPoint } from 'fastcalc/ir';

const scene = createSceneBuilder({ width: 400, height: 300 })
  .setViewport({ x: [0, 4], y: [0, 4] })
  .addCircle({ id: 'peakPt', center: [2, 2], radiusPx: 6, fill: '#dc2626' })
  .build();
const targetPx = toViewportPoint(scene.viewport, [2, 2]);
const hit = hitTestScene(scene, targetPx, 10);
return { hit: hit.hit, targetId: hit.targetId };`,

  getSceneLatexLabels: `import { createSceneBuilder, getSceneLatexLabels } from 'fastcalc/ir';

const scene = createSceneBuilder({ width: 400, height: 300 })
  .setViewport({ x: [-2, 2], y: [-1, 3] })
  .addText({ id: 'lbl', at: [0, 1], text: 'f(0)=1', latex: 'f(0) = 1' })
  .build();
const labels = getSceneLatexLabels(scene);
return { count: labels.length, firstLatex: labels[0]?.latex ?? null };`,

  // === 6. Rendering Drivers (4) ===
  SvgDriver: `import { createFunction } from 'fastcalc';
import { SvgDriver } from 'fastcalc/svg';

const f = createFunction('sin(x)', { id: 'svgSin' });
const driver = new SvgDriver({ theme: 'ams-classic' });
const svg = driver.renderToString(f, { ariaLabel: 'Sine wave' });
return { isSvg: svg.startsWith('<svg'), length: svg.length };`,

  renderSvg: `import { createFunction } from 'fastcalc';
import { renderSvg } from 'fastcalc/svg';

const f = createFunction('x^3 - x', { id: 'svgCubic' });
const svg = renderSvg(f, { theme: 'swiss-editorial', includeBackground: true });
return { isSvg: svg.startsWith('<svg'), length: svg.length };`,

  CanvasDriver: `import { createFunction } from 'fastcalc';
import { CanvasDriver } from 'fastcalc/canvas';

const ops = [];
const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
  save() {}, restore() {}, setTransform() {}, clearRect() {}, beginPath() { ops.push('begin'); },
  closePath() {}, moveTo() {}, lineTo() {}, arc() {}, rect() {}, clip() {}, fill() {},
  stroke() { ops.push('stroke'); }, fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},
};
const f = createFunction('cos(x)', { id: 'canvasCos' });
const summary = new CanvasDriver().render(f, mockCtx);
return { width: summary.width, drawCalls: summary.drawCalls, strokes: ops.length };`,

  renderCanvas: `import { createFunction } from 'fastcalc';
import { renderCanvas } from 'fastcalc/canvas';

const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
  save() {}, restore() {}, setTransform() {}, clearRect() {}, beginPath() {}, closePath() {},
  moveTo() {}, lineTo() {}, arc() {}, rect() {}, clip() {}, fill() {}, stroke() {},
  fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},
};
const f = createFunction('x^2 - 1', { id: 'canvasQuad' });
const summary = renderCanvas(f, mockCtx, { dpr: 2 });
return { width: summary.width, height: summary.height, drawCalls: summary.drawCalls };`,

  // === 7. Themes (10) ===
  THEME_IDS: `import { THEME_IDS } from 'fastcalc/themes';

return { count: THEME_IDS.length, sample: THEME_IDS.slice(0, 4) };`,

  THEMES: `import { THEMES } from 'fastcalc/themes';

return {
  sgkMode: THEMES['sgk-vietnam'].meta.mode,
  darkMode: THEMES['cinema-dark'].meta.mode,
};`,

  relativeLuminance: `import { relativeLuminance } from 'fastcalc/themes';

return {
  white: relativeLuminance('#ffffff'),
  black: relativeLuminance('#000000'),
};`,

  contrastRatio: `import { contrastRatio } from 'fastcalc/themes';

const ratio = contrastRatio('#0f172a', '#ffffff');
return { ratio: Number(ratio.toFixed(2)), aaPass: ratio >= 4.5 };`,

  resolveContrastSafeColor: `import { resolveContrastSafeColor } from 'fastcalc/themes';

const safe = resolveContrastSafeColor('#e2e8f0', '#0f172a', '#ffffff', 4.5);
return { chosenColor: safe };`,

  getTheme: `import { getTheme } from 'fastcalc/themes';

const theme = getTheme('blueprint-cad');
return { id: theme.id, primary: theme.slots.primary, mode: theme.meta.mode };`,

  defineTheme: `import { defineTheme, getTheme } from 'fastcalc/themes';

const base = getTheme('nordic-textbook');
const custom = defineTheme('atlas-custom', {
  ...base,
  id: 'atlas-custom',
  meta: { ...base.meta, name: 'Atlas Custom' },
  slots: { ...base.slots, primary: '#0f766e' },
});
return { id: custom.id, primary: custom.slots.primary };`,

  resolveTheme: `import { resolveTheme } from 'fastcalc/themes';

const resolved = resolveTheme('ams-classic', { slots: { accent: '#b91c1c' } });
return { id: resolved.id, accent: resolved.slots.accent };`,

  withTheme: `import { withTheme } from 'fastcalc/themes';

const out = withTheme('cinema-dark', (active) => ({
  id: active.id,
  canvas: active.slots.canvas,
}));
return out;`,

  toThemeCssVars: `import { toThemeCssVars } from 'fastcalc/themes';

const vars = toThemeCssVars('sgk-vietnam');
return { keys: Object.keys(vars).slice(0, 4), primary: vars['--fc-primary'] };`,

  // === 8. Errors (4) ===
  FASTCALC_ERROR_CODES: `import { FASTCALC_ERROR_CODES } from 'fastcalc/errors';

const codes = Object.keys(FASTCALC_ERROR_CODES);
return { total: codes.length, sample: codes.slice(0, 4) };`,

  FastCalcError: `import { FastCalcError, FASTCALC_ERROR_CODES } from 'fastcalc/errors';

const err = new FastCalcError(FASTCALC_ERROR_CODES.INVALID_INPUT, 'computeLimit', 'Non-finite target point');
return { name: err.name, code: err.code, operation: err.operation };`,

  isFastCalcError: `import { FastCalcError, FASTCALC_ERROR_CODES, isFastCalcError } from 'fastcalc/errors';

const err = new FastCalcError(FASTCALC_ERROR_CODES.NOT_FOUND, 'context.get', 'Missing entity');
return { isFcError: isFastCalcError(err), plainError: isFastCalcError(new Error('x')) };`,

  isFastCalcErrorCode: `import { isFastCalcErrorCode } from 'fastcalc/errors';

return {
  valid: isFastCalcErrorCode('PARSE_ERROR'),
  invalid: isFastCalcErrorCode('UNKNOWN_CODE'),
};`,

  // === 9. Serialization (7) ===
  encodeJson: `import { createFunction, computeSummary } from 'fastcalc';
import { encodeJson } from 'fastcalc/serialization';

const fn = createFunction('x^2 - 9', { id: 'encQuad' });
const json = encodeJson(computeSummary(fn, { range: [-4, 4] }));
return { byteLength: json.length, hasSchema: json.includes('schemaVersion') };`,

  decodeJson: `import { encodeJson, decodeJson } from 'fastcalc/serialization';

const encoded = encodeJson({ label: 'exact', count: String(123n), limit: Infinity });
const decoded = decodeJson(encoded);
return { label: decoded.label, count: String(decoded.count), isInfinite: decoded.limit === Infinity };`,

  exportTable: `import { exportTable } from 'fastcalc/serialization';

const tbl = exportTable([
  { x: 0, fx: 1 },
  { x: 1, fx: 2.718 },
], { columns: ['x', 'fx'], headers: ['x', 'exp(x)'] });
return { kind: tbl.kind, headers: tbl.headers, rows: tbl.rows.length };`,

  exportDelimited: `import { exportDelimited } from 'fastcalc/serialization';

const csv = exportDelimited([
  { x: -1, y: 1 },
  { x: 0, y: 0 },
  { x: 2, y: 4 },
], { delimiter: ',', includeHeader: true });
return { lines: csv.split('\\n').length, preview: csv.split('\\n')[0] };`,

  buildVariationModel: `import { createFunction, computeVariationTable } from 'fastcalc';
import { buildVariationModel } from 'fastcalc/serialization';

const fn = createFunction('x^3 - 3*x', { id: 'varModFn' });
const vt = computeVariationTable(fn, { range: [-2, 2] });
const model = buildVariationModel(vt);
return { kind: model.kind, trends: model.trends };`,

  buildSignTable: `import { createFunction } from 'fastcalc';
import { buildSignTable } from 'fastcalc/serialization';

const fn = createFunction('x^2 - 1', { id: 'signQuad' });
const table = buildSignTable(fn, [-3, 3]);
return { kind: table.kind, headers: table.headers, rowCount: table.rows.length };`,

  buildPiecewiseTable: `import { createPiecewise } from 'fastcalc';
import { buildPiecewiseTable } from 'fastcalc/serialization';

const pw = createPiecewise([
  { range: [-4, 0], expr: '-x' },
  { range: [0, 4], expr: 'x^2' },
], { id: 'pwTbl' });
const table = buildPiecewiseTable(pw);
return { kind: table.kind, headers: table.headers, rowCount: table.rows.length };`,
};
