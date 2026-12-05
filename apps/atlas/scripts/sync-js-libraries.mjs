import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FASTGEO_MWES } from './mwe-registry/fastgeo.mjs';
import { generateRealMwe } from './mwe-generator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const atlasRoot = path.resolve(__dirname, '..');
const workspaceRoot = path.resolve(atlasRoot, '../../packages');
const outDir = path.join(atlasRoot, 'src', 'data', 'libraries');

const MWE_MAP = {
  fastgeo: FASTGEO_MWES,
};

const LIB_META = [
  {
    id: 'fastgeo',
    dir: 'fastgeo',
    displayName: 'FastGeo',
    exportName: 'fastgeoLibrary',
    description:
      'Engine hình học giải tích 2D/3D (@fastgeo/core) và tầng vẽ vector đa driver (SVG, Canvas).',
  },
];

const MAJOR_PILLARS = [
  {
    key: 'pillar-config',
    name: '1. Cấu hình, Phiên bản & Ngữ cảnh',
    description: 'Khởi tạo workspace/context/registry, phiên bản và cấu hình toàn cục.',
    groupKeys: ['config-context'],
  },
  {
    key: 'pillar-data',
    name: '2. Khởi tạo & Biến đổi Dữ liệu',
    description: 'Tạo thực thể, phân phối đặc biệt, biến đổi, lọc và quản lý trạng thái.',
    groupKeys: ['data-create', 'data-special', 'data-transform'],
  },
  {
    key: 'pillar-compute',
    name: '3. Tính toán, Giải thuật & Kiểm tra',
    description: 'Chỉ số cơ bản, giải thuật lõi, giải tích, suy diễn và vị từ kiểm tra.',
    groupKeys: ['compute-metrics', 'compute-algorithms', 'compute-predicates'],
  },
  {
    key: 'pillar-themes',
    name: '4. Giao diện, Theme & Màu sắc',
    description: 'Bộ theme chuẩn, tùy biến theo scope và kiểm tra tương phản WCAG trước khi render.',
    groupKeys: ['themes-presets', 'themes-scope', 'themes-color-wcag'],
  },
  {
    key: 'pillar-graphics-io',
    name: '5. Đồ họa, Bảng biểu & Tuần tự hóa',
    description: 'Dựng SceneIR/Viewport, render SVG & Canvas, bảng biểu/đề thi và xuất JSON/CSV.',
    groupKeys: ['graphics-scene', 'graphics-render', 'graphics-tables-exports'],
  },
  {
    key: 'pillar-errors',
    name: '6. Lỗi, Kiểm định & Chẩn đoán',
    description: 'Lớp lỗi chuẩn hóa, mã lỗi, kiểm định dữ liệu, chẩn đoán và định dạng.',
    groupKeys: ['errors-serialization'],
  },
  {
    key: 'pillar-types',
    name: '7. Hợp đồng TypeScript',
    description: 'Kiểu Options đầu vào, Models/Results đầu ra và hợp đồng SceneIR/Theme.',
    groupKeys: ['types-options', 'types-models-results', 'types-graphics-theme'],
  },
];

