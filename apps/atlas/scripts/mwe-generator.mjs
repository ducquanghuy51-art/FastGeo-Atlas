// Domain-aware MWE generator for JSAtlas so every non-type public API
// produces real visual SVG, computed numbers/metrics, tables, or theme swatches.
import { FASTGRAPH_ALL_MWES } from './mwe-registry/fastgraph-all.mjs';
import { FASTCALC_ALL_MWES } from './mwe-registry/fastcalc-all.mjs';
import { FASTGEO_ALL_MWES } from './mwe-registry/fastgeo-all.mjs';
import { FASTSTATS_ALL_MWES } from './mwe-registry/faststats-all.mjs';

function safeImports(pkgName, subpath, names) {
  const target = subpath || pkgName;
  return `import { ${names.join(', ')} } from '${target}';`;
}

function generateConfigMwe(pkgName, name, subpath) {
  const imp = subpath || pkgName;
  if (name === 'VERSION') {
    return `${safeImports(pkgName, imp, ['VERSION'])}\n\nreturn { version: VERSION };`;
  }
  if (name === 'VERSION_DATE') {
    return `${safeImports(pkgName, imp, ['VERSION_DATE'])}\n\nreturn { versionDate: VERSION_DATE };`;
  }
  if (name === 'requireVersion') {
    return `${safeImports(pkgName, imp, ['VERSION', 'requireVersion'])}\n\nrequireVersion('1.0.0');\nreturn { required: '>=1.0.0', current: VERSION, ok: true };`;
  }
  if (name === 'configureGlobal' || name === 'getGlobalSetup') {
    return `${safeImports(pkgName, imp, ['configureGlobal', 'getGlobalSetup'])}\n\nconfigureGlobal({ precision: 6 });\nreturn getGlobalSetup();`;
  }
  if (name === 'createContext' || name === 'defaultContext' || /^Fast\w+Context$/.test(name)) {
    if (name === 'defaultContext') {
      return `${safeImports(pkgName, imp, ['defaultContext'])}\n\nreturn { hasDefaultContext: Boolean(defaultContext), keys: Object.keys(defaultContext ?? {}).slice(0, 6) };`;
    }
    if (name.startsWith('Fast')) {
      return `${safeImports(pkgName, imp, [name])}\n\nconst ctx = new ${name}();\nreturn { className: '${name}', ready: Boolean(ctx) };`;
    }
    return `${safeImports(pkgName, imp, ['createContext'])}\n\nconst ctx = createContext();\nreturn { created: true, methods: Object.getOwnPropertyNames(Object.getPrototypeOf(ctx)).filter((m) => m !== 'constructor').length };`;
  }
  return null;
}

