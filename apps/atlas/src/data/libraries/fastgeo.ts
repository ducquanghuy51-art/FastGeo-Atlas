import type { JsLibrary } from '../../types/atlas';

export const fastgeoLibrary: JsLibrary = {
  "id": "fastgeo",
  "name": "FastGeo",
  "packageName": "fastgeo",
  "version": "2.0.0",
  "description": "Engine hình học giải tích 2D/3D (@fastgeo/core) và tầng vẽ vector đa driver (SVG, Canvas).",
  "majorGroups": [
    {
      "id": "fastgeo-pillar-config",
      "scope": "public",
      "name": "1. Cấu hình, Phiên bản & Ngữ cảnh",
      "description": "Khởi tạo workspace/context/registry, phiên bản và cấu hình toàn cục.",
      "groups": [
        {
          "id": "fastgeo-config-context",
          "name": "1. Cấu hình, Phiên bản & Ngữ cảnh",
          "description": "Khởi tạo workspace/context/registry, phiên bản, cấu hình và metadata.",
          "items": [
            {
              "id": "fastgeo-configureglobal",
              "groupId": "fastgeo-config-context",
              "name": "configureGlobal",
              "title": "Cấu hình toàn cục, ngăn xếp setup (push/pop) & hạt giống PRNG (setSeed)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Thiết lập tolerance/locale/theme/seed toàn cục và lưu/khôi phục tạm thời qua configureGlobal.push(), configureGlobal.pop(), configureGlobal.withSetup() hoặc setSeed().",
              "definition": "Dung sai mặc định từ getGlobalSetup().tolerance ảnh hưởng trực tiếp tới các hàm kiểm tra như isCollinear, checkValue và assertRelation.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "configureGlobal: ConfigureGlobalFn (call + .push() / .pop() / .withSetup() / .setSeed() / .nextRandom() / .reset())",
                "parameters": []
              },
              "exampleCode": "import { configureGlobal, createCircle, createPoint, getGlobalSetup, isCollinear } from 'fastgeo';\n\nconst beforeStrict = isCollinear([0, 0], [2, 0], [4, 1e-4]);\nconst relaxedInside = configureGlobal.withSetup({ tolerance: 1e-3, angleUnit: 'deg' }, () => {\n  return isCollinear([0, 0], [2, 0], [4, 1e-4]);\n});\nconst disk = createCircle('D', [0, 0], 4);\nconfigureGlobal.setSeed(42);\nconst r1 = createPoint({ id: 'R1', random: { in: disk } });\nconfigureGlobal.setSeed(42);\nconst r2 = createPoint({ id: 'R2', random: { in: disk } });\nconfigureGlobal.setSeed(null);\n\nreturn {\n  beforeStrict,\n  relaxedInside,\n  restoredTolerance: getGlobalSetup().tolerance,\n  reproducibleSeed: r1.x === r2.x && r1.y === r2.y,\n};"
            },
            {
              "id": "fastgeo-createcontext",
              "groupId": "fastgeo-config-context",
              "name": "createContext",
              "title": "Quản lý workspace, scope cô lập & realize thực thể trên FastGeoContext",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo FastGeoContext với hạt giống PRNG (seed), ngăn xếp setup tạm thời, scope cô lập thực thể và hiện thực hóa đối tượng từ thông số bằng realize().",
              "definition": "createContext(options?: ContextOptions) trả về FastGeoContext hỗ trợ beginScope/endScope/withScope, pushSetup/popSetup, setSeed/randomPoint và realize.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createContext(options?: ContextOptions): FastGeoContext",
                "parameters": []
              },
              "exampleCode": "import { computeArea, createContext, createPoint, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst ws = createContext({ locale: 'vi', seed: 2026 });\nconst tri = ws.realize({ kind: 'triangle', id: 'ABC', b: 5, c: 4, angleA: 90, unit: 'deg' });\nconst randInTri = ws.randomPoint('P', { in: tri });\n\nws.withScope(() => {\n  ws.register(createPoint('Temp', 99, 99));\n});\n\nreturn {\n  storedIds: ws.list(),\n  area: computeArea(tri).value,\n  seededPoint: [Number(randInTri.x.toFixed(3)), Number(randInTri.y.toFixed(3))],\n  tempLeaked: ws.has('Temp'),\n  svg: renderSvg([tri, randInTri]),\n};"
            },
            {
              "id": "fastgeo-defaultcontext",
              "groupId": "fastgeo-config-context",
              "name": "defaultContext",
              "title": "defaultContext (fastgeo)",
              "kind": "const",
              "subpath": "fastgeo",
              "summary": "Biểu tượng const thuộc nhóm config-context, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { defaultContext } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createPoint, defaultContext } from 'fastgeo';\n\nconst pt = createPoint('DefPt', 3.5, -1.5);\ndefaultContext.set('DefPt', pt);\nconst exists = defaultContext.has('DefPt');\ndefaultContext.delete('DefPt');\nreturn { hadDefPt: exists, afterDelete: defaultContext.has('DefPt') };"
            },
            {
              "id": "fastgeo-fastgeocontext",
              "groupId": "fastgeo-config-context",
              "name": "FastGeoContext",
              "title": "Ngăn xếp cấu hình, scope cô lập, PRNG & realize trên FastGeoContext",
              "kind": "class",
              "subpath": "fastgeo",
              "summary": "Quản lý vòng đời dựng hình theo khối lệnh: pushSetup/popSetup/withSetup, beginScope/endScope/withScope, setSeed/randomPoint và realize đa thực thể.",
              "definition": "FastGeoContext giữ kho lưu trữ bất biến cục bộ, cho phép hoàn tác mọi thêm/sửa/xóa thực thể khi rời scope hoặc khôi phục cấu hình/PRNG.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "class FastGeoContext<T> (pushSetup, popSetup, withSetup, beginScope, endScope, withScope, setSeed, randomPoint, realize)",
                "parameters": []
              },
              "exampleCode": "import { computeArea, createPoint, FastGeoContext } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst ws = new FastGeoContext({ locale: 'vi', seed: 101 });\nws.register(createPoint('Base', 0, 0));\nws.pushSetup({ tolerance: 1e-4, precision: 4 });\nws.beginScope({ restoreSetup: true, isolateSeed: true });\nconst c = ws.realize({ kind: 'circle', id: 'C', area: 9 * Math.PI, center: [1, 1] });\nws.popSetup();\nws.endScope(); // tự động thu hồi C và khôi phục trạng thái trước scope\n\nconst eqTri = ws.realize({ kind: 'triangle', id: 'Eq', equilateral: 4 });\nreturn {\n  workspaceIds: ws.list(),\n  circleRemovedAfterScope: !ws.has('C'),\n  restoredTolerance: ws.getSettings().tolerance,\n  equilateralArea: Number(computeArea(eqTri).value.toFixed(4)),\n  svg: renderSvg([eqTri, c]),\n};"
            },
            {
              "id": "fastgeo-getglobalsetup",
              "groupId": "fastgeo-config-context",
              "name": "getGlobalSetup",
              "title": "getGlobalSetup (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm config-context, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { getGlobalSetup } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { getGlobalSetup } from 'fastgeo';\n\nconst setup = getGlobalSetup();\nreturn { locale: setup.locale, theme: setup.theme, tolerance: setup.tolerance };"
            },
            {
              "id": "fastgeo-requireversion",
              "groupId": "fastgeo-config-context",
              "name": "requireVersion",
              "title": "requireVersion (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm config-context, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { requireVersion } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { requireVersion, VERSION } from 'fastgeo';\n\nrequireVersion('2.0.0');\nreturn { satisfied: true, current: VERSION };"
            },
            {
              "id": "fastgeo-version",
              "groupId": "fastgeo-config-context",
              "name": "VERSION",
              "title": "VERSION (fastgeo)",
              "kind": "const",
              "subpath": "fastgeo",
              "summary": "Biểu tượng const thuộc nhóm config-context, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { VERSION } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { VERSION } from 'fastgeo';\n\nreturn { version: VERSION };"
            },
            {
              "id": "fastgeo-version-date",
              "groupId": "fastgeo-config-context",
              "name": "VERSION_DATE",
              "title": "VERSION_DATE (fastgeo)",
              "kind": "const",
              "subpath": "fastgeo",
              "summary": "Biểu tượng const thuộc nhóm config-context, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { VERSION_DATE } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { VERSION_DATE } from 'fastgeo';\n\nreturn { releaseDate: VERSION_DATE };"
            }
          ]
        }
      ]
    },
    {
      "id": "fastgeo-pillar-data",
      "scope": "public",
      "name": "2. Khởi tạo & Biến đổi Dữ liệu",
      "description": "Tạo thực thể, phân phối đặc biệt, biến đổi, lọc và quản lý trạng thái.",
      "groups": [
        {
          "id": "fastgeo-data-create",
          "name": "2a. Khởi tạo Đối tượng & Dữ liệu",
          "description": "Tạo thực thể hình học, hàm số, đồ thị và tập dữ liệu gốc.",
          "items": [
            {
              "id": "fastgeo-createarc",
              "groupId": "fastgeo-data-create",
              "name": "createArc",
              "title": "Khởi tạo cung tròn (theo 2 điểm trên đường tròn, 3 điểm, hoặc dây cung + bán kính)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo ArcEntity theo góc đầu/cuối, theo đường tròn + 2 điểm mút (cung nhỏ/lớn hoặc chiều quay), đi qua 3 điểm, hoặc theo 2 đầu dây cung và bán kính.",
              "definition": "Tương thích trực tiếp với getValue(arc, \"angle\"|\"length\"|\"chordLength\") và renderSvg.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createArc(options: CreateArcOptions) | createArc(id, center, radius, startAngle, endAngle, options?)",
                "parameters": []
              },
              "exampleCode": "import { createArc, createCircle, getValue } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('O', [0, 0], 4);\nconst arcMinor = createArc({ id: 'arc1', circle: c, from: [4, 0], to: [0, 4] });\nconst arc3 = createArc({ id: 'arc2', points: [[4, 0], [0, -4], [-4, 0]] });\nreturn {\n  minorLength: getValue(arcMinor, 'length').value,\n  arc3Angle: getValue(arc3, 'angle').value,\n  svg: renderSvg([c, arcMinor, arc3]),\n};"
            },
            {
              "id": "fastgeo-createcircle",
              "groupId": "fastgeo-data-create",
              "name": "createCircle",
              "title": "Khởi tạo đường tròn 2D/3D (hệ số bậc 2, đường kính, 3 điểm, đồng tâm, tiếp xúc, tâm thuộc đường)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng CircleEntity từ tâm–bán kính, điểm đi qua, hệ số x²+y²+Dx+Ey+F=0, đường kính, 3 điểm (2D/3D), đồng tâm, tiếp xúc đường thẳng hoặc tâm nằm trên đường thẳng và qua 2 điểm.",
              "definition": "Hỗ trợ cả đường tròn trong không gian Oxyz khi truyền normal hoặc 3 điểm 3D.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createCircle(options: CreateCircleOptions) | createCircle(id, center, radiusOrThrough, options?)",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createLine } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst cCoeffs = createCircle({ id: 'c1', coefficients: [-4, 6, -12] });\nconst tan = createLine({ id: 't', horizontal: 5 });\nconst cTan = createCircle({ id: 'c2', concentricTo: cCoeffs, tangentTo: tan });\nreturn {\n  center: [cCoeffs.center.x, cCoeffs.center.y],\n  radiusCoeffs: cCoeffs.radius,\n  radiusTangent: cTan.radius,\n  svg: renderSvg([cCoeffs, cTan, tan]),\n};"
            },
            {
              "id": "fastgeo-createconic",
              "groupId": "fastgeo-data-create",
              "name": "createConic",
              "title": "Khởi tạo Elip, Hypebol, Parabol (2 tiêu điểm, tiêu điểm + đường chuẩn + tâm sai, 5 điểm)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo ConicEntity từ thông số chính tắc, phương trình bậc 2 tổng quát, cặp tiêu điểm + tổng/hiệu khoảng cách, tiêu điểm + đường chuẩn + tâm sai, hoặc khớp chính xác qua 5 điểm.",
              "definition": "Tự động nhận dạng conicType khi dùng coefficients hoặc points (5 điểm).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createConic(options: CreateConicOptions): ConicEntity",
                "parameters": []
              },
              "exampleCode": "import { computeArea, computeConicFoci, createConic, createLine } from 'fastgeo';\n\nconst ell = createConic({ id: 'E', foci: [[-3, 0], [3, 0]], sumDistances: 10 });\nconst par = createConic({ id: 'P', focus: [2, 0], directrix: createLine({ id: 'd', vertical: -2 }) });\nconst fit = createConic({ id: 'C5', points: [[3, 0], [-3, 0], [0, 2], [0, -2], [3 * Math.SQRT1_2, 2 * Math.SQRT1_2]] });\nreturn {\n  ellipseArea: computeArea(ell).value,\n  parabolaFocus: computeConicFoci(par).map((p) => [p.x, p.y]),\n  fittedType: fit.conicType,\n  fittedSemiMajor: fit.semiMajor,\n};"
            },
            {
              "id": "fastgeo-createline",
              "groupId": "fastgeo-data-create",
              "name": "createLine",
              "title": "Khởi tạo đường thẳng 2D/3D (hệ số góc, đoạn chắn, góc, pháp tuyến, song song/vuông góc)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo LineEntity theo 2 điểm, phương trình tổng quát, slope+intercept, intercepts, horizontal/vertical, angle, normal, parallelTo hoặc perpTo (2D & 3D).",
              "definition": "Hỗ trợ cả đường thẳng Oxy và đoạn/đường thẳng Oxyz khi đầu vào có tọa độ z hoặc tham chiếu đường 3D.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createLine(options: CreateLineOptions) | createLine(id, p1, p2, options?)",
                "parameters": []
              },
              "exampleCode": "import { createLine, isPerpendicular } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst lSlope = createLine({ id: 'd1', slope: 1, intercept: 1 });\nconst lInt = createLine({ id: 'd2', intercepts: [4, 4] });\nconst lVert = createLine({ id: 'd3', vertical: 2 });\nconst lHoriz = createLine({ id: 'd4', horizontal: 3 });\nreturn {\n  slopeEq: [lSlope.a, lSlope.b, lSlope.c],\n  interceptEq: [lInt.a, lInt.b, lInt.c],\n  orthogonalAxes: isPerpendicular(lVert, lHoriz),\n  svg: renderSvg([lSlope, lInt, lVert, lHoriz]),\n};"
            },
            {
              "id": "fastgeo-createline3d",
              "groupId": "fastgeo-data-create",
              "name": "createLine3D",
              "title": "Đường thẳng trong không gian Oxyz (tham số / chính tắc)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Khởi tạo đường thẳng 3D trong Oxyz từ điểm đi qua và vectơ chỉ phương hoặc từ hai điểm 3D.",
              "definition": "Lưu trữ is3D = true và vectơ chỉ phương đơn vị direction: [ux, uy, uz], tương thích với computeDistance, computeAngle, isParallel, isPerpendicular và intersectLines.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createLine3D(id: Identifier, point: PointInput, direction: VectorEntity | Point3D, options?): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { computeAngle, computeDistance, createLine3D, createPlane, formatGeo, intersectLines, isParallel } from 'fastgeo';\n\nconst d1 = createLine3D('d1', [1, 0, 2], [2, 0, 0]);\nconst d2 = createLine3D({ id: 'd2', point: [4, -1, 2], direction: [0, 3, 0] });\nconst planeXY = createPlane({ id: 'Oxy', point: [0, 0, 0], normal: [0, 0, 1] });\nconst hit = intersectLines('M', d1, d2);\nreturn {\n  formatted: formatGeo(d1),\n  intersection: [hit.x, hit.y, hit.z],\n  angleDeg: ((computeAngle(d1, d2).value ?? 0) * 180) / Math.PI,\n  parallelToOxy: isParallel(d1, planeXY),\n  distToOxy: computeDistance(d1, planeXY).value,\n};"
            },
            {
              "id": "fastgeo-createplane",
              "groupId": "fastgeo-data-create",
              "name": "createPlane",
              "title": "Khởi tạo mặt phẳng Oxyz (VTCP, đoạn chắn, tiếp diện, phân giác, đẳng phương, mặt đối cực)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo PlaneEntity 3D qua 3 điểm, điểm + pháp tuyến, 2 VTCP, đoạn chắn, mặt tọa độ (xy/yz/zx), trung trực đoạn 3D, tiếp diện mặt cầu, mặt phân giác, mặt phẳng đẳng phương hoặc mặt phẳng đối cực polarOf của điểm qua mặt cầu.",
              "definition": "Mặt phẳng được chuẩn hóa dạng ax + by + cz + d = 0 với normal đơn vị.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createPlane(options: CreatePlaneOptions) | createPlane(id, point, normal, options?)",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createPlane, createSphere, formatGeo } from 'fastgeo';\n\nconst oxy = createPlane({ id: 'Oxy', special: 'Oxy' });\nconst pInt = createPlane({ id: 'P', intercepts: [2, 3, 6] });\nconst sph = createSphere('S', [0, 0, 0], 3);\nconst pTan = createPlane({ id: 'T', tangentTo: sph, at: [1, 2, 2] });\nconst pPolar = createPlane({ id: 'Pol', polarOf: { sphere: sph, point: [0, 0, 9] } });\nreturn {\n  oxy: formatGeo(oxy),\n  pInt: formatGeo(pInt),\n  distToSphereCenter: computeDistance([0, 0, 0], pTan).value,\n  polarPlane: formatGeo(pPolar),\n};"
            },
            {
              "id": "fastgeo-createpoint",
              "groupId": "fastgeo-data-create",
              "name": "createPoint",
              "title": "Khởi tạo Điểm 2D/3D, Hình bình hành, Tâm thấu xạ, Poncelet, Johnson & Điểm ngẫu nhiên",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo điểm từ tọa độ (x, y, z?), hoàn thành hình bình hành ABCD (parallelogram), tâm phối cảnh Desargues (perspectiveCenter), điểm Euler–Poncelet của 4 điểm (poncelet), điểm đồng quy 3 đường tròn Johnson (johnson), hoặc sinh điểm ngẫu nhiên có hạt giống (random).",
              "definition": "Hỗ trợ cả chữ ký truyền tham số createPoint(id, x, y, z?) lẫn object options { id, parallelogram | perspectiveCenter | poncelet | johnson | random }.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createPoint(idOrOpts: Identifier | CreatePointOptions, x?, y?, zOrOpts?, opts?): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createPoint, createTriangle, homothety } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst P = createPoint('P', 1, 2);\nconst paraD = createPoint({ id: 'D', parallelogram: [[0, 0], [4, 1], [5, 4]] });\nconst t1 = createTriangle('T1', [0, 0], [4, 0], [1, 3]);\nconst t2 = homothety(t1, [-2, 1], 1.5);\nconst persp = createPoint({ id: 'S', perspectiveCenter: { t1, t2 } });\nconst ponc = createPoint({ id: 'Ponc', poncelet: [[0, 0], [6, 0], [5, 4], [1, 3.5]] });\nconst randPt = createPoint({ id: 'R0', random: { circle: createCircle('C', [0, 0], 5), seed: 42 } });\nreturn {\n  pointP: [P.x, P.y],\n  parallelogramD: [paraD.x, paraD.y],\n  perspectiveCenter: [persp.x, persp.y],\n  poncelet: [ponc.x, ponc.y],\n  randomOnCircle: [randPt.x, randPt.y],\n  svg: renderSvg([t1, t2, persp, ponc, randPt]),\n};"
            },
            {
              "id": "fastgeo-createsector",
              "groupId": "fastgeo-data-create",
              "name": "createSector",
              "title": "Khởi tạo hình quạt, hình viên phân và hình vành khăn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo SectorEntity với sectorType = \"sector\" (quạt tròn), \"segment\" (viên phân) hoặc \"annulus\" (vành khăn có innerRadius).",
              "definition": "Hỗ trợ đầy đủ computeArea và getValue(\"area\"|\"perimeter\"|\"innerRadius\") cho cả 3 loại miền tròn.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createSector(options: CreateSectorOptions) | createSector(id, center, radius, startAngle, endAngle, options?)",
                "parameters": []
              },
              "exampleCode": "import { computeArea, createSector, getValue } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst sec = createSector({ id: 'Q', center: [0, 0], radius: 4, startAngle: 0, endAngle: Math.PI / 2 });\nconst seg = createSector({ id: 'VP', center: [0, 0], radius: 4, startAngle: 0, endAngle: Math.PI / 2, sectorType: 'segment' });\nconst ann = createSector({ id: 'VK', center: [0, 0], radius: 5, innerRadius: 3, sectorType: 'annulus' });\nreturn {\n  sectorArea: computeArea(sec).value,\n  segmentArea: computeArea(seg).value,\n  annulusArea: computeArea(ann).value,\n  annulusPerimeter: getValue(ann, 'perimeter').value,\n  svg: renderSvg([sec]),\n};"
            },
            {
              "id": "fastgeo-createsphere",
              "groupId": "fastgeo-data-create",
              "name": "createSphere",
              "title": "Khởi tạo mặt cầu Oxyz (hệ số bậc 2, đường kính, 4 điểm, đồng tâm, tiếp xúc mặt phẳng)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng SphereEntity từ tâm–bán kính, điểm đi qua, đường kính, 4 điểm không đồng phẳng, phương trình khai triển, đồng tâm hoặc tiếp xúc mặt phẳng.",
              "definition": "Hỗ trợ cả [D, E, F, G] và [A, B, C, D, E] cho phương trình mặt cầu trong Oxyz.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createSphere(options: CreateSphereOptions) | createSphere(id, center, radiusOrThrough, options?)",
                "parameters": []
              },
              "exampleCode": "import { createPlane, createSphere, formatGeo } from 'fastgeo';\n\nconst s1 = createSphere({ id: 'S1', coefficients: [-2, 4, -6, -11] });\nconst plane = createPlane({ id: 'P', normal: [0, 0, 1], d: -1 });\nconst s2 = createSphere({ id: 'S2', concentricTo: s1, tangentTo: plane });\nreturn {\n  sphere1: formatGeo(s1),\n  sphere2Radius: s2.radius,\n};"
            },
            {
              "id": "fastgeo-createtriangle",
              "groupId": "fastgeo-data-create",
              "name": "createTriangle",
              "title": "Khởi tạo tam giác & Tam giác đối cực (polarOf)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo TriangleEntity từ 3 điểm 2D/3D hoặc dựng tam giác đối cực (polar triangle) của tam giác cho trước qua đường tròn hoặc cô-nic.",
              "definition": "Với { polarOf: { triangle, wrt } }, ba đỉnh của tam giác mới lần lượt là điểm cực của 3 đường thẳng cạnh BC, CA, AB qua đường tròn hoặc cô-nic.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createTriangle(id, A, B, C, opts?) | createTriangle({ id, vertices?, polarOf?, meta? }): TriangleEntity",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [2, 1], [-1, 3], [0, -2]);\nconst c = createCircle('O', [0, 0], 2);\nconst polarTri = createTriangle({ id: 'Polar', polarOf: { triangle: tri, wrt: c } });\nreturn {\n  vertices: polarTri.vertices.map((v) => [Number(v.x.toFixed(3)), Number(v.y.toFixed(3))]),\n  svg: renderSvg([c, tri, polarTri]),\n};"
            },
            {
              "id": "fastgeo-createvector",
              "groupId": "fastgeo-data-create",
              "name": "createVector",
              "title": "createVector (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm data-create, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { createVector } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createVector } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst v = createVector('v1', 3, 4, { origin: [1, 1] });\nreturn { dx: v.dx, dy: v.dy, magnitude: v.magnitude, svg: renderSvg([v]) };"
            }
          ]
        },
        {
          "id": "fastgeo-data-special",
          "name": "2b. Dựng Hình Đặc biệt & Phân phối",
          "description": "Đối tượng dẫn xuất chuyên sâu: điểm đặc biệt tam giác, phép biến hình, phân phối xác suất.",
          "items": [
            {
              "id": "fastgeo-createaltitude",
              "groupId": "fastgeo-data-special",
              "name": "createAltitude",
              "title": "Đường cao của tam giác",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đoạn/đường cao hạ từ một đỉnh vuông góc xuống đường thẳng cạnh đối diện.",
              "definition": "Tính chân đường cao bằng phép chiếu vuông góc và nối với đỉnh; ba đường cao đồng quy tại trực tâm H.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createAltitude(id: Identifier, triangle: TriangleEntity, options?: { vertex?: \"A\"|\"B\"|\"C\"; segment?: boolean; meta? }): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { createAltitude, createTriangle, createTriangleCenter, getValue, isConcurrent } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst hA = createAltitude('hA', tri, { vertex: 'A' });\nconst hB = createAltitude('hB', tri, { vertex: 'B' });\nconst hC = createAltitude('hC', tri, { vertex: 'C' });\nconst H = createTriangleCenter('H', tri, 'orthocenter');\nreturn {\n  ha: getValue(hA, 'length').value,\n  concurrent: isConcurrent(hA, hB, hC),\n  svg: renderSvg([tri, hA, hB, hC, H]),\n};"
            },
            {
              "id": "fastgeo-createanglebisector",
              "groupId": "fastgeo-data-special",
              "name": "createAngleBisector",
              "title": "Phân giác góc 3 điểm hoặc 2 đường thẳng cắt nhau",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đường phân giác trong/ngoài qua 3 điểm (hoặc góc ở đỉnh) và dựng phân giác góc tạo bởi 2 đường thẳng cắt nhau (2D hoặc 3D đồng phẳng).",
              "definition": "Với 2 đường thẳng cắt nhau, hỗ trợ chọn nhánh which (\"first\" | \"second\" | 1 | 2 | \"acute\" | \"obtuse\") và external.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createAngleBisector(id, p1OrL1, vOrL2, p2OrOpts?, options?): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { createAngleBisector, createLine } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst l1 = createLine('l1', [0, 0], [4, 1]);\nconst l2 = createLine('l2', [0, 0], [1, 4]);\nconst bisAcute = createAngleBisector('bAcute', l1, l2, { which: 'acute' });\nconst bisObtuse = createAngleBisector('bObtuse', l1, l2, { which: 'obtuse' });\nreturn {\n  acuteSlope: bisAcute.slope,\n  obtuseSlope: bisObtuse.slope,\n  svg: renderSvg([l1, l2, bisAcute, bisObtuse]),\n};"
            },
            {
              "id": "fastgeo-createanglebisectorfoot",
              "groupId": "fastgeo-data-special",
              "name": "createAngleBisectorFoot",
              "title": "Chân đường phân giác trong và ngoài",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Xác định chân đường phân giác trong hoặc ngoài kẻ từ một đỉnh xuống đường thẳng cạnh đối diện.",
              "definition": "Hỗ trợ truyền TriangleEntity với { vertex, external } hoặc 3 điểm (A, B, C) với B là đỉnh góc và chân đường phân giác nằm trên đường thẳng AC.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createAngleBisectorFoot(id: Identifier, triangle: TriangleEntity, options?: { vertex?: \"A\"|\"B\"|\"C\"; external?: boolean; meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createAngleBisectorFoot, createLine, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);\nconst [A] = tri.vertices;\nconst Da = createAngleBisectorFoot('Da', tri, { vertex: 'A' });\nconst DaExt = createAngleBisectorFoot('Da_ext', tri, { vertex: 'A', external: true });\nconst segIn = createLine('ADa', A, Da, { segment: true });\nreturn {\n  internal: [Da.x, Da.y],\n  external: [DaExt.x, DaExt.y],\n  svg: renderSvg([tri, segIn, Da, DaExt]),\n};"
            },
            {
              "id": "fastgeo-createarcmidpoint",
              "groupId": "fastgeo-data-special",
              "name": "createArcMidpoint",
              "title": "Điểm chính giữa cung trên (O) hoặc trên đường tròn bất kỳ",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm điểm chính giữa cung BC không chứa (hoặc chứa) đỉnh A trên (ABC), hoặc trung điểm cung nhỏ/lớn/gần điểm tham chiếu P1P2 trên đường tròn.",
              "definition": "Với tam giác, điểm chính giữa cung BC không chứa A là giao phân giác trong góc A với (O); với đường tròn hỗ trợ major, refPoint và which: 1 | 2.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createArcMidpoint(id: Identifier, triOrCircle, p1OrOpts?, p2?, circleOpts?): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createArcMidpoint, createCircle, createSpecialCircle, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst circum = createSpecialCircle('O', tri, 'circumcircle');\nconst Ma = createArcMidpoint('Ma', tri, { vertex: 'A' });\nconst c = createCircle('C0', [0, 0], 5);\nconst Mnear = createArcMidpoint('Mnear', c, [5, 0], [0, 5], { refPoint: [4, 4] });\nreturn {\n  internalArcMidpoint: [Ma.x, Ma.y],\n  circleArcMidpoint: [Mnear.x, Mnear.y],\n  svg: renderSvg([tri, circum, Ma]),\n};"
            },
            {
              "id": "fastgeo-createchordoflength",
              "groupId": "fastgeo-data-special",
              "name": "createChordOfLength",
              "title": "Dựng dây cung có độ dài L cho trước trên đường tròn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đoạn dây cung (hoặc đường thẳng chứa dây) có độ dài 0 < L ≤ 2R của đường tròn, đi qua điểm M cho trước hoặc song song với hướng cho trước.",
              "definition": "Đáp ứng đúng khoảng cách d = √(R² - (L/2)²) từ tâm O đến đường dây; hỗ trợ chọn nghiệm solution: 1 | 2 và mode segment (mặc định true).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createChordOfLength(id: Identifier, circle: CircleEntity, length: number, options?: CreateChordOfLengthOptions): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createChordOfLength, createCircle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('O', [0, 0], 5);\nconst chordFromPt = createChordOfLength('AB', c, 8, { point: [3, 0], solution: 1 });\nconst chordDir = createChordOfLength('CD', c, 6, { direction: [1, 0], solution: 2 });\nreturn {\n  abLength: computeDistance(chordFromPt.p1, chordFromPt.p2).value,\n  cdLength: computeDistance(chordDir.p1, chordDir.p2).value,\n  svg: renderSvg([c, chordFromPt, chordDir]),\n};"
            },
            {
              "id": "fastgeo-createcirclediameter",
              "groupId": "fastgeo-data-special",
              "name": "createCircleDiameter",
              "title": "Đường tròn đường kính AB",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đường tròn nhận đoạn thẳng AB hoặc LineEntity làm đường kính (tâm là trung điểm AB, bán kính AB/2).",
              "definition": "Hỗ trợ cả hai dạng gọi: createCircleDiameter(id, line) và createCircleDiameter(id, p1, p2).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createCircleDiameter(id: Identifier, lineOrP1: LineEntity | PointInput, p2OrOpts?: PointInput | { meta? }, options?: { meta? }): CircleEntity",
                "parameters": []
              },
              "exampleCode": "import { createCircleDiameter, createLine, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst A = createPoint('A', -3, 0);\nconst B = createPoint('B', 3, 2);\nconst seg = createLine('AB', A, B, { segment: true });\nconst c = createCircleDiameter('cAB', A, B);\nreturn {\n  center: [c.center.x, c.center.y],\n  radius: c.radius,\n  svg: renderSvg([c, seg, A, B, c.center]),\n};"
            },
            {
              "id": "fastgeo-createcirclefrompoints",
              "groupId": "fastgeo-data-special",
              "name": "createCircleFromPoints",
              "title": "Đường tròn đi qua 3 điểm không thẳng hàng",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng trực tiếp đường tròn ngoại tiếp 3 điểm (A, B, C) mà không cần tạo TriangleEntity trung gian.",
              "definition": "Tính tâm ngoại tiếp theo công thức tọa độ tương đối để giữ ổn định số; báo lỗi COMPUTATION_FAILED nếu 3 điểm thẳng hàng.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createCircleFromPoints(id: Identifier, p1: PointInput, p2: PointInput, p3: PointInput, options?: { meta? }): CircleEntity",
                "parameters": []
              },
              "exampleCode": "import { createCircleFromPoints, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst A = createPoint('A', 0, 0);\nconst B = createPoint('B', 4, 0);\nconst C = createPoint('C', 0, 3);\nconst c = createCircleFromPoints('cABC', A, B, C);\nreturn {\n  center: [c.center.x, c.center.y],\n  radius: c.radius,\n  svg: renderSvg([c, A, B, C, c.center]),\n};"
            },
            {
              "id": "fastgeo-createconjugatepoint",
              "groupId": "fastgeo-data-special",
              "name": "createConjugatePoint",
              "title": "Điểm liên hợp & điểm cực (đẳng giác, đẳng cự, điều hòa, cực cô-nic/mặt cầu, Terquem)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính điểm liên hợp đẳng giác, đẳng cự, liên hợp điều hòa, điểm cực của đường thẳng qua đường tròn/cô-nic, cực của mặt phẳng qua mặt cầu và điểm Terquem.",
              "definition": "Hỗ trợ isogonal, isotomic, cyclocevian / terquem-point đối với tam giác; harmonic đối với 3 điểm; pole đối với đường tròn, cô-nic (2D) và mặt cầu + mặt phẳng (3D).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createConjugatePoint(id: Identifier, target: ConjugateTarget, conjugateType: ConjugateKind, options?: { meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createConic, createConjugatePoint, createLine, createPlane, createSphere, createTriangle, createTriangleCenter } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst G = createTriangleCenter('G', tri, 'centroid');\nconst K = createConjugatePoint('K', { triangle: tri, point: G }, 'isogonal');\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst polarLine = createLine('d', [2.5, -3], [2.5, 3]);\nconst conicPole = createConjugatePoint('P_conic', { conic: ell, line: polarLine }, 'pole');\nconst sph = createSphere('S', [1, 2, 3], 4);\nconst pl = createPlane({ id: 'Pl', polarOf: { sphere: sph, point: [1, 2, 11] } });\nconst spherePole = createConjugatePoint('P_sph', { sphere: sph, plane: pl }, 'pole');\nreturn {\n  isogonalOfG: [K.x, K.y],\n  conicPole: [conicPole.x, conicPole.y],\n  spherePole: [spherePole.x, spherePole.y, spherePole.z],\n  svg: renderSvg([tri, G, K, ell, polarLine, conicPole]),\n};"
            },
            {
              "id": "fastgeo-createdividesegment",
              "groupId": "fastgeo-data-special",
              "name": "createDivideSegment",
              "title": "createDivideSegment (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm data-special, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { createDivideSegment } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createDivideSegment, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst P = createPoint('P', 0, 0);\nconst Q = createPoint('Q', 9, 3);\nconst D = createDivideSegment('D', P, Q, 1 / 3);\nreturn { point: [D.x, D.y], svg: renderSvg([P, Q, D]) };"
            },
            {
              "id": "fastgeo-createmedian",
              "groupId": "fastgeo-data-special",
              "name": "createMedian",
              "title": "Đường trung tuyến của tam giác",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đoạn/đường trung tuyến nối một đỉnh của tam giác với trung điểm cạnh đối diện.",
              "definition": "Mặc định chọn đỉnh A và segment = true; có thể truyền { vertex: \"A\"|\"B\"|\"C\", segment?: boolean }.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createMedian(id: Identifier, triangle: TriangleEntity, options?: { vertex?: \"A\"|\"B\"|\"C\"; segment?: boolean; meta? }): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { createMedian, createTriangle, createTriangleCenter, getValue, isConcurrent } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst mA = createMedian('mA', tri, { vertex: 'A' });\nconst mB = createMedian('mB', tri, { vertex: 'B' });\nconst mC = createMedian('mC', tri, { vertex: 'C' });\nconst G = createTriangleCenter('G', tri, 'centroid');\nreturn {\n  lengthA: getValue(mA, 'length').value,\n  concurrent: isConcurrent(mA, mB, mC),\n  svg: renderSvg([tri, mA, mB, mC, G]),\n};"
            },
            {
              "id": "fastgeo-createmidpoint",
              "groupId": "fastgeo-data-special",
              "name": "createMidpoint",
              "title": "createMidpoint (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm data-special, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { createMidpoint } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createMidpoint, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst A = createPoint('A', -2, 0);\nconst B = createPoint('B', 6, 4);\nconst M = createMidpoint('M', A, B);\nreturn { midpoint: [M.x, M.y], svg: renderSvg([A, B, M]) };"
            },
            {
              "id": "fastgeo-createmidsegment",
              "groupId": "fastgeo-data-special",
              "name": "createMidsegment",
              "title": "Đường trung bình tam giác và hình thang",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đoạn nối trung điểm hai cạnh bên của tam giác (đối diện vertex) hoặc của hình thang ABCD (đáy AB, CD).",
              "definition": "Với tam giác: createMidsegment(id, tri, { vertex }). Với hình thang/tứ giác ABCD: createMidsegment(id, A, B, C, D) nối trung điểm AD và BC.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createMidsegment(id: Identifier, triangleOrA: TriangleEntity | PointInput, ...): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, createMidsegment, createTriangle, getValue, isParallel } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst mn = createMidsegment('MN', tri, { vertex: 'C' });\nconst trapMid = createMidsegment('EF', [-4, 2], [-2, 2], [-1, 0], [-5, 0]);\nreturn {\n  parallelToAB: isParallel(mn, createLine('AB', [0, 0], [6, 0])),\n  triangleMidLength: getValue(mn, 'length').value,\n  trapezoidMidLength: getValue(trapMid, 'length').value,\n  svg: renderSvg([tri, mn, trapMid]),\n};"
            },
            {
              "id": "fastgeo-createmiquelpoint",
              "groupId": "fastgeo-data-special",
              "name": "createMiquelPoint",
              "title": "Điểm Miquel của tứ giác hoặc tứ giác toàn phần",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm điểm đồng quy chung của 4 đường tròn ngoại tiếp 4 tam giác tạo bởi tứ giác ABCD hoặc 4 đường thẳng l1, l2, l3, l4.",
              "definition": "Tính qua phép đối xứng đỉnh qua đường nối tâm hai đường tròn ngoại tiếp; hỗ trợ truyền 4 điểm, 4 đường thẳng hoặc object options.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createMiquelPoint(id: Identifier, aOrL1, bOrL2, cOrL3, dOrL4, options?): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createMiquelPoint, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst A = createPoint('A', 0, 0);\nconst B = createPoint('B', 5, 0);\nconst C = createPoint('C', 4, 3);\nconst D = createPoint('D', 1, 2);\nconst M = createMiquelPoint('M', A, B, C, D);\nreturn {\n  miquel: [M.x, M.y],\n  svg: renderSvg([A, B, C, D, M]),\n};"
            },
            {
              "id": "fastgeo-createorthopole",
              "groupId": "fastgeo-data-special",
              "name": "createOrthopole",
              "title": "Điểm trực cực (Orthopole) của đường thẳng đối với tam giác",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm điểm đồng quy của 3 đường thẳng hạ từ hình chiếu các đỉnh lên đường thẳng d vuông góc với các cạnh tương ứng.",
              "definition": "Chiếu A, B xuống d được A', B'; lấy giao điểm đường thẳng qua A' vuông góc BC và qua B' vuông góc CA.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createOrthopole(id: Identifier, triangle: TriangleEntity, line: LineEntity, options?: { meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, createOrthopole, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst d = createLine('d', [-1, 2], [7, 3]);\nconst Op = createOrthopole('Op', tri, d);\nreturn {\n  orthopole: [Op.x, Op.y],\n  svg: renderSvg([tri, d, Op]),\n};"
            },
            {
              "id": "fastgeo-createparallelline",
              "groupId": "fastgeo-data-special",
              "name": "createParallelLine",
              "title": "Đường thẳng song song qua một điểm",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đường thẳng đi qua điểm P và song song với đường thẳng cho trước.",
              "definition": "Lấy vectơ chỉ phương (-b, a) của đường thẳng ax + by + c = 0 để dựng đường thẳng song song đi qua P.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createParallelLine(id: Identifier, line: LineEntity, throughPoint: PointInput, options?: { meta? }): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, createParallelLine, createPoint, isParallel } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst d = createLine('d', [-2, -1], [4, 2]);\nconst P = createPoint('P', 0, 3);\nconst par = createParallelLine('par', d, P);\nreturn {\n  parallel: isParallel(d, par),\n  equation: [par.a, par.b, par.c],\n  svg: renderSvg([d, P, par]),\n};"
            },
            {
              "id": "fastgeo-createperpendicularbisector",
              "groupId": "fastgeo-data-special",
              "name": "createPerpendicularBisector",
              "title": "Đường trung trực của đoạn thẳng",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đường thẳng vuông góc với đoạn AB tại trung điểm của nó (hỗ trợ LineEntity hoặc 2 điểm).",
              "definition": "Hỗ trợ cả hai dạng gọi: createPerpendicularBisector(id, line) và createPerpendicularBisector(id, p1, p2).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createPerpendicularBisector(id: Identifier, p1OrLine: PointInput | LineEntity, p2OrOpts?: PointInput | { meta? }, options?: { meta? }): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPerpendicularBisector, isPerpendicular } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst AB = createLine('AB', [-3, 0], [3, 2], { segment: true });\nconst bis = createPerpendicularBisector('d', AB);\nreturn {\n  perpendicular: isPerpendicular(AB, bis),\n  midpoint: [bis.p1.x, bis.p1.y],\n  svg: renderSvg([AB, bis]),\n};"
            },
            {
              "id": "fastgeo-createperpendicularline",
              "groupId": "fastgeo-data-special",
              "name": "createPerpendicularLine",
              "title": "Đường vuông góc qua điểm (2D) & Đường vuông góc chung của hai đường chéo nhau (3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đường thẳng đi qua P vuông góc với đường thẳng d, hoặc dựng đoạn/đường vuông góc chung H1H2 cho hai đường thẳng chéo nhau trong không gian Oxyz.",
              "definition": "Khi truyền hai LineEntity (l1, l2), tự động tìm hai chân vuông góc chung H1 ∈ l1, H2 ∈ l2 (với p1 = H1, p2 = H2, mặc định segment = true).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createPerpendicularLine(id: Identifier, line1: LineEntity, throughPointOrLine2: PointInput | LineEntity, options?): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createLine, createLine3D, createPerpendicularLine, isPerpendicular } from 'fastgeo';\n\nconst d = createLine('d', [0, 0], [4, 2]);\nconst perp2d = createPerpendicularLine('p2d', d, [1, 4]);\nconst l1 = createLine3D('l1', [0, 0, 0], [1, 0, 0]);\nconst l2 = createLine3D('l2', [0, 0, 5], [0, 1, 0]);\nconst commonPerp = createPerpendicularLine('H1H2', l1, l2);\nreturn {\n  perp2d: [perp2d.a, perp2d.b, perp2d.c],\n  footH1: [commonPerp.p1.x, commonPerp.p1.y, commonPerp.p1.z],\n  footH2: [commonPerp.p2.x, commonPerp.p2.y, commonPerp.p2.z],\n  commonPerpLength: computeDistance(commonPerp.p1, commonPerp.p2).value,\n  skewDistance: computeDistance(l1, l2).value,\n  orthogonalToBoth: isPerpendicular(commonPerp, l1) && isPerpendicular(commonPerp, l2),\n};"
            },
            {
              "id": "fastgeo-createpointcoordinates",
              "groupId": "fastgeo-data-special",
              "name": "createPointCoordinates",
              "title": "createPointCoordinates (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm data-special, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { createPointCoordinates } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createPointCoordinates, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst P = createPointCoordinates('P', tri, [1, 2, 1], 'barycentric');\nreturn { coords: [P.x, P.y], svg: renderSvg([tri, P]) };"
            },
            {
              "id": "fastgeo-createrealizedtriangle",
              "groupId": "fastgeo-data-special",
              "name": "createRealizedTriangle",
              "title": "Hiện thực hóa tam giác từ các ràng buộc cạnh & góc (SSS, SAS, ASA/AAS)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng TriangleEntity từ độ dài 3 cạnh (a, b, c) hoặc object cấu hình hỗ trợ SAS, ASA/AAS, tam giác đều, anchor, góc xoay (rad/deg) và hướng đỉnh (ccw/cw).",
              "definition": "Hỗ trợ cả signature cổ điển createRealizedTriangle(id, a, b, c) và overload RealizeTriangleSpec với { sides | equilateral | b, c, angleA | a, angleB, angleC, unit, anchor, rotation, orientation }.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createRealizedTriangle(id, a, b, c, opts?) | createRealizedTriangle(options: Omit<RealizeTriangleSpec, \"kind\" | \"register\">): TriangleEntity",
                "parameters": []
              },
              "exampleCode": "import { computeArea, computeTriangleSides, createRealizedTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tSAS = createRealizedTriangle({ id: 'TSAS', b: 4, c: 3, angleA: 90, unit: 'deg' });\nconst tASA = createRealizedTriangle({\n  id: 'TASA',\n  a: 5,\n  angleB: 60,\n  angleC: 60,\n  unit: 'deg',\n  anchor: [5, 0],\n});\nreturn {\n  sasArea: computeArea(tSAS).value,\n  asaSides: computeTriangleSides(tASA).map((s) => Number(s.value.toFixed(3))),\n  svg: renderSvg([tSAS, tASA]),\n};"
            },
            {
              "id": "fastgeo-createsecant",
              "groupId": "fastgeo-data-special",
              "name": "createSecant",
              "title": "Dựng cát tuyến qua điểm cắt đường tròn hoặc Cô-nic",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng đường thẳng hoặc đoạn dây cung cát tuyến đi qua điểm P và cắt CircleEntity hoặc ConicEntity tại 2 giao điểm.",
              "definition": "Hỗ trợ định hướng theo angle/direction/line, quét tham số đối xứng param t ∈ [0, 1], hoặc ép độ dài dây cung chordLength qua P trên đường tròn.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createSecant(id: Identifier, point: PointInput, target: CircleEntity | ConicEntity, options?: CreateSecantOptions): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createCircle, createConic, createSecant } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('O', [0, 0], 5);\nconst secLen = createSecant('secL', [10, 0], c, { chordLength: 6, solution: 1, segment: true });\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst secEll = createSecant('secE', [0, 0], ell, { angle: Math.PI / 6, segment: true });\nreturn {\n  circleChordLength: computeDistance(secLen.p1, secLen.p2).value,\n  ellipseChordLength: computeDistance(secEll.p1, secEll.p2).value,\n  svg: renderSvg([c, secLen]),\n};"
            },
            {
              "id": "fastgeo-createsimilaritycenter",
              "groupId": "fastgeo-data-special",
              "name": "createSimilarityCenter",
              "title": "Tâm vị tự (2 đường tròn/cầu) & Tâm đồng dạng xoắn (2 đoạn thẳng)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm tâm vị tự ngoài/trong của hai đường tròn 2D hoặc hai mặt cầu Oxyz, và tìm tâm đồng dạng xoắn (spiral similarity center) biến đoạn AB thành đoạn CD trong 2D hoặc 3D đồng phẳng.",
              "definition": "Với 2 hình tròn/cầu: S+ = (r1*O2 - r2*O1)/(r1 - r2), S- = (r1*O2 + r2*O1)/(r1 + r2). Với 2 đoạn AB và CD: s = (b*c - a*d)/((b - a) - (d - c)) trên mặt phẳng phức địa phương.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createSimilarityCenter(id, c1OrSeg1, c2OrSeg2, options?) | createSimilarityCenter(id, A, B, C, D, options?)",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createSimilarityCenter } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c1 = createCircle('c1', [0, 0], 3);\nconst c2 = createCircle('c2', [6, 0], 1);\nconst Splus = createSimilarityCenter('S_ext', c1, c2, { kind: 'external' });\nconst Sminus = createSimilarityCenter('S_int', c1, c2, { kind: 'internal' });\nconst Sspiral = createSimilarityCenter('S_sp', [1, 0], [3, 0], [0, 2], [0, 6]);\nreturn {\n  external: [Splus.x, Splus.y],\n  internal: [Sminus.x, Sminus.y],\n  spiralCenter: [Sspiral.x, Sspiral.y],\n  svg: renderSvg([c1, c2, Splus, Sminus, Sspiral]),\n};"
            },
            {
              "id": "fastgeo-createspecialcircle",
              "groupId": "fastgeo-data-special",
              "name": "createSpecialCircle",
              "title": "Đường tròn đặc biệt tam giác, Olympic & đường tròn tiếp xúc Apollonius",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng ngoại tiếp, nội tiếp, bàng tiếp, 9 điểm, Apollonius, trực giao, đồng trục (coaxial), Mixtilinear, Spieker, Fuhrmann, Brocard, Lemoine 1/2, Taylor, Tucker, Adams, Hagge, Pedal, Terquem-circle và 5 bài toán tiếp xúc.",
              "definition": "Hỗ trợ 25 loại SpecialCircleKind với tham số { vertex, ratio, t, lambda, solution, contact }.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createSpecialCircle(id: Identifier, target: SpecialCircleTarget, circleType: SpecialCircleKind, options?: SpecialCircleOptions): CircleEntity",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createSpecialCircle, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [8, 0], [2.5, 5.5]);\nconst terqCircle = createSpecialCircle('Terq', { triangle: tri, point: [3.2, 1.9] }, 'terquem-circle');\nconst c1 = createCircle('c1', [-2, 0], 4);\nconst c2 = createCircle('c2', [4, 0], 4);\nconst coax = createSpecialCircle('Coax', { c1, c2 }, 'coaxial', { t: 0.4 });\nreturn {\n  terquemRadius: terqCircle.radius,\n  coaxialCenter: [coax.center.x, coax.center.y],\n  coaxialRadius: coax.radius,\n  svg: renderSvg([tri, terqCircle, c1, c2, coax]),\n};"
            },
            {
              "id": "fastgeo-createsymmedianfoot",
              "groupId": "fastgeo-data-special",
              "name": "createSymmedianFoot",
              "title": "Chân đường đối trung của tam giác",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Xác định chân đường đối trung kẻ từ một đỉnh xuống cạnh đối diện theo tọa độ tỷ cự (b² : c²).",
              "definition": "Đường đối trung là ảnh đối xứng đẳng giác của đường trung tuyến; chân đường đối trung từ A lên BC có tọa độ tỷ cự (0 : b² : c²).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createSymmedianFoot(id: Identifier, triangle: TriangleEntity, options?: { vertex?: \"A\"|\"B\"|\"C\"; meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, createSymmedianFoot, createTriangle, createTriangleCenter } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [5, 0], [1.5, 4]);\nconst [A] = tri.vertices;\nconst Ka = createSymmedianFoot('Ka', tri, { vertex: 'A' });\nconst K = createTriangleCenter('K', tri, 'symmedian');\nconst sym = createLine('AKa', A, Ka, { segment: true });\nreturn {\n  symmedianFoot: [Ka.x, Ka.y],\n  lemoinePoint: [K.x, K.y],\n  svg: renderSvg([tri, sym, K, Ka]),\n};"
            },
            {
              "id": "fastgeo-createtheoremline",
              "groupId": "fastgeo-data-special",
              "name": "createTheoremLine",
              "title": "Đường thẳng định lý, Đường đối cực & Đường đặc biệt (HSG / Olympic & 3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng Euler, Simson, Steiner, Newton–Gauss, Pascal, Pappus, trục Desargues/Lemoine/trực tâm, Droz–Farny, Monge, đường đối cực qua đường tròn/cô-nic (polar), trilinear-polar, isogonal-line, splitter, cleaver, trục phân giác ngoài, chord-of-contact, butterfly-chord và đường vuông góc chung 3D.",
              "definition": "Hỗ trợ toàn bộ TheoremLineKind cho tam giác, tứ giác, đường tròn, cô-nic (bao gồm polar và chord-of-contact) và cặp đường chéo nhau Oxyz.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createTheoremLine(id: Identifier, target: TheoremLineTarget, lineType: TheoremLineKind, options?: TheoremLineOptions): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { createConic, createMedian, createSpecialCircle, createTheoremLine, createTriangle, createTriangleCenter, formatGeo } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [8, 0], [2.5, 5.5]);\nconst K = createTriangleCenter('K', tri, 'symmedian');\nconst euler = createTheoremLine('Euler', tri, 'euler');\nconst triPolar = createTheoremLine('TP', { triangle: tri, point: K }, 'trilinear-polar');\nconst medA = createMedian('mA', tri, { vertex: 'A' });\nconst symLine = createTheoremLine('Iso', { line: medA, triangle: tri, vertex: 'A' }, 'isogonal-line');\nconst spA = createTheoremLine('SpA', tri, 'splitter', { vertex: 'A' });\nconst clA = createTheoremLine('ClA', tri, 'cleaver', { vertex: 'A' });\nconst extAx = createTheoremLine('ExtAx', tri, 'external-bisector-axis');\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst conicPolar = createTheoremLine('Epolar', { conic: ell, point: [10, 0] }, 'polar');\nreturn {\n  euler: formatGeo(euler),\n  trilinearPolarOfK: formatGeo(triPolar),\n  symmedianLine: formatGeo(symLine),\n  splitter: formatGeo(spA),\n  cleaver: formatGeo(clA),\n  externalBisectorAxis: formatGeo(extAx),\n  conicPolar: formatGeo(conicPolar),\n  svg: renderSvg([tri, createSpecialCircle('O', tri, 'circumcircle'), euler, spA, clA]),\n};"
            },
            {
              "id": "fastgeo-createtrianglecenter",
              "groupId": "fastgeo-data-special",
              "name": "createTriangleCenter",
              "title": "Các tâm đặc biệt của tam giác (cơ bản & HSG/Olympic)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Dựng trọng tâm, tâm ngoại tiếp, nội tiếp, trực tâm, tâm 9 điểm, Lemoine, Gergonne, Nagel, Feuerbach, Fermat, Spieker, Bevan, Brocard, Schiffler, Kosnita, Steiner, Tarry, Taylor, Isodynamic 1/2, Terquem, Musselman và Johnson.",
              "definition": "Hỗ trợ đầy đủ bộ TriangleCenterKind chuẩn hình học phẳng và Olympic Toán (bao gồm X(15)/X(16), X(495), X(1157), Terquem, Taylor).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createTriangleCenter(id: Identifier, triangle: TriangleEntity, centerType: TriangleCenterKind, options?: { vertex?: TriangleVertexKind; point?: PointInput; meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, createTriangleCenter } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [8, 0], [2.5, 5.5]);\nconst S1 = createTriangleCenter('S1', tri, 'isodynamic-1');\nconst S2 = createTriangleCenter('S2', tri, 'isodynamic-2');\nconst Tay = createTriangleCenter('Tay', tri, 'taylor');\nconst Ter = createTriangleCenter('Ter', tri, 'terquem');\nconst Mus = createTriangleCenter('Mus', tri, 'musselman');\nconst Jon = createTriangleCenter('Jon', tri, 'johnson');\nreturn {\n  isodynamic1: [S1.x, S1.y],\n  isodynamic2: [S2.x, S2.y],\n  taylor: [Tay.x, Tay.y],\n  terquemOfG: [Ter.x, Ter.y],\n  musselman: [Mus.x, Mus.y],\n  johnsonMidpoint: [Jon.x, Jon.y],\n  svg: renderSvg([tri, S1, Tay, Mus, Jon]),\n};"
            },
            {
              "id": "fastgeo-createtriangletouchpoint",
              "groupId": "fastgeo-data-special",
              "name": "createTriangleTouchpoint",
              "title": "Tiếp điểm đường tròn nội tiếp và bàng tiếp",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm tiếp điểm của đường tròn nội tiếp hoặc đường tròn bàng tiếp với một cạnh (hoặc đường thẳng kéo dài cạnh) của tam giác.",
              "definition": "Với circleType = \"incircle\" chọn cạnh qua { side: \"BC\"|\"CA\"|\"AB\" }; với \"excircle\" chọn thêm góc { vertex: \"A\"|\"B\"|\"C\" } và cạnh tiếp xúc.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createTriangleTouchpoint(id: Identifier, triangle: TriangleEntity, circleType: \"incircle\"|\"excircle\", options?: { vertex?: \"A\"|\"B\"|\"C\"; side?: \"BC\"|\"CA\"|\"AB\"; meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createSpecialCircle, createTriangle, createTriangleTouchpoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);\nconst inc = createSpecialCircle('inc', tri, 'incircle');\nconst exA = createSpecialCircle('exA', tri, 'excircle', { vertex: 'A' });\nconst Ta = createTriangleTouchpoint('Ta', tri, 'incircle', { side: 'BC' });\nconst Xa = createTriangleTouchpoint('Xa', tri, 'excircle', { vertex: 'A', side: 'BC' });\nconst Xab = createTriangleTouchpoint('Xab', tri, 'excircle', { vertex: 'A', side: 'AB' });\nreturn {\n  incircleBC: [Ta.x, Ta.y],\n  excircleBC: [Xa.x, Xa.y],\n  excircleAB: [Xab.x, Xab.y],\n  svg: renderSvg([tri, inc, exA, Ta, Xa, Xab]),\n};"
            },
            {
              "id": "fastgeo-frombarycentric",
              "groupId": "fastgeo-data-special",
              "name": "fromBarycentric",
              "title": "Dựng điểm từ tọa độ tỷ cự (u : v : w)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Hàm ngược của toBarycentric: tạo điểm từ tọa độ tỷ cự đối với tam giác (chuẩn hóa theo u+v+w).",
              "definition": "P = (uA + vB + wC) / (u + v + w). Báo lỗi nếu u+v+w = 0 (điểm vô cực).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "fromBarycentric(id: Identifier, triangle: TriangleEntity, u: number, v: number, w: number, options?: { meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createPoint, createTriangle, fromBarycentric, toBarycentric } from 'fastgeo';\n\nconst tri = createTriangle('T', createPoint('A', 0, 0), createPoint('B', 6, 0), createPoint('C', 0, 3));\nconst G = fromBarycentric('G', tri, 1, 1, 1);\nreturn { centroid: [G.x, G.y], back: toBarycentric(tri, G) };"
            },
            {
              "id": "fastgeo-intersectcircles",
              "groupId": "fastgeo-data-special",
              "name": "intersectCircles",
              "title": "Giao điểm của hai đường tròn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trả về mảng 0, 1 hoặc 2 giao điểm giữa hai đường tròn, hỗ trợ otherThan, which, filter và id.",
              "definition": "Tính giao điểm dựa trên trục đẳng phương của hai đường tròn; hỗ trợ lọc trực tiếp giao điểm thứ hai bằng otherThan hoặc which.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectCircles(c1: CircleEntity, c2: CircleEntity, options?: IntersectQueryOptions): readonly PointEntity[]",
                "parameters": []
              },
              "exampleCode": "import { createCircle, intersectCircles } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c1 = createCircle('c1', [0, 0], 5);\nconst c2 = createCircle('c2', [6, 0], 5);\nconst [topHit] = intersectCircles(c1, c2, { id: 'K1', which: 'top' });\nconst [bottomHit] = intersectCircles(c1, c2, { id: 'K2', otherThan: topHit });\nreturn { top: [topHit.x, topHit.y], bottom: [bottomHit.x, bottomHit.y], svg: renderSvg([c1, c2, topHit, bottomHit]) };"
            },
            {
              "id": "fastgeo-intersectlinecircle",
              "groupId": "fastgeo-data-special",
              "name": "intersectLineCircle",
              "title": "Giao điểm của đường thẳng / đoạn / tia và đường tròn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trả về 0, 1 hoặc 2 giao điểm; hỗ trợ domain (\"segment\"|\"ray\"), otherThan, which (\"first\"|\"second\"|\"near\"|\"far\"|\"left\"|\"right\"|\"top\"|\"bottom\") và filter.",
              "definition": "Tính hình chiếu tâm đường tròn lên đường thẳng rồi áp dụng lọc theo miền đoạn/tia và bộ chọn điểm.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectLineCircle(line: LineEntity, circle: CircleEntity, options?: IntersectLineQueryOptions): readonly PointEntity[]",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createLine, createPoint, intersectLineCircle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('cO', [0, 0], 5);\nconst A = createPoint('A', -5, 0);\nconst d = createLine('d', A, [3, 4]);\nconst pts = intersectLineCircle(d, c, { idPrefix: 'P' });\nconst [B] = intersectLineCircle(d, c, { id: 'B', otherThan: A });\nreturn { count: pts.length, otherPoint: B ? [B.x, B.y] : null, svg: renderSvg([c, d, A, ...(B ? [B] : [])]) };"
            },
            {
              "id": "fastgeo-intersectlines",
              "groupId": "fastgeo-data-special",
              "name": "intersectLines",
              "title": "Giao điểm của hai đường thẳng / đoạn thẳng / tia (2D & 3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm giao điểm duy nhất của hai đường thẳng, đoạn thẳng hoặc tia 2D/3D theo domain = \"line\" | \"segment\" | \"ray\".",
              "definition": "Giải hệ phương trình 2D hoặc giao đồng phẳng 3D; báo lỗi COMPUTATION_FAILED nếu song song, chéo nhau hoặc ngoài miền đoạn/tia.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectLines(id: Identifier, l1: LineEntity, l2: LineEntity, options?: { domain?; domain1?; domain2?; tolerance?; meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, intersectLines } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst l1 = createLine('d1', [0, 0], [4, 4], { segment: true });\nconst l2 = createLine('d2', [0, 4], [4, 0], { segment: true });\nconst M = intersectLines('M', l1, l2, { domain: 'segment' });\nreturn { intersection: [M.x, M.y], svg: renderSvg([l1, l2, M]) };"
            },
            {
              "id": "fastgeo-intersectlinesphere",
              "groupId": "fastgeo-data-special",
              "name": "intersectLineSphere",
              "title": "Giao điểm của đường thẳng và mặt cầu Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm 0, 1 (tiếp xúc) hoặc 2 giao điểm 3D giữa đường thẳng (2D/3D) và mặt cầu trong không gian Oxyz.",
              "definition": "Chiếu tâm mặt cầu lên đường thẳng d để tính khoảng cách và giải tham số giao điểm; luôn trả về mảng PointEntity 3D bất biến.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectLineSphere(line: LineEntity, sphere: SphereEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly PointEntity[]",
                "parameters": []
              },
              "exampleCode": "import { createLine3D, createSphere, intersectLineSphere } from 'fastgeo';\n\nconst S = createSphere({ id: 'S', p1: [0, 0, -5], p2: [0, 0, 5] });\nconst d = createLine3D('d', [3, 0, 0], [0, 1, 0]);\nconst hits = intersectLineSphere(d, S, { idPrefix: 'M' });\nreturn {\n  count: hits.length,\n  points: hits.map((p) => [p.x, p.y, p.z]),\n};"
            },
            {
              "id": "fastgeo-intersectplanes",
              "groupId": "fastgeo-data-special",
              "name": "intersectPlanes",
              "title": "Giao tuyến của hai mặt phẳng trong Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Xác định đường thẳng giao tuyến (P) ∩ (Q) của hai mặt phẳng không song song trong không gian Oxyz.",
              "definition": "Tính vectơ chỉ phương bằng tích có hướng hai vectơ pháp tuyến và một điểm chung trên giao tuyến; báo lỗi COMPUTATION_FAILED nếu hai mặt phẳng song song hoặc trùng nhau.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectPlanes(id: Identifier, p1: PlaneEntity, p2: PlaneEntity, options?: { tolerance?: number; meta? }): LineEntity",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createPlane, formatGeo, intersectPlanes, isParallel } from 'fastgeo';\n\nconst P = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });\nconst Q = createPlane({ id: 'Q', normal: [1, -1, 1], d: -1 });\nconst line = intersectPlanes('inter', P, Q);\nreturn {\n  line: formatGeo(line),\n  direction: line.direction,\n  parallelToP: isParallel(line, P),\n  distP1ToQ: computeDistance(line.p1, Q).value,\n};"
            },
            {
              "id": "fastgeo-intersectsphereplane",
              "groupId": "fastgeo-data-special",
              "name": "intersectSpherePlane",
              "title": "Đường tròn giao tuyến của mặt cầu và mặt phẳng Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm đường tròn giao tuyến 3D (H, r) khi mặt phẳng (P) cắt mặt cầu (S) trong không gian Oxyz.",
              "definition": "Trả về CircleEntity 3D có tâm H là hình chiếu của tâm cầu xuống (P), bán kính r = sqrt(R^2 - d^2) và vectơ pháp tuyến normal; báo lỗi COMPUTATION_FAILED nếu không cắt hoặc tiếp xúc.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectSpherePlane(id: Identifier, sphere: SphereEntity, plane: PlaneEntity, options?: { tolerance?: number; meta? }): CircleEntity",
                "parameters": []
              },
              "exampleCode": "import { createPlane, createSphere, formatGeo, getValue, intersectSpherePlane } from 'fastgeo';\n\nconst S = createSphere('S', [1, 2, -1], 5);\nconst P = createPlane({ id: 'P', normal: [0, 0, 1], d: -2 });\nconst cir = intersectSpherePlane('C', S, P);\nreturn {\n  formatted: formatGeo(cir),\n  center: [cir.center.x, cir.center.y, cir.center.z],\n  radius: cir.radius,\n  area: getValue(cir, 'area').value,\n};"
            },
            {
              "id": "fastgeo-projectpointonline",
              "groupId": "fastgeo-data-special",
              "name": "projectPointOnLine",
              "title": "Hình chiếu vuông góc của điểm lên đường thẳng",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trả về PointEntity là chân đường vuông góc hạ từ một điểm xuống đường thẳng (giữ nguyên z).",
              "definition": "Chiếu trực giao điểm P lên đường thẳng d trong mặt phẳng XY; chuẩn hóa theo a²+b² nên dùng được với đường thẳng chưa chuẩn hóa.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "projectPointOnLine(id: Identifier, point: PointInput, line: LineEntity, options?: { meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPoint, projectPointOnLine } from 'fastgeo';\n\nconst line = createLine('d', createPoint('A', 0, 0), createPoint('B', 4, 0));\nconst H = projectPointOnLine('H', [1.5, 3], line);\nreturn { x: H.x, y: H.y };"
            },
            {
              "id": "fastgeo-projectpointonplane",
              "groupId": "fastgeo-data-special",
              "name": "projectPointOnPlane",
              "title": "Hình chiếu vuông góc của điểm lên mặt phẳng Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm hình chiếu trực giao H của điểm M(x, y, z) lên mặt phẳng ax + by + cz + d = 0 trong Oxyz.",
              "definition": "Chiếu trực giao điểm M theo vectơ pháp tuyến của PlaneEntity và trả về PointEntity 3D.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "projectPointOnPlane(id: Identifier, point: PointInput, plane: PlaneEntity, options?: { meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createPlane, createPoint, projectPointOnPlane } from 'fastgeo';\n\nconst plane = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });\nconst M = createPoint('M', 2, 2, 2);\nconst H = projectPointOnPlane('H', M, plane);\nreturn {\n  projection: [H.x, H.y, H.z],\n  distFromHToPlane: computeDistance(H, plane).value,\n};"
            }
          ]
        },
        {
          "id": "fastgeo-data-transform",
          "name": "2c. Biến đổi, Lọc & Trạng thái",
          "description": "Biến đổi, lọc, chuẩn hóa dữ liệu, quản lý metadata và trạng thái Context.",
          "items": [
            {
              "id": "fastgeo-homothety",
              "groupId": "fastgeo-data-transform",
              "name": "homothety",
              "title": "homothety (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm data-transform, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { homothety } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, homothety } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c1 = createCircle('C1', [2, 1], 1.5);\nconst c2 = homothety(c1, [0, 0], 2);\nreturn { r1: c1.radius, r2: c2.radius, c2Center: [c2.center.x, c2.center.y], svg: renderSvg([c1, c2]) };"
            },
            {
              "id": "fastgeo-invert",
              "groupId": "fastgeo-data-transform",
              "name": "invert",
              "title": "Phép nghịch đảo 2D qua đường tròn & 3D qua mặt cầu (hỗ trợ phương tích âm)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Nghịch đảo điểm, đường thẳng 2D/3D, đường tròn 2D/3D, mặt phẳng và mặt cầu qua CircleEntity, SphereEntity hoặc { center, radius | power }.",
              "definition": "Biến đổi bảo toàn đường/tròn tổng quát trong cả mặt phẳng lẫn Oxyz; tự xử lý trường hợp đi qua tâm nghịch đảo (đường <-> tròn, mặt phẳng <-> mặt cầu).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "invert(entity: PointEntity | LineEntity | CircleEntity | PlaneEntity | SphereEntity, target: CircleEntity | SphereEntity | InversionSpec)",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createLine, createPlane, createPoint, createSphere, invert } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst invC = createCircle('Inv', [0, 0], 3);\nconst L = createLine('L', [6, -2], [6, 2]);\nconst L_inv = invert(L, invC);\nconst sph = createSphere('S', [0, 0, 0], 2);\nconst P3_neg = invert(createPoint('P', 2, 0, 0), { center: [0, 0, 0], power: -4 });\nconst planeZ4 = createPlane({ id: 'Z4', normal: [0, 0, 1], point: [0, 0, 4] });\nconst sphImg = invert(planeZ4, sph);\nreturn {\n  invertedLineCenter: L_inv.kind === 'circle' ? [L_inv.center.x, L_inv.center.y] : null,\n  negativePowerPt: [P3_neg.x, P3_neg.y, P3_neg.z],\n  planeToSphereRadius: sphImg.kind === 'sphere' ? sphImg.radius : null,\n  svg: renderSvg([invC, L, L_inv]),\n};"
            },
            {
              "id": "fastgeo-reflect",
              "groupId": "fastgeo-data-transform",
              "name": "reflect",
              "title": "Phép đối xứng qua điểm, đường thẳng 2D/3D và mặt phẳng Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biến đổi đối xứng thực thể qua tâm đối xứng, đường thẳng 2D/3D, trục { point, direction } hoặc mặt phẳng Oxyz.",
              "definition": "Hỗ trợ cả đối xứng phẳng lẫn không gian Oxyz (qua PlaneEntity, LineEntity 3D hoặc { point, direction }).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "reflect<T extends GeoEntity>(entity: T, axis: LineEntity | PlaneEntity | PointInput | ReflectAxis3D): T",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPlane, createPoint, reflect } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst axis2d = createLine('d', [0, 0], [1, 1]);\nconst A = createPoint('A', 3, 1);\nconst A2 = reflect(A, axis2d);\n\nconst plane = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });\nconst M3 = createPoint('M3', 2, 2, 2);\nconst M3Ref = reflect(M3, plane);\nreturn {\n  reflected2D: [A2.x, A2.y],\n  reflectedPlane3D: [M3Ref.x, M3Ref.y, M3Ref.z],\n  svg: renderSvg([axis2d, A, A2]),\n};"
            },
            {
              "id": "fastgeo-rotate",
              "groupId": "fastgeo-data-transform",
              "name": "rotate",
              "title": "Phép quay 2D quanh tâm & phép quay 3D quanh trục Oxyz (hỗ trợ rad/deg)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Quay mọi thực thể 2D quanh tâm (bao gồm cô-nic, cung, quạt, vectơ) hoặc quay thực thể 3D theo công thức Rodrigues quanh trục LineEntity, VectorEntity hoặc { point, direction }.",
              "definition": "Cho phép chọn đơn vị góc \"rad\" (mặc định) hoặc \"deg\" thông qua options { center?, axis?, unit? }.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "rotate<T extends GeoEntity>(entity: T, angle: number, target?: PointInput | LineEntity | RotateAxisSpec | RotateOptions): T",
                "parameters": []
              },
              "exampleCode": "import { createConic, createLine3D, createPoint, rotate } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst ellRot = rotate(ell, 90, { unit: 'deg' });\nconst yAxis = createLine3D('Oy', [0, 0, 0], [0, 1, 0]);\nconst p3 = createPoint('P3', 2, 0, 0);\nconst p3Rot = rotate(p3, 90, { axis: yAxis, unit: 'deg' });\nreturn {\n  rotatedConicAngleRad: ellRot.rotation,\n  rotated3DPoint: [p3Rot.x, p3Rot.y, p3Rot.z],\n  svg: renderSvg([ell, ellRot]),\n};"
            },
            {
              "id": "fastgeo-transformgeo",
              "groupId": "fastgeo-data-transform",
              "name": "transformGeo",
              "title": "Bộ điều phối phép biến hình (tịnh tiến, quay, đối xứng, vị tự, nghịch đảo, xoắn, đối xứng trượt, chép góc)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Áp dụng linh hoạt 8 phép biến hình qua TransformSpec: translate, rotate, reflect, homothety, invert, spiral, glide-reflection và angle-copy.",
              "definition": "Bổ sung 3 phép biến hình hợp thành 1 bước: spiral (vị tự quay), glide-reflection (đối xứng trượt 2D/3D) và angle-copy (quay theo góc định hướng).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "transformGeo(entity: GeoEntity, spec: TransformSpec): GeoEntity",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPoint, transformGeo } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst P = createPoint('P', 2, 1);\nconst P_spiral = transformGeo(P, { type: 'spiral', center: [0, 0], ratio: 2, angle: 90, unit: 'deg' });\nconst axis = createLine('Ox', [0, 0], [1, 0]);\nconst P_glide = transformGeo(P, { type: 'glide-reflection', axis, distance: 3 });\nconst P_copy = transformGeo(P, { type: 'angle-copy', between: [[1, 0], [0, 0], [0, 1]], vertex: [0, 0] });\nreturn {\n  spiral: [P_spiral.x, P_spiral.y],\n  glideReflection: [P_glide.x, P_glide.y],\n  angleCopy: [P_copy.x, P_copy.y],\n  svg: renderSvg([axis, P, P_spiral, P_glide, P_copy]),\n};"
            },
            {
              "id": "fastgeo-translate",
              "groupId": "fastgeo-data-transform",
              "name": "translate",
              "title": "Phép tịnh tiến 2D/3D theo tọa độ (dx, dy, dz?) hoặc VectorInput",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tịnh tiến điểm, đoạn thẳng, tam giác, cung, quạt, đường tròn, cô-nic, vectơ và mặt phẳng theo thành phần hoặc vectơ trực tiếp.",
              "definition": "Hỗ trợ cả translate(entity, dx, dy, dz?) và overload translate(entity, vector) với VectorEntity hoặc tuple [dx, dy] / [dx, dy, dz].",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "translate<T extends GeoEntity>(entity: T, dxOrVector: number | VectorInput, dy?: number, dz?: number): T",
                "parameters": []
              },
              "exampleCode": "import { createConic, createPoint, createVector, translate } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst P = createPoint('P', 1, 2);\nconst v = createVector('v', 3, -1);\nconst Q = translate(P, v);\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 4, semiMinor: 2 });\nconst ellShifted = translate(ell, [2, 1]);\nreturn {\n  translatedPoint: [Q.x, Q.y],\n  shiftedConicCenter: [ellShifted.center.x, ellShifted.center.y],\n  svg: renderSvg([P, Q, ell, ellShifted]),\n};"
            }
          ]
        }
      ]
    },
    {
      "id": "fastgeo-pillar-compute",
      "scope": "public",
      "name": "3. Tính toán, Giải thuật & Kiểm tra",
      "description": "Chỉ số cơ bản, giải thuật lõi, giải tích, suy diễn và vị từ kiểm tra.",
      "groups": [
        {
          "id": "fastgeo-compute-metrics",
          "name": "3a. Chỉ số, Thuộc tính & Khảo sát Cơ bản",
          "description": "Tính đại lượng cơ bản, thống kê mô tả, khảo sát hàm sơ cấp và truy xuất thuộc tính.",
          "items": [
            {
              "id": "fastgeo-computeangle",
              "groupId": "fastgeo-compute-metrics",
              "name": "computeAngle",
              "title": "Tính góc không dấu và góc định hướng (Radian / Độ) cho 2D & 3D",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Đo góc giữa 3 điểm, 2 vectơ, 2 đường thẳng, 2 mặt phẳng hoặc đường–mặt; hỗ trợ đổi đơn vị { unit: \"deg\" | \"rad\" } và góc định hướng { directed: true, normal? }.",
              "definition": "Với 3 điểm (A, B, C), góc định hướng đo từ tia BA sang tia BC trong (-π, π] (hoặc (-180°, 180°]); với 2 đường thẳng 2D trả về trong (-π/2, π/2].",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeAngle(a, b, cOrOptions?, maybeOptions?): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeAngle, createVector } from 'fastgeo';\n\nconst u = createVector('u', 1, 0);\nconst v = createVector('v', -1, 1);\nreturn {\n  rightDeg: computeAngle([1, 0], [0, 0], [0, 1], { unit: 'deg' }).value,\n  directedCW: computeAngle([0, 1], [0, 0], [1, 0], { directed: true, unit: 'deg' }).value,\n  vecAngleDeg: computeAngle(u, v, { directed: true, unit: 'deg' }).value,\n};"
            },
            {
              "id": "fastgeo-computearea",
              "groupId": "fastgeo-compute-metrics",
              "name": "computeArea",
              "title": "Tính diện tích phẳng và diện tích có hướng của Tam giác, Đường tròn, Hình quạt, Elip",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Đo diện tích không âm mặc định hoặc diện tích đại số có hướng { signed: true, normal? } theo thứ tự đỉnh tam giác 2D/3D.",
              "definition": "Hỗ trợ TriangleEntity (2D/3D kèm vectơ pháp tuyến tham chiếu), CircleEntity, SectorEntity và Ellipse ConicEntity.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeArea(entity: TriangleEntity | CircleEntity | SectorEntity | ConicEntity, options?: AreaOptions): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeArea, createTriangle } from 'fastgeo';\n\nconst triCCW = createTriangle('T1', [0, 0], [4, 0], [0, 3]);\nconst triCW = createTriangle('T2', [0, 0], [0, 3], [4, 0]);\nconst triYZ = createTriangle('Tyz', [0, 0, 0], [0, 4, 0], [0, 0, 3]);\nreturn {\n  unsigned: computeArea(triCW).value,\n  signedCCW: computeArea(triCCW, { signed: true }).value,\n  signedCW: computeArea(triCW, { signed: true }).value,\n  signed3D: computeArea(triYZ, { signed: true, normal: [1, 0, 0] }).value,\n};"
            },
            {
              "id": "fastgeo-computedistance",
              "groupId": "fastgeo-compute-metrics",
              "name": "computeDistance",
              "title": "computeDistance (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-metrics, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { computeDistance } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createLine, createPoint } from 'fastgeo';\n\nconst L = createLine('L', [0, 0], [3, 4]);\nconst P = createPoint('P', 0, 5);\nconst dist = computeDistance(P, L);\nreturn { distance: dist.value, display: dist.display };"
            },
            {
              "id": "fastgeo-computedistanceextrema",
              "groupId": "fastgeo-compute-metrics",
              "name": "computeDistanceExtrema",
              "title": "Cực trị khoảng cách từ điểm đến đường tròn, mặt cầu hoặc Cô-nic",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm khoảng cách ngắn nhất, dài nhất và các điểm đạt cực trị từ điểm P tới CircleEntity, SphereEntity hoặc ConicEntity.",
              "definition": "Dùng giải tích chính xác cho đường tròn/mặt cầu/parabol và tối ưu chuẩn xác cho elip/hypebol.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeDistanceExtrema(point: PointInput, target: CircleEntity | SphereEntity | ConicEntity, options?): DistanceExtremaResult",
                "parameters": []
              },
              "exampleCode": "import { computeDistanceExtrema, createCircle, createConic, createSphere } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('cO', [1, 2], 3);\nconst resC = computeDistanceExtrema([5, 5], c);\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst resEll = computeDistanceExtrema([10, 0], ell);\nconst sph = createSphere('S', [0, 0, 0], 4);\nconst resSph = computeDistanceExtrema([0, 6, 8], sph);\nreturn {\n  circleMin: resC.minDistance.value,\n  circleMax: resC.maxDistance?.value,\n  ellipseMin: resEll.minDistance.value,\n  sphereMax: resSph.maxDistance?.value,\n  svg: renderSvg([c, resC.closestPoint, resC.farthestPoint]),\n};"
            },
            {
              "id": "fastgeo-computepolygonarea",
              "groupId": "fastgeo-compute-metrics",
              "name": "computePolygonArea",
              "title": "Diện tích đa giác 2D/3D & Diện tích có hướng theo công thức dây giày",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính diện tích đa giác bất kỳ (2D hoặc đồng phẳng 3D) bằng tổng bù trừ Kahan chính xác cao; hỗ trợ { signed: true, normal? }.",
              "definition": "Thứ tự đỉnh ngược chiều kim đồng hồ cho giá trị dương, cùng chiều kim đồng hồ cho giá trị âm khi bật signed = true.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computePolygonArea(points: readonly PointInput[], options?: AreaOptions): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computePolygonArea } from 'fastgeo';\n\nconst ccw = [[0, 0], [5, 0], [5, 2], [2, 2], [2, 4], [0, 4]];\nconst cw = [...ccw].reverse();\nreturn {\n  area: computePolygonArea(ccw).value,\n  signedCCW: computePolygonArea(ccw, { signed: true }).value,\n  signedCW: computePolygonArea(cw, { signed: true }).value,\n  planar3D: computePolygonArea([[1, 0, 0], [1, 4, 0], [1, 4, 3], [1, 0, 3]], { signed: true, normal: [1, 0, 0] }).value,\n};"
            },
            {
              "id": "fastgeo-computepower",
              "groupId": "fastgeo-compute-metrics",
              "name": "computePower",
              "title": "computePower (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-metrics, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { computePower } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computePower, createCircle, createPoint } from 'fastgeo';\n\nconst c = createCircle('C', [1, 1], 3);\nconst P = createPoint('P', 5, 4);\nconst pwr = computePower(P, c);\nreturn { power: pwr.value, display: pwr.display };"
            },
            {
              "id": "fastgeo-computetangentlength",
              "groupId": "fastgeo-compute-metrics",
              "name": "computeTangentLength",
              "title": "computeTangentLength (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-metrics, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { computeTangentLength } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeTangentLength, createCircle, createPoint } from 'fastgeo';\n\nconst c = createCircle('C', [0, 0], 3);\nconst P = createPoint('P', 5, 0);\nconst len = computeTangentLength(P, c);\nreturn { tangentLength: len.value, display: len.display };"
            },
            {
              "id": "fastgeo-evalexpr",
              "groupId": "fastgeo-compute-metrics",
              "name": "evalExpr",
              "title": "Đánh giá biểu thức toán học an toàn kèm truy xuất thuộc tính id.attr",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Parser đệ quy an toàn (không dùng eval) hỗ trợ biến số, MathValue, thuộc tính thực thể GeoEntity (A.x, tri.area, tri.signedArea) và hàm lượng giác/đổi góc.",
              "definition": "Hỗ trợ rad(deg), deg(rad), cot, sec, csc, cbrt, clamp, pow cùng các hằng pi, e, tau.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "evalExpr(expr: string, scope?: Record<string, ExprScopeValue>): MathValue",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createPoint, createTriangle, evalExpr } from 'fastgeo';\n\nconst A = createPoint('A', 2, 5);\nconst tri = createTriangle('T', [0, 0], [4, 0], [0, 3]);\nconst cir = createCircle('C', [0, 0], 3);\nconst res = evalExpr('A.x + tri.area * sin(rad(30)) + cir.radius + deg(pi / 6)', { A, tri, cir });\nreturn { value: res.value, display: res.display };"
            },
            {
              "id": "fastgeo-gettypeof",
              "groupId": "fastgeo-compute-metrics",
              "name": "getTypeOf",
              "title": "getTypeOf (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-metrics, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { getTypeOf } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createPoint, getTypeOf } from 'fastgeo';\n\nconst P = createPoint('P', 1, 2);\nconst C = createCircle('C', P, 4);\nreturn { pKind: getTypeOf(P), cKind: getTypeOf(C), unknownKind: getTypeOf({}) };"
            },
            {
              "id": "fastgeo-getvalue",
              "groupId": "fastgeo-compute-metrics",
              "name": "getValue",
              "title": "Truy xuất thuộc tính số học với tùy chọn strict, unit & định dạng",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Đọc các thuộc tính hình học từ mọi GeoEntity (bao gồm đường dẫn center.x, signedArea, angleA..C); hỗ trợ { strict: false } trả về nan thay vì báo lỗi.",
              "definition": "Có thể kết hợp { unit: \"deg\", format: \"surd\" | \"frac\" | \"dec\" | \"raw\", parenthesized: true } để xuất trực tiếp biểu thức toán học.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "getValue(entity: GeoEntity, property: string, options?: GetValueOptions): MathValue",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, getValue } from 'fastgeo';\n\nconst tri = createTriangle('T', [0, 0], [0, 3], [4, 0]);\nreturn {\n  signedArea: getValue(tri, 'signedArea', { format: 'frac', parenthesized: true }).display,\n  angleADeg: getValue(tri, 'angleA', { unit: 'deg', precision: 1 }).value,\n  missingSafe: getValue(tri, 'unknownProp', { strict: false }).display,\n};"
            },
            {
              "id": "fastgeo-tobarycentric",
              "groupId": "fastgeo-compute-metrics",
              "name": "toBarycentric",
              "title": "toBarycentric (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-metrics, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { toBarycentric } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, toBarycentric } from 'fastgeo';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [0, 6]);\nconst bary = toBarycentric(tri, [2, 2]);\nreturn { barycentric: bary };"
            }
          ]
        },
        {
          "id": "fastgeo-compute-algorithms",
          "name": "3b. Giải thuật, Giải tích & Suy diễn Nâng cao",
          "description": "Thuật toán đồ thị, tích phân/ODE, giải hình học/tối ưu, hồi quy và xác suất.",
          "items": [
            {
              "id": "fastgeo-computeannulusarea",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeAnnulusArea",
              "title": "Diện tích hình vành khăn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính diện tích phần nằm giữa hai đường tròn đồng tâm theo công thức pi * (R^2 - r^2).",
              "definition": "Hỗ trợ truyền hai bán kính (R, r) hoặc hai CircleEntity đồng tâm.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeAnnulusArea(outerCircleOrRadius: CircleEntity | number, innerCircleOrRadius: CircleEntity | number, options?): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeAnnulusArea, createCircle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst cOut = createCircle('cOut', [0, 0], 5);\nconst cIn = createCircle('cIn', [0, 0], 3);\nreturn {\n  fromRadii: computeAnnulusArea(5, 3).value,\n  fromCircles: computeAnnulusArea(cOut, cIn).value,\n  svg: renderSvg([cOut, cIn]),\n};"
            },
            {
              "id": "fastgeo-computebitangents",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeBitangents",
              "title": "Tiếp tuyến chung ngoài & chung trong của hai đường tròn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm tối đa 4 tiếp tuyến chung (2 tiếp tuyến chung ngoài, 2 tiếp tuyến chung trong) của hai đường tròn 2D.",
              "definition": "Hỗ trợ lọc nhánh branch (\"all\" | \"external\" | \"internal\") và chọn tiếp tuyến which (\"all\" | \"first\" | \"second\" | 1 | 2).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeBitangents(circle1: CircleEntity, circle2: CircleEntity, options?: BitangentsOptions): readonly LineEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeBitangents, createCircle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c1 = createCircle('C1', [-4, 0], 2);\nconst c2 = createCircle('C2', [4, 0], 1);\nconst ext = computeBitangents(c1, c2, { branch: 'external', idPrefix: 'ext' });\nconst int1 = computeBitangents(c1, c2, { branch: 'internal', which: 1, idPrefix: 'int' });\nreturn {\n  externalCount: ext.length,\n  internalFirstSlope: int1[0].slope,\n  svg: renderSvg([c1, c2, ...ext, ...int1]),\n};"
            },
            {
              "id": "fastgeo-computechordlength",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeChordLength",
              "title": "Độ dài dây cung đường tròn / cung tròn / hình quạt",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính độ dài dây cung cắt bởi đường thẳng, theo khoảng cách tới tâm, góc ở tâm hoặc từ Arc/Sector.",
              "definition": "Công thức 2*sqrt(R^2 - d^2) hoặc 2*R*sin(theta/2); trả về 0 khi tiếp xúc và báo lỗi nếu đường thẳng không cắt đường tròn.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeChordLength(circleOrArcOrRadius, lineOrParam?, options?): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeChordLength, createCircle, createLine } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('cO', [0, 0], 5);\nconst sec = createLine('d', [-6, 3], [6, 3]);\nreturn {\n  chordFromLine: computeChordLength(c, sec).value,\n  chordFromAngle60Deg: computeChordLength(5, Math.PI / 3, { mode: 'angle' }).value,\n  svg: renderSvg([c, sec]),\n};"
            },
            {
              "id": "fastgeo-computecircularsegmentarea",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeCircularSegmentArea",
              "title": "Diện tích hình viên phân (phần nhỏ và phần lớn)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính diện tích hình viên phân từ Arc/Sector, từ (circle, line) hoặc từ bán kính và góc ở tâm.",
              "definition": "S = 0.5 * R^2 * (theta - sin(theta)); hỗ trợ { major: true } khi lấy phần viên phân lớn.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeCircularSegmentArea(circleOrArcOrRadius, lineOrAngle?, options?): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeCircularSegmentArea, createCircle, createLine } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('cO', [0, 0], 5);\nconst sec = createLine('d', [-6, 3], [6, 3]);\nreturn {\n  minorArea: computeCircularSegmentArea(c, sec).value,\n  majorArea: computeCircularSegmentArea(c, sec, { major: true }).value,\n  fromRadiusAngle90Deg: computeCircularSegmentArea(4, Math.PI / 2).value,\n  svg: renderSvg([c, sec]),\n};"
            },
            {
              "id": "fastgeo-computeconicasymptotes",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeConicAsymptotes",
              "title": "Hai đường tiệm cận của Hypebol",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm hai đường thẳng tiệm cận của đường hypebol từ bán trục hoặc phương trình bậc hai tổng quát.",
              "definition": "Hỗ trợ cả góc xoay rotation và hypebol nhập qua coefficients; báo lỗi COMPUTATION_FAILED nếu đường cô-nic không phải hypebol.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeConicAsymptotes(conic: ConicEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly LineEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeConicAsymptotes, createConic, formatGeo } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });\nconst [a1, a2] = computeConicAsymptotes(hyp, { idPrefix: 'asym' });\nreturn {\n  asymptote1: formatGeo(a1),\n  asymptote2: formatGeo(a2),\n  svg: renderSvg([a1, a2, hyp.center]),\n};"
            },
            {
              "id": "fastgeo-computeconicdirectrices",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeConicDirectrices",
              "title": "Đường chuẩn của đường cô-nic (Elip, Hypebol, Parabol)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm 2 đường chuẩn (elip khác đường tròn, hypebol) hoặc 1 đường chuẩn (parabol) của ConicEntity.",
              "definition": "Trả về các LineEntity vuông góc trục tiêu; báo lỗi COMPUTATION_FAILED nếu là đường tròn (tâm sai e = 0).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeConicDirectrices(conic: ConicEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly LineEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeConicDirectrices, computeConicFoci, computeDistance, createConic, formatGeo } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst par = createConic({ id: 'P', conicType: 'parabola', center: [1, -1], focalLength: 2 });\nconst [F] = computeConicFoci(par);\nconst [dir] = computeConicDirectrices(par);\nreturn {\n  directrix: formatGeo(dir),\n  focusToDirectrix: computeDistance(F, dir).value,\n  svg: renderSvg([dir, F]),\n};"
            },
            {
              "id": "fastgeo-computeconicfoci",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeConicFoci",
              "title": "Tiêu điểm đường cô-nic (Elip, Hypebol, Parabol)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trích xuất mảng 1 hoặc 2 tiêu điểm của ConicEntity từ thông số bán trục/tiêu cự hoặc hệ số bậc hai.",
              "definition": "Hỗ trợ ellipse, hyperbola, parabola và general conic (tính cả góc xoay rotation và tọa độ tâm).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeConicFoci(conic: ConicEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly PointEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeConicFoci, createConic } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst ell = createConic({ id: 'E', conicType: 'ellipse', center: [0, 0], semiMajor: 5, semiMinor: 3 });\nconst [F1, F2] = computeConicFoci(ell, { idPrefix: 'F' });\nconst hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });\nconst [HF1, HF2] = computeConicFoci(hyp, { idPrefix: 'HF' });\nreturn {\n  ellipseFoci: [[F1.x, F1.y], [F2.x, F2.y]],\n  hyperbolaFoci: [[HF1.x, HF1.y], [HF2.x, HF2.y]],\n  svg: renderSvg([F1, F2]),\n};"
            },
            {
              "id": "fastgeo-computecrossproduct",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeCrossProduct",
              "title": "Tích có hướng hai vectơ trong không gian Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính tích có hướng [u, v] = u x v trả về VectorEntity 3D trực giao với cả hai vectơ.",
              "definition": "Dùng để tìm vectơ pháp tuyến mặt phẳng, diện tích hình bình hành/tam giác trong Oxyz.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeCrossProduct(u: VectorInput, v: VectorInput, options?: CrossProductOptions): VectorEntity",
                "parameters": []
              },
              "exampleCode": "import { computeCrossProduct, createVector, getValue } from 'fastgeo';\n\nconst u = createVector('u', 1, 2, -1);\nconst v = createVector('v', 3, -1, 4);\nconst w = computeCrossProduct(u, v, { id: 'uxv' });\nreturn {\n  dx: w.dx,\n  dy: w.dy,\n  dz: w.dz,\n  magnitude: getValue(w, 'length').value,\n};"
            },
            {
              "id": "fastgeo-computedotproduct",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeDotProduct",
              "title": "Tích vô hướng hai vectơ (Oxy / Oxyz)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính tích vô hướng u . v = dx1*dx2 + dy1*dy2 (+ dz1*dz2) từ hai VectorEntity hoặc bộ tọa độ 2D/3D.",
              "definition": "Hỗ trợ cả vectơ 2D trong Oxy và vectơ 3D trong Oxyz.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeDotProduct(u: VectorInput, v: VectorInput): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeDotProduct, createVector } from 'fastgeo';\n\nconst u = createVector('u', 1, 2, -1);\nconst v = createVector('v', 3, -1, 4);\nreturn {\n  dot3D: computeDotProduct(u, v).value,\n  dotOrthogonal2D: computeDotProduct([3, 4], [-4, 3]).value,\n};"
            },
            {
              "id": "fastgeo-computefocalradii",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeFocalRadii",
              "title": "Bán kính qua tiêu của điểm trên đường Cô-nic",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính các khoảng cách từ điểm M đến các tiêu điểm (MF1, MF2 cho Elip/Hypebol; MF cho Parabol).",
              "definition": "Có tùy chọn { requireOnConic: true } để kiểm tra điểm M có thực sự nằm trên Cô-nic hay không.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeFocalRadii(conic: ConicEntity, point: PointInput, options?): readonly MathValue[]",
                "parameters": []
              },
              "exampleCode": "import { computeFocalRadii, createConic, getValue } from 'fastgeo';\n\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst M = [5 * Math.cos(0.7), 3 * Math.sin(0.7)];\nconst radii = computeFocalRadii(ell, M, { requireOnConic: true });\nreturn {\n  mf1: radii[0].value,\n  mf2: radii[1].value,\n  perimeter: getValue(ell, 'perimeter').value,\n};"
            },
            {
              "id": "fastgeo-computelocussamples",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeLocusSamples",
              "title": "Lấy mẫu quỹ tích tham số & Sinh tập điểm ngẫu nhiên có hạt giống (12 chế độ)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Lấy mẫu các điểm trên đường cong tham số P(t) hoặc sinh n điểm ngẫu nhiên có seed cố định trên/trong đoạn, đường thẳng, đường tròn, tam giác, cung tròn, cô-nic, hình hộp và mặt cầu.",
              "definition": "Hỗ trợ đủ 12 mode: on-segment, on-line, on-circle, in-circle, on-triangle, in-triangle, on-arc, on-conic, in-conic, in-box, on-sphere, in-sphere với mulberry32 PRNG xác định.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeLocusSamples(fnOrSpec, rangeOrCount?, stepsOrOptions?, maybeOptions?): readonly PointEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeLocusSamples, createCircle, createTriangle, isInside } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst locusPts = computeLocusSamples((t) => [2 * Math.cos(t), Math.sin(t)], [0, 2 * Math.PI], 12);\nconst cir = createCircle('C', [0, 0], 4);\nconst tri = createTriangle('T', [-3, -2], [3, -2], [0, 4]);\nconst inCir = computeLocusSamples({ mode: 'in-circle', circle: cir }, 16, { seed: 7 });\nconst onTri = computeLocusSamples({ on: tri }, 12, { seed: 19 });\nreturn {\n  locusCount: locusPts.length,\n  inCircleAllInside: inCir.every((p) => isInside(p, cir)),\n  onTriangleCount: onTri.length,\n  svg: renderSvg([cir, tri, ...inCir, ...onTri]),\n};"
            },
            {
              "id": "fastgeo-computeparallelepipedvolume",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeParallelepipedVolume",
              "title": "Thể tích khối hộp từ 3 cạnh hoặc 4 đỉnh (Oxyz)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính |[u, v] . w| từ 3 vectơ cạnh chung đỉnh hoặc từ 4 điểm (A, B, C, D) đại diện cho AB, AC, AD.",
              "definition": "Hỗ trợ hai overload: (u, v, w) cho 3 vectơ và (A, B, C, D) cho 4 đỉnh.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeParallelepipedVolume(uOrA, vOrB, wOrC, d?): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeParallelepipedVolume } from 'fastgeo';\n\nreturn {\n  fromVectors: computeParallelepipedVolume([1, 2, -1], [3, -1, 4], [2, 1, 5]).value,\n  fromPoints: computeParallelepipedVolume([0, 0, 0], [3, 0, 0], [0, 4, 0], [0, 0, 5]).value,\n};"
            },
            {
              "id": "fastgeo-computeparalleltangents",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeParallelTangents",
              "title": "Tiếp tuyến đường tròn / Cô-nic song song với phương cho trước",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm các tiếp tuyến của CircleEntity hoặc ConicEntity (Elip, Hypebol, Parabol) song song với một đường thẳng, vector hoặc góc nghiêng.",
              "definition": "Hỗ trợ bộ chọn which (\"all\" | \"first\" | \"second\" | \"near\" | \"far\" | \"left\" | \"right\" | \"top\" | \"bottom\" | 0 | 1) và điểm tham chiếu nearTo.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeParallelTangents(directionOrLine: DirectionTargetInput, target: CircleEntity | ConicEntity, options?: ParallelTangentsOptions): readonly LineEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeParallelTangents, createCircle, createConic, createLine } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst dir = createLine('d', [0, 0], [3, 4]);\nconst circle = createCircle('O', [0, 0], 5);\nconst circleTangents = computeParallelTangents(dir, circle, { idPrefix: 'tc' });\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst topTangent = computeParallelTangents([1, 0], ell, { which: 'top', idPrefix: 'te' });\nreturn {\n  circleTangentCount: circleTangents.length,\n  topEllipseInterceptY: topTangent[0].yIntercept,\n  svg: renderSvg([circle, dir, ...circleTangents]),\n};"
            },
            {
              "id": "fastgeo-computepointtosegmentdistance",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computePointToSegmentDistance",
              "title": "Khoảng cách từ điểm đến đoạn thẳng",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Khoảng cách Euclid từ điểm tới đoạn thẳng hữu hạn ab (khác computeDistance tới đường thẳng vô hạn).",
              "definition": "Tính khoảng cách tới điểm gần nhất trên đoạn [a, b]; hỗ trợ cả z.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computePointToSegmentDistance(point: PointInput, a: PointInput, b: PointInput): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computePointToSegmentDistance } from 'fastgeo';\n\nreturn {\n  inside: computePointToSegmentDistance([2, 3], [0, 0], [4, 0]).value,\n  beyondEnd: computePointToSegmentDistance([7, 4], [0, 0], [4, 0]).value,\n};"
            },
            {
              "id": "fastgeo-computepolygonperimeter",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computePolygonPerimeter",
              "title": "Chu vi đa giác bất kỳ (2D/3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính tổng độ dài các cạnh của đa giác khép kín từ mảng tọa độ đỉnh (từ 3 đỉnh trở lên).",
              "definition": "Dùng phép cộng bù sai Kahan để tính chu vi chính xác cho tam giác, tứ giác và n-giác trong 2D hoặc 3D.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computePolygonPerimeter(points: readonly PointInput[]): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computePolygonArea, computePolygonPerimeter } from 'fastgeo';\n\nconst rect = [[0, 0], [4, 0], [4, 3], [0, 3]];\nreturn {\n  perimeter: computePolygonPerimeter(rect).value,\n  area: computePolygonArea(rect).value,\n};"
            },
            {
              "id": "fastgeo-computequadrilateralmetrics",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeQuadrilateralMetrics",
              "title": "Diện tích và chu vi các tứ giác đặc biệt THCS",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính diện tích, chu vi và thông số phụ cho hình vuông, hình chữ nhật, hình bình hành, hình thoi và hình thang.",
              "definition": "Hỗ trợ đầy đủ các bộ tham số kích thước quen thuộc như hai đường chéo hình thoi, hai đáy & chiều cao hình thang (hoặc hình thang cân).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeQuadrilateralMetrics(kind: SpecialQuadrilateralKind, spec: SpecialQuadrilateralSpec): QuadrilateralMetrics",
                "parameters": []
              },
              "exampleCode": "import { computeQuadrilateralMetrics } from 'fastgeo';\n\nconst rhombus = computeQuadrilateralMetrics('rhombus', { d1: 6, d2: 8 });\nconst trapezoid = computeQuadrilateralMetrics('trapezoid', { base1: 4, base2: 10, height: 4, isosceles: true });\nreturn {\n  rhombusArea: rhombus.area.value,\n  rhombusPerimeter: rhombus.perimeter.value,\n  trapezoidArea: trapezoid.area.value,\n  trapezoidMidsegment: trapezoid.midsegment?.value,\n  trapezoidPerimeter: trapezoid.perimeter.value,\n};"
            },
            {
              "id": "fastgeo-computeradicalaxis",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeRadicalAxis",
              "title": "computeRadicalAxis (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-algorithms, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { computeRadicalAxis } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeRadicalAxis, createCircle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c1 = createCircle('C1', [-2, 0], 2.5);\nconst c2 = createCircle('C2', [2, 0], 1.5);\nconst axis = computeRadicalAxis(c1, c2);\nreturn { equation: axis.equation, svg: renderSvg([c1, c2, axis]) };"
            },
            {
              "id": "fastgeo-computeradicalcenter",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeRadicalCenter",
              "title": "computeRadicalCenter (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-algorithms, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { computeRadicalCenter } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeRadicalCenter, createCircle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c1 = createCircle('C1', [0, 0], 2);\nconst c2 = createCircle('C2', [4, 0], 2);\nconst c3 = createCircle('C3', [2, 3], 1.5);\nconst rc = computeRadicalCenter(c1, c2, c3);\nreturn { radicalCenter: [rc.x, rc.y], svg: renderSvg([c1, c2, c3, rc]) };"
            },
            {
              "id": "fastgeo-computeregularpolygon",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeRegularPolygon",
              "title": "Chu vi, diện tích và bán kính đa giác đều n cạnh",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính đầy đủ cạnh a, bán kính ngoại tiếp R, nội tiếp r (trung đoạn), chu vi, diện tích, góc trong và góc ngoài.",
              "definition": "Hỗ trợ truyền một trong ba đại lượng { side }, { circumradius }, hoặc { inradius } với số cạnh n >= 3.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeRegularPolygon(sides: number, spec: RegularPolygonSpec): RegularPolygonMetrics",
                "parameters": []
              },
              "exampleCode": "import { computeRegularPolygon } from 'fastgeo';\n\nconst hex = computeRegularPolygon(6, { side: 4 });\nreturn {\n  circumradius: hex.circumradius.value,\n  inradius: hex.inradius.value,\n  perimeter: hex.perimeter.value,\n  area: hex.area.value,\n  interiorDeg: (hex.interiorAngle.value * 180) / Math.PI,\n};"
            },
            {
              "id": "fastgeo-computesegmentratio",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeSegmentRatio",
              "title": "Tỉ số đoạn thẳng, Tỉ số đơn & Tỉ số kép xạ ảnh (Cross-ratio)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính tỉ số độ dài |AB|/|CD|, tỉ số có hướng trên đoạn song song, tỉ số đơn (A, B; C) và tỉ số kép (A, B; C, D) của hàng điểm/chùm 4 đường thẳng.",
              "definition": "Hỗ trợ mode: \"ratio\" | \"signed\" | \"simple-ratio\" | \"cross-ratio\"; với 4 điểm liên hợp điều hòa (A, B; C, D) = -1.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeSegmentRatio(aOrSeg1, bOrSeg2, cOrOpts?, d?, options?): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeSegmentRatio, createConjugatePoint, createLine, createPoint } from 'fastgeo';\n\nconst A = createPoint('A', 0, 0);\nconst B = createPoint('B', 6, 0);\nconst C = createPoint('C', 2, 0);\nconst D = createConjugatePoint('D', { a: A, b: B, c: C }, 'harmonic');\nconst s1 = createLine('AB', A, B, { segment: true });\nconst s2 = createLine('CD', [0, 0], [0, 2], { segment: true });\nreturn {\n  ratioLines: computeSegmentRatio(s1, s2).value,\n  simpleRatio: computeSegmentRatio(A, B, C, { mode: 'simple-ratio' }).value,\n  crossRatio: computeSegmentRatio(A, B, C, D, { mode: 'cross-ratio' }).value,\n};"
            },
            {
              "id": "fastgeo-computesolidmetrics",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeSolidMetrics",
              "title": "Diện tích xung quanh, toàn phần & thể tích khối không gian THPT",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính kích thước, S_xq, S_tp và thể tích V cho hình nón, trụ, nón cụt, cầu, lập phương, hộp chữ nhật, lăng trụ, chóp và tứ diện.",
              "definition": "Hỗ trợ cả tham số hình học (bán kính, chiều cao, đường sinh) lẫn tọa độ 3D đa diện (basePoints, apex, vertices).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeSolidMetrics(kind: SolidKind, spec: SolidSpec): SolidMetrics",
                "parameters": []
              },
              "exampleCode": "import { computeSolidMetrics } from 'fastgeo';\n\nconst cone = computeSolidMetrics('cone', { radius: 3, height: 4 });\nconst cyl = computeSolidMetrics('cylinder', { diameter: 6, height: 5 });\nconst pyr = computeSolidMetrics('pyramid', {\n  basePoints: [[0, 0, 0], [4, 0, 0], [4, 4, 0], [0, 4, 0]],\n  apex: [2, 2, 6],\n});\nreturn {\n  coneSlant: cone.slantHeight?.value,\n  coneTotalArea: cone.totalArea?.value,\n  coneVolume: cone.volume.value,\n  cylVolume: cyl.volume.value,\n  pyramidVolume: pyr.volume.value,\n};"
            },
            {
              "id": "fastgeo-computespheresectionradius",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeSphereSectionRadius",
              "title": "Bán kính đường tròn giao tuyến mặt cầu và mặt phẳng",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính r = sqrt(R^2 - d(I, (P))^2); trả về 0 khi tiếp xúc và báo lỗi nếu mặt phẳng không cắt mặt cầu.",
              "definition": "Phục vụ bài toán thiết diện mặt cầu cắt bởi mặt phẳng trong Oxyz.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeSphereSectionRadius(sphere: SphereEntity, plane: PlaneEntity, options?): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeSphereSectionRadius, createPlane, createSphere } from 'fastgeo';\n\nconst S = createSphere('S', [1, 2, 3], 5);\nconst P = createPlane('P', [1, 2, 6], [0, 0, 1]);\nreturn {\n  sectionRadius: computeSphereSectionRadius(S, P).value,\n};"
            },
            {
              "id": "fastgeo-computesweep",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeSweep",
              "title": "computeSweep (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-algorithms, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { computeSweep } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeSweep } from 'fastgeo';\n\nconst rows = computeSweep((t) => ({ radius: t, area: Math.PI * t * t }), [1, 4], 4);\nreturn { steps: rows.length, lastArea: rows[rows.length - 1].value.area };"
            },
            {
              "id": "fastgeo-computetangentcircles",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTangentCircles",
              "title": "Giải 5 bài toán đường tròn tiếp xúc & Bài toán Apollonius (PPL, PLL, PPC, LLR, CCC)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm toàn bộ đường tròn thỏa điều kiện tiếp xúc: qua 2 điểm + tiếp xúc đường (PPL), qua 1 điểm + tiếp xúc 2 đường (PLL), qua 2 điểm + tiếp xúc đường tròn (PPC), bán kính R + tiếp xúc 2 đường (LLR), và tiếp xúc 3 đường tròn (Apollonius CCC).",
              "definition": "Hỗ trợ lọc kiểu tiếp xúc contact (\"all\" | \"external\" | \"internal\" | \"enclosing\" | \"enclosed\" | [m1, m2, m3]) cho CCC và bộ chọn solution/which/nearTo/filter.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTangentCircles(spec: TangentCirclesSpec, options?: TangentCirclesOptions): readonly CircleEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeTangentCircles, createCircle, createLine } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst ox = createLine('Ox', [0, 0], [1, 0]);\nconst oy = createLine('Oy', [0, 0], [0, 1]);\nconst ppl = computeTangentCircles({ kind: 'ppl', p1: [0, 1], p2: [0, 9], line: ox });\nconst pll = computeTangentCircles({ kind: 'pll', point: [1, 2], line1: ox, line2: oy });\nconst c1 = createCircle('C1', [-4, 0], 1);\nconst c2 = createCircle('C2', [4, 0], 1.5);\nconst c3 = createCircle('C3', [0, 5], 2);\nconst ccc = computeTangentCircles({ kind: 'ccc', c1, c2, c3 });\nconst cccExt = computeTangentCircles({ c1, c2, c3 }, { contact: 'external', id: 'ApExt' });\nreturn {\n  pplCount: ppl.length,\n  pllRadii: pll.map((c) => c.radius).sort((a, b) => a - b),\n  cccTotalSolutions: ccc.length,\n  externalApolloniusRadius: cccExt[0].radius,\n  svg: renderSvg([c1, c2, c3, cccExt[0]]),\n};"
            },
            {
              "id": "fastgeo-computetangentlines",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTangentLines",
              "title": "Tiếp tuyến của đường tròn tại điểm hoặc từ điểm ngoài",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trả về mảng 1 tiếp tuyến (nếu điểm nằm trên đường tròn) hoặc 2 tiếp tuyến (nếu điểm nằm ngoài đường tròn).",
              "definition": "Báo lỗi COMPUTATION_FAILED nếu điểm nằm hẳn bên trong đường tròn.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTangentLines(point: PointInput, circle: CircleEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly LineEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeTangentLines, createCircle, createPoint, isTangent } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('cO', [0, 0], 3);\nconst P = createPoint('P', 5, 0);\nconst lines = computeTangentLines(P, c, { idPrefix: 't' });\nreturn {\n  count: lines.length,\n  allTangent: lines.every((l) => isTangent(l, c)),\n  svg: renderSvg([c, P, ...lines]),\n};"
            },
            {
              "id": "fastgeo-computetangentpoints",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTangentPoints",
              "title": "Tiếp điểm kẻ từ một điểm tới đường tròn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm 1 tiếp điểm (nếu điểm nằm trên đường tròn) hoặc 2 tiếp điểm (nếu điểm nằm ngoài đường tròn).",
              "definition": "Báo lỗi COMPUTATION_FAILED nếu điểm nằm hẳn bên trong đường tròn.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTangentPoints(point: PointInput, circle: CircleEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly PointEntity[]",
                "parameters": []
              },
              "exampleCode": "import { computeTangentPoints, createCircle, createLine, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c = createCircle('cO', [0, 0], 3);\nconst P = createPoint('P', 5, 0);\nconst [T1, T2] = computeTangentPoints(P, c, { idPrefix: 'T' });\nconst t1 = createLine('PT1', P, T1, { segment: true });\nconst t2 = createLine('PT2', P, T2, { segment: true });\nreturn {\n  t1: [T1.x, T1.y],\n  t2: [T2.x, T2.y],\n  svg: renderSvg([c, P, T1, T2, t1, t2]),\n};"
            },
            {
              "id": "fastgeo-computetetrahedronvolume",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTetrahedronVolume",
              "title": "Thể tích khối tứ diện ABCD trong Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính V_ABCD = (1/6) | [AB, AC] . AD | từ bốn điểm bất kỳ trong không gian.",
              "definition": "Tương thích cả PointEntity và bộ tọa độ [x, y, z].",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTetrahedronVolume(a: PointInput, b: PointInput, c: PointInput, d: PointInput): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeTetrahedronVolume, createPoint } from 'fastgeo';\n\nconst A = createPoint('A', 0, 0, 0);\nconst B = createPoint('B', 3, 0, 0);\nconst C = createPoint('C', 0, 4, 0);\nconst D = createPoint('D', 0, 0, 5);\nreturn {\n  volume: computeTetrahedronVolume(A, B, C, D).value,\n};"
            },
            {
              "id": "fastgeo-computetrianglelengths",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTriangleLengths",
              "title": "Độ dài đường cao, trung tuyến và phân giác tam giác",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính bộ ba [v_a, v_b, v_c] cho cạnh, đường cao (ha, hb, hc), trung tuyến (ma, mb, mc), phân giác trong và ngoài.",
              "definition": "Hỗ trợ kind = \"side\" | \"altitude\" | \"median\" | \"bisector\" | \"external-bisector\"; tương đồng getValue(tri, \"ha\" | \"ma\" | \"la\").",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTriangleLengths(triangle: TriangleEntity, kind: TriangleLengthKind): readonly [MathValue, MathValue, MathValue]",
                "parameters": []
              },
              "exampleCode": "import { computeTriangleLengths, createTriangle, getValue } from 'fastgeo';\n\nconst tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);\nconst altitudes = computeTriangleLengths(tri, 'altitude').map((x) => x.value);\nconst medians = computeTriangleLengths(tri, 'median').map((x) => x.value);\nconst bisectors = computeTriangleLengths(tri, 'bisector').map((x) => x.value);\nreturn {\n  semiperimeter: getValue(tri, 'semiperimeter').value,\n  altitudes,\n  medians,\n  bisectors,\n};"
            },
            {
              "id": "fastgeo-computetrianglesides",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTriangleSides",
              "title": "Độ dài ba cạnh của tam giác",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trả về [|BC|, |CA|, |AB|] dưới dạng MathValue.",
              "definition": "Cho tam giác ABC, trả về bộ ba (a, b, c) = (|BC|, |CA|, |AB|), hỗ trợ cả z.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTriangleSides(triangle: TriangleEntity): readonly [MathValue, MathValue, MathValue]",
                "parameters": []
              },
              "exampleCode": "import { computeTriangleSides, createPoint, createTriangle } from 'fastgeo';\n\nconst tri = createTriangle('T', createPoint('A', 0, 0), createPoint('B', 4, 0), createPoint('C', 0, 3));\nconst [a, b, c] = computeTriangleSides(tri);\nreturn { a: a.value, b: b.value, c: c.value };"
            },
            {
              "id": "fastgeo-computetrigratios",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTrigRatios",
              "title": "Tỉ số lượng giác sin, cos, tan, cot của góc",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính đồng thời 4 tỉ số lượng giác sin, cos, tan, cot từ số đo góc (radian) hoặc từ 3 điểm A-B-C.",
              "definition": "Trả về MathValue với display = \"undefined\" (value = null) tại các điểm không xác định của tan hoặc cot.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTrigRatios(angleOrA: number | MathValue | PointInput, vertex?: PointInput, c?: PointInput): TrigRatiosResult",
                "parameters": []
              },
              "exampleCode": "import { computeTrigRatios } from 'fastgeo';\n\nconst r60 = computeTrigRatios(Math.PI / 3);\nconst rABC = computeTrigRatios([4, 0], [0, 0], [0, 3]);\nreturn {\n  sin60: r60.sin.value,\n  cos60: r60.cos.value,\n  tan60: r60.tan.value,\n  cot60: r60.cot.value,\n  rightAngleTan: rABC.tan.display,\n};"
            },
            {
              "id": "fastgeo-computetripleproduct",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeTripleProduct",
              "title": "Tích hỗn tạp ba vectơ [u, v] . w trong Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tính định thức cấp ba [u, v] . w để kiểm tra đồng phẳng và tính thể tích khối không gian.",
              "definition": "Trả về MathValue có dấu; bằng 0 khi và chỉ khi ba vectơ đồng phẳng.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "computeTripleProduct(u: VectorInput, v: VectorInput, w: VectorInput): MathValue",
                "parameters": []
              },
              "exampleCode": "import { computeTripleProduct, createVector } from 'fastgeo';\n\nconst u = createVector('u', 1, 2, -1);\nconst v = createVector('v', 3, -1, 4);\nconst w = [2, 1, 5];\nreturn {\n  tripleProduct: computeTripleProduct(u, v, w).value,\n  coplanarCheck: computeTripleProduct([1, 0, 0], [0, 1, 0], [2, 3, 0]).value,\n};"
            },
            {
              "id": "fastgeo-intersectlineconic",
              "groupId": "fastgeo-compute-algorithms",
              "name": "intersectLineConic",
              "title": "Giao điểm của đường thẳng / đoạn / tia và đường Cô-nic",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm 0, 1 hoặc 2 giao điểm giữa đường thẳng 2D và Elip, Hypebol hoặc Parabol (hỗ trợ cả cô-nic xoay và hệ số bậc 2), kèm domain/otherThan/which.",
              "definition": "Chuyển đường thẳng về hệ tọa độ chính tắc của ConicEntity để giải chính xác các trường hợp cắt, tiếp xúc và song song tiệm cận/trục.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectLineConic(line: LineEntity, conic: ConicEntity, options?: IntersectLineQueryOptions): readonly PointEntity[]",
                "parameters": []
              },
              "exampleCode": "import { createConic, createLine, intersectLineConic } from 'fastgeo';\n\nconst ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });\nconst sec = createLine('d', [0, 3], [5, 0]);\nconst hits = intersectLineConic(sec, ell, { idPrefix: 'I' });\nconst par = createConic({ id: 'P', conicType: 'parabola', focalLength: 1 });\nconst [pTop] = intersectLineConic(createLine('v', [4, -5], [4, 5]), par, { id: 'T', which: 'top' });\nreturn {\n  ellipseHits: hits.map((p) => [p.x, p.y]),\n  parabolaTop: [pTop.x, pTop.y],\n};"
            },
            {
              "id": "fastgeo-intersectlineplane",
              "groupId": "fastgeo-compute-algorithms",
              "name": "intersectLinePlane",
              "title": "Giao điểm của đường thẳng và mặt phẳng trong không gian Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm giao điểm duy nhất của đường thẳng (2D hoặc 3D) với mặt phẳng ax + by + cz + d = 0, có hỗ trợ domain (\"line\"|\"segment\"|\"ray\").",
              "definition": "Giải tham số t từ phương trình đường thẳng P0 + t*u và phương trình mặt phẳng; báo lỗi nếu đường thẳng song song hoặc nằm trong mặt phẳng.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "intersectLinePlane(id: Identifier, line: LineEntity, plane: PlaneEntity, options?: { domain?; tolerance?; meta? }): PointEntity",
                "parameters": []
              },
              "exampleCode": "import { computeDistance, createLine3D, createPlane, intersectLinePlane } from 'fastgeo';\n\nconst plane = createPlane({ id: 'P', coeffs: [1, 1, 1, -6] });\nconst d = createLine3D('d', [0, 0, 0], [1, 2, 3]);\nconst M = intersectLinePlane('M', d, plane);\nreturn {\n  point: [M.x, M.y, M.z],\n  distToPlane: computeDistance(M, plane).value,\n};"
            },
            {
              "id": "fastgeo-solvegeo",
              "groupId": "fastgeo-compute-algorithms",
              "name": "solveGeo",
              "title": "Giải phương trình hình học số & Bộ đo lường có cấu trúc GeoSolveSpec",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tìm nghiệm số theo vector tham số ban đầu hoặc thực hiện phép đo trực tiếp theo spec (distance, angle, area, polygon-area, perimeter, tetrahedron-volume, power, barycentric-coords).",
              "definition": "Khi truyền hàm mục tiêu f(params) -> number, giải f(x) = 0 bằng tìm kiếm tọa độ; khi truyền object { type, ... }, trả về trực tiếp kết quả đo 2D/3D.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "solveGeo(objectiveOrSpec, initialGuess?, options?): SolveResult | MathValue | TrigRatiosResult | readonly [number, number, number]",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, solveGeo } from 'fastgeo';\n\nconst root = solveGeo(([x = 0]) => x * x - 9, [1.5]);\nconst tri = createTriangle('T', [0, 0], [4, 0], [0, 3]);\nconst ang = solveGeo({ type: 'angle', between: [[1, 0], [0, 0], [0, 1]], unit: 'deg' });\nconst signed = solveGeo({ type: 'polygon-area', points: [[0, 0], [0, 3], [4, 0]], signed: true });\nreturn {\n  rootX: root.params[0],\n  angleDeg: ang.angle.value,\n  signedArea: signed.value,\n  bary: solveGeo({ type: 'barycentric-coords', point: [1, 1], triangle: tri }),\n};"
            },
            {
              "id": "fastgeo-solvelineplaneextrema",
              "groupId": "fastgeo-compute-algorithms",
              "name": "solveLinePlaneExtrema",
              "title": "Bài toán cực trị trên đường thẳng Oxy hoặc mặt phẳng Oxyz",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Giải min(MA + MB), max|MA - MB|, min(sum w_i MP_i^2) và min|sum w_i vec(MP_i)| với M chạy trên đường thẳng hoặc mặt phẳng.",
              "definition": "Hỗ trợ đường thẳng 2D/3D và mặt phẳng 3D với phép đối xứng giải tích và tâm tỉ cự.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "solveLinePlaneExtrema(target: LineEntity | PlaneEntity, points: readonly PointInput[], options?): LinePlaneExtremaResult",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPlane, solveLinePlaneExtrema } from 'fastgeo';\n\nconst ox = createLine('ox', [0, 0], [1, 0]);\nconst sumMin = solveLinePlaneExtrema(ox, [[0, 1], [4, 3]], { objective: 'sum-distances' });\nconst diffMax = solveLinePlaneExtrema(ox, [[0, 1], [2, 3]], { objective: 'diff-distances' });\nconst pZ0 = createPlane('P', [0, 0, 0], [0, 0, 1]);\nconst vecMin = solveLinePlaneExtrema(pZ0, [[1, 2, 3], [4, -1, 6]], {\n  objective: 'weighted-vector',\n  weights: [2, 1],\n});\nreturn {\n  sumMinPoint: [sumMin.point.x, sumMin.point.y],\n  sumMinValue: sumMin.value.value,\n  diffMaxPoint: [diffMax.point.x, diffMax.point.y],\n  vecMinPoint: [vecMin.point.x, vecMin.point.y, vecMin.point.z],\n  vecMinValue: vecMin.value.value,\n};"
            },
            {
              "id": "fastgeo-solveoptimization",
              "groupId": "fastgeo-compute-algorithms",
              "name": "solveOptimization",
              "title": "solveOptimization (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-algorithms, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { solveOptimization } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { solveOptimization } from 'fastgeo';\n\nconst opt = solveOptimization(([x]) => (x - 2.5) ** 2 + 4, [[0, 5]], { tolerance: 1e-6 });\nreturn { bestParams: opt.params, bestValue: opt.value };"
            },
            {
              "id": "fastgeo-solverighttriangle",
              "groupId": "fastgeo-compute-algorithms",
              "name": "solveRightTriangle",
              "title": "Giải hệ thức lượng trong tam giác vuông",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Giải toàn bộ cạnh huyền a, hai cạnh góc vuông b, c, đường cao h, hình chiếu b', c', góc nhọn, diện tích và chu vi.",
              "definition": "Nhận vào TriangleEntity vuông hoặc bất kỳ cặp thông số độc lập nào (b, c), (a, h), (h, bPrime), (a, angleB), v.v.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "solveRightTriangle(input: TriangleEntity | RightTriangleInput): RightTriangleMetrics",
                "parameters": []
              },
              "exampleCode": "import { solveRightTriangle } from 'fastgeo';\n\nconst sol = solveRightTriangle({ h: 4.8, bPrime: 3.6 });\nreturn {\n  a: sol.a.value,\n  b: sol.b.value,\n  c: sol.c.value,\n  cPrime: sol.cPrime.value,\n  area: sol.area.value,\n  perimeter: sol.perimeter.value,\n};"
            }
          ]
        },
        {
          "id": "fastgeo-compute-predicates",
          "name": "3c. Kiểm tra Điều kiện & Vị từ",
          "description": "Các hàm kiểm tra tính chất hình học/đồ thị trả về boolean (is*, check*).",
          "items": [
            {
              "id": "fastgeo-assertrelation",
              "groupId": "fastgeo-compute-predicates",
              "name": "assertRelation",
              "title": "Kiểm chứng định lý & quan hệ hình học kèm sai số định lượng (residual)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra 17 quan hệ hình học và trả về AssertResult { passed, residual, tolerance, message }.",
              "definition": "Hỗ trợ: collinear, concyclic, concurrent, parallel, perpendicular, orthogonal, tangent, inside, between, on-segment, midpoint, equal, equal-distances, power, equal-power, bisector, supplementary.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "assertRelation(relation: RelationKind, args: readonly unknown[], options?: AssertRelationOptions): AssertResult",
                "parameters": []
              },
              "exampleCode": "import { assertRelation, createAngleBisector, createCircle } from 'fastgeo';\n\nconst cA = createCircle('CA', [0, 0], 1);\nconst cB = createCircle('CB', [4, 0], 3);\nconst bis = createAngleBisector('bis', [4, 0], [0, 0], [0, 4]);\nreturn {\n  midpoint: assertRelation('midpoint', [[2, 0], [0, 0], [4, 0]]).passed,\n  equalDistances: assertRelation('equal-distances', [[[0, 0], [3, 4]], [[1, 1], [4, 5]]]).passed,\n  equalPower: assertRelation('equal-power', [[1, 5], cA, [1, 5], cB]).passed,\n  bisector: assertRelation('bisector', [bis, [4, 0], [0, 0], [0, 4]]).passed,\n  supplementary: assertRelation('supplementary', [55, 125], { unit: 'deg' }).passed,\n  collinearResidual: assertRelation('collinear', [[0, 0], [2, 0], [5, 1]]).residual,\n};"
            },
            {
              "id": "fastgeo-checkvalue",
              "groupId": "fastgeo-compute-predicates",
              "name": "checkValue",
              "title": "So sánh giá trị số / MathValue / BigRat theo sai số tuyệt đối hoặc tương đối",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra hai giá trị có xấp xỉ bằng nhau trong ngưỡng tolerance (hỗ trợ { tolerance, relative: true }).",
              "definition": "Hỗ trợ so sánh số thực, MathValue từ hàm tính toán và phân số chính xác BigRat.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "checkValue(actual: number | MathValue | BigRat, expected: number | MathValue | BigRat, toleranceOrOptions?: number | CheckValueOptions): boolean",
                "parameters": []
              },
              "exampleCode": "import { checkValue, computeDistance } from 'fastgeo';\n\nconst d = computeDistance([0, 0], [3, 4]);\nreturn {\n  exact5: checkValue(d, 5),\n  bigRatMatch: checkValue({ num: 1n, den: 3n }, 1 / 3),\n  relativeMatch: checkValue(1000, 1005, { tolerance: 0.01, relative: true }),\n};"
            },
            {
              "id": "fastgeo-iscollinear",
              "groupId": "fastgeo-compute-predicates",
              "name": "isCollinear",
              "title": "Kiểm tra ≥ 3 điểm thẳng hàng (2D & 3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra bộ 3 điểm trở lên (truyền rời rạc hoặc dạng mảng PointInput[]) có thẳng hàng trong sai số tolerance hay không.",
              "definition": "Tính khoảng cách trực giao lớn nhất từ các điểm tới đường thẳng nối cặp điểm xa nhất trong không gian 2D/3D.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isCollinear(points: readonly PointInput[], tolerance?: number): boolean | isCollinear(p1, p2, p3, ...rest): boolean",
                "parameters": []
              },
              "exampleCode": "import { isCollinear } from 'fastgeo';\n\nreturn {\n  fourPoints2D: isCollinear([0, 0], [1, 1], [2, 2], [5, 5]),\n  points3D: isCollinear([[0, 0, 0], [1, 2, 3], [2, 4, 6], [-1, -2, -3]]),\n  nonCollinear: isCollinear([0, 0], [2, 0], [4, 0.2]),\n};"
            },
            {
              "id": "fastgeo-isconcurrent",
              "groupId": "fastgeo-compute-predicates",
              "name": "isConcurrent",
              "title": "Kiểm tra ≥ 3 đường thẳng đồng quy (2D & 3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra 3 đường thẳng trở lên có cùng đi qua một điểm chung trong 2D hoặc Oxyz (bao gồm xử lý đường trùng nhau và đường chéo nhau).",
              "definition": "Xác định giao điểm từ cặp đường thẳng có góc xen lớn nhất rồi đo khoảng cách cực đại tới các đường còn lại.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isConcurrent(lines: readonly LineEntity[], tolerance?: number): boolean | isConcurrent(l1, l2, l3, ...rest): boolean",
                "parameters": []
              },
              "exampleCode": "import { createLine, createLine3D, isConcurrent } from 'fastgeo';\n\nconst l1 = createLine('l1', [0, 0], [2, 2]);\nconst l2 = createLine('l2', [0, 2], [2, 0]);\nconst l3 = createLine('l3', [1, 0], [1, 5]);\nconst l4 = createLine('l4', [0, 1], [5, 1]);\nconst d3a = createLine3D('a', [1, 1, 1], [1, 0, 0]);\nconst d3b = createLine3D('b', [1, 1, 1], [0, 1, 0]);\nconst d3c = createLine3D('c', [1, 1, 1], [0, 0, 1]);\nreturn {\n  fourLines2D: isConcurrent(l1, l2, l3, l4),\n  threeLines3D: isConcurrent(d3a, d3b, d3c),\n};"
            },
            {
              "id": "fastgeo-isconcyclic",
              "groupId": "fastgeo-compute-predicates",
              "name": "isConcyclic",
              "title": "Kiểm tra ≥ 4 điểm đồng viên (2D & đồng phẳng 3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra 4 điểm trở lên (rời rạc hoặc mảng PointInput[]) có cùng thuộc một đường tròn trong 2D hoặc 3D.",
              "definition": "Dựng đường tròn từ bộ 3 điểm không thẳng hàng tốt nhất, kiểm tra độ đồng phẳng 3D và sai số bán kính; nhóm ≥ 3 điểm phân biệt thẳng hàng trả về false.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isConcyclic(points: readonly PointInput[], tolerance?: number): boolean | isConcyclic(p1, p2, p3, p4, ...rest): boolean",
                "parameters": []
              },
              "exampleCode": "import { isConcyclic } from 'fastgeo';\n\nreturn {\n  fiveOnCircle2D: isConcyclic([5, 0], [0, 5], [-5, 0], [0, -5], [3, 4]),\n  coplanar3D: isConcyclic([[5, 0, 2], [0, 5, 2], [-5, 0, 2], [3, 4, 2]]),\n  collinearFour: isConcyclic([0, 0], [1, 0], [2, 0], [3, 0]),\n};"
            },
            {
              "id": "fastgeo-isdefined",
              "groupId": "fastgeo-compute-predicates",
              "name": "isDefined",
              "title": "Kiểm tra giá trị, thực thể hoặc thuộc tính tồn tại và hữu hạn",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra GeoEntity, số thực, MathValue, BigRat hoặc thuộc tính prop (vd. isDefined(tri, \"area\")) có xác định và hữu hạn hay không.",
              "definition": "Trả về true nếu giá trị hoặc thuộc tính truy xuất từ thực thể khác null/undefined và mọi thành phần số đều hữu hạn (Number.isFinite).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isDefined(value: unknown, prop?: string): boolean",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createTriangle, isDefined } from 'fastgeo';\n\nconst tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);\nconst cir = createCircle('C', [1, 2], 5);\nreturn {\n  triArea: isDefined(tri, 'area'),\n  centerX: isDefined(cir, 'center.x'),\n  missingProp: isDefined(tri, 'unknownAttr'),\n  nanValue: isDefined(Number.NaN),\n};"
            },
            {
              "id": "fastgeo-isinside",
              "groupId": "fastgeo-compute-predicates",
              "name": "isInside",
              "title": "Kiểm tra điểm nằm trong miền hình học (hỗ trợ strict & đa giác 2D/3D)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra điểm nằm trong hình tròn, tam giác, mặt cầu, hình elip hoặc đa giác; hỗ trợ { strict: true } để loại trừ biên.",
              "definition": "Mặc định tính cả biên (khoảng cách ra ngoài ≤ tolerance); khi bật strict = true yêu cầu điểm nằm chặt bên trong miền.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isInside(point: PointInput, region: CircleEntity | TriangleEntity | SphereEntity | ConicEntity | readonly PointInput[], toleranceOrOptions?: number | InsideOptions): boolean",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createSphere, isInside } from 'fastgeo';\n\nconst disk = createCircle('D', [0, 0], 5);\nconst sph = createSphere('S', [0, 0, 0], 5);\nconst square = [[0, 0], [4, 0], [4, 4], [0, 4]];\nreturn {\n  onCircleBoundary: isInside([5, 0], disk),\n  strictCircleBoundary: isInside([5, 0], disk, { strict: true }),\n  strictSphereInside: isInside([3, 0, 0], sph, { strict: true }),\n  strictSquareInside: isInside([2, 2], square, { strict: true }),\n};"
            },
            {
              "id": "fastgeo-isparallel",
              "groupId": "fastgeo-compute-predicates",
              "name": "isParallel",
              "title": "isParallel (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-predicates, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { isParallel } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createLine, isParallel } from 'fastgeo';\n\nconst l1 = createLine('L1', [0, 1], [3, 3]);\nconst l2 = createLine('L2', [0, -2], [6, 2]);\nreturn { parallel: isParallel(l1, l2) };"
            },
            {
              "id": "fastgeo-isperpendicular",
              "groupId": "fastgeo-compute-predicates",
              "name": "isPerpendicular",
              "title": "isPerpendicular (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-predicates, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { isPerpendicular } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createLine, isPerpendicular } from 'fastgeo';\n\nconst l1 = createLine('L1', [0, 0], [2, 4]);\nconst l2 = createLine('L2', [0, 0], [-4, 2]);\nreturn { perpendicular: isPerpendicular(l1, l2) };"
            },
            {
              "id": "fastgeo-ispointonsegment",
              "groupId": "fastgeo-compute-predicates",
              "name": "isPointOnSegment",
              "title": "Kiểm tra điểm thuộc đoạn thẳng (hỗ trợ strict & segmentLine)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trả về true nếu điểm nằm trên đoạn thẳng ab (2D/3D); hỗ trợ { strict: true } để loại trừ 2 đầu mút hoặc nhận segmentLine.",
              "definition": "Điểm thuộc đoạn khi khoảng cách tới đoạn ≤ tolerance; với strict = true yêu cầu điểm nằm thực sự ở phần trong đoạn (cách hai đầu mút > tolerance).",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isPointOnSegment(point: PointInput, aOrSegment: PointInput | LineEntity, bOrOptions?: PointInput | number | InsideOptions, toleranceOrOptions?: number | InsideOptions): boolean",
                "parameters": []
              },
              "exampleCode": "import { createLine, isPointOnSegment } from 'fastgeo';\n\nconst seg = createLine('AB', [0, 0], [4, 0], { segment: true });\nreturn {\n  onEndpoint: isPointOnSegment([0, 0], [0, 0], [4, 0]),\n  strictInterior: isPointOnSegment([0, 0], [0, 0], [4, 0], { strict: true }),\n  onSegEntity: isPointOnSegment([2, 0], seg, { strict: true }),\n  pastEnd: isPointOnSegment([5, 0], [0, 0], [4, 0]),\n};"
            },
            {
              "id": "fastgeo-istangent",
              "groupId": "fastgeo-compute-predicates",
              "name": "isTangent",
              "title": "isTangent (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm compute-predicates, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { isTangent } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createLine, isTangent } from 'fastgeo';\n\nconst c = createCircle('C', [0, 0], 3);\nconst tangent = createLine('T', [3, -2], [3, 4]);\nreturn { tangent: isTangent(tangent, c) };"
            },
            {
              "id": "fastgeo-istype",
              "groupId": "fastgeo-compute-predicates",
              "name": "isType",
              "title": "Kiểm tra kiểu thực thể hình học (bao gồm phân loại 2D/3D, segment, conic)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Kiểm tra thực thể khớp với một kiểu, chuỗi nhiều kiểu cách nhau bởi dấu phẩy (\"line2d,line3d\") hoặc mảng kiểu.",
              "definition": "Hỗ trợ cả CoreEntityKind và bí danh chi tiết: point2d, point3d, line2d, line3d, segment, circle2d, circle3d, vector2d, vector3d, ellipse, hyperbola, parabola, annulus, circular-segment.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isType(entity: unknown, kind: CoreEntityKind | string | readonly (CoreEntityKind | string)[]): boolean",
                "parameters": []
              },
              "exampleCode": "import { createConic, createLine, createLine3D, createPoint, isType } from 'fastgeo';\n\nconst seg = createLine('AB', [0, 0], [4, 0], { segment: true });\nconst l3d = createLine3D('d', [0, 0, 0], [1, 1, 1]);\nconst ell = createConic({ id: 'E', foci: [[-3, 0], [3, 0]], sumDistances: 10 });\nreturn {\n  isSeg: isType(seg, 'segment'),\n  isLineAnyDim: isType(l3d, 'line2d,line3d'),\n  isPoint3D: isType(createPoint('P', 1, 2, 3), 'point3d'),\n  isEllipse: isType(ell, ['ellipse', 'parabola']),\n};"
            }
          ]
        }
      ]
    },
    {
      "id": "fastgeo-pillar-themes",
      "scope": "public",
      "name": "4. Giao diện, Theme & Màu sắc",
      "description": "Bộ theme chuẩn, tùy biến theo scope và kiểm tra tương phản WCAG trước khi render.",
      "groups": [
        {
          "id": "fastgeo-themes-presets",
          "name": "4a. Bộ Theme chuẩn & Tra cứu",
          "description": "Danh sách theme tích hợp, tra cứu thông số mặc định, registry và hợp đồng Theme.",
          "items": [
            {
              "id": "fastgeo-gettheme",
              "groupId": "fastgeo-themes-presets",
              "name": "getTheme",
              "title": "getTheme (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-presets, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { getTheme } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { getTheme } from 'fastgeo/themes';\n\nconst theme = getTheme('sgk-vietnam');\nreturn { id: theme.id, name: theme.name, primary: theme.slots.primary };"
            },
            {
              "id": "fastgeo-theme-ids",
              "groupId": "fastgeo-themes-presets",
              "name": "THEME_IDS",
              "title": "THEME_IDS (fastgeo/themes)",
              "kind": "const",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng const thuộc nhóm themes-presets, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { THEME_IDS } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { THEME_IDS } from 'fastgeo/themes';\n\nreturn { count: THEME_IDS.length, ids: THEME_IDS };"
            },
            {
              "id": "fastgeo-themeid",
              "groupId": "fastgeo-themes-presets",
              "name": "ThemeId",
              "title": "ThemeId (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm themes-presets, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ThemeId } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ThemeId } from 'fastgeo/types';\n\nreturn { exported: typeof ThemeId, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-themes",
              "groupId": "fastgeo-themes-presets",
              "name": "THEMES",
              "title": "THEMES (fastgeo/themes)",
              "kind": "const",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng const thuộc nhóm themes-presets, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { THEMES } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { THEMES } from 'fastgeo/themes';\n\nconst sgk = THEMES['sgk-vietnam'];\nreturn { available: Object.keys(THEMES), sgkBackground: sgk.slots.background };"
            },
            {
              "id": "fastgeo-themespec",
              "groupId": "fastgeo-themes-presets",
              "name": "ThemeSpec",
              "title": "ThemeSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm themes-presets, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ThemeSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ThemeSpec } from 'fastgeo/types';\n\nreturn { exported: typeof ThemeSpec, from: 'fastgeo/types' };"
            }
          ]
        },
        {
          "id": "fastgeo-themes-scope",
          "name": "4b. Tùy biến, Phạm vi & Trạng thái Theme",
          "description": "Định nghĩa theme mở rộng, resolve override, đổi theme cục bộ (withTheme) và toàn cục.",
          "items": [
            {
              "id": "fastgeo-definetheme",
              "groupId": "fastgeo-themes-scope",
              "name": "defineTheme",
              "title": "defineTheme (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-scope, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { defineTheme } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { THEMES, defineTheme, getTheme } from 'fastgeo/themes';\n\nconst base = THEMES['sgk-vietnam'];\nconst custom = defineTheme('custom-emerald', {\n  ...base,\n  name: 'Custom Emerald',\n  slots: { ...base.slots, primary: '#047857' },\n});\nreturn { id: custom.id, primary: getTheme('custom-emerald').slots.primary };"
            },
            {
              "id": "fastgeo-resolvetheme",
              "groupId": "fastgeo-themes-scope",
              "name": "resolveTheme",
              "title": "resolveTheme (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-scope, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { resolveTheme } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { resolveTheme } from 'fastgeo/themes';\n\nconst resolved = resolveTheme('sgk-vietnam', { slots: { primary: '#9333ea' } });\nreturn { id: resolved.id, overriddenPrimary: resolved.slots.primary };"
            },
            {
              "id": "fastgeo-withtheme",
              "groupId": "fastgeo-themes-scope",
              "name": "withTheme",
              "title": "withTheme (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-scope, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { withTheme } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { withTheme } from 'fastgeo/themes';\n\nconst result = withTheme('sgk-vietnam', (active) => ({\n  id: active.id,\n  strokeWidth: active.strokeWidth,\n  accent: active.slots.accent,\n}));\nreturn result;"
            }
          ]
        },
        {
          "id": "fastgeo-themes-color-wcag",
          "name": "4c. Màu sắc, Tương phản WCAG & Xuất CSS",
          "description": "Phân tích màu, tính độ sáng/tương phản WCAG và xuất biến CSS (--fg-*).",
          "items": [
            {
              "id": "fastgeo-contrastratio",
              "groupId": "fastgeo-themes-color-wcag",
              "name": "contrastRatio",
              "title": "contrastRatio (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-color-wcag, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { contrastRatio } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { contrastRatio } from 'fastgeo/themes';\n\nreturn {\n  blackOnWhite: contrastRatio('#000000', '#ffffff'),\n  blueOnWhite: contrastRatio('#1d4ed8', '#ffffff'),\n};"
            },
            {
              "id": "fastgeo-relativeluminance",
              "groupId": "fastgeo-themes-color-wcag",
              "name": "relativeLuminance",
              "title": "relativeLuminance (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-color-wcag, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { relativeLuminance } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { relativeLuminance } from 'fastgeo/themes';\n\nreturn {\n  white: relativeLuminance('#ffffff'),\n  black: relativeLuminance('#000000'),\n  blue: relativeLuminance('#1d4ed8'),\n};"
            },
            {
              "id": "fastgeo-resolvecontrastsafecolor",
              "groupId": "fastgeo-themes-color-wcag",
              "name": "resolveContrastSafeColor",
              "title": "resolveContrastSafeColor (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-color-wcag, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { resolveContrastSafeColor } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { resolveContrastSafeColor } from 'fastgeo/themes';\n\nconst safe = resolveContrastSafeColor('#e5e7eb', '#111827', '#ffffff', 4.5);\nreturn { chosenColor: safe };"
            },
            {
              "id": "fastgeo-tothemecssvars",
              "groupId": "fastgeo-themes-color-wcag",
              "name": "toThemeCssVars",
              "title": "toThemeCssVars (fastgeo/themes)",
              "kind": "function",
              "subpath": "fastgeo/themes",
              "summary": "Biểu tượng function thuộc nhóm themes-color-wcag, export từ \"fastgeo/themes\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/themes) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/themes",
                  "purpose": "Subpath export ./themes"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { toThemeCssVars } from 'fastgeo/themes';",
                "parameters": []
              },
              "exampleCode": "import { toThemeCssVars } from 'fastgeo/themes';\n\nconst vars = toThemeCssVars('sgk-vietnam');\nreturn { varCount: Object.keys(vars).length, backgroundVar: vars['--fg-background'] };"
            }
          ]
        }
      ]
    },
    {
      "id": "fastgeo-pillar-graphics-io",
      "scope": "public",
      "name": "5. Đồ họa, Bảng biểu & Tuần tự hóa",
      "description": "Dựng SceneIR/Viewport, render SVG & Canvas, bảng biểu/đề thi và xuất JSON/CSV.",
      "groups": [
        {
          "id": "fastgeo-graphics-scene",
          "name": "5a. SceneIR, Layer & Khung nhìn (Viewport)",
          "description": "Dựng cấu trúc đồ họa trung gian, layer, hệ trục, viewport và tọa độ.",
          "items": [
            {
              "id": "fastgeo-axeslayer",
              "groupId": "fastgeo-graphics-scene",
              "name": "axesLayer",
              "title": "axesLayer (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { axesLayer } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { axesLayer, fitViewport } from 'fastgeo/ir';\n\nconst vp = fitViewport([[-4, -3], [4, 3]], { width: 320, height: 240 });\nconst layer = axesLayer(vp, 'sgk-vietnam');\nreturn { layerId: layer.id, primitiveCount: layer.primitives.length };"
            },
            {
              "id": "fastgeo-buildscene",
              "groupId": "fastgeo-graphics-scene",
              "name": "buildScene",
              "title": "buildScene (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { buildScene } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createTriangle } from 'fastgeo';\nimport { buildScene } from 'fastgeo/ir';\n\nconst tri = createTriangle('ABC', [0, 0], [4, 0], [1, 3]);\nconst c = createCircle('C', [2, 1], 2.2);\nconst scene = buildScene([tri, c], { title: 'Triangle & Circle', theme: 'sgk-vietnam' });\nreturn { title: scene.title, layerCount: scene.layers.length };"
            },
            {
              "id": "fastgeo-createfigure",
              "groupId": "fastgeo-graphics-scene",
              "name": "createFigure",
              "title": "Dựng SceneIR qua createFigure và xuất SVG",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Dùng createFigure từ fastgeo/ir kết hợp SvgDriver từ fastgeo/svg để xuất hình học ra SVG.",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "createFigure(options?: SceneOptions): SceneBuilder",
                "parameters": []
              },
              "exampleCode": "import { createFigure } from 'fastgeo/ir';\nimport { SvgDriver } from 'fastgeo/svg';\n\nconst scene = createFigure({ title: 'Triangle ABC', bounds: { x: [-1, 5], y: [-1, 4] } })\n  .addPolyline({ id: 'ABC', points: [[0, 0], [4, 0], [1.4, 2.8]], closed: true, stroke: '#1d4ed8' })\n  .addCircle({ id: 'A', center: [0, 0], radiusPx: 4, fill: '#b91c1c' })\n  .addCircle({ id: 'B', center: [4, 0], radiusPx: 4, fill: '#b91c1c' })\n  .addCircle({ id: 'C', center: [1.4, 2.8], radiusPx: 4, fill: '#b91c1c' })\n  .build();\nreturn { svg: new SvgDriver().renderToString(scene) };"
            },
            {
              "id": "fastgeo-createprojector3d",
              "groupId": "fastgeo-graphics-scene",
              "name": "createProjector3D",
              "title": "createProjector3D (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { createProjector3D } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createProjector3D, project3D } from 'fastgeo/ir';\n\nconst proj = createProjector3D({ yaw: 0.6, pitch: 0.4, zoom: 1.2 });\nconst p2d = project3D([2, 3, 4], proj);\nreturn { projected: p2d };"
            },
            {
              "id": "fastgeo-createscenebuilder",
              "groupId": "fastgeo-graphics-scene",
              "name": "createSceneBuilder",
              "title": "createSceneBuilder (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { createSceneBuilder } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createSceneBuilder } from 'fastgeo/ir';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst scene = createSceneBuilder({ title: 'Builder Demo', bounds: { x: [-1, 5], y: [-1, 4] } })\n  .addPolyline({ id: 'poly', points: [[0, 0], [4, 0], [2, 3]], closed: true, stroke: '#1d4ed8' })\n  .addCircle({ id: 'dot', center: [2, 1], radiusPx: 4, fill: '#b91c1c' })\n  .build();\nreturn { layers: scene.layers.length, svg: renderSvg(scene) };"
            },
            {
              "id": "fastgeo-fitviewport",
              "groupId": "fastgeo-graphics-scene",
              "name": "fitViewport",
              "title": "fitViewport (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { fitViewport } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { fitViewport } from 'fastgeo/ir';\n\nconst vp = fitViewport([[0, 0], [5, 2], [2, 6]], { width: 400, height: 300, padding: 24 });\nreturn { width: vp.width, height: vp.height, bounds: vp.bounds };"
            },
            {
              "id": "fastgeo-getscenelatexlabels",
              "groupId": "fastgeo-graphics-scene",
              "name": "getSceneLatexLabels",
              "title": "getSceneLatexLabels (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { getSceneLatexLabels } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createFigure, getSceneLatexLabels } from 'fastgeo/ir';\n\nconst scene = createFigure({ bounds: { x: [-1, 5], y: [-1, 5] } })\n  .addText({ id: 'lblA', at: [0, 0], text: 'A', latex: 'A(0,0)' })\n  .addText({ id: 'lblB', at: [4, 0], text: 'B', latex: 'B(4,0)' })\n  .build();\nconst labels = getSceneLatexLabels(scene);\nreturn { count: labels.length, latexList: labels.map((l) => l.latex) };"
            },
            {
              "id": "fastgeo-hittestscene",
              "groupId": "fastgeo-graphics-scene",
              "name": "hitTestScene",
              "title": "hitTestScene (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { hitTestScene } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createFigure, hitTestScene, toViewportPoint } from 'fastgeo/ir';\n\nconst scene = createFigure({ bounds: { x: [-2, 6], y: [-2, 6] } })\n  .addCircle({ id: 'VertexA', center: [1, 2], radiusPx: 6, fill: '#1d4ed8' })\n  .build();\nconst ptPx = toViewportPoint(scene.viewport, [1, 2]);\nconst hit = hitTestScene(scene, ptPx, 10);\nreturn { hitId: hit.hit?.id ?? null, distance: hit.distance };"
            },
            {
              "id": "fastgeo-labellayer",
              "groupId": "fastgeo-graphics-scene",
              "name": "labelLayer",
              "title": "labelLayer (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { labelLayer } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { labelLayer } from 'fastgeo/ir';\n\nconst layer = labelLayer([\n  { id: 'lA', at: [0, 0], text: 'A', dx: -8, dy: 12 },\n  { id: 'lB', at: [4, 0], text: 'B', latex: 'B(4,0)', dx: 6, dy: 12 },\n]);\nreturn { layerId: layer.id, count: layer.primitives.length };"
            },
            {
              "id": "fastgeo-legendlayer",
              "groupId": "fastgeo-graphics-scene",
              "name": "legendLayer",
              "title": "legendLayer (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { legendLayer } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { fitViewport, legendLayer } from 'fastgeo/ir';\n\nconst vp = fitViewport([[0, 0], [4, 4]], { width: 360, height: 240 });\nconst layer = legendLayer([\n  { label: 'Triangle ABC', color: '#1d4ed8' },\n  { label: 'Circumcircle', color: '#dc2626', dash: [4, 3] },\n], vp);\nreturn { layerId: layer.id, primitiveCount: layer.primitives.length };"
            },
            {
              "id": "fastgeo-marklayer",
              "groupId": "fastgeo-graphics-scene",
              "name": "markLayer",
              "title": "markLayer (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { markLayer } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createPoint } from 'fastgeo';\nimport { markLayer } from 'fastgeo/ir';\n\nconst A = createPoint('A', 0, 0);\nconst layer = markLayer([A, { id: 'M1', at: [2, 3], radiusPx: 5, color: '#dc2626' }]);\nreturn { layerId: layer.id, count: layer.primitives.length };"
            },
            {
              "id": "fastgeo-niceticks",
              "groupId": "fastgeo-graphics-scene",
              "name": "niceTicks",
              "title": "niceTicks (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { niceTicks } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { niceTicks } from 'fastgeo/ir';\n\nconst ticks = niceTicks([-3.2, 7.8], 6);\nreturn { step: ticks.step, values: ticks.values };"
            },
            {
              "id": "fastgeo-project3d",
              "groupId": "fastgeo-graphics-scene",
              "name": "project3D",
              "title": "project3D (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { project3D } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createPoint } from 'fastgeo';\nimport { createProjector3D, project3D } from 'fastgeo/ir';\n\nconst P3 = createPoint('P3', 1, 2, 3);\nconst proj = createProjector3D({ yaw: 0.5, pitch: 0.35 });\nreturn { projected: project3D(P3, proj) };"
            },
            {
              "id": "fastgeo-shapelayer",
              "groupId": "fastgeo-graphics-scene",
              "name": "shapeLayer",
              "title": "shapeLayer (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { shapeLayer } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createLine } from 'fastgeo';\nimport { shapeLayer } from 'fastgeo/ir';\n\nconst seg = createLine('S', [0, 0], [3, 2], { segment: true });\nconst c = createCircle('C', [1.5, 1], 1.2);\nconst layer = shapeLayer([seg, c], 'sgk-vietnam');\nreturn { layerId: layer.id, count: layer.primitives.length };"
            },
            {
              "id": "fastgeo-toviewportpoint",
              "groupId": "fastgeo-graphics-scene",
              "name": "toViewportPoint",
              "title": "toViewportPoint (fastgeo/ir)",
              "kind": "function",
              "subpath": "fastgeo/ir",
              "summary": "Biểu tượng function thuộc nhóm graphics-scene, export từ \"fastgeo/ir\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/ir) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/ir",
                  "purpose": "Subpath export ./ir"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { toViewportPoint } from 'fastgeo/ir';",
                "parameters": []
              },
              "exampleCode": "import { fitViewport, toViewportPoint } from 'fastgeo/ir';\n\nconst vp = fitViewport([[-2, -2], [4, 4]], { width: 300, height: 300 });\nconst px = toViewportPoint(vp, [1, 1]);\nreturn { pixel: px };"
            }
          ]
        },
        {
          "id": "fastgeo-graphics-render",
          "name": "5b. Render Đồ họa SVG & Canvas",
          "description": "Kết xuất trực tiếp ra DOM SVG hoặc HTML5 Canvas (drivers, draw*, renderSvg*, renderCanvas).",
          "items": [
            {
              "id": "fastgeo-canvasdriver",
              "groupId": "fastgeo-graphics-render",
              "name": "CanvasDriver",
              "title": "CanvasDriver (fastgeo/canvas)",
              "kind": "class",
              "subpath": "fastgeo/canvas",
              "summary": "Biểu tượng class thuộc nhóm graphics-render, export từ \"fastgeo/canvas\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/canvas) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/canvas",
                  "purpose": "Subpath export ./canvas"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CanvasDriver } from 'fastgeo/canvas';",
                "parameters": []
              },
              "exampleCode": "import { createCircle } from 'fastgeo';\nimport { CanvasDriver } from 'fastgeo/canvas';\n\nconst ops = [];\nconst mockCtx = {\n  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic',\n  save() {}, restore() {}, setTransform() {}, clearRect() {},\n  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},\n  arc() { ops.push('arc'); }, rect() {}, clip() {},\n  fill() {}, stroke() { ops.push('stroke'); },\n  fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},\n};\nconst driver = new CanvasDriver({ theme: 'sgk-vietnam' });\nconst summary = driver.render([createCircle('C', [0, 0], 2)], mockCtx);\nreturn { drawnOps: ops.length, primitivesDrawn: summary.primitivesDrawn };"
            },
            {
              "id": "fastgeo-rendercanvas",
              "groupId": "fastgeo-graphics-render",
              "name": "renderCanvas",
              "title": "renderCanvas (fastgeo/canvas)",
              "kind": "function",
              "subpath": "fastgeo/canvas",
              "summary": "Biểu tượng function thuộc nhóm graphics-render, export từ \"fastgeo/canvas\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/canvas) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/canvas",
                  "purpose": "Subpath export ./canvas"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { renderCanvas } from 'fastgeo/canvas';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle } from 'fastgeo';\nimport { renderCanvas } from 'fastgeo/canvas';\n\nconst calls = [];\nconst mockCtx = {\n  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic',\n  save() {}, restore() {}, setTransform() {}, clearRect() {},\n  beginPath() {}, closePath() {}, moveTo() { calls.push('moveTo'); }, lineTo() { calls.push('lineTo'); },\n  arc() {}, rect() {}, clip() {},\n  fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},\n};\nconst summary = renderCanvas([createTriangle('T', [0, 0], [4, 0], [2, 3])], mockCtx, { dpr: 1 });\nreturn { moveAndLineCalls: calls.length, primitivesDrawn: summary.primitivesDrawn };"
            },
            {
              "id": "fastgeo-rendersvg",
              "groupId": "fastgeo-graphics-render",
              "name": "renderSvg",
              "title": "renderSvg (fastgeo/svg)",
              "kind": "function",
              "subpath": "fastgeo/svg",
              "summary": "Biểu tượng function thuộc nhóm graphics-render, export từ \"fastgeo/svg\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/svg) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/svg",
                  "purpose": "Subpath export ./svg"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { renderSvg } from 'fastgeo/svg';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [4, 0], [1, 3]);\nconst svg = renderSvg([tri], { theme: 'sgk-vietnam' });\nreturn { length: svg.length, hasPathOrPoly: svg.includes('<path') || svg.includes('<polygon') };"
            },
            {
              "id": "fastgeo-svgdriver",
              "groupId": "fastgeo-graphics-render",
              "name": "SvgDriver",
              "title": "SvgDriver (fastgeo/svg)",
              "kind": "class",
              "subpath": "fastgeo/svg",
              "summary": "Biểu tượng class thuộc nhóm graphics-render, export từ \"fastgeo/svg\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/svg) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/svg",
                  "purpose": "Subpath export ./svg"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SvgDriver } from 'fastgeo/svg';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createTriangle } from 'fastgeo';\nimport { buildScene } from 'fastgeo/ir';\nimport { SvgDriver } from 'fastgeo/svg';\n\nconst driver = new SvgDriver({ theme: 'sgk-vietnam', includeBackground: true });\nconst scene = buildScene([createTriangle('T', [0, 0], [5, 0], [2, 3]), createCircle('C', [2.5, 1], 1.5)]);\nconst svg = driver.renderToString(scene);\nreturn { length: svg.length, startsWithSvg: svg.startsWith('<svg') };"
            }
          ]
        },
        {
          "id": "fastgeo-graphics-tables-exports",
          "name": "5c. Bảng biểu, Đề thi, Tuần tự hóa & Xuất dữ liệu",
          "description": "Bảng biến thiên, bảng ma trận/độ bậc, sinh đề thi, serialize/deserialize JSON và xuất tọa độ/CSV.",
          "items": [
            {
              "id": "fastgeo-buildlegend",
              "groupId": "fastgeo-graphics-tables-exports",
              "name": "buildLegend",
              "title": "buildLegend (fastgeo/serialization)",
              "kind": "function",
              "subpath": "fastgeo/serialization",
              "summary": "Biểu tượng function thuộc nhóm graphics-tables-exports, export từ \"fastgeo/serialization\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/serialization) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/serialization",
                  "purpose": "Subpath export ./serialization"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { buildLegend } from 'fastgeo/serialization';",
                "parameters": []
              },
              "exampleCode": "import { buildLegend } from 'fastgeo/serialization';\n\nconst legend = buildLegend([\n  { label: 'Median', color: '#2563eb' },\n  { label: 'Altitude', color: '#dc2626', dash: [4, 2] },\n], { title: 'Triangle Lines' });\nreturn { title: legend.title, itemCount: legend.items.length };"
            },
            {
              "id": "fastgeo-decodejson",
              "groupId": "fastgeo-graphics-tables-exports",
              "name": "decodeJson",
              "title": "decodeJson (fastgeo/serialization)",
              "kind": "function",
              "subpath": "fastgeo/serialization",
              "summary": "Biểu tượng function thuộc nhóm graphics-tables-exports, export từ \"fastgeo/serialization\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/serialization) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/serialization",
                  "purpose": "Subpath export ./serialization"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { decodeJson } from 'fastgeo/serialization';",
                "parameters": []
              },
              "exampleCode": "import { createCircle } from 'fastgeo';\nimport { decodeJson, encodeJson } from 'fastgeo/serialization';\n\nconst c = createCircle('C', [1, 2], 5);\nconst restored = decodeJson(encodeJson(c));\nreturn { id: restored.id, kind: restored.kind, radius: restored.radius };"
            },
            {
              "id": "fastgeo-encodejson",
              "groupId": "fastgeo-graphics-tables-exports",
              "name": "encodeJson",
              "title": "encodeJson (fastgeo/serialization)",
              "kind": "function",
              "subpath": "fastgeo/serialization",
              "summary": "Biểu tượng function thuộc nhóm graphics-tables-exports, export từ \"fastgeo/serialization\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/serialization) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/serialization",
                  "purpose": "Subpath export ./serialization"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { encodeJson } from 'fastgeo/serialization';",
                "parameters": []
              },
              "exampleCode": "import { createPoint } from 'fastgeo';\nimport { encodeJson } from 'fastgeo/serialization';\n\nconst P = createPoint('P', 3, 4);\nconst json = encodeJson(P);\nreturn { length: json.length, preview: json.slice(0, 60) };"
            },
            {
              "id": "fastgeo-exportdelimited",
              "groupId": "fastgeo-graphics-tables-exports",
              "name": "exportDelimited",
              "title": "exportDelimited (fastgeo/serialization)",
              "kind": "function",
              "subpath": "fastgeo/serialization",
              "summary": "Biểu tượng function thuộc nhóm graphics-tables-exports, export từ \"fastgeo/serialization\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/serialization) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/serialization",
                  "purpose": "Subpath export ./serialization"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { exportDelimited } from 'fastgeo/serialization';",
                "parameters": []
              },
              "exampleCode": "import { exportDelimited } from 'fastgeo/serialization';\n\nconst csv = exportDelimited([\n  { vertex: 'A', x: 0, y: 0 },\n  { vertex: 'B', x: 4, y: 3 },\n], { delimiter: ',' });\nreturn { lines: csv.split('\\n').length, csv };"
            },
            {
              "id": "fastgeo-exporttable",
              "groupId": "fastgeo-graphics-tables-exports",
              "name": "exportTable",
              "title": "exportTable (fastgeo/serialization)",
              "kind": "function",
              "subpath": "fastgeo/serialization",
              "summary": "Biểu tượng function thuộc nhóm graphics-tables-exports, export từ \"fastgeo/serialization\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/serialization) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/serialization",
                  "purpose": "Subpath export ./serialization"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { exportTable } from 'fastgeo/serialization';",
                "parameters": []
              },
              "exampleCode": "import { exportTable } from 'fastgeo/serialization';\n\nconst table = exportTable([\n  { shape: 'Triangle', area: 6, perimeter: 12 },\n  { shape: 'Circle', area: 12.57, perimeter: 12.57 },\n]);\nreturn { headers: table.headers, rowCount: table.rows.length };"
            },
            {
              "id": "fastgeo-renderlegend",
              "groupId": "fastgeo-graphics-tables-exports",
              "name": "renderLegend",
              "title": "renderLegend (fastgeo/serialization)",
              "kind": "function",
              "subpath": "fastgeo/serialization",
              "summary": "Biểu tượng function thuộc nhóm graphics-tables-exports, export từ \"fastgeo/serialization\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/serialization) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/serialization",
                  "purpose": "Subpath export ./serialization"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { renderLegend } from 'fastgeo/serialization';",
                "parameters": []
              },
              "exampleCode": "import { buildLegend, renderLegend } from 'fastgeo/serialization';\n\nconst legend = buildLegend([\n  { label: 'Circumcircle', color: '#059669' },\n  { label: 'Euler Line', color: '#7c3aed' },\n]);\nconst md = renderLegend(legend, 'markdown');\nconst svg = renderLegend(legend, 'svg');\nreturn { markdown: md, hasSvg: svg.includes('<svg') };"
            }
          ]
        }
      ]
    },
    {
      "id": "fastgeo-pillar-errors",
      "scope": "public",
      "name": "6. Lỗi, Kiểm định & Chẩn đoán",
      "description": "Lớp lỗi chuẩn hóa, mã lỗi, kiểm định dữ liệu, chẩn đoán và định dạng.",
      "groups": [
        {
          "id": "fastgeo-errors-serialization",
          "name": "6. Lỗi, Kiểm định & Chẩn đoán",
          "description": "Lớp lỗi chuẩn hóa, mã lỗi, kiểm định dữ liệu, chẩn đoán và định dạng.",
          "items": [
            {
              "id": "fastgeo-errorcode",
              "groupId": "fastgeo-errors-serialization",
              "name": "ErrorCode",
              "title": "ErrorCode (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm errors-serialization, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ErrorCode } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ErrorCode } from 'fastgeo/types';\n\nreturn { exported: typeof ErrorCode, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-errordetails",
              "groupId": "fastgeo-errors-serialization",
              "name": "ErrorDetails",
              "title": "ErrorDetails (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm errors-serialization, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ErrorDetails } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ErrorDetails } from 'fastgeo/types';\n\nreturn { exported: typeof ErrorDetails, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-fastgeo-error-codes",
              "groupId": "fastgeo-errors-serialization",
              "name": "FASTGEO_ERROR_CODES",
              "title": "FASTGEO_ERROR_CODES (fastgeo/errors)",
              "kind": "const",
              "subpath": "fastgeo/errors",
              "summary": "Biểu tượng const thuộc nhóm errors-serialization, export từ \"fastgeo/errors\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/errors) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/errors",
                  "purpose": "Subpath export ./errors"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { FASTGEO_ERROR_CODES } from 'fastgeo/errors';",
                "parameters": []
              },
              "exampleCode": "import { FASTGEO_ERROR_CODES } from 'fastgeo/errors';\n\nreturn { codes: Object.values(FASTGEO_ERROR_CODES), count: Object.keys(FASTGEO_ERROR_CODES).length };"
            },
            {
              "id": "fastgeo-fastgeoerror",
              "groupId": "fastgeo-errors-serialization",
              "name": "FastGeoError",
              "title": "FastGeoError (fastgeo/errors)",
              "kind": "class",
              "subpath": "fastgeo/errors",
              "summary": "Biểu tượng class thuộc nhóm errors-serialization, export từ \"fastgeo/errors\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/errors) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/errors",
                  "purpose": "Subpath export ./errors"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { FastGeoError } from 'fastgeo/errors';",
                "parameters": []
              },
              "exampleCode": "import { FASTGEO_ERROR_CODES, FastGeoError } from 'fastgeo/errors';\n\nconst err = new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, 'createCircle', 'Radius must be positive.');\nreturn { name: err.name, code: err.code, message: err.message };"
            },
            {
              "id": "fastgeo-formatgeo",
              "groupId": "fastgeo-errors-serialization",
              "name": "formatGeo",
              "title": "Định dạng thực thể và giá trị số theo dec, frac, surd (căn thức) hoặc raw",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Chuyển GeoEntity, MathValue hoặc số thực sang chuỗi toán học gọn với phân số liên phân (frac) và căn bậc hai/bội số π (surd).",
              "definition": "Hỗ trợ parenthesized: true để bọc dấu ngoặc an toàn khi ghép vào công thức đại số.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "formatGeo(entityOrValue: GeoEntity | MathValue | number, options?: FormatGeoOptions): string",
                "parameters": []
              },
              "exampleCode": "import { createPoint, formatGeo } from 'fastgeo';\n\nreturn {\n  frac: formatGeo(-0.75, { format: 'frac', parenthesized: true }),\n  surdRoot: formatGeo(2 * Math.sqrt(3), { format: 'surd' }),\n  surdPi: formatGeo((3 * Math.PI) / 4, { format: 'surd' }),\n  pointSurd: formatGeo(createPoint('Q', 0.5, -Math.SQRT2), { format: 'surd' }),\n};"
            },
            {
              "id": "fastgeo-isfastgeoerror",
              "groupId": "fastgeo-errors-serialization",
              "name": "isFastGeoError",
              "title": "isFastGeoError (fastgeo/errors)",
              "kind": "function",
              "subpath": "fastgeo/errors",
              "summary": "Biểu tượng function thuộc nhóm errors-serialization, export từ \"fastgeo/errors\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/errors) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/errors",
                  "purpose": "Subpath export ./errors"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { isFastGeoError } from 'fastgeo/errors';",
                "parameters": []
              },
              "exampleCode": "import { FASTGEO_ERROR_CODES, FastGeoError, isFastGeoError } from 'fastgeo/errors';\n\nconst err = new FastGeoError(FASTGEO_ERROR_CODES.NOT_FOUND, 'getTheme', 'Missing theme');\nreturn { isFgErr: isFastGeoError(err), isPlainErr: isFastGeoError(new Error('x')) };"
            },
            {
              "id": "fastgeo-isfastgeoerrorcode",
              "groupId": "fastgeo-errors-serialization",
              "name": "isFastGeoErrorCode",
              "title": "isFastGeoErrorCode (fastgeo/errors)",
              "kind": "function",
              "subpath": "fastgeo/errors",
              "summary": "Biểu tượng function thuộc nhóm errors-serialization, export từ \"fastgeo/errors\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/errors) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/errors",
                  "purpose": "Subpath export ./errors"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { isFastGeoErrorCode } from 'fastgeo/errors';",
                "parameters": []
              },
              "exampleCode": "import { isFastGeoErrorCode } from 'fastgeo/errors';\n\nreturn { valid: isFastGeoErrorCode('INVALID_INPUT'), invalid: isFastGeoErrorCode('UNKNOWN_CODE') };"
            }
          ]
        }
      ]
    },
    {
      "id": "fastgeo-pillar-types",
      "scope": "public",
      "name": "7. Hợp đồng TypeScript",
      "description": "Kiểu Options đầu vào, Models/Results đầu ra và hợp đồng SceneIR/Theme.",
      "groups": [
        {
          "id": "fastgeo-types-options",
          "name": "7a. Tham số đầu vào, Tùy chọn & Cấu hình",
          "description": "Các kiểu Options, Input, Config, Spec, Params, Policy và Rule truyền vào hàm.",
          "items": [
            {
              "id": "fastgeo-abortsignallike",
              "groupId": "fastgeo-types-options",
              "name": "AbortSignalLike",
              "title": "AbortSignalLike (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { AbortSignalLike } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { AbortSignalLike } from 'fastgeo/types';\n\nreturn { exported: typeof AbortSignalLike, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-apolloniuscontactmode",
              "groupId": "fastgeo-types-options",
              "name": "ApolloniusContactMode",
              "title": "ApolloniusContactMode (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ApolloniusContactMode } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ApolloniusContactMode } from 'fastgeo/types';\n\nreturn { exported: typeof ApolloniusContactMode, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-areaoptions",
              "groupId": "fastgeo-types-options",
              "name": "AreaOptions",
              "title": "AreaOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { AreaOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { AreaOptions } from 'fastgeo/types';\n\nreturn { exported: typeof AreaOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-assertrelationoptions",
              "groupId": "fastgeo-types-options",
              "name": "AssertRelationOptions",
              "title": "AssertRelationOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { AssertRelationOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { AssertRelationOptions } from 'fastgeo/types';\n\nreturn { exported: typeof AssertRelationOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-canvasrenderoptions",
              "groupId": "fastgeo-types-options",
              "name": "CanvasRenderOptions",
              "title": "CanvasRenderOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CanvasRenderOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CanvasRenderOptions } from 'fastgeo/types';\n\nreturn { exported: typeof CanvasRenderOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-checkvalueoptions",
              "groupId": "fastgeo-types-options",
              "name": "CheckValueOptions",
              "title": "CheckValueOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CheckValueOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CheckValueOptions } from 'fastgeo/types';\n\nreturn { exported: typeof CheckValueOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-computeangleoptions",
              "groupId": "fastgeo-types-options",
              "name": "ComputeAngleOptions",
              "title": "ComputeAngleOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ComputeAngleOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ComputeAngleOptions } from 'fastgeo/types';\n\nreturn { exported: typeof ComputeAngleOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-contextoptions",
              "groupId": "fastgeo-types-options",
              "name": "ContextOptions",
              "title": "ContextOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ContextOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ContextOptions } from 'fastgeo/types';\n\nreturn { exported: typeof ContextOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-contextsettings",
              "groupId": "fastgeo-types-options",
              "name": "ContextSettings",
              "title": "ContextSettings (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ContextSettings } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ContextSettings } from 'fastgeo/types';\n\nreturn { exported: typeof ContextSettings, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-delimitedoptions",
              "groupId": "fastgeo-types-options",
              "name": "DelimitedOptions",
              "title": "DelimitedOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { DelimitedOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { DelimitedOptions } from 'fastgeo/types';\n\nreturn { exported: typeof DelimitedOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-geosolvespec",
              "groupId": "fastgeo-types-options",
              "name": "GeoSolveSpec",
              "title": "GeoSolveSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { GeoSolveSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { GeoSolveSpec } from 'fastgeo/types';\n\nreturn { exported: typeof GeoSolveSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-getvalueoptions",
              "groupId": "fastgeo-types-options",
              "name": "GetValueOptions",
              "title": "GetValueOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { GetValueOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { GetValueOptions } from 'fastgeo/types';\n\nreturn { exported: typeof GetValueOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-globalsetupoptions",
              "groupId": "fastgeo-types-options",
              "name": "GlobalSetupOptions",
              "title": "GlobalSetupOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { GlobalSetupOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { GlobalSetupOptions } from 'fastgeo/types';\n\nreturn { exported: typeof GlobalSetupOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-insideoptions",
              "groupId": "fastgeo-types-options",
              "name": "InsideOptions",
              "title": "InsideOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { InsideOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { InsideOptions } from 'fastgeo/types';\n\nreturn { exported: typeof InsideOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-inversionspec",
              "groupId": "fastgeo-types-options",
              "name": "InversionSpec",
              "title": "InversionSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { InversionSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { InversionSpec } from 'fastgeo/types';\n\nreturn { exported: typeof InversionSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-legendspec",
              "groupId": "fastgeo-types-options",
              "name": "LegendSpec",
              "title": "LegendSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LegendSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LegendSpec } from 'fastgeo/types';\n\nreturn { exported: typeof LegendSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-lineplaneextremaoptions",
              "groupId": "fastgeo-types-options",
              "name": "LinePlaneExtremaOptions",
              "title": "LinePlaneExtremaOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LinePlaneExtremaOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LinePlaneExtremaOptions } from 'fastgeo/types';\n\nreturn { exported: typeof LinePlaneExtremaOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-optimizeoptions",
              "groupId": "fastgeo-types-options",
              "name": "OptimizeOptions",
              "title": "OptimizeOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { OptimizeOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { OptimizeOptions } from 'fastgeo/types';\n\nreturn { exported: typeof OptimizeOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-projector3doptions",
              "groupId": "fastgeo-types-options",
              "name": "Projector3DOptions",
              "title": "Projector3DOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Projector3DOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Projector3DOptions } from 'fastgeo/types';\n\nreturn { exported: typeof Projector3DOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-randompointmode",
              "groupId": "fastgeo-types-options",
              "name": "RandomPointMode",
              "title": "RandomPointMode (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RandomPointMode } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RandomPointMode } from 'fastgeo/types';\n\nreturn { exported: typeof RandomPointMode, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-randompointsspec",
              "groupId": "fastgeo-types-options",
              "name": "RandomPointsSpec",
              "title": "RandomPointsSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RandomPointsSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RandomPointsSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RandomPointsSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-realizecirclespec",
              "groupId": "fastgeo-types-options",
              "name": "RealizeCircleSpec",
              "title": "RealizeCircleSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RealizeCircleSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RealizeCircleSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RealizeCircleSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-realizepointspec",
              "groupId": "fastgeo-types-options",
              "name": "RealizePointSpec",
              "title": "RealizePointSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RealizePointSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RealizePointSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RealizePointSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-realizeregularpolygonspec",
              "groupId": "fastgeo-types-options",
              "name": "RealizeRegularPolygonSpec",
              "title": "RealizeRegularPolygonSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RealizeRegularPolygonSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RealizeRegularPolygonSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RealizeRegularPolygonSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-realizespec",
              "groupId": "fastgeo-types-options",
              "name": "RealizeSpec",
              "title": "RealizeSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RealizeSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RealizeSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RealizeSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-realizespherespec",
              "groupId": "fastgeo-types-options",
              "name": "RealizeSphereSpec",
              "title": "RealizeSphereSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RealizeSphereSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RealizeSphereSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RealizeSphereSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-realizetrianglespec",
              "groupId": "fastgeo-types-options",
              "name": "RealizeTriangleSpec",
              "title": "RealizeTriangleSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RealizeTriangleSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RealizeTriangleSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RealizeTriangleSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-regularpolygonspec",
              "groupId": "fastgeo-types-options",
              "name": "RegularPolygonSpec",
              "title": "RegularPolygonSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RegularPolygonSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RegularPolygonSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RegularPolygonSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-righttriangleinput",
              "groupId": "fastgeo-types-options",
              "name": "RightTriangleInput",
              "title": "RightTriangleInput (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RightTriangleInput } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RightTriangleInput } from 'fastgeo/types';\n\nreturn { exported: typeof RightTriangleInput, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-rotateaxisspec",
              "groupId": "fastgeo-types-options",
              "name": "RotateAxisSpec",
              "title": "RotateAxisSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RotateAxisSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RotateAxisSpec } from 'fastgeo/types';\n\nreturn { exported: typeof RotateAxisSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-rotateoptions",
              "groupId": "fastgeo-types-options",
              "name": "RotateOptions",
              "title": "RotateOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RotateOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RotateOptions } from 'fastgeo/types';\n\nreturn { exported: typeof RotateOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-sceneoptions",
              "groupId": "fastgeo-types-options",
              "name": "SceneOptions",
              "title": "SceneOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SceneOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SceneOptions } from 'fastgeo/types';\n\nreturn { exported: typeof SceneOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-scopeoptions",
              "groupId": "fastgeo-types-options",
              "name": "ScopeOptions",
              "title": "ScopeOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ScopeOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ScopeOptions } from 'fastgeo/types';\n\nreturn { exported: typeof ScopeOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-segmentratiomode",
              "groupId": "fastgeo-types-options",
              "name": "SegmentRatioMode",
              "title": "SegmentRatioMode (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SegmentRatioMode } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SegmentRatioMode } from 'fastgeo/types';\n\nreturn { exported: typeof SegmentRatioMode, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-segmentratiooptions",
              "groupId": "fastgeo-types-options",
              "name": "SegmentRatioOptions",
              "title": "SegmentRatioOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SegmentRatioOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SegmentRatioOptions } from 'fastgeo/types';\n\nreturn { exported: typeof SegmentRatioOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-solidspec",
              "groupId": "fastgeo-types-options",
              "name": "SolidSpec",
              "title": "SolidSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SolidSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SolidSpec } from 'fastgeo/types';\n\nreturn { exported: typeof SolidSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-specialquadrilateralspec",
              "groupId": "fastgeo-types-options",
              "name": "SpecialQuadrilateralSpec",
              "title": "SpecialQuadrilateralSpec (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SpecialQuadrilateralSpec } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SpecialQuadrilateralSpec } from 'fastgeo/types';\n\nreturn { exported: typeof SpecialQuadrilateralSpec, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-svgrenderoptions",
              "groupId": "fastgeo-types-options",
              "name": "SvgRenderOptions",
              "title": "SvgRenderOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SvgRenderOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SvgRenderOptions } from 'fastgeo/types';\n\nreturn { exported: typeof SvgRenderOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-tableoptions",
              "groupId": "fastgeo-types-options",
              "name": "TableOptions",
              "title": "TableOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TableOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TableOptions } from 'fastgeo/types';\n\nreturn { exported: typeof TableOptions, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-vectorinput",
              "groupId": "fastgeo-types-options",
              "name": "VectorInput",
              "title": "VectorInput (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { VectorInput } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { VectorInput } from 'fastgeo/types';\n\nreturn { exported: typeof VectorInput, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-viewportoptions",
              "groupId": "fastgeo-types-options",
              "name": "ViewportOptions",
              "title": "ViewportOptions (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-options, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ViewportOptions } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ViewportOptions } from 'fastgeo/types';\n\nreturn { exported: typeof ViewportOptions, from: 'fastgeo/types' };"
            }
          ]
        },
        {
          "id": "fastgeo-types-models-results",
          "name": "7b. Mô hình Lõi, Kết quả & Payload",
          "description": "Thực thể dữ liệu/toán học lõi, kiểu Result, Payload, Summary, Report và Cache.",
          "items": [
            {
              "id": "fastgeo-arcentity",
              "groupId": "fastgeo-types-models-results",
              "name": "ArcEntity",
              "title": "ArcEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ArcEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ArcEntity } from 'fastgeo/types';\n\nreturn { exported: typeof ArcEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-assertresult",
              "groupId": "fastgeo-types-models-results",
              "name": "AssertResult",
              "title": "AssertResult (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { AssertResult } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { AssertResult } from 'fastgeo/types';\n\nreturn { exported: typeof AssertResult, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-baseentity",
              "groupId": "fastgeo-types-models-results",
              "name": "BaseEntity",
              "title": "BaseEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { BaseEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { BaseEntity } from 'fastgeo/types';\n\nreturn { exported: typeof BaseEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-bigrat",
              "groupId": "fastgeo-types-models-results",
              "name": "BigRat",
              "title": "BigRat (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { BigRat } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { BigRat } from 'fastgeo/types';\n\nreturn { exported: typeof BigRat, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-bitangentbranch",
              "groupId": "fastgeo-types-models-results",
              "name": "BitangentBranch",
              "title": "BitangentBranch (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { BitangentBranch } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { BitangentBranch } from 'fastgeo/types';\n\nreturn { exported: typeof BitangentBranch, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-bounds",
              "groupId": "fastgeo-types-models-results",
              "name": "Bounds",
              "title": "Bounds (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Bounds } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Bounds } from 'fastgeo/types';\n\nreturn { exported: typeof Bounds, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-circleentity",
              "groupId": "fastgeo-types-models-results",
              "name": "CircleEntity",
              "title": "CircleEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CircleEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CircleEntity } from 'fastgeo/types';\n\nreturn { exported: typeof CircleEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-circleprimitive",
              "groupId": "fastgeo-types-models-results",
              "name": "CirclePrimitive",
              "title": "CirclePrimitive (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CirclePrimitive } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CirclePrimitive } from 'fastgeo/types';\n\nreturn { exported: typeof CirclePrimitive, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-configureglobalfn",
              "groupId": "fastgeo-types-models-results",
              "name": "ConfigureGlobalFn",
              "title": "ConfigureGlobalFn (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ConfigureGlobalFn } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ConfigureGlobalFn } from 'fastgeo/types';\n\nreturn { exported: typeof ConfigureGlobalFn, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-conicentity",
              "groupId": "fastgeo-types-models-results",
              "name": "ConicEntity",
              "title": "ConicEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ConicEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ConicEntity } from 'fastgeo/types';\n\nreturn { exported: typeof ConicEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-conictype",
              "groupId": "fastgeo-types-models-results",
              "name": "ConicType",
              "title": "ConicType (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ConicType } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ConicType } from 'fastgeo/types';\n\nreturn { exported: typeof ConicType, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-conjugatekind",
              "groupId": "fastgeo-types-models-results",
              "name": "ConjugateKind",
              "title": "ConjugateKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ConjugateKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ConjugateKind } from 'fastgeo/types';\n\nreturn { exported: typeof ConjugateKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-contextstore",
              "groupId": "fastgeo-types-models-results",
              "name": "ContextStore",
              "title": "ContextStore (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ContextStore } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ContextStore } from 'fastgeo/types';\n\nreturn { exported: typeof ContextStore, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-coordinatesystemkind",
              "groupId": "fastgeo-types-models-results",
              "name": "CoordinateSystemKind",
              "title": "CoordinateSystemKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CoordinateSystemKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CoordinateSystemKind } from 'fastgeo/types';\n\nreturn { exported: typeof CoordinateSystemKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-coreentitykind",
              "groupId": "fastgeo-types-models-results",
              "name": "CoreEntityKind",
              "title": "CoreEntityKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CoreEntityKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CoreEntityKind } from 'fastgeo/types';\n\nreturn { exported: typeof CoreEntityKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-distanceextremaresult",
              "groupId": "fastgeo-types-models-results",
              "name": "DistanceExtremaResult",
              "title": "DistanceExtremaResult (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { DistanceExtremaResult } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { DistanceExtremaResult } from 'fastgeo/types';\n\nreturn { exported: typeof DistanceExtremaResult, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-exprscopevalue",
              "groupId": "fastgeo-types-models-results",
              "name": "ExprScopeValue",
              "title": "ExprScopeValue (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ExprScopeValue } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ExprScopeValue } from 'fastgeo/types';\n\nreturn { exported: typeof ExprScopeValue, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-geoentity",
              "groupId": "fastgeo-types-models-results",
              "name": "GeoEntity",
              "title": "GeoEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { GeoEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { GeoEntity } from 'fastgeo/types';\n\nreturn { exported: typeof GeoEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-geoentitykind",
              "groupId": "fastgeo-types-models-results",
              "name": "GeoEntityKind",
              "title": "GeoEntityKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { GeoEntityKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { GeoEntityKind } from 'fastgeo/types';\n\nreturn { exported: typeof GeoEntityKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-hittestresult",
              "groupId": "fastgeo-types-models-results",
              "name": "HitTestResult",
              "title": "HitTestResult (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { HitTestResult } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { HitTestResult } from 'fastgeo/types';\n\nreturn { exported: typeof HitTestResult, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-identifier",
              "groupId": "fastgeo-types-models-results",
              "name": "Identifier",
              "title": "Identifier (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Identifier } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Identifier } from 'fastgeo/types';\n\nreturn { exported: typeof Identifier, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-intersectiondomain",
              "groupId": "fastgeo-types-models-results",
              "name": "IntersectionDomain",
              "title": "IntersectionDomain (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { IntersectionDomain } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { IntersectionDomain } from 'fastgeo/types';\n\nreturn { exported: typeof IntersectionDomain, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-intersectionselector",
              "groupId": "fastgeo-types-models-results",
              "name": "IntersectionSelector",
              "title": "IntersectionSelector (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { IntersectionSelector } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { IntersectionSelector } from 'fastgeo/types';\n\nreturn { exported: typeof IntersectionSelector, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-legenditem",
              "groupId": "fastgeo-types-models-results",
              "name": "LegendItem",
              "title": "LegendItem (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LegendItem } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LegendItem } from 'fastgeo/types';\n\nreturn { exported: typeof LegendItem, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-lineentity",
              "groupId": "fastgeo-types-models-results",
              "name": "LineEntity",
              "title": "LineEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LineEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LineEntity } from 'fastgeo/types';\n\nreturn { exported: typeof LineEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-lineplaneextremaobjective",
              "groupId": "fastgeo-types-models-results",
              "name": "LinePlaneExtremaObjective",
              "title": "LinePlaneExtremaObjective (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LinePlaneExtremaObjective } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LinePlaneExtremaObjective } from 'fastgeo/types';\n\nreturn { exported: typeof LinePlaneExtremaObjective, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-lineplaneextremaresult",
              "groupId": "fastgeo-types-models-results",
              "name": "LinePlaneExtremaResult",
              "title": "LinePlaneExtremaResult (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LinePlaneExtremaResult } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LinePlaneExtremaResult } from 'fastgeo/types';\n\nreturn { exported: typeof LinePlaneExtremaResult, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-lineprimitive",
              "groupId": "fastgeo-types-models-results",
              "name": "LinePrimitive",
              "title": "LinePrimitive (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LinePrimitive } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LinePrimitive } from 'fastgeo/types';\n\nreturn { exported: typeof LinePrimitive, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-mathvalue",
              "groupId": "fastgeo-types-models-results",
              "name": "MathValue",
              "title": "MathValue (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { MathValue } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { MathValue } from 'fastgeo/types';\n\nreturn { exported: typeof MathValue, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-payload",
              "groupId": "fastgeo-types-models-results",
              "name": "Payload",
              "title": "Payload (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Payload } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Payload } from 'fastgeo/types';\n\nreturn { exported: typeof Payload, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-planeentity",
              "groupId": "fastgeo-types-models-results",
              "name": "PlaneEntity",
              "title": "PlaneEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { PlaneEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { PlaneEntity } from 'fastgeo/types';\n\nreturn { exported: typeof PlaneEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-point2d",
              "groupId": "fastgeo-types-models-results",
              "name": "Point2D",
              "title": "Point2D (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Point2D } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Point2D } from 'fastgeo/types';\n\nreturn { exported: typeof Point2D, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-point3d",
              "groupId": "fastgeo-types-models-results",
              "name": "Point3D",
              "title": "Point3D (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Point3D } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Point3D } from 'fastgeo/types';\n\nreturn { exported: typeof Point3D, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-pointentity",
              "groupId": "fastgeo-types-models-results",
              "name": "PointEntity",
              "title": "PointEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { PointEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { PointEntity } from 'fastgeo/types';\n\nreturn { exported: typeof PointEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-polylineprimitive",
              "groupId": "fastgeo-types-models-results",
              "name": "PolylinePrimitive",
              "title": "PolylinePrimitive (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { PolylinePrimitive } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { PolylinePrimitive } from 'fastgeo/types';\n\nreturn { exported: typeof PolylinePrimitive, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-quadrilateralmetrics",
              "groupId": "fastgeo-types-models-results",
              "name": "QuadrilateralMetrics",
              "title": "QuadrilateralMetrics (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { QuadrilateralMetrics } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { QuadrilateralMetrics } from 'fastgeo/types';\n\nreturn { exported: typeof QuadrilateralMetrics, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-rectprimitive",
              "groupId": "fastgeo-types-models-results",
              "name": "RectPrimitive",
              "title": "RectPrimitive (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RectPrimitive } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RectPrimitive } from 'fastgeo/types';\n\nreturn { exported: typeof RectPrimitive, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-regularpolygonmetrics",
              "groupId": "fastgeo-types-models-results",
              "name": "RegularPolygonMetrics",
              "title": "RegularPolygonMetrics (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RegularPolygonMetrics } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RegularPolygonMetrics } from 'fastgeo/types';\n\nreturn { exported: typeof RegularPolygonMetrics, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-relationkind",
              "groupId": "fastgeo-types-models-results",
              "name": "RelationKind",
              "title": "RelationKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RelationKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RelationKind } from 'fastgeo/types';\n\nreturn { exported: typeof RelationKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-righttrianglemetrics",
              "groupId": "fastgeo-types-models-results",
              "name": "RightTriangleMetrics",
              "title": "RightTriangleMetrics (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { RightTriangleMetrics } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { RightTriangleMetrics } from 'fastgeo/types';\n\nreturn { exported: typeof RightTriangleMetrics, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-sectorentity",
              "groupId": "fastgeo-types-models-results",
              "name": "SectorEntity",
              "title": "SectorEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SectorEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SectorEntity } from 'fastgeo/types';\n\nreturn { exported: typeof SectorEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-sectorkind",
              "groupId": "fastgeo-types-models-results",
              "name": "SectorKind",
              "title": "SectorKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SectorKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SectorKind } from 'fastgeo/types';\n\nreturn { exported: typeof SectorKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-similaritycenterkind",
              "groupId": "fastgeo-types-models-results",
              "name": "SimilarityCenterKind",
              "title": "SimilarityCenterKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SimilarityCenterKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SimilarityCenterKind } from 'fastgeo/types';\n\nreturn { exported: typeof SimilarityCenterKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-solidkind",
              "groupId": "fastgeo-types-models-results",
              "name": "SolidKind",
              "title": "SolidKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SolidKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SolidKind } from 'fastgeo/types';\n\nreturn { exported: typeof SolidKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-solidmetrics",
              "groupId": "fastgeo-types-models-results",
              "name": "SolidMetrics",
              "title": "SolidMetrics (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SolidMetrics } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SolidMetrics } from 'fastgeo/types';\n\nreturn { exported: typeof SolidMetrics, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-specialcirclekind",
              "groupId": "fastgeo-types-models-results",
              "name": "SpecialCircleKind",
              "title": "SpecialCircleKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SpecialCircleKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SpecialCircleKind } from 'fastgeo/types';\n\nreturn { exported: typeof SpecialCircleKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-specialquadrilateralkind",
              "groupId": "fastgeo-types-models-results",
              "name": "SpecialQuadrilateralKind",
              "title": "SpecialQuadrilateralKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SpecialQuadrilateralKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SpecialQuadrilateralKind } from 'fastgeo/types';\n\nreturn { exported: typeof SpecialQuadrilateralKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-sphereentity",
              "groupId": "fastgeo-types-models-results",
              "name": "SphereEntity",
              "title": "SphereEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SphereEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SphereEntity } from 'fastgeo/types';\n\nreturn { exported: typeof SphereEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-table",
              "groupId": "fastgeo-types-models-results",
              "name": "Table",
              "title": "Table (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Table } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Table } from 'fastgeo/types';\n\nreturn { exported: typeof Table, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-tangentcircleproblemkind",
              "groupId": "fastgeo-types-models-results",
              "name": "TangentCircleProblemKind",
              "title": "TangentCircleProblemKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TangentCircleProblemKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TangentCircleProblemKind } from 'fastgeo/types';\n\nreturn { exported: typeof TangentCircleProblemKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-textprimitive",
              "groupId": "fastgeo-types-models-results",
              "name": "TextPrimitive",
              "title": "TextPrimitive (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TextPrimitive } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TextPrimitive } from 'fastgeo/types';\n\nreturn { exported: typeof TextPrimitive, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-theoremlinekind",
              "groupId": "fastgeo-types-models-results",
              "name": "TheoremLineKind",
              "title": "TheoremLineKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TheoremLineKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TheoremLineKind } from 'fastgeo/types';\n\nreturn { exported: typeof TheoremLineKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-tickset",
              "groupId": "fastgeo-types-models-results",
              "name": "TickSet",
              "title": "TickSet (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TickSet } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TickSet } from 'fastgeo/types';\n\nreturn { exported: typeof TickSet, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-touchpointcirclekind",
              "groupId": "fastgeo-types-models-results",
              "name": "TouchpointCircleKind",
              "title": "TouchpointCircleKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TouchpointCircleKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TouchpointCircleKind } from 'fastgeo/types';\n\nreturn { exported: typeof TouchpointCircleKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-trianglecenterkind",
              "groupId": "fastgeo-types-models-results",
              "name": "TriangleCenterKind",
              "title": "TriangleCenterKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TriangleCenterKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TriangleCenterKind } from 'fastgeo/types';\n\nreturn { exported: typeof TriangleCenterKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-triangleentity",
              "groupId": "fastgeo-types-models-results",
              "name": "TriangleEntity",
              "title": "TriangleEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TriangleEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TriangleEntity } from 'fastgeo/types';\n\nreturn { exported: typeof TriangleEntity, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-trianglelengthkind",
              "groupId": "fastgeo-types-models-results",
              "name": "TriangleLengthKind",
              "title": "TriangleLengthKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TriangleLengthKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TriangleLengthKind } from 'fastgeo/types';\n\nreturn { exported: typeof TriangleLengthKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-trianglesidekind",
              "groupId": "fastgeo-types-models-results",
              "name": "TriangleSideKind",
              "title": "TriangleSideKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TriangleSideKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TriangleSideKind } from 'fastgeo/types';\n\nreturn { exported: typeof TriangleSideKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-trianglevertexkind",
              "groupId": "fastgeo-types-models-results",
              "name": "TriangleVertexKind",
              "title": "TriangleVertexKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TriangleVertexKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TriangleVertexKind } from 'fastgeo/types';\n\nreturn { exported: typeof TriangleVertexKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-trigratiosresult",
              "groupId": "fastgeo-types-models-results",
              "name": "TrigRatiosResult",
              "title": "TrigRatiosResult (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { TrigRatiosResult } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { TrigRatiosResult } from 'fastgeo/types';\n\nreturn { exported: typeof TrigRatiosResult, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-valueformatkind",
              "groupId": "fastgeo-types-models-results",
              "name": "ValueFormatKind",
              "title": "ValueFormatKind (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ValueFormatKind } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ValueFormatKind } from 'fastgeo/types';\n\nreturn { exported: typeof ValueFormatKind, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-vectorentity",
              "groupId": "fastgeo-types-models-results",
              "name": "VectorEntity",
              "title": "VectorEntity (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-models-results, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { VectorEntity } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { VectorEntity } from 'fastgeo/types';\n\nreturn { exported: typeof VectorEntity, from: 'fastgeo/types' };"
            }
          ]
        },
        {
          "id": "fastgeo-types-graphics-theme",
          "name": "7c. Hợp đồng Đồ họa, SceneIR & Theme",
          "description": "Kiểu node SceneIR, driver/handle SVG & Canvas, tọa độ khung nhìn và cấu trúc Theme.",
          "items": [
            {
              "id": "fastgeo-angleunit",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "AngleUnit",
              "title": "AngleUnit (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { AngleUnit } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { AngleUnit } from 'fastgeo/types';\n\nreturn { exported: typeof AngleUnit, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-canvas2dcontextlike",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "Canvas2DContextLike",
              "title": "Canvas2DContextLike (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Canvas2DContextLike } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Canvas2DContextLike } from 'fastgeo/types';\n\nreturn { exported: typeof Canvas2DContextLike, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-canvaslike",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "CanvasLike",
              "title": "CanvasLike (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CanvasLike } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CanvasLike } from 'fastgeo/types';\n\nreturn { exported: typeof CanvasLike, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-canvasrendersummary",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "CanvasRenderSummary",
              "title": "CanvasRenderSummary (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { CanvasRenderSummary } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { CanvasRenderSummary } from 'fastgeo/types';\n\nreturn { exported: typeof CanvasRenderSummary, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-latexlabel",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "LatexLabel",
              "title": "LatexLabel (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { LatexLabel } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { LatexLabel } from 'fastgeo/types';\n\nreturn { exported: typeof LatexLabel, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-layer",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "Layer",
              "title": "Layer (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Layer } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Layer } from 'fastgeo/types';\n\nreturn { exported: typeof Layer, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-projector3d",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "Projector3D",
              "title": "Projector3D (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Projector3D } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Projector3D } from 'fastgeo/types';\n\nreturn { exported: typeof Projector3D, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-sceneir",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "SceneIR",
              "title": "SceneIR (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { SceneIR } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { SceneIR } from 'fastgeo/types';\n\nreturn { exported: typeof SceneIR, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-sceneprimitive",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "ScenePrimitive",
              "title": "ScenePrimitive (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ScenePrimitive } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ScenePrimitive } from 'fastgeo/types';\n\nreturn { exported: typeof ScenePrimitive, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-stroke",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "Stroke",
              "title": "Stroke (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Stroke } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Stroke } from 'fastgeo/types';\n\nreturn { exported: typeof Stroke, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-thememeta",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "ThemeMeta",
              "title": "ThemeMeta (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ThemeMeta } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ThemeMeta } from 'fastgeo/types';\n\nreturn { exported: typeof ThemeMeta, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-themeslot",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "ThemeSlot",
              "title": "ThemeSlot (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ThemeSlot } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ThemeSlot } from 'fastgeo/types';\n\nreturn { exported: typeof ThemeSlot, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-themeslots",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "ThemeSlots",
              "title": "ThemeSlots (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { ThemeSlots } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { ThemeSlots } from 'fastgeo/types';\n\nreturn { exported: typeof ThemeSlots, from: 'fastgeo/types' };"
            },
            {
              "id": "fastgeo-viewport",
              "groupId": "fastgeo-types-graphics-theme",
              "name": "Viewport",
              "title": "Viewport (fastgeo/types)",
              "kind": "type",
              "subpath": "fastgeo/types",
              "summary": "Biểu tượng type thuộc nhóm types-graphics-theme, export từ \"fastgeo/types\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo/types) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo/types",
                  "purpose": "Subpath export ./types"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { Viewport } from 'fastgeo/types';",
                "parameters": []
              },
              "exampleCode": "import { Viewport } from 'fastgeo/types';\n\nreturn { exported: typeof Viewport, from: 'fastgeo/types' };"
            }
          ]
        }
      ]
    },
    {
      "id": "fastgeo-internal",
      "scope": "internal",
      "name": "Lõi Nội bộ (Internal)",
      "description": "Các module nội bộ trong src/internal/ không export ra ngoài.",
      "groups": [
        {
          "id": "fastgeo-internal-modules",
          "name": "1. Modules trong src/internal/",
          "description": "Danh sách module lõi nội bộ.",
          "items": [
            {
              "id": "fastgeo-internal-math-index-ts",
              "groupId": "fastgeo-internal-modules",
              "name": "internal/math/index.ts",
              "title": "Module nội bộ math/index.ts",
              "kind": "const",
              "subpath": "src/internal",
              "summary": "Module nội bộ tại src/internal/math/index.ts (không thuộc public exports).",
              "definition": "Tiện ích lõi nội bộ phục vụ kiến trúc phân tách của fastgeo.",
              "modules": [
                {
                  "name": "src/internal/math/index.ts",
                  "purpose": "Tầng nội bộ (Internal)"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "// Internal module: src/internal/math/index.ts (not publicly exported)",
                "parameters": []
              },
              "exampleCode": "// Module nội bộ: src/internal/math/index.ts"
            },
            {
              "id": "fastgeo-internal-utils-freeze-ts",
              "groupId": "fastgeo-internal-modules",
              "name": "internal/utils/freeze.ts",
              "title": "Module nội bộ utils/freeze.ts",
              "kind": "const",
              "subpath": "src/internal",
              "summary": "Module nội bộ tại src/internal/utils/freeze.ts (không thuộc public exports).",
              "definition": "Tiện ích lõi nội bộ phục vụ kiến trúc phân tách của fastgeo.",
              "modules": [
                {
                  "name": "src/internal/utils/freeze.ts",
                  "purpose": "Tầng nội bộ (Internal)"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "// Internal module: src/internal/utils/freeze.ts (not publicly exported)",
                "parameters": []
              },
              "exampleCode": "// Module nội bộ: src/internal/utils/freeze.ts"
            },
            {
              "id": "fastgeo-internal-validation-index-ts",
              "groupId": "fastgeo-internal-modules",
              "name": "internal/validation/index.ts",
              "title": "Module nội bộ validation/index.ts",
              "kind": "const",
              "subpath": "src/internal",
              "summary": "Module nội bộ tại src/internal/validation/index.ts (không thuộc public exports).",
              "definition": "Tiện ích lõi nội bộ phục vụ kiến trúc phân tách của fastgeo.",
              "modules": [
                {
                  "name": "src/internal/validation/index.ts",
                  "purpose": "Tầng nội bộ (Internal)"
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "// Internal module: src/internal/validation/index.ts (not publicly exported)",
                "parameters": []
              },
              "exampleCode": "// Module nội bộ: src/internal/validation/index.ts"
            }
          ]
        }
      ]
    }
  ]
};