const TAXONOMY_GROUPS = [
  {
    key: 'config-context',
    name: '1. Cấu hình, Phiên bản & Ngữ cảnh',
    description: 'Khởi tạo workspace/context/registry, phiên bản, cấu hình và metadata.',
  },
  {
    key: 'data-create',
    name: '2a. Khởi tạo Đối tượng & Dữ liệu',
    description: 'Tạo thực thể hình học, hàm số, đồ thị và tập dữ liệu gốc.',
  },
  {
    key: 'data-special',
    name: '2b. Dựng Hình Đặc biệt & Phân phối',
    description: 'Đối tượng dẫn xuất chuyên sâu: điểm đặc biệt tam giác, phép biến hình, phân phối xác suất.',
  },
  {
    key: 'data-transform',
    name: '2c. Biến đổi, Lọc & Trạng thái',
    description: 'Biến đổi, lọc, chuẩn hóa dữ liệu, quản lý metadata và trạng thái Context.',
  },
  {
    key: 'compute-metrics',
    name: '3a. Chỉ số, Thuộc tính & Khảo sát Cơ bản',
    description: 'Tính đại lượng cơ bản, thống kê mô tả, khảo sát hàm sơ cấp và truy xuất thuộc tính.',
  },
  {
    key: 'compute-algorithms',
    name: '3b. Giải thuật, Giải tích & Suy diễn Nâng cao',
    description: 'Thuật toán đồ thị, tích phân/ODE, giải hình học/tối ưu, hồi quy và xác suất.',
  },
  {
    key: 'compute-predicates',
    name: '3c. Kiểm tra Điều kiện & Vị từ',
    description: 'Các hàm kiểm tra tính chất hình học/đồ thị trả về boolean (is*, check*).',
  },
  {
    key: 'themes-presets',
    name: '4a. Bộ Theme chuẩn & Tra cứu',
    description: 'Danh sách theme tích hợp, tra cứu thông số mặc định, registry và hợp đồng Theme.',
  },
  {
    key: 'themes-scope',
    name: '4b. Tùy biến, Phạm vi & Trạng thái Theme',
    description: 'Định nghĩa theme mở rộng, resolve override, đổi theme cục bộ (withTheme) và toàn cục.',
  },
  {
    key: 'themes-color-wcag',
    name: '4c. Màu sắc, Tương phản WCAG & Xuất CSS',
    description: 'Phân tích màu, tính độ sáng/tương phản WCAG và xuất biến CSS (--fg-*).',
  },
  {
    key: 'graphics-scene',
    name: '5a. SceneIR, Layer & Khung nhìn (Viewport)',
    description: 'Dựng cấu trúc đồ họa trung gian, layer, hệ trục, viewport và tọa độ.',
  },
  {
    key: 'graphics-render',
    name: '5b. Render Đồ họa SVG & Canvas',
    description: 'Kết xuất trực tiếp ra DOM SVG hoặc HTML5 Canvas (drivers, draw*, renderSvg*, renderCanvas).',
  },
  {
    key: 'graphics-tables-exports',
    name: '5c. Bảng biểu, Đề thi, Tuần tự hóa & Xuất dữ liệu',
    description: 'Bảng biến thiên, bảng ma trận/độ bậc, sinh đề thi, serialize/deserialize JSON và xuất tọa độ/CSV.',
  },
  {
    key: 'errors-serialization',
    name: '6. Lỗi, Kiểm định & Chẩn đoán',
    description: 'Lớp lỗi chuẩn hóa, mã lỗi, kiểm định dữ liệu, chẩn đoán và định dạng.',
  },
  {
    key: 'types-options',
    name: '7a. Tham số đầu vào, Tùy chọn & Cấu hình',
    description: 'Các kiểu Options, Input, Config, Spec, Params, Policy và Rule truyền vào hàm.',
  },
  {
    key: 'types-models-results',
    name: '7b. Mô hình Lõi, Kết quả & Payload',
    description: 'Thực thể dữ liệu/toán học lõi, kiểu Result, Payload, Summary, Report và Cache.',
  },
  {
    key: 'types-graphics-theme',
    name: '7c. Hợp đồng Đồ họa, SceneIR & Theme',
    description: 'Kiểu node SceneIR, driver/handle SVG & Canvas, tọa độ khung nhìn và cấu trúc Theme.',
  },
];

const TYPE_NAME_RX =
  /(Options|Result|Spec|Input|Policy|Mode|Config|Handle|Cache|Node|Metrics|Payload|Warning|Diagnostic|Event|Dataset|Context|Bounds|Stroke|Style|Ticks|Viewport|Projection|Table|Rows|Column|Length|Unit|Anchor|Clip|Path|Segment|Circle|Rect|Text|Line|Color|Font|Format|Convention|Kind|Ref|Id|Matrix|Direction|Method|Rule|Bin|Meta|Branch|Point|Conic|Expression|Range|Domain|Asymptotes|Summary|Table|Tangent|Normal|Pair|Intersections|Optimum|Side|Limit|Continuity|Differentiability|Concavity|Symmetry|Spectrum|Condition|Region|Solid|Arc|Area|Centroid|Riemann|Taylor|Ode|Euler|Hamilton|Flow|Dijkstra|FloydWarshall|Matching|Coloring|MST|Traversal|Hull|Farey|Lattice|Grid|Graph|Item|Pair|Like|Fn|IR|Map)$/;