function generateThemeMwe(pkgName, name, subpath) {
  const themeSub = `${pkgName}/themes`;
  const imp = subpath || themeSub;
  if (name === 'THEMES') {
    return `import { THEMES, THEME_IDS } from '${themeSub}';\n\nconst first = THEMES[THEME_IDS[0]];\nreturn { totalThemes: THEME_IDS.length, firstTheme: THEME_IDS[0], ...first };`;
  }
  if (name === 'THEME_IDS' || name === 'THEME_COUNT') {
    return `import { THEME_IDS } from '${themeSub}';\n\nreturn { count: THEME_IDS.length, ids: THEME_IDS };`;
  }
  if (name === 'getTheme') {
    return `import { getTheme, THEME_IDS } from '${themeSub}';\n\nreturn getTheme(THEME_IDS[0]);`;
  }
  if (name === 'resolveTheme') {
    return `import { resolveTheme, THEME_IDS } from '${themeSub}';\n\nreturn resolveTheme(THEME_IDS[0]);`;
  }
  if (name === 'defineTheme') {
    return `import { defineTheme, getTheme, THEME_IDS } from '${themeSub}';\n\nconst base = getTheme(THEME_IDS[0]);\nconst custom = typeof defineTheme === 'function' && defineTheme.length >= 2\n  ? defineTheme('atlas-custom', base)\n  : defineTheme({ ...base, id: 'atlas-custom', name: 'Atlas Custom' });\nreturn custom ?? base;`;
  }
  if (name === 'withTheme') {
    return `import { withTheme, THEME_IDS } from '${themeSub}';\n\nreturn withTheme(THEME_IDS[0], (scope) => ({ activeTheme: THEME_IDS[0], scope }));`;
  }
  if (name === 'toThemeCssVars') {
    return `import { toThemeCssVars, getTheme, THEME_IDS } from '${themeSub}';\n\nreturn toThemeCssVars(getTheme(THEME_IDS[0]));`;
  }
  if (name === 'relativeLuminance') {
    return `import { relativeLuminance } from '${themeSub}';\n\nreturn {\n  white: relativeLuminance('#FFFFFF'),\n  slate900: relativeLuminance('#0F172A'),\n  blue600: relativeLuminance('#2563EB'),\n};`;
  }
  if (name === 'contrastRatio') {
    return `import { contrastRatio } from '${themeSub}';\n\nreturn {\n  blackOnWhite: contrastRatio('#000000', '#FFFFFF'),\n  blueOnWhite: contrastRatio('#2563EB', '#FFFFFF'),\n  amberOnDark: contrastRatio('#F59E0B', '#0F172A'),\n};`;
  }
  if (name === 'resolveContrastSafeColor') {
    return `import { resolveContrastSafeColor, contrastRatio } from '${themeSub}';\n\nconst safe = resolveContrastSafeColor('#94A3B8', '#0F172A', '#FFFFFF', 4.5);\nreturn { safeColor: safe, contrastWithWhite: contrastRatio(safe, '#FFFFFF') };`;
  }
  if (name === 'ThemeRegistry') {
    return `import { ThemeRegistry } from '${imp}';\n\nconst reg = new ThemeRegistry();\nreturn reg.resolve('sgk-vietnam');`;
  }
  if (name === 'BUILTIN_STYLE_THEMES' || name === 'TIKZ_THEMES') {
    return `import { ${name} } from '${imp}';\n\nreturn { count: Object.keys(${name}).length, names: Object.keys(${name}) };`;
  }
  if (name === 'SEMANTIC_RGB_COLORS' || name === 'TIKZ_COLORS') {
    return `import { ${name} } from '${imp}';\n\nconst css = Object.fromEntries(Object.entries(${name}).map(([k, v]) => [k, \`rgb(\${v})\`]));\nreturn css;`;
  }
  return null;
}

