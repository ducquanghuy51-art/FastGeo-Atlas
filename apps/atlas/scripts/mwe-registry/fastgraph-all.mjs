// Full 80-symbol Section-6 compliant MWE registry for fastgraph (v2.0.0)
// Every public runtime symbol directly imports & invokes itself on a distinct graph/combinatorial scenario.

export const FASTGRAPH_ALL_MWES = {
  // === 1. Config, Version & Context (8) ===
  VERSION: `import { VERSION } from 'fastgraph';

return { package: 'fastgraph', version: VERSION, major: Number(VERSION.split('.')[0]) };`,

  VERSION_DATE: `import { VERSION_DATE } from 'fastgraph';

return { releaseDate: VERSION_DATE, year: Number(VERSION_DATE.slice(0, 4)) };`,

  requireVersion: `import { requireVersion, VERSION } from 'fastgraph';

requireVersion('2.0.0');
return { requiredMin: '2.0.0', activeVersion: VERSION, compatible: true };`,

  configureGlobal: `import { configureGlobal, getGlobalSetup } from 'fastgraph';

const updated = configureGlobal({ locale: 'vi', tolerance: 1e-6, theme: 'nordic-textbook' });
return { locale: updated.locale, tolerance: getGlobalSetup().tolerance, theme: updated.theme };`,

  getGlobalSetup: `import { getGlobalSetup } from 'fastgraph';

const setup = getGlobalSetup();
return { locale: setup.locale, theme: setup.theme, tolerance: setup.tolerance };`,

  FastGraphContext: `import { FastGraphContext, createGraph } from 'fastgraph';

const ctx = new FastGraphContext({ locale: 'en' });
const g = createGraph('CycleFive', { vertices: ['C1', 'C2', 'C3', 'C4', 'C5'], edges: ['C1--C2', 'C2--C3', 'C3--C4', 'C4--C5', 'C5--C1'] }, ctx);
return { storedIds: ctx.list(), hasCycleFive: ctx.has('CycleFive'), vertices: g.vertexCount };`,

  createContext: `import { createContext, createGraph } from 'fastgraph';
import { renderSvg } from 'fastgraph/svg';

const ws = createContext({ locale: 'vi' });
const g = createGraph('WeightedDiamond', {
  vertices: ['N1', 'N2', 'N3', 'N4'],
  edges: ['N1--N2/2', 'N2--N3/3', 'N3--N4/1', 'N1--N4/4', 'N1--N3/5'],
}, ws);
return { registered: ws.list(), edges: g.edgeCount, svgLength: renderSvg(g).length };`,

  defaultContext: `import { defaultContext, createGraph } from 'fastgraph';

const g = createGraph('DefaultCtxStar', {
  vertices: ['Hub', 'Leaf1', 'Leaf2', 'Leaf3'],
  edges: ['Hub--Leaf1', 'Hub--Leaf2', 'Hub--Leaf3'],
}, defaultContext);
return { inDefault: defaultContext.has(g.id), vertexCount: g.vertexCount, edgeCount: g.edgeCount };`,

  // === 2. Core Data Structures, Graph Builders & Helpers (18) ===
  RESERVED_KEYWORDS: `import { RESERVED_KEYWORDS } from 'fastgraph';

return { count: RESERVED_KEYWORDS.length, hasComplete: RESERVED_KEYWORDS.includes('complete'), sample: RESERVED_KEYWORDS.slice(0, 5) };`,

  DisjointSet: `import { DisjointSet } from 'fastgraph';

const dsu = new DisjointSet(['A', 'B', 'C', 'D', 'E']);
dsu.union('A', 'B');
dsu.union('B', 'C');
dsu.union('D', 'E');
return { acConnected: dsu.connected('A', 'C'), adConnected: dsu.connected('A', 'D'), groupCount: dsu.groups().length, sizeOfA: dsu.size('A') };`,

  MinHeap: `import { MinHeap } from 'fastgraph';

const heap = new MinHeap((a, b) => a.weight - b.weight);
heap.push({ edge: 'X-Y', weight: 7 });
heap.push({ edge: 'P-Q', weight: 2 });
heap.push({ edge: 'M-N', weight: 5 });
const first = heap.pop();
return { minEdge: first.edge, minWeight: first.weight, nextWeight: heap.peek().weight };`,

  MinstdPrng: `import { MinstdPrng } from 'fastgraph';

const rng = new MinstdPrng(42);
const ints = [rng.nextIntRange(1, 10), rng.nextIntRange(1, 10), rng.nextIntRange(1, 10)];
const unit = Number(rng.next().toFixed(4));
return { seed: 42, ints, unit };`,

  createGraph: `import { createGraph } from 'fastgraph';
import { renderSvg } from 'fastgraph/svg';

const g = createGraph('BridgeNet', {
  directed: false,
  vertices: ['S', 'A', 'B', 'T'],
  edges: ['S--A/3', 'A--B/2', 'B--T/4', 'S--B/6'],
});
return { id: g.id, vertexCount: g.vertexCount, edgeCount: g.edgeCount, svgLen: renderSvg(g).length };`,

  createGraphFromPoints: `import { createGraphFromPoints } from 'fastgraph';

const pts = [
  { id: 'P1', x: 0, y: 0 },
  { id: 'P2', x: 3, y: 0 },
  { id: 'P3', x: 3, y: 4 },
  { id: 'P4', x: 0, y: 4 },
];
const g = createGraphFromPoints('RectKnn', pts, { connect: 'knn', k: 2, metric: 'euclidean' });
return { id: g.id, vertexCount: g.vertexCount, edgeCount: g.edgeCount };`,

  createGraphFromPrufer: `import { createGraphFromPrufer } from 'fastgraph';

const tree = createGraphFromPrufer('PruferTree6', [1, 1, 2, 4]);
return { id: tree.id, vertexCount: tree.vertexCount, edgeCount: tree.edgeCount, vertices: tree.vertices.map((v) => v.id) };`,

  toPruferCode: `import { createGraph, toPruferCode } from 'fastgraph';

const tree = createGraph('TreeToPrufer', {
  vertices: ['1', '2', '3', '4', '5', '6'],
  edges: ['1--2', '1--3', '2--4', '2--5', '4--6'],
});
const res = toPruferCode(tree);
return { code: res.code, length: res.code.length };`,

  transformGraph: `import { createGraph, transformGraph } from 'fastgraph';

const c4 = createGraph('Cycle4', {
  vertices: ['U1', 'U2', 'U3', 'U4'],
  edges: ['U1--U2', 'U2--U3', 'U3--U4', 'U4--U1'],
});
const comp = transformGraph('Cycle4Comp', c4, 'complement');
return { originalEdges: c4.edgeCount, complementEdges: comp.edgeCount, id: comp.id };`,

  BigRatMath: `import { BigRatMath } from 'fastgraph';

const a = BigRatMath.parse('3/4');
const b = BigRatMath.parse('2/5');
const sum = BigRatMath.add(a, b);
const prod = BigRatMath.mul(a, b);
return { sum: BigRatMath.toString(sum), product: BigRatMath.toString(prod), decimal: BigRatMath.toNumber(sum) };`,

  computeDeterminant: `import { computeDeterminant, BigRatMath } from 'fastgraph';

const res = computeDeterminant([
  [2, 1, 0],
  [1, 3, 1],
  [0, 1, 2],
]);
return { determinant: BigRatMath.toString(res.exact), value: res.value, size: res.size };`,

  computeCyclotomic: `import { computeCyclotomic } from 'fastgraph';

const phi6 = computeCyclotomic(6);
return { n: phi6.n, degree: phi6.degree, polynomial: phi6.polynomial, coefficients: phi6.coefficients.map(Number) };`,

  getValue: `import { getValue } from 'fastgraph';

const payload = { graph: { metrics: { diameter: 3, girth: 4 } } };
const diameter = getValue(payload, 'graph.metrics.diameter', 0);
const missing = getValue(payload, 'graph.metrics.radius', -1);
return { diameter, missing };`,

  readProp: `import { createGraph, readProp } from 'fastgraph';

const k3 = createGraph('TriangleK3', {
  vertices: ['X', 'Y', 'Z'],
  edges: ['X--Y', 'Y--Z', 'Z--X'],
});
const id = readProp(k3, 'id');
const weighted = readProp(k3, 'weighted');
return { id, weighted, vertices: readProp(k3, 'vertices').length };`,

  formatProp: `import { formatProp } from 'fastgraph';

const numFormatted = formatProp(Math.PI, { precision: 4 });
const fallbackFormatted = formatProp(undefined, { fallback: 'N/A' });
return { numFormatted, fallbackFormatted };`,

  // === 3. Graph & Combinatorial Compute Algorithms (20) ===
  analyzeGraph: `import { createGraph, analyzeGraph } from 'fastgraph';

const g = createGraph('PetersenSample', {
  vertices: ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'],
  edges: ['V1--V2', 'V2--V3', 'V3--V1', 'V4--V5', 'V5--V6', 'V6--V4', 'V1--V4'],
});
const res = analyzeGraph(g);
return { connected: res.connected, components: res.components.length, isBipartite: res.bipartite, isTree: res.tree, isEulerian: res.eulerian };`,

  analyzeExtremal: `import { analyzeExtremal } from 'fastgraph';

const res = analyzeExtremal(7, { forbiddenClique: 3 });
return { n: res.n, forbiddenClique: res.forbiddenClique, turanEdges: res.turanEdges };`,

  analyzeTournament: `import { createGraph, analyzeTournament } from 'fastgraph';

const t4 = createGraph('Tourney4', {
  directed: true,
  vertices: ['T1', 'T2', 'T3', 'T4'],
  edges: ['T1->T2', 'T1->T3', 'T2->T3', 'T2->T4', 'T3->T4', 'T4->T1'],
});
const res = analyzeTournament(t4);
return { isTournament: res.isTournament, scores: res.scores, transitive: res.transitive, hamiltonianPath: res.hamiltonianPath };`,

  analyzeLatticePolygon: `import { analyzeLatticePolygon } from 'fastgraph';

const poly = analyzeLatticePolygon([
  { x: 0, y: 0 },
  { x: 4, y: 0 },
  { x: 4, y: 3 },
  { x: 0, y: 3 },
]);
return { area: poly.area, boundaryPoints: poly.boundaryPoints, interiorPoints: poly.interiorPoints };`,

  computeGraphAlgebra: `import { createGraph, computeGraphAlgebra } from 'fastgraph';

const g = createGraph('AlgebraTree', {
  vertices: ['A1', 'A2', 'A3', 'A4'],
  edges: ['A1--A2', 'A2--A3', 'A3--A4', 'A1--A3'],
});
const alg = computeGraphAlgebra(g);
return { spanningTreeCount: Number(alg.spanningTreeCount), triangleCount: alg.triangleCount, laplacianRows: alg.laplacianMatrix.length };`,

  computeConvexHull: `import { computeConvexHull } from 'fastgraph';

const pts = [
  { x: 0, y: 0 },
  { x: 4, y: 0 },
  { x: 2, y: 1 },
  { x: 4, y: 4 },
  { x: 0, y: 4 },
  { x: 1, y: 2 },
];
const hull = computeConvexHull(pts);
return { hullCount: hull.hull.length, area: hull.area, perimeter: Number(hull.perimeter.toFixed(4)) };`,

  computeFarey: `import { computeFarey } from 'fastgraph';

const f5 = computeFarey(5);
return { order: f5.order, count: f5.terms.length, labels: f5.terms.map((t) => t.label) };`,

  computeMaxFlow: `import { createGraph, computeMaxFlow } from 'fastgraph';

const net = createGraph('FlowNet', {
  directed: true,
  vertices: ['Src', 'U', 'V', 'Snk'],
  edges: ['Src->U/10', 'Src->V/5', 'U->V/4', 'U->Snk/8', 'V->Snk/10'],
});
const flow = computeMaxFlow(net, 'Src', 'Snk');
return { maxFlow: flow.maxFlow, minCutEdges: flow.minCut.cutEdges.length };`,

  colorGraph: `import { createGraph, colorGraph } from 'fastgraph';

const g = createGraph('Wheel4', {
  vertices: ['H', 'R1', 'R2', 'R3', 'R4'],
  edges: ['H--R1', 'H--R2', 'H--R3', 'H--R4', 'R1--R2', 'R2--R3', 'R3--R4', 'R4--R1'],
});
const res = colorGraph(g, { algorithm: 'dsatur' });
return { chromaticNumber: res.chromaticNumber, valid: res.valid, colors: res.colors };`,

  dijkstra: `import { createGraph, dijkstra } from 'fastgraph';

const road = createGraph('CityRoutes', {
  vertices: ['Start', 'Mid1', 'Mid2', 'Goal'],
  edges: ['Start--Mid1/2', 'Mid1--Goal/5', 'Start--Mid2/4', 'Mid2--Goal/1', 'Mid1--Mid2/1'],
});
const res = dijkstra(road, 'Start', 'Goal');
return { distance: res.distance, path: res.path, distances: res.distances };`,

  floydWarshall: `import { createGraph, floydWarshall } from 'fastgraph';

const net = createGraph('AllPairsNet', {
  directed: true,
  vertices: ['P', 'Q', 'R'],
  edges: ['P->Q/3', 'Q->R/2', 'P->R/7', 'R->P/1'],
});
const fw = floydWarshall(net);
return { vertices: fw.vertices, hasNegativeCycle: fw.hasNegativeCycle, distPR: fw.matrix[0][2] };`,

  solveBipartiteMatching: `import { createGraph, solveBipartiteMatching } from 'fastgraph';

const bg = createGraph('JobMatch', {
  vertices: ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'],
  edges: ['L1--R1', 'L1--R2', 'L2--R2', 'L3--R1', 'L3--R3'],
});
const res = solveBipartiteMatching(bg, { left: ['L1', 'L2', 'L3'], right: ['R1', 'R2', 'R3'] });
return { size: res.size, perfect: res.perfect, matching: res.matching };`,

  solveEuler: `import { createGraph, solveEuler } from 'fastgraph';

const house = createGraph('EulerTriangleChain', {
  vertices: ['E1', 'E2', 'E3', 'E4'],
  edges: ['E1--E2', 'E2--E3', 'E3--E1', 'E3--E4'],
});
const res = solveEuler(house, { start: 'E3' });
return { hasCircuit: res.hasCircuit, hasTrail: res.hasTrail, trailLength: res.trail.length };`,

  solveGridTiling: `import { solveGridTiling } from 'fastgraph';

const res = solveGridTiling(2, 4, { maxSolutions: 5 });
return { rows: res.rows, cols: res.cols, solvable: res.solvable, solutionCount: res.count, tilings: res.tilings.length };`,

  solveHamilton: `import { createGraph, solveHamilton } from 'fastgraph';

const k4 = createGraph('HamK4', {
  vertices: ['H1', 'H2', 'H3', 'H4'],
  edges: ['H1--H2', 'H2--H3', 'H3--H4', 'H4--H1', 'H1--H3', 'H2--H4'],
});
const res = solveHamilton(k4, { cycle: true, start: 'H1' });
return { found: res.found, isCycle: res.isCycle, path: res.path };`,

  solveMST: `import { createGraph, solveMST } from 'fastgraph';

const net = createGraph('FiberGrid', {
  vertices: ['S1', 'S2', 'S3', 'S4'],
  edges: ['S1--S2/4', 'S1--S3/1', 'S2--S3/2', 'S2--S4/5', 'S3--S4/3'],
});
const mst = solveMST(net, { algorithm: 'kruskal' });
return { totalWeight: mst.totalWeight, edgeCount: mst.edges.length, connected: mst.connected };`,

  traverseGraph: `import { createGraph, traverseGraph } from 'fastgraph';

const g = createGraph('BfsTree', {
  vertices: ['R', 'A', 'B', 'C', 'D'],
  edges: ['R--A', 'R--B', 'A--C', 'B--D'],
});
const res = traverseGraph(g, 'R', { order: 'bfs' });
return { order: res.order, visited: res.visited, depthD: res.depth.D };`,

  checkDegreeSequence: `import { checkDegreeSequence } from 'fastgraph';

const res = checkDegreeSequence([3, 2, 2, 1]);
return { graphical: res.graphical, sum: res.sum, steps: res.steps.length };`,

  checkLandauSequence: `import { checkLandauSequence } from 'fastgraph';

const res = checkLandauSequence([2, 2, 1, 1]);
return { valid: res.valid, sum: res.sum, expectedSum: res.expectedSum };`,

  verifyResultGraph: `import { createGraph, verifyResultGraph } from 'fastgraph';

const tree = createGraph('VerifyTree', {
  vertices: ['N1', 'N2', 'N3', 'N4'],
  edges: ['N1--N2', 'N2--N3', 'N3--N4'],
});
const check = verifyResultGraph(tree, { directed: false, connected: true, tree: true, vertexCount: 4, edgeCount: 3 });
return { passed: check.passed, mismatches: check.mismatches };`,

  // === 4. Scene IR & Visualization Primitives (9) ===
  niceTicks: `import { niceTicks } from 'fastgraph/ir';

const ticks = niceTicks([-3.2, 7.8], 5);
return { min: ticks.min, max: ticks.max, step: ticks.step, values: ticks.values };`,

  fitViewport: `import { fitViewport } from 'fastgraph/ir';

const vp = fitViewport(
  [
    [-2, -1],
    [6, 5],
  ],
  { width: 640, height: 400, padding: 24 },
);
return { width: vp.width, height: vp.height, bounds: vp.bounds };`,

  toViewportPoint: `import { fitViewport, toViewportPoint } from 'fastgraph/ir';

const vp = fitViewport({ x: [0, 10], y: [0, 10] }, { width: 500, height: 500, padding: 50 });
const [px, py] = toViewportPoint(vp, [5, 5]);
return { pixelX: Number(px.toFixed(1)), pixelY: Number(py.toFixed(1)) };`,

  axesLayer: `import { fitViewport, axesLayer, buildScene } from 'fastgraph/ir';

const vp = fitViewport({ x: [-4, 4], y: [-3, 3] }, { width: 520, height: 360 });
const layer = axesLayer(vp, 'nordic-textbook');
const scene = buildScene([layer], { width: 520, height: 360 });
return { layerId: layer.id, primitiveCount: layer.primitives.length, totalLayers: scene.layers.length };`,

  legendLayer: `import { fitViewport, legendLayer } from 'fastgraph/ir';

const vp = fitViewport({ x: [0, 10], y: [0, 10] }, { width: 500, height: 350 });
const layer = legendLayer(
  [
    { label: 'Tree Edge', color: '#2563eb' },
    { label: 'Cut Edge', color: '#dc2626', dash: [4, 3] },
  ],
  vp,
  'sgk-vietnam',
);
return { layerId: layer.id, primitiveCount: layer.primitives.length };`,

  buildScene: `import { createGraph } from 'fastgraph';
import { buildScene } from 'fastgraph/ir';

const g = createGraph('SceneC5', {
  vertices: ['A', 'B', 'C', 'D', 'E'],
  edges: ['A--B', 'B--C', 'C--D', 'D--E', 'E--A'],
});
const scene = buildScene(g, { theme: 'ams-classic', title: 'Pentagon C5', width: 600, height: 400 });
return { kind: scene.kind, title: scene.title, layerCount: scene.layers.length };`,

  createSceneBuilder: `import { createSceneBuilder } from 'fastgraph/ir';

const scene = createSceneBuilder({ title: 'Custom Triangle', width: 480, height: 320 })
  .setViewport({ x: [-2, 6], y: [-1, 5] })
  .addPolyline([
    [0, 0],
    [4, 0],
    [2, 3.5],
    [0, 0],
  ], { stroke: '#1d4ed8', fill: '#dbeafe' })
  .addText([2, 3.9], 'Apex')
  .build();
return { kind: scene.kind, title: scene.title, layers: scene.layers.length };`,

  hitTestScene: `import { createGraph } from 'fastgraph';
import { buildScene, hitTestScene } from 'fastgraph/ir';

const g = createGraph('HitTestK3', {
  vertices: ['P', 'Q', 'R'],
  edges: ['P--Q', 'Q--R', 'R--P'],
});
const scene = buildScene(g, { width: 400, height: 300 });
const hit = hitTestScene(scene, { x: 200, y: 150 }, 200);
return { hit: hit.hit, layerId: hit.layerId ?? null, distance: hit.distance ?? null };`,

  getSceneLatexLabels: `import { createSceneBuilder, getSceneLatexLabels } from 'fastgraph/ir';

const scene = createSceneBuilder({ width: 400, height: 300 })
  .addText([0, 0], '$v_0$', { latex: true })
  .addText([2, 2], '$e_1$', { latex: true })
  .build();
const labels = getSceneLatexLabels(scene);
return { count: labels.length, texts: labels.map((l) => l.text) };`,

  // === 5. Rendering Drivers: SVG & Canvas (4) ===
  SvgDriver: `import { createGraph } from 'fastgraph';
import { SvgDriver } from 'fastgraph/svg';

const g = createGraph('SvgDriverK4', {
  vertices: ['A', 'B', 'C', 'D'],
  edges: ['A--B', 'B--C', 'C--D', 'D--A', 'A--C'],
});
const driver = new SvgDriver({ theme: 'swiss-editorial', includeBackground: true });
const svg = driver.renderToString(g, { ariaLabel: 'K4 minus edge' });
return { hasSvgTag: svg.startsWith('<svg'), length: svg.length };`,

  renderSvg: `import { createGraph } from 'fastgraph';
import { renderSvg } from 'fastgraph/svg';

const g = createGraph('RenderSvgPath', {
  directed: true,
  vertices: ['X1', 'X2', 'X3'],
  edges: ['X1->X2/5', 'X2->X3/8'],
});
const svg = renderSvg(g, { theme: 'blueprint-cad', className: 'fg-diagram' });
return { hasSvg: svg.includes('</svg>'), length: svg.length };`,

  CanvasDriver: `import { createGraph } from 'fastgraph';
import { CanvasDriver } from 'fastgraph/canvas';

const ops = [];
const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
  save() {}, restore() {}, setTransform() {}, clearRect() { ops.push('clear'); },
  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, rect() {}, clip() {},
  fill() { ops.push('fill'); }, stroke() { ops.push('stroke'); }, fillRect() { ops.push('fillRect'); },
  fillText() { ops.push('fillText'); }, setLineDash() {},
};
const g = createGraph('CanvasDriverTri', { vertices: ['A', 'B', 'C'], edges: ['A--B', 'B--C', 'C--A'] });
const driver = new CanvasDriver({ theme: 'sgk-vietnam' });
const summary = driver.render(g, mockCtx);
return { width: summary.width, height: summary.height, drawOps: ops.length };`,

  renderCanvas: `import { createGraph } from 'fastgraph';
import { renderCanvas } from 'fastgraph/canvas';

let textCount = 0;
const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
  save() {}, restore() {}, setTransform() {}, clearRect() {},
  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, rect() {}, clip() {},
  fill() {}, stroke() {}, fillRect() {}, fillText() { textCount++; }, setLineDash() {},
};
const g = createGraph('CanvasGraph', { vertices: ['U', 'V', 'W'], edges: ['U--V', 'V--W'] });
const summary = renderCanvas(g, mockCtx, { theme: 'nordic-textbook', dpr: 1 });
return { width: summary.width, height: summary.height, textCount };`,

  // === 6. Themes & Accessibility (10) ===
  THEMES: `import { THEMES } from 'fastgraph/themes';

const ids = Object.keys(THEMES);
return { count: ids.length, firstTheme: ids[0], sgkCanvas: THEMES['sgk-vietnam'].slots.canvas };`,

  THEME_IDS: `import { THEME_IDS } from 'fastgraph/themes';

return { count: THEME_IDS.length, ids: [...THEME_IDS] };`,

  getTheme: `import { getTheme } from 'fastgraph/themes';

const theme = getTheme('nordic-textbook');
return { id: theme.id, canvas: theme.slots.canvas, ink: theme.slots.ink, accent: theme.slots.accent };`,

  defineTheme: `import { defineTheme, getTheme } from 'fastgraph/themes';

const base = getTheme('sgk-vietnam');
const custom = defineTheme('custom-emerald', {
  ...base,
  id: 'custom-emerald',
  slots: { ...base.slots, accent: '#047857' },
});
return { id: custom.id, accent: custom.slots.accent, stored: getTheme('custom-emerald').id === 'custom-emerald' };`,

  resolveTheme: `import { resolveTheme } from 'fastgraph/themes';

const resolved = resolveTheme('ams-classic', { slots: { accent: '#b91c1c' } });
return { id: resolved.id, accent: resolved.slots.accent, canvas: resolved.slots.canvas };`,

  withTheme: `import { withTheme } from 'fastgraph/themes';

const result = withTheme('cinema-dark', (active) => ({
  id: active.id,
  canvas: active.slots.canvas,
  ink: active.slots.ink,
}));
return result;`,

  toThemeCssVars: `import { toThemeCssVars } from 'fastgraph/themes';

const vars = toThemeCssVars('blueprint-cad');
return { keys: Object.keys(vars).slice(0, 5), canvasVar: vars['--fg-canvas'] };`,

  relativeLuminance: `import { relativeLuminance } from 'fastgraph/themes';

return {
  white: Number(relativeLuminance('#ffffff').toFixed(4)),
  black: Number(relativeLuminance('#000000').toFixed(4)),
  navy: Number(relativeLuminance('#1e3a8a').toFixed(4)),
};`,

  contrastRatio: `import { contrastRatio } from 'fastgraph/themes';

const ratio = contrastRatio('#0f172a', '#ffffff');
return { ratio: Number(ratio.toFixed(2)), meetsAA: ratio >= 4.5, meetsAAA: ratio >= 7 };`,

  resolveContrastSafeColor: `import { resolveContrastSafeColor } from 'fastgraph/themes';

const safe = resolveContrastSafeColor('#94a3b8', '#0f172a', '#ffffff', 4.5);
return { chosenColor: safe, fellBackToDark: safe === '#0f172a' };`,

  // === 7. Errors (4) ===
  FASTGRAPH_ERROR_CODES: `import { FASTGRAPH_ERROR_CODES } from 'fastgraph/errors';

const codes = Object.keys(FASTGRAPH_ERROR_CODES);
return { count: codes.length, hasInvalidInput: codes.includes('INVALID_INPUT'), sample: codes.slice(0, 6) };`,

  FastGraphError: `import { FastGraphError, FASTGRAPH_ERROR_CODES } from 'fastgraph/errors';

const err = new FastGraphError(FASTGRAPH_ERROR_CODES.INVALID_INPUT, 'demoOp', 'Sample validation failure', { field: 'order' });
return { name: err.name, code: err.code, operation: err.operation, message: err.message };`,

  isFastGraphError: `import { FastGraphError, FASTGRAPH_ERROR_CODES, isFastGraphError } from 'fastgraph/errors';

const fgErr = new FastGraphError(FASTGRAPH_ERROR_CODES.NOT_FOUND, 'lookup', 'Missing node');
const stdErr = new Error('plain');
return { isFg: isFastGraphError(fgErr), isStd: isFastGraphError(stdErr) };`,

  isFastGraphErrorCode: `import { isFastGraphErrorCode } from 'fastgraph/errors';

return {
  validCode: isFastGraphErrorCode('PARSE_ERROR'),
  invalidCode: isFastGraphErrorCode('UNKNOWN_XYZ'),
};`,

  // === 8. Serialization, Tables & Educational Helpers (10) ===
  encodeJson: `import { createGraph } from 'fastgraph';
import { encodeJson } from 'fastgraph/serialization';

const g = createGraph('JsonGraph', { vertices: ['A', 'B', 'C'], edges: ['A--B/2', 'B--C/3'] });
const json = encodeJson({ id: g.id, vertices: g.vertexCount, edges: g.edgeCount });
return { jsonLength: json.length, containsId: json.includes('JsonGraph') };`,

  decodeJson: `import { decodeJson } from 'fastgraph/serialization';

const parsed = decodeJson('{"schemaVersion":"2.0","package":"fastgraph","data":{"graph":"K3","vertices":3,"eulerian":true}}');
return { graph: parsed.graph, vertices: parsed.vertices, eulerian: parsed.eulerian };`,

  exportTable: `import { exportTable } from 'fastgraph/serialization';

const table = exportTable(
  [
    { vertex: 'A', degree: 2 },
    { vertex: 'B', degree: 3 },
    { vertex: 'C', degree: 1 },
  ],
  { columns: ['vertex', 'degree'], headers: ['Vertex', 'Degree'] },
);
return { columns: table.columns, rowCount: table.rows.length };`,

  exportDelimited: `import { exportDelimited } from 'fastgraph/serialization';

const csv = exportDelimited(
  [
    { edge: 'A-B', weight: 4 },
    { edge: 'B-C', weight: 7 },
  ],
  { delimiter: ',', includeHeader: true },
);
return { lines: csv.split('\\n').length, csv };`,

  renderDegreeTable: `import { createGraph } from 'fastgraph';
import { renderDegreeTable } from 'fastgraph/serialization';

const g = createGraph('DegNet', {
  vertices: ['A', 'B', 'C', 'D'],
  edges: ['A--B', 'A--C', 'B--C', 'C--D'],
});
const md = renderDegreeTable(g, { format: 'markdown' });
return { lineCount: md.split('\\n').length, markdown: md };`,

  renderMatrix: `import { renderMatrix } from 'fastgraph/serialization';

const txt = renderMatrix(
  [
    [0, 1, 1],
    [1, 0, 0],
    [1, 0, 0],
  ],
  { rowLabels: ['u', 'v', 'w'], colLabels: ['u', 'v', 'w'], brackets: true },
);
return { lineCount: txt.split('\\n').length, matrixText: txt };`,

  renderTraceTable: `import { renderTraceTable } from 'fastgraph/serialization';

const trace = renderTraceTable(
  [
    { step: 1, node: 'A', dist: 0 },
    { step: 2, node: 'B', dist: 3 },
    { step: 3, node: 'C', dist: 5 },
  ],
  { columns: ['step', 'node', 'dist'], format: 'markdown' },
);
return { lineCount: trace.split('\\n').length, trace };`,

  renderProofBox: `import { renderProofBox } from 'fastgraph/serialization';

const box = renderProofBox(
  'Handshaking Lemma',
  ['Sum of vertex degrees equals 2|E|.', 'In K4, 4 * 3 = 12 = 2 * 6.'],
  { width: 48, style: 'ascii' },
);
return { lineCount: box.split('\\n').length, box };`,

  explainEuler: `import { createGraph } from 'fastgraph';
import { explainEuler } from 'fastgraph/serialization';

const g = createGraph('EulerCheck', {
  vertices: ['V1', 'V2', 'V3', 'V4'],
  edges: ['V1--V2', 'V2--V3', 'V3--V4', 'V4--V1'],
});
const explanation = explainEuler(g);
return { length: explanation.length, explanation };`,

  buildTrueFalseItems: `import { buildTrueFalseItems } from 'fastgraph/serialization';

const items = buildTrueFalseItems([
  { id: 'tf1', statement: 'Every tree with n vertices has n - 1 edges.', answer: true, explanation: 'By induction on n >= 1.' },
  { id: 'tf2', statement: 'Every connected graph has an Euler circuit.', answer: false, explanation: 'Requires all vertices to have even degree.' },
]);
return { count: items.length, firstId: items[0].id, firstAnswer: items[0].answer };`,
};