function classifyTypeSymbol(name, subpath) {
  const sub = subpath.toLowerCase();
  if (
    /(Options|Config|Settings|Policy|Params|Input|Spec|Rule|Convention|Method|Direction|Criterion|Mode)$/.test(
      name
    ) ||
    /^(AbortSignalLike|CompatVersion|DeepPartial|WorkspaceHooks|TransformTarget|TransformOp|Locale|FileSink)$/.test(
      name
    )
  ) {
    return 'types-options';
  }
  if (
    !/Result$/.test(name) &&
    (sub.endsWith('/themes') ||
      sub.endsWith('/svg') ||
      sub.endsWith('/canvas') ||
      sub.endsWith('/ir') ||
      /(Theme|Style|Color|Stroke|Fill|Font|Halo|Arrow|Mark|Sketch|Axes|Canvas|Svg|Scene|Viewport|Projection|Driver|Renderer|Handle|IR|Wash|Layer|Latex|Anchor|Clip|Ticks|LegendAnchor|LengthUnit|GlueLength|BoundingBox|TextMeasurer|RenderHooks|MathRendererFn|MountedSvg|LocusPath|PathCommand|PathSegment|Projector3D|Coord2D|CoordTransform|AngleUnit|NumberFormat)/.test(
        name
      ))
  ) {
    return 'types-graphics-theme';
  }
  return 'types-models-results';
}

const THEME_PRESETS_SET = new Set([
  'THEMES',
  'THEME_IDS',
  'THEME_COUNT',
  'getTheme',
  'ThemeRegistry',
  'BUILTIN_STYLE_THEMES',
  'TIKZ_THEMES',
  'ThemeId',
  'ThemeSpec',
  'ResolvedTheme',
]);

const THEME_SCOPE_SET = new Set([
  'defineTheme',
  'resolveTheme',
  'withTheme',
  'getGlobalTheme',
  'setGlobalTheme',
  'getThemeStyle',
  'setTheme',
  'setVariationTheme',
  'isThemesOn',
  'ctx.setTheme',
  'ctx.setVariationTheme',
  'ctx.isThemesOn',
]);

const THEME_COLOR_WCAG_SET = new Set([
  'relativeLuminance',
  'contrastRatio',
  'resolveContrastSafeColor',
  'toThemeCssVars',
  'parseCssColor',
  'mixColor',
  'SEMANTIC_RGB_COLORS',
  'TIKZ_COLORS',
]);

const CANONICAL_CONFIG_SET = new Set([
  'VERSION',
  'VERSION_DATE',
  'requireVersion',
  'configureGlobal',
  'getGlobalSetup',
  'createContext',
  'defaultContext',
  'FastGeoContext',
  'FastCalcContext',
  'FastGraphContext',
  'FastStatContext',
]);