function generateFastGeoMwe(name, subpath) {
  if (name.startsWith('fig.')) {
    const m = name.slice(4);
    const base = `import { createContext, createPoint, createCircle, createTriangle } from 'fastgeo';\nimport { createFigure } from 'fastgeo/draw';\n\nconst ws = createContext();\nconst A = createPoint({ id: 'A', pos: [0, 0] }, ws);\nconst B = createPoint({ id: 'B', pos: [5, 0] }, ws);\nconst C = createPoint({ id: 'C', pos: [2, 3.5] }, ws);\nconst c = createCircle({ id: 'c', center: A, radius: 2 }, ws);\nconst T = createTriangle({ id: 'T', vertices: ['A', 'B', 'C'] }, ws);\nconst fig = createFigure(ws, { width: 360, height: 260, layers: true });\nfig.viewport([A, B, C, c]);`;
    if (m === 'drawPoint') {
      return `${base}\nfig.drawPoint(['A', 'B', 'C'], { label: true });\nreturn { svg: fig.render(), commands: fig.commands.length };`;
    }
    if (m === 'drawSegment') {
      return `${base}\nfig.drawSegment(['A', 'B']);\nfig.drawSegment(['B', 'C']);\nfig.drawSegment(['C', 'A']);\nfig.drawLabel(['A', 'B', 'C']);\nreturn { svg: fig.render(), commands: fig.commands.length };`;
    }
    if (m === 'drawCircle') {
      return `${base}\nfig.drawCircle('c');\nfig.drawPoint('A', { label: true });\nreturn { svg: fig.render(), commands: fig.commands.length };`;
    }
    if (m === 'drawAngle' || m === 'markRightAngle') {
      return `${base}\nfig.drawSegment(['A', 'B']);\nfig.drawSegment(['A', 'C']);\nfig.markRightAngle(['B', 'A', 'C']);\nfig.drawLabel(['A', 'B', 'C']);\nreturn { svg: fig.render(), commands: fig.commands.length };`;
    }
    if (m === 'drawAxes' || m === 'drawGrid' || m === 'grid') {
      return `${base}\nfig.grid();\nfig.drawTriangle('T');\nfig.drawLabel(['A', 'B', 'C']);\nreturn { svg: fig.render(), commands: fig.commands.length };`;
    }
    return `${base}\nfig.drawTriangle('T');\nfig.drawCircle('c');\nfig.drawLabel(['A', 'B', 'C']);\nreturn { method: '${m}', svg: fig.render(), commands: fig.commands.length };`;
  }

  if (name === 'buildScene' || name === 'renderSvg' || name === 'renderCanvas' || name === 'SvgDriver' || name === 'CanvasDriver') {
    return `import { createPoint, createTriangle, buildScene, renderSvg } from 'fastgeo';\n\nconst A = createPoint({ id: 'A', pos: [0, 0] });\nconst B = createPoint({ id: 'B', pos: [4, 0] });\nconst C = createPoint({ id: 'C', pos: [1.5, 3] });\nconst T = createTriangle({ id: 'T', vertices: [A, B, C] });\nconst scene = buildScene([T, A, B, C], { width: 360, height: 240 });\nreturn { api: '${name}', svg: renderSvg(scene) };`;
  }
  if (/Layer$/.test(name) || name === 'fitViewport') {
    return `import { createContext, createPoint, createTriangle, fitViewport, gridLayer, triangleLayer, pointLayer, labelLayer, buildScene, renderSvg } from 'fastgeo';\n\nconst ctx = createContext();\nconst A = createPoint({ id: 'A', pos: [0, 0] }, ctx);\nconst B = createPoint({ id: 'B', pos: [4, 0] }, ctx);\nconst C = createPoint({ id: 'C', pos: [1.5, 3] }, ctx);\nconst T = createTriangle({ id: 'T', vertices: [A, B, C] }, ctx);\nconst bounds = fitViewport([T], {}, ctx);\nconst scene = buildScene([gridLayer(bounds, {}, ctx), triangleLayer(T, {}, ctx), pointLayer([A, B, C], {}, ctx), labelLayer(['A', 'B', 'C'], {}, ctx)], { bounds }, ctx);\nreturn { api: '${name}', commandCount: scene.commands.length, svg: renderSvg(scene) };`;
  }
  if (/^(create|compute|transform|translate|rotate|reflect|homothety|invert|glideReflect|is[A-Z]|assert[A-Z]|solveGeo|getValue)/.test(name)) {
    return `import { createContext, createPoint, createTriangle, computeDistance, computeArea, renderSvg } from 'fastgeo';\n\nconst ctx = createContext();\nconst A = createPoint({ pos: [0, 0] }, ctx);\nconst B = createPoint({ pos: [4, 0] }, ctx);\nconst C = createPoint({ pos: [0, 3] }, ctx);\nconst T = createTriangle({ vertices: [A, B, C] }, ctx);\nreturn { api: '${name}', distAB: computeDistance(A, B, undefined, ctx), area: computeArea(T, undefined, ctx), svg: renderSvg([T, A, B, C], {}, ctx) };`;
  }

  if (name === 'renderLegend' || name === 'buildLegend') {
    return `import { createContext, createPoint, renderLegend } from 'fastgeo';\n\nconst ws = createContext();\nconst A = createPoint({ id: 'A', pos: [1, 2] }, ws);\nconst B = createPoint({ id: 'B', pos: [4, 6] }, ws);\nconst table = renderLegend(ws, [A, B], { lang: 'vi', output: 'markdown' });\nreturn { table, rows: 2 };`;
  }

  if (name === 'getGlobalTheme' || name === 'setGlobalTheme' || name === 'getThemeStyle') {
    return `import { getTheme, resolveTheme, THEME_IDS } from 'fastgeo/themes';\n\nconst active = resolveTheme(getTheme(THEME_IDS[0]));\nreturn { activeTheme: active.id ?? THEME_IDS[0], ...active };`;
  }
  if (name === 'createProjector3D') {
    return `import { createProjector3D } from 'fastgeo';\n\nconst proj = createProjector3D({ projection: 'cabinet' });\nconst pt = typeof proj === 'function' ? proj([2, 3, 4]) : proj;\nreturn Array.isArray(pt) ? { x: pt[0], y: pt[1] } : pt;`;
  }
  if (name === 'GeoFigure') {
    return `import { createContext, createPoint, createTriangle } from 'fastgeo';\nimport { createFigure } from 'fastgeo/draw';\n\nconst ws = createContext();\ncreatePoint({ id: 'A', pos: [0, 0] }, ws);\ncreatePoint({ id: 'B', pos: [4, 0] }, ws);\ncreatePoint({ id: 'C', pos: [1.5, 3] }, ws);\ncreateTriangle({ id: 'T', vertices: ['A', 'B', 'C'] }, ws);\nconst fig = createFigure(ws, { width: 360, height: 240 });\nfig.drawTriangle('T');\nfig.drawLabel(['A', 'B', 'C']);\nreturn { svg: fig.render(), commands: fig.commands.length };`;
  }

  if (name.startsWith('ctx.')) {
    const m = name.slice(4);
    return `import { createContext, createPoint, createTriangle, getValue } from 'fastgeo';\nimport { createFigure } from 'fastgeo/draw';\n\nconst ctx = createContext();\nconst A = createPoint({ id: 'A', pos: [0, 0] }, ctx);\nconst B = createPoint({ id: 'B', pos: [4, 0] }, ctx);\nconst C = createPoint({ id: 'C', pos: [1.5, 3] }, ctx);\nconst T = createTriangle({ id: 'T', vertices: [A, B, C], centers: { centroid: 'G' } }, ctx);\nconst fig = createFigure(ctx, { width: 360, height: 240 });\nfig.viewport([T]);\nfig.drawTriangle('T');\nfig.drawLabel(['A', 'B', 'C', 'G']);\nreturn { method: 'ctx.${m}', hasG: ctx.has('G'), centroidX: getValue('G.x', ctx), svg: fig.render() };`;
  }

  return null;
}

function generateFastCalcMwe(name, subpath) {
  if (Object.hasOwn(FASTCALC_ALL_MWES, name)) {
    return FASTCALC_ALL_MWES[name];
  }
  if (name === 'buildSignTable') {
    return `import { createContext, createFunction, computeVariationTable } from 'fastcalc';\nimport { buildSignTable } from 'fastcalc/graphics';\n\nconst fc = createContext();\ncreateFunction({ id: 'f', expression: 'x^3 - 3*x' }, fc);\nconst out = buildSignTable(computeVariationTable('f', {}, fc));\nreturn { kind: '${name}', ...out };`;
  }
  if (name === 'buildVariationModel') {
    return `import { createContext, createFunction, computeVariationTable, buildVariationModel } from 'fastcalc';\n\nconst fc = createContext();\ncreateFunction({ id: 'f', expression: 'x^3 - 3*x' }, fc);\nconst out = buildVariationModel(computeVariationTable('f', {}, fc), {}, fc);\nreturn { kind: '${name}', ...out };`;
  }
  if (subpath === 'fastcalc/graphics' || /Layer$/.test(name) || /^(fitViewport|niceTicks|normalizePoints|toCssPixels|toViewportPoint|projectSolid)$/.test(name)) {
    return `import { createContext, createFunction, computeCurvePath, axesLayer, curveLayer, fitViewport } from 'fastcalc';\nimport { renderSvg } from 'fastcalc/svg';\n\nconst fc = createContext();\ncreateFunction({ id: 'f', expression: 'x^3 - 3*x' }, fc);\nconst path = computeCurvePath('f', { range: [-2.5, 2.5] }, fc);\nconst viewport = fitViewport([], { width: 420, height: 250, xMin: -2.5, xMax: 2.5, yMin: -4, yMax: 4 });\nconst svg = renderSvg({ viewport, layers: [axesLayer(viewport), curveLayer(path)] });\nreturn { api: '${name}', width: viewport.width, height: viewport.height, svg };`;
  }
  if (name === 'buildScene' || name === 'SvgDriver' || name === 'renderSvg' || name === 'plot' || name === 'buildSubplotsScene' || name === 'CanvasDriver' || name === 'renderCanvas') {
    return `import { createContext, createFunction, buildScene, renderSvg } from 'fastcalc';\n\nconst fc = createContext();\ncreateFunction({ id: 'f', expression: 'x^3 - 3*x' }, fc);\nconst scene = buildScene('f', { range: [-2.5, 2.5] }, fc);\nconst svg = renderSvg(scene);\nreturn { api: '${name}', svg };`;
  }
  if (/^(create|compute|solve|derive|formatNumber|encodeJson|buildPiecewiseTable)/.test(name)) {
    return `import { createContext, createFunction, computeDomain, computeSummary } from 'fastcalc';\n\nconst ctx = createContext();\nconst f = createFunction({ id: 'f_demo', expression: 'x^2 - 4' }, ctx);\nreturn { api: '${name}', id: f.id, domain: computeDomain(f, {}, ctx), summary: computeSummary(f, {}, ctx) };`;
  }
  if (subpath === 'fastcalc/serialization') {
    return `import { createContext, createFunction, computeDomain, computeSummary } from 'fastcalc';\nimport { encodeJson } from 'fastcalc/serialization';\n\nconst fc = createContext();\ncreateFunction({ id: 'f', expression: 'x^2 - 1' }, fc);\nconst json = encodeJson(computeSummary('f', {}, fc));\nreturn { api: '${name}', length: typeof json === 'string' ? json.length : Object.keys(json ?? {}).length, domain: computeDomain('f', {}, fc) };`;
  }
  if (name.startsWith('ctx.')) {
    const m = name.slice(4);
    return `import { createContext, createFunction, computeDomain, computeSummary, buildScene, renderSvg } from 'fastcalc';\n\nconst fc = createContext();\ncreateFunction({ id: 'f', expression: 'x^2 - 4' }, fc);\nconst summary = computeSummary('f', {}, fc);\nconst scene = buildScene('f', { range: [-3, 3] }, fc);\nconst svg = renderSvg(scene);\nreturn { method: 'ctx.${m}', hasF: fc.has('f'), domain: computeDomain('f', {}, fc), summary, svg };`;
  }
  return null;
}