function classifyApiSymbol(name, kind, subpath) {
  const sub = subpath.toLowerCase();

  // 1. Strict Config, Version, Metadata Defaults, Constants & Helper contract
  if (
    CANONICAL_CONFIG_SET.has(name) ||
    /^(DEFAULT_META|EPSILON|BP_PER_INCH|PT_PER_INCH|PGF_DEFAULT_LINE_WIDTH_PT|RESERVED_KEYWORDS|resolveEntityId|DisjointSet|MinHeap|MinstdPrng)$/.test(
      name
    )
  ) {
    return 'config-context';
  }

  // 2. Theme & Styling (5a: Presets, 5b: Scope & Customization, 5c: Color, WCAG & CSS)
  if (THEME_PRESETS_SET.has(name)) {
    return 'themes-presets';
  }
  if (THEME_SCOPE_SET.has(name)) {
    return 'themes-scope';
  }
  if (THEME_COLOR_WCAG_SET.has(name)) {
    return 'themes-color-wcag';
  }

  // 6. Errors, payload validation, diagnostics & formatting (checked before /serialization)
  if (
    /error/i.test(name) ||
    sub.endsWith('/errors') ||
    /^(assertPayload|isPayload|getNumber|isValid|isCompatible|isDatasetType|validate|debugDump|rebuildCache|reportDiagnostic|format$|formatNumber|formatProp|formatGeo|valCheck|TEX_CODE_TO_ERROR|ERROR_)/i.test(
      name
    )
  ) {
    return 'errors-serialization';
  }

  // 5c (Output I/O): Serialization & JSON exports
  if (
    sub.endsWith('/serialization') ||
    /^(encodeJson|encodeAll|writeJson|serialize|deserialize|toJson|fromJson)/i.test(name)
  ) {
    if (kind === 'type') {
      return classifyTypeSymbol(name, subpath);
    }
    return 'graphics-tables-exports';
  }

  // 5c. Tables, Exam Builders & Coordinate/Data Exports
  if (
    sub.endsWith('/table') ||
    sub.endsWith('/exam') ||
    /^(toTexMath|buildSignTable|export|renderDegreeTable|renderMatrix|renderProofBox|renderTraceTable|explainEuler|buildTrueFalseItems|renderTrueFalseItems|formatShortAnswer|buildVariationModel|buildPiecewiseTable|renderLegend|buildLegend)/.test(
      name
    )
  ) {
    if (kind === 'type') {
      return classifyTypeSymbol(name, subpath);
    }
    return 'graphics-tables-exports';
  }

  // 5a. SceneIR, Layers & Viewport (checked before /svg & /canvas so buildScene/hitTest stay in 5a)
  if (
    sub.endsWith('/draw') ||
    sub.endsWith('/drivers') ||
    sub.endsWith('/ir') ||
    sub.endsWith('/graphics') ||
    /^(buildScene|buildPlotScene|buildGraphScene|buildGraphStepScene|buildTreeScene|buildHullScene|buildGridScene|hitTest|hitTestScene|extractScene|getSceneLatexLabels|createFigure|GeoFigure|createProjector3D|project3D|plot$|buildSubplotsScene|fitViewport|niceTicks|normalizePoints|projectSolid|toCssPixels|toViewportPoint|createHeuristicTextMeasurer|toPt|resolveGlue|mixColor|parseCssColor|viewport|grid|bounds|build$|clipActive|isClipActive|clipVal|dispose)/.test(
      name
    ) ||
    /Layer$/.test(name)
  ) {
    if (
      !/Layer$/.test(name) &&
      /^(SvgDriver|CanvasDriver|render|renderToString|paintLayer|createCanvasRenderer|mountSvg|draw|mark|emit)/.test(
        name
      )
    ) {
      return 'graphics-render';
    }
    if (kind === 'type' && !/(Figure)$/.test(name)) {
      return classifyTypeSymbol(name, subpath);
    }
    return 'graphics-scene';
  }

  // 5b. Direct SVG & Canvas Renderers
  if (
    sub.endsWith('/svg') ||
    sub.endsWith('/canvas') ||
    /^(SvgDriver|CanvasDriver|CanvasRenderer|MountedSvgHandle|createCanvasRenderer|renderSvg|mountSvg|renderCanvas|paintLayer|renderScene|renderGraphSvg|renderGraphStepSvg|renderGridSvg|renderHullSvg|renderTreeSvg|draw|escapeXml|svgToDataUri|renderLatexOverlayHtml|sketchCircle|sketchLine|sketchRect|generateHandHachure|generateWatercolorWash|mark|emit|render|renderToString$)/.test(
      name
    )
  ) {
    if (kind === 'type' && !/(Driver|Renderer|Handle)$/.test(name)) {
      return classifyTypeSymbol(name, subpath);
    }
    return 'graphics-render';
  }

  // 7. TypeScript types & contracts (7a: Options, 7b: Models & Results, 7c: Graphics & Theme)
  if (
    sub.endsWith('/types') ||
    kind === 'type' ||
    (/^[A-Z][A-Za-z0-9]+$/.test(name) &&
      TYPE_NAME_RX.test(name) &&
      !/^(BigRatMath|FastGeoContext|FastCalcContext|FastGraphContext|FastStatContext)$/.test(name))
  ) {
    return classifyTypeSymbol(name, subpath);
  }

  // 6b. Special derived objects, geometric constructions & probability distributions
  if (
    /^(createBernoulli|createBinomial|createDiscreteUniform|createGeometricTruncated|createHypergeometric|createRV|createMidpoint|createPointReflect|createPerpendicularLine|createParallelLine|createPerpendicularBisector|createMedian|createAltitude|createMidsegment|createCircleDiameter|createCircleFromPoints|createCircumcenter|createOrthocenter|createAngleBisector|createAngleBisectorFoot|createSymmedianFoot|createTriangleTouchpoint|createTriangleCenter|createSpecialCircle|createTheoremLine|createConjugatePoint|createArcMidpoint|createPointCoordinates|projectPointOnLine|projectPointOnPlane|fromBarycentric|intersectLines|intersectPlanes|intersectSpherePlane|intersectLineCircle|intersectLineSphere|intersectCircles|createIncenterAndContacts|createPointBarycentric|createPointTrilinear|createGergonnePoint|createNagelPoint|createSchifflerPoint|createOrthopole|createMixtilinearCircle|createExMixtilinearCircle|createHaggeCircle|createTerquem|createLemoineAxis|createNewtonLine|createDrozFarnyLine|createMiquelPoint|createDesarguesAxis|createPascalLine|createPappusLine|createSimsonLine|createSteinerLine|createMongeLine|createTrilinearPolar|createOrthicAxis|createIsogonalConjugate|createIsotomicConjugate|createCyclocevianConjugate|createSpiralCenter|createSimilarityCenter|createHomothetyCenter|createDivideSegment|createPolarLine|createPolePoint|createHarmonic|createRealizedTriangle|createSecant|createChordOfLength|createTransform|createComposite|createAccumulation|derivePiecewiseBranch|createGraphFromPrufer|createGraphFromPoints)/.test(
      name
    )
  ) {
    return 'data-special';
  }

  // 6c. Pure data & geometric transformations, filtering & metadata updates
  if (
    /^(filter|sort|slice|merge|concat|appendItems|cloneDataset|map[A-Z]|zip|rebin|discretize|expandToRaw|group|normalize|standardize|scaleMinMax|trim|topK|setMeta|getMeta|hasMeta|copyMeta|removeMeta|deriveParams|translate|rotate|reflect|pointReflection|homothety|invert|glideReflect|transformSpiral|transform|toPruferCode|extractAxis|extractSeries|conditionalSlice|marginalize|convolveRV|center)/.test(
      name
    )
  ) {
    return 'data-transform';
  }

  // 6a. Core object & dataset creation
  if (
    /^(create|initEmpty|parse)/.test(name)
  ) {
    return 'data-create';
  }

  // 7c. Predicates, geometric assertions & result verification
  if (/^(is[A-Z]|check[A-Z]|checkValue|assert[A-Z]|verifyResultGraph)/.test(name)) {
    return 'compute-predicates';
  }

  // 7a. Metrics, properties & basic survey
  if (
    /^(computeDistance|computeAngle|computeArea|computePolygonArea|computePolygonSignedArea|computePower|computeTangentLength|computeLineRelation|distance|angle|power|tangentLength|polygonArea|polygonSignedArea|computeNum|evalExpr|evalMathExpr|getValue|getValueStrict|getTypeOf|calc|num|getValue|valStrict|toBarycentric|typeOf|(?:get|compute)Domain|(?:get|compute)Limit|(?:get|compute)Summary|(?:get|compute)Symmetry|(?:get|compute)ValueTable|piecewiseTable|variationModel|BigRatMath|computeDeterminant|computeCyclotomic|readProp|getKind|count|getDefaultMeta|getType|formatSymbolicExpr|formatSymbolicSteps|statN|statMin|statMax|statMean|statMedian|statMode|statModalClass|statGeoMean|statHarmonicMean|statTrimmedMean|statVar|statSD|statStdDev|statVariance|statIQR|statMAD|statRange|statCV|statSEM|statSkewness|statKurtosis|statSum|statQuartile|statDecile|statPercentile|statValAt|statGetRaw|statGetMetrics|statGroupCount|statRowTotal|statColTotal|statFreqAt|statFreqOf|statRelFreqAt|statCumFreqAt|statCumFreqOf|statDensityAt|statPercentAt|statLabelAt|statLowerAt|statUpperAt|statBinWidthAt|statMaxFreq)/.test(
      name
    )
  ) {
    return 'compute-metrics';
  }

  // 7b. Algorithms, calculus & advanced inference
  return 'compute-algorithms';
}