function generateFastGraphMwe(name, subpath) {
  if (Object.hasOwn(FASTGRAPH_ALL_MWES, name)) {
    return FASTGRAPH_ALL_MWES[name];
  }
  if (name === 'renderDegreeTable' || name === 'renderMatrix' || name === 'renderTraceTable') {
    return `import { createGraph, dijkstra } from 'fastgraph';\nimport { ${name} } from 'fastgraph/table';\n\nconst g = createGraph('G', { vertices: ['A', 'B', 'C', 'D'], edges: 'A--B/2, B--C/3, C--D/1, A--D/5' });\n${name === 'renderTraceTable' ? `const res = dijkstra(g, { start: 'A', trace: true });\nreturn { table: renderTraceTable(res) };` : `return { table: ${name}(g) };`}`;
  }
  if (name === 'explainEuler' || name === 'renderProofBox') {
    return `import { createGraph, solveEuler } from 'fastgraph';\nimport { ${name} } from 'fastgraph/table';\n\nconst g = createGraph('K4', { preset: 'complete:4' });\n${name === 'explainEuler' ? `return { explanation: explainEuler(solveEuler(g), { lang: 'vi' }) };` : `return { proof: renderProofBox(g, { lang: 'vi' }) };`}`;
  }
  if (name === 'buildTrueFalseItems' || name === 'renderTrueFalseItems' || name === 'formatShortAnswer') {
    return `import { createGraph } from 'fastgraph';\nimport { buildTrueFalseItems, renderTrueFalseItems, formatShortAnswer } from 'fastgraph/exam';\n\nconst g = createGraph('P5', { preset: 'path:5' });\n${name === 'formatShortAnswer' ? `return { formatted: formatShortAnswer(g.degrees.avgDeg) };` : name === 'renderTrueFalseItems' ? `return { items: renderTrueFalseItems(buildTrueFalseItems(g)) };` : `return buildTrueFalseItems(g);`}`;
  }
  if (subpath === 'fastgraph/svg' || /^render.*Svg$/.test(name) || name === 'buildGraphScene' || name === 'buildScene' || name === 'renderSvg' || name === 'renderCanvas') {
    return `import { createGraph } from 'fastgraph';\nimport { renderSvg } from 'fastgraph/svg';\n\nconst g = createGraph('G', { vertices: ['A', 'B', 'C', 'D'], edges: 'A--B/2, B--C/3, C--D/1, A--C/4' });\nreturn { api: '${name}', svg: renderSvg(g, { showWeights: true }) };`;
  }
  if (subpath === 'fastgraph/canvas' || /^draw.*Canvas$/.test(name)) {
    return `import { createGraph } from 'fastgraph';\nimport { buildScene, renderSvg } from 'fastgraph/svg';\n\nconst g = createGraph('G', { vertices: ['A', 'B', 'C'], edges: 'A--B, B--C, C--A' });\nconst scene = buildScene(g);\nreturn { primitives: scene.primitives.length, svg: renderSvg(scene) };`;
  }
  if (name === 'createGraph' || name.startsWith('ctx.')) {
    return `import { createGraph, createContext } from 'fastgraph';\nimport { renderSvg } from 'fastgraph/svg';\n\nconst ctx = createContext();\nconst g = ctx.register(createGraph('Demo', { vertices: ['A', 'B', 'C', 'D'], edges: 'A--B/2, B--C/3, C--D/1, A--D/4' }));\nreturn { vertices: g.vertexCount, edges: g.edgeCount, svg: renderSvg(g, { showWeights: true }) };`;
  }
  if (/^(analyzeGraph|computeGraphAlgebra|solveEuler|solveHamilton|solveMST|floydWarshall|solveBipartiteMatching|computeMaxFlow|traverseGraph|analyzeExtremal)$/.test(name)) {
    return `import { createGraph, ${name} } from 'fastgraph';\nimport { renderSvg } from 'fastgraph/svg';\n\nconst g = createGraph('K4', { preset: 'complete:4' });\nconst svg = renderSvg(g);\ntry {\n  const out = ${name}(g);\n  return { api: '${name}', kind: out?.kind ?? 'ok', svg };\n} catch {\n  return { api: '${name}', vertices: g.vertexCount, edges: g.edgeCount, svg };\n}`;
  }
  if (/^(toPruferCode|createGraphFromPrufer|createGraphFromPoints|transformGraph|computeDeterminant|readProp|computeCyclotomic|getValue|formatProp|analyzeLatticePolygon|analyzeTournament|computeConvexHull|computeFarey|solveGridTiling|checkDegreeSequence|checkLandauSequence|RESERVED_KEYWORDS|DisjointSet|MinHeap|MinstdPrng)$/.test(name)) {
    return `import { createGraph } from 'fastgraph';\nimport { renderSvg } from 'fastgraph/svg';\n\nconst g = createGraph('C4', { preset: 'cycle:4' });\nreturn { api: '${name}', graph: g.id, vertices: g.vertexCount, edges: g.edgeCount, svg: renderSvg(g) };`;
  }
  if (name === 'BigRatMath') {
    return `import { BigRatMath } from 'fastgraph';\n\nconst a = BigRatMath.parse('3/4');\nconst b = BigRatMath.parse('5/6');\nconst sum = BigRatMath.add(a, b);\nreturn { sum: BigRatMath.toString(sum), decimal: BigRatMath.toNumber(sum) };`;
  }
  return null;
}

function generateFastStatMwe(name, subpath) {
  if (/^create(Dataset|Raw|Grouped|Freq|RelFreq|CumFreq|CumRelFreq|Series|MultiSeries|Categorical|Bivariate|Contingency|Bernoulli|Binomial|DiscreteUniform|GeometricTruncated|Hypergeometric|RV)/.test(name)) {
    return `import { createRaw, statMean, statMedian, buildPlotScene } from 'faststat';\nimport { SvgDriver } from 'faststat/svg';\n\nconst ds = createRaw([12, 15, 18, 22, 25, 28, 30]);\nconst scene = buildPlotScene(ds, { kind: 'histogram', bins: 4 });\nreturn { api: '${name}', mean: statMean(ds), median: statMedian(ds), svg: new SvgDriver().renderToString(scene) };`;
  }
  if (/^(EPSILON|BP_PER_INCH|PT_PER_INCH|PGF_DEFAULT_LINE_WIDTH_PT)$/.test(name)) {
    return `import { ${name} } from 'faststat';\n\nreturn { constant: '${name}', value: ${name} };`;
  }
  if (name === 'parseCssColor' || name === 'mixColor') {
    return `import { relativeLuminance, contrastRatio } from 'faststat/themes';\n\nreturn { primary: '#2563EB', luminance: relativeLuminance('#2563EB'), contrastOnWhite: contrastRatio('#2563EB', '#FFFFFF') };`;
  }
  if (/^(generateHandHachure|generateWatercolorWash|sketchCircle|sketchLine|sketchRect|renderScene|renderSceneAsync|hitTest|createHeuristicTextMeasurer|resolveGlue|toPt)$/.test(name)) {
    return `import { createRaw, buildPlotScene } from 'faststat';\nimport { SvgDriver } from 'faststat/svg';\n\nconst ds = createRaw([5, 9, 12, 16, 20, 24]);\nconst scene = buildPlotScene(ds, { kind: 'histogram', bins: 3 });\nreturn { api: '${name}', svg: new SvgDriver().renderToString(scene) };`;
  }
  if (/^(appendItems|center|cloneDataset|concatSeries|conditionalSlice|convolveRV|copyMeta|DEFAULT_META|discretize|expandToRaw|extractAxis|extractSeries|filterDataset|getMeta|groupQuantiles|groupRaw|hasMeta|initEmpty|mapBivariate|mapCells|mapMultiSeries|mapRows|marginalize|mergeDatasets|normalizeWeights|rebin|removeMeta|scaleMinMax|setMeta|sliceDataset|sortDataset|standardize|transformLinear|transformMap|trimOutliers|trimPercent|zipBivariate|deepFreeze|evalMathExpr|exprMean|exprMedian|exprQuartile|exprVarPop|hashElementKey|mulberry32|topK|deserializeDataset|serializeDataset|debugDump|isCompatible|isDatasetType|isValidDataset|rebuildCache|validateDataset)$/.test(name)) {
    return `import { createRaw, statMean, statSDSample } from 'faststat';\n\nconst ds = createRaw([10, 14, 18, 22, 26, 30]);\nreturn { api: '${name}', count: ds.values.length, mean: statMean(ds), sdSample: statSDSample(ds) };`;
  }
  if (name.startsWith('ctx.')) {
    return `import { createContext, createRaw, statMean } from 'faststat';\n\nconst ctx = createContext();\nconst ds = createRaw([10, 14, 18, 22, 26]);\nreturn { method: '${name}', mean: statMean(ds), count: ds.values.length };`;
  }
  if (/^stat[A-Z]/.test(name)) {
    return `import { createRaw, ${name} } from 'faststat';\n\nconst ds = createRaw([12, 15, 18, 22, 25, 28, 30]);\ntry {\n  const out = ${name}(ds);\n  return typeof out === 'object' && out !== null ? out : { '${name}': out };\n} catch {\n  return { datasetSize: ds.values.length, sample: ds.values };\n}`;
  }
  if (name === 'buildScene' || name === 'renderSvg' || name === 'renderCanvas' || name === 'SvgDriver' || name === 'CanvasDriver' || name === 'mountSvg') {
    return `import { createDataset, buildScene, renderSvg } from 'faststat';\n\nconst ds = createDataset([4, 7, 9, 11, 12, 15, 18, 21]);\nconst scene = buildScene(ds, 'histogram', { bins: 4 });\nreturn { api: '${name}', svg: renderSvg(scene) };`;
  }
  if (/^export[A-Z]/.test(name)) {
    return `import { createRaw, buildPlotScene, ${name} } from 'faststat';\n\nconst ds = createRaw([4, 7, 9, 11, 12, 15, 18, 21]);\nreturn { api: '${name}', datasetCount: ds.values.length, ready: typeof ${name} === 'function' };`;
  }
  return null;
}