function buildDtsKindMap(dir) {
  const kindMap = new Map();
  if (!fs.existsSync(dir)) return kindMap;
  function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith('.d.ts')) {
        const txt = fs.readFileSync(full, 'utf8');
        for (const m of txt.matchAll(
          /^(?:export\s+)?(?:declare\s+)?(function|class|const|let|type|interface|enum)\s+([A-Za-z0-9_$]+)/gm
        )) {
          const raw = m[1];
          const name = m[2];
          const kind =
            raw === 'class'
              ? 'class'
              : raw === 'function'
                ? 'function'
                : raw === 'type' || raw === 'interface'
                  ? 'type'
                  : 'const';
          kindMap.set(name, kind);
        }
        for (const m of txt.matchAll(/^export\s*\{([^}]+)\}/gm)) {
          for (const item of m[1].split(',')) {
            const cleaned = item.trim();
            const isType = /^type\s+/.test(cleaned);
            const parts = cleaned.replace(/^type\s+/, '').split(/\s+as\s+/);
            const orig = parts[0]?.trim();
            const exported = (parts[1] ?? parts[0])?.trim();
            if (!exported) continue;
            if (isType) kindMap.set(exported, 'type');
            else if (orig && kindMap.has(orig) && !kindMap.has(exported)) {
              kindMap.set(exported, kindMap.get(orig));
            }
          }
        }
      }
    }
  }
  walk(dir);
  return kindMap;
}

function extractSymbolsFromDts(dtsPath, kindMap) {
  if (!fs.existsSync(dtsPath)) return [];
  const dts = fs.readFileSync(dtsPath, 'utf8');
  const syms = new Map();

  for (const m of dts.matchAll(
    /^export\s+(?:declare\s+)?(function|class|const|let|type|interface|enum)\s+([A-Za-z0-9_$]+)/gm
  )) {
    const rawKind = m[1];
    const name = m[2];
    const kind =
      kindMap.get(name) ??
      (rawKind === 'class'
        ? 'class'
        : rawKind === 'function'
          ? 'function'
          : rawKind === 'type' || rawKind === 'interface'
            ? 'type'
            : 'const');
    syms.set(name, kind);
  }
  for (const m of dts.matchAll(/^export\s*\{([^}]+)\}/gm)) {
    for (const item of m[1].split(',')) {
      const cleaned = item.trim();
      if (!cleaned) continue;
      const isType = /^type\s+/.test(cleaned);
      const parts = cleaned.replace(/^type\s+/, '').split(/\s+as\s+/);
      const name = (parts[1] ?? parts[0])?.trim();
      if (name && !syms.has(name)) {
        syms.set(name, kindMap.get(name) ?? (isType ? 'type' : 'function'));
      }
    }
  }
  return [...syms.entries()].map(([name, kind]) => ({ name, kind }));
}