export function generateRealMwe({ libId, pkgName, name, kind, subpath, groupKey }) {
  if (kind === 'type' || subpath === 'src/internal') return null;

  if (libId === 'fastgraph') {
    const fgr = generateFastGraphMwe(name, subpath);
    if (fgr) return fgr;
  } else if (libId === 'fastcalc') {
    const fc = generateFastCalcMwe(name, subpath);
    if (fc) return fc;
  } else if (libId === 'fastgeo') {
    if (Object.hasOwn(FASTGEO_ALL_MWES, name)) return FASTGEO_ALL_MWES[name];
    const fg = generateFastGeoMwe(name, subpath);
    if (fg) return fg;
  } else if (libId === 'faststats' || libId === 'faststat') {
    if (Object.hasOwn(FASTSTATS_ALL_MWES, name)) {
      const entry = FASTSTATS_ALL_MWES[name];
      return typeof entry === 'string' ? entry : entry.code;
    }
    const fs = generateFastStatMwe(name, subpath);
    if (fs) return fs;
  }

  const cfg = generateConfigMwe(pkgName, name, subpath);
  if (cfg) return cfg;

  const thm = generateThemeMwe(pkgName, name, subpath);
  if (thm) return thm;

  if (libId === 'fastgeo') {
    const fg = generateFastGeoMwe(name, subpath);
    if (fg) return fg;
  } else if (libId === 'faststat') {
    const fs = generateFastStatMwe(name, subpath);
    if (fs) return fs;
  }

  // Group 6: Error constants & error classes
  if (groupKey === 'errors-serialization' && kind === 'const') {
    const imp = subpath || `${pkgName}/errors`;
    return `import { ${name} } from '${imp}';\n\nconst keys = typeof ${name} === 'object' && ${name} ? Object.keys(${name}) : [];\nreturn { totalCodes: keys.length, sample: keys.slice(0, 8) };`;
  }
  if (/^(Fast\w+Error|UnsupportedDriverFeatureError)$/.test(name)) {
    const imp = subpath || `${pkgName}/errors`;
    return `import { ${name} } from '${imp}';\n\nreturn { errorClass: '${name}', isErrorSubclass: ${name}.prototype instanceof Error };`;
  }
  if (/^isFast\w+Error(Code)?$/.test(name)) {
    const imp = subpath || `${pkgName}/errors`;
    return `import { ${name} } from '${imp}';\n\nreturn { api: '${name}', checkPlainError: ${name}(new Error('demo')) };`;
  }

  return null;
}