function collectInternalFiles(internalDir, prefix = '') {
  if (!fs.existsSync(internalDir)) return [];
  const out = [];
  for (const e of fs.readdirSync(internalDir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      out.push(...collectInternalFiles(path.join(internalDir, e.name), `${prefix}${e.name}/`));
    } else if (/\.(ts|js|mjs)$/.test(e.name)) {
      out.push(`${prefix}${e.name}`);
    }
  }
  return out.sort();
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

for (const meta of LIB_META) {
  const pkgDir = path.join(workspaceRoot, meta.dir);
  const pkgJson = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'));
  const mwes = MWE_MAP[meta.id] ?? {};
  const apiSurfacePath = path.join(pkgDir, 'docs', 'reference', 'api-surface.json');
  const apiSurface = fs.existsSync(apiSurfacePath)
    ? JSON.parse(fs.readFileSync(apiSurfacePath, 'utf8'))
    : null;

  const subpathEntries = Object.entries(pkgJson.exports ?? {});
  // Put ./themes and ./errors first so shared re-exports (e.g. fastgraph/canvas) don't steal them;
  // when fastgeo shares one types file across subpaths, put '.' first.
  subpathEntries.sort(([a, va], [b, vb]) => {
    const ta = typeof va === 'object' ? va.types : '';
    const tb = typeof vb === 'object' ? vb.types : '';
    const sameTypes = ta && tb && ta === tb;
    if (sameTypes) {
      if (a === '.') return -1;
      if (b === '.') return 1;
    } else {
      if (a === './themes' && b !== './themes') return -1;
      if (b === './themes' && a !== './themes') return 1;
      if (a === './errors' && b !== './errors') return -1;
      if (b === './errors' && a !== './errors') return 1;
      if (a === '.' && b === './core') return -1;
      if (b === '.' && a === './core') return 1;
      if (a === '.') return 1;
      if (b === '.') return -1;
    }
    return a.localeCompare(b);
  });

  const seenSymbols = new Set();
  const buckets = new Map(TAXONOMY_GROUPS.map((g) => [g.key, []]));
  const dtsSearchDir = fs.existsSync(path.join(pkgDir, 'dist'))
    ? path.join(pkgDir, 'dist')
    : path.join(pkgDir, 'src', 'types');
  const kindMap = buildDtsKindMap(dtsSearchDir);

  for (const [subpath, val] of subpathEntries) {
    const fullSubpath = subpath === '.' ? pkgJson.name : `${pkgJson.name}/${subpath.slice(2)}`;
    let rawSymbols = [];

    if (apiSurface?.subpaths?.[subpath]?.symbols) {
      const savedKinds = apiSurface.subpaths[subpath].symbolKinds ?? {};
      rawSymbols = apiSurface.subpaths[subpath].symbols.map((name) => ({
        name,
        kind: savedKinds[name] ?? kindMap.get(name) ?? (/^[A-Z]/.test(name) ? 'type' : 'function'),
      }));
    } else {
      const typesRel = typeof val === 'object' ? val.types : null;
      if (typesRel) {
        rawSymbols = extractSymbolsFromDts(path.join(pkgDir, typesRel), kindMap);
      }
    }

    for (const sym of rawSymbols) {
      if (seenSymbols.has(sym.name)) continue;
      seenSymbols.add(sym.name);

      const override = mwes[sym.name];
      const groupKey = classifyApiSymbol(sym.name, sym.kind, fullSubpath);
      const groupId = `${meta.id}-${groupKey}`;
      const itemId = `${meta.id}-${slugify(sym.name)}`;

      buckets.get(groupKey).push({
        id: itemId,
        groupId,
        name: sym.name,
        title: override?.title ?? `${sym.name} (${fullSubpath})`,
        kind: sym.kind,
        subpath: fullSubpath,
        summary:
          override?.summary ??
          `Biểu tượng ${sym.kind} thuộc nhóm ${groupKey}, export từ "${fullSubpath}".`,
        definition:
          override?.definition ??
          `Thuộc hợp đồng công khai (${fullSubpath}) của ${pkgJson.name} v${pkgJson.version}.`,
        modules: [{ name: fullSubpath, purpose: `Subpath export ${subpath}` }],
        relatedApis: [],
        syntax: {
          signature:
            override?.signature ?? `import { ${sym.name} } from '${fullSubpath}';`,
          parameters: override?.parameters ?? [],
        },
        exampleCode:
          override?.exampleCode ??
          generateRealMwe({
            libId: meta.id,
            pkgName: pkgJson.name,
            name: sym.name,
            kind: sym.kind,
            subpath: fullSubpath,
            groupKey,
          }) ??
          `import { ${sym.name} } from '${fullSubpath}';\n\nreturn { exported: typeof ${sym.name}, from: '${fullSubpath}' };`,
      });
    }
  }

  // Extract public methods on Context classes (FastGeoContext, FastCalcContext, FastGraphContext, FastStatContext)
  const contextMethods = [];
  const figureMethods = [];
  const rootMod = await import(pathToFileURL(path.join(pkgDir, 'dist/index.js')).href);
  if (typeof rootMod.createContext === 'function') {
    const ctx = rootMod.createContext();
    for (const m of Object.getOwnPropertyNames(Object.getPrototypeOf(ctx))) {
      if (m !== 'constructor' && !m.startsWith('_')) {
        contextMethods.push(m);
      }
    }
  }

  // Context instance methods (`ctx.*`) are documented via `Fast*Context` / `createContext` rather than cluttering Group 1 sidebar entries.

  // Ensure any curated MWE symbol not found in d.ts is placed in its classified group
  for (const [name, override] of Object.entries(mwes)) {
    if (seenSymbols.has(name)) continue;
    seenSymbols.add(name);
    const groupKey = classifyApiSymbol(name, 'function', pkgJson.name);
    const groupId = `${meta.id}-${groupKey}`;
    buckets.get(groupKey).push({
      id: `${meta.id}-${slugify(name)}`,
      groupId,
      name,
      title: override.title,
      kind: 'function',
      subpath: pkgJson.name,
      summary: override.summary,
      definition: override.definition ?? override.summary,
      modules: [{ name: pkgJson.name, purpose: 'Core & Drivers API' }],
      relatedApis: [],
      syntax: {
        signature: override.signature ?? name,
        parameters: override.parameters ?? [],
      },
      exampleCode: override.exampleCode,
    });
  }

  const groupByKey = new Map(
    TAXONOMY_GROUPS.map((g) => [
      g.key,
      {
        id: `${meta.id}-${g.key}`,
        name: g.name,
        description: g.description,
        items: buckets.get(g.key).sort((a, b) => a.name.localeCompare(b.name)),
      },
    ])
  );
  const publicGroups = TAXONOMY_GROUPS.map((g) => groupByKey.get(g.key)).filter(
    (g) => g.items.length > 0
  );
  const publicMajorGroups = MAJOR_PILLARS.map((pillar) => ({
    id: `${meta.id}-${pillar.key}`,
    scope: 'public',
    name: pillar.name,
    description: pillar.description,
    groups: pillar.groupKeys
      .map((k) => groupByKey.get(k))
      .filter((g) => g && g.items.length > 0),
  })).filter((mg) => mg.groups.length > 0);

  const internalFiles = collectInternalFiles(path.join(pkgDir, 'src', 'internal'));
  const internalGroupId = `${meta.id}-internal-modules`;
  const internalItems = internalFiles.map((fileRel) => ({
    id: `${meta.id}-internal-${slugify(fileRel)}`,
    groupId: internalGroupId,
    name: `internal/${fileRel}`,
    title: `Module nội bộ ${fileRel}`,
    kind: 'const',
    subpath: 'src/internal',
    summary: `Module nội bộ tại src/internal/${fileRel} (không thuộc public exports).`,
    definition: `Tiện ích lõi nội bộ phục vụ kiến trúc phân tách của ${pkgJson.name}.`,
    modules: [{ name: `src/internal/${fileRel}`, purpose: 'Tầng nội bộ (Internal)' }],
    relatedApis: [],
    syntax: {
      signature: `// Internal module: src/internal/${fileRel} (not publicly exported)`,
      parameters: [],
    },
    exampleCode: `// Module nội bộ: src/internal/${fileRel}`,
  }));

  const libraryObj = {
    id: meta.id,
    name: meta.displayName,
    packageName: pkgJson.name,
    version: pkgJson.version,
    description: meta.description,
    majorGroups: [
      ...publicMajorGroups,
      {
        id: `${meta.id}-internal`,
        scope: 'internal',
        name: 'Lõi Nội bộ (Internal)',
        description: 'Các module nội bộ trong src/internal/ không export ra ngoài.',
        groups: internalItems.length
          ? [
              {
                id: internalGroupId,
                name: '1. Modules trong src/internal/',
                description: 'Danh sách module lõi nội bộ.',
                items: internalItems,
              },
            ]
          : [],
      },
    ],
  };

  const tsContent = `import type { JsLibrary } from '../../types/atlas';

export const ${meta.exportName}: JsLibrary = ${JSON.stringify(libraryObj, null, 2)};
`;
  fs.writeFileSync(path.join(outDir, `${meta.id}.ts`), tsContent, 'utf8');
  const distSummary = publicGroups.map((g) => `${g.name.split('.')[0]}:${g.items.length}`).join(' | ');
  console.log(`Synced ${meta.id}.ts -> [${distSummary}] + internal:${internalItems.length}`);
}
