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
              "title": "configureGlobal (fastgeo)",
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
                "signature": "import { configureGlobal } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { configureGlobal, getGlobalSetup } from 'fastgeo';\n\nconst updated = configureGlobal({ locale: 'vi', theme: 'sgk-vietnam', tolerance: 1e-7 });\nconst active = getGlobalSetup();\nreturn { locale: updated.locale, theme: active.theme, tolerance: active.tolerance };"
            },
            {
              "id": "fastgeo-createcontext",
              "groupId": "fastgeo-config-context",
              "name": "createContext",
              "title": "Khởi tạo không gian hình học FastGeoContext",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Tạo context store quản lý đối tượng hình học 2D/3D, kết hợp pure factory createPoint & createTriangle.",
              "definition": "Hàm factory tạo FastGeoContext đóng vai trò Thin Store quản lý các đối tượng hình học theo id.",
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
              "exampleCode": "import { createContext, createPoint, createTriangle } from 'fastgeo';\n\nconst ws = createContext({ locale: 'vi' });\nconst A = ws.register(createPoint({ id: 'A', x: 0, y: 0 }));\nconst B = ws.register(createPoint({ id: 'B', x: 6, y: 0 }));\nconst C = ws.register(createPoint({ id: 'C', x: 2, y: 4 }));\nconst tri = ws.register(createTriangle('ABC', A, B, C));\nreturn { stored: ws.list(), perimeter: tri.perimeter };"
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
              "title": "FastGeoContext (fastgeo)",
              "kind": "class",
              "subpath": "fastgeo",
              "summary": "Biểu tượng class thuộc nhóm config-context, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { FastGeoContext } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { FastGeoContext, createPoint, createCircle } from 'fastgeo';\n\nconst store = new FastGeoContext({ locale: 'vi' });\nconst P = store.register(createPoint('P0', 2, 5));\nconst c = store.register(createCircle('C0', P, 3));\nreturn { keys: store.list(), hasC0: store.has('C0'), radius: c.radius };"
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
              "title": "createArc (fastgeo)",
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
                "signature": "import { createArc } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createArc } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst arc = createArc('Arc1', [0, 0], 4, 0, Math.PI * 0.75);\nreturn { radius: arc.radius, length: arc.length, svg: renderSvg([arc]) };"
            },
            {
              "id": "fastgeo-createcircle",
              "groupId": "fastgeo-data-create",
              "name": "createCircle",
              "title": "createCircle (fastgeo)",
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
                "signature": "import { createCircle } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst O = createPoint('O', 1, 2);\nconst c = createCircle('cO', O, 3.5);\nreturn { center: [c.center.x, c.center.y], radius: c.radius, circumference: c.circumference, svg: renderSvg([O, c]) };"
            },
            {
              "id": "fastgeo-createconic",
              "groupId": "fastgeo-data-create",
              "name": "createConic",
              "title": "createConic (fastgeo)",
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
                "signature": "import { createConic } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createConic } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst el = createConic({ id: 'E1', conicType: 'ellipse', center: [0, 0], semiMajor: 5, semiMinor: 3, rotation: 0.2 });\nreturn { conicType: el.conicType, eccentricity: el.eccentricity, svg: renderSvg([el]) };"
            },
            {
              "id": "fastgeo-createconjugatepoint",
              "groupId": "fastgeo-data-create",
              "name": "createConjugatePoint",
              "title": "createConjugatePoint (fastgeo)",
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
                "signature": "import { createConjugatePoint } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createConjugatePoint, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 5]);\nconst iso = createConjugatePoint('P_iso', { triangle: tri, point: [2.2, 1.5] }, 'isogonal');\nreturn { conjugate: [iso.x, iso.y], svg: renderSvg([tri, iso]) };"
            },
            {
              "id": "fastgeo-createline",
              "groupId": "fastgeo-data-create",
              "name": "createLine",
              "title": "createLine (fastgeo)",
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
                "signature": "import { createLine } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst A = createPoint('A', -2, 1);\nconst B = createPoint('B', 4, 3);\nconst seg = createLine('AB', A, B, { segment: true });\nreturn { length: seg.length, slope: seg.slope, svg: renderSvg([A, B, seg]) };"
            },
            {
              "id": "fastgeo-createplane",
              "groupId": "fastgeo-data-create",
              "name": "createPlane",
              "title": "createPlane (fastgeo)",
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
                "signature": "import { createPlane } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createPlane } from 'fastgeo';\n\nconst pl = createPlane('Pi', [1, 2, 0], [2, -1, 2]);\nreturn { normal: pl.normal, d: pl.d, equation: pl.equation };"
            },
            {
              "id": "fastgeo-createpoint",
              "groupId": "fastgeo-data-create",
              "name": "createPoint",
              "title": "createPoint (fastgeo)",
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
                "signature": "import { createPoint } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst P = createPoint('P', 2.5, 4.0);\nconst Q = createPoint({ id: 'Q', x: -1.5, y: 2.0, z: 3.0 });\nreturn { p2d: [P.x, P.y], q3d: [Q.x, Q.y, Q.z], svg: renderSvg([P, Q]) };"
            },
            {
              "id": "fastgeo-createpointcoordinates",
              "groupId": "fastgeo-data-create",
              "name": "createPointCoordinates",
              "title": "createPointCoordinates (fastgeo)",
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
                "signature": "import { createPointCoordinates } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createPointCoordinates, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);\nconst P = createPointCoordinates('P', tri, [1, 2, 1], 'barycentric');\nreturn { coords: [P.x, P.y], svg: renderSvg([tri, P]) };"
            },
            {
              "id": "fastgeo-createsector",
              "groupId": "fastgeo-data-create",
              "name": "createSector",
              "title": "createSector (fastgeo)",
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
                "signature": "import { createSector } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createSector } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst sec = createSector('Sec1', [1, 1], 5, 0, Math.PI / 3);\nreturn { radius: sec.radius, area: sec.area, svg: renderSvg([sec]) };"
            },
            {
              "id": "fastgeo-createspecialcircle",
              "groupId": "fastgeo-data-create",
              "name": "createSpecialCircle",
              "title": "createSpecialCircle (fastgeo)",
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
                "signature": "import { createSpecialCircle } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createSpecialCircle, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [5, 0], [2, 4]);\nconst inc = createSpecialCircle('inc', tri, 'incircle');\nreturn { center: [inc.center.x, inc.center.y], radius: inc.radius, svg: renderSvg([tri, inc]) };"
            },
            {
              "id": "fastgeo-createsphere",
              "groupId": "fastgeo-data-create",
              "name": "createSphere",
              "title": "createSphere (fastgeo)",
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
                "signature": "import { createSphere } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createSphere } from 'fastgeo';\n\nconst sp = createSphere('S1', [0, 1, -2], 3);\nreturn { radius: sp.radius, volume: sp.volume, surfaceArea: sp.surfaceArea };"
            },
            {
              "id": "fastgeo-createtheoremline",
              "groupId": "fastgeo-data-create",
              "name": "createTheoremLine",
              "title": "createTheoremLine (fastgeo)",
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
                "signature": "import { createTheoremLine } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createTheoremLine, createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [1.2, 4.2]);\nconst euler = createTheoremLine('Euler', tri, 'euler');\nreturn { equation: euler.equation, svg: renderSvg([tri, euler]) };"
            },
            {
              "id": "fastgeo-createtriangle",
              "groupId": "fastgeo-data-create",
              "name": "createTriangle",
              "title": "createTriangle (fastgeo)",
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
                "signature": "import { createTriangle } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('Tri1', [0, 0], [5, 0], [1.5, 3.5]);\nreturn { area: tri.area, perimeter: tri.perimeter, sides: tri.sides, svg: renderSvg([tri]) };"
            },
            {
              "id": "fastgeo-createtrianglecenter",
              "groupId": "fastgeo-data-create",
              "name": "createTriangleCenter",
              "title": "createTriangleCenter (fastgeo)",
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
                "signature": "import { createTriangleCenter } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, createTriangleCenter } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('ABC', [0, 0], [6, 0], [1.5, 4.5]);\nconst G = createTriangleCenter('G', tri, 'centroid');\nconst O = createTriangleCenter('O', tri, 'circumcenter');\nreturn { centroid: [G.x, G.y], circumcenter: [O.x, O.y], svg: renderSvg([tri, G, O]) };"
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
              "id": "fastgeo-createanglebisector",
              "groupId": "fastgeo-data-special",
              "name": "createAngleBisector",
              "title": "createAngleBisector (fastgeo)",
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
                "signature": "import { createAngleBisector } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createAngleBisector } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst bis = createAngleBisector('bisB', [4, 0], [0, 0], [0, 3]);\nreturn { slope: bis.slope, angleRad: bis.angleRad, svg: renderSvg([bis]) };"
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
              "id": "fastgeo-createperpendicularline",
              "groupId": "fastgeo-data-special",
              "name": "createPerpendicularLine",
              "title": "createPerpendicularLine (fastgeo)",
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
                "signature": "import { createPerpendicularLine } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPerpendicularLine, createPoint } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst base = createLine('L0', [0, 0], [4, 2]);\nconst P = createPoint('P', 1, 4);\nconst perp = createPerpendicularLine('Lperp', base, P);\nreturn { baseSlope: base.slope, perpSlope: perp.slope, svg: renderSvg([base, P, perp]) };"
            },
            {
              "id": "fastgeo-createrealizedtriangle",
              "groupId": "fastgeo-data-special",
              "name": "createRealizedTriangle",
              "title": "createRealizedTriangle (fastgeo)",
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
                "signature": "import { createRealizedTriangle } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createRealizedTriangle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createRealizedTriangle('T345', 3, 4, 5);\nreturn { sides: tri.sides, area: tri.area, svg: renderSvg([tri]) };"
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
              "title": "invert (fastgeo)",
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
                "signature": "import { invert } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, createPoint, invert } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst invC = createCircle('Inv', [0, 0], 3);\nconst P = createPoint('P', 6, 0);\nconst Pinv = invert(P, invC);\nreturn { inverted: [Pinv.x, Pinv.y], svg: renderSvg([invC, P, Pinv]) };"
            },
            {
              "id": "fastgeo-reflect",
              "groupId": "fastgeo-data-transform",
              "name": "reflect",
              "title": "reflect (fastgeo)",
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
                "signature": "import { reflect } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createLine, createPoint, reflect } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst axis = createLine('Axis', [0, 0], [1, 1]);\nconst P = createPoint('P', 3, 1);\nconst Pprime = reflect(P, axis);\nreturn { reflected: [Pprime.x, Pprime.y], svg: renderSvg([axis, P, Pprime]) };"
            },
            {
              "id": "fastgeo-rotate",
              "groupId": "fastgeo-data-transform",
              "name": "rotate",
              "title": "rotate (fastgeo)",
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
                "signature": "import { rotate } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createLine, rotate } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst seg = createLine('S1', [1, 0], [4, 0], { segment: true });\nconst rotated = rotate(seg, Math.PI / 3, [1, 0]);\nreturn { p2: [rotated.p2.x, rotated.p2.y], svg: renderSvg([seg, rotated]) };"
            },
            {
              "id": "fastgeo-transformgeo",
              "groupId": "fastgeo-data-transform",
              "name": "transformGeo",
              "title": "transformGeo (fastgeo)",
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
                "signature": "import { transformGeo } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createPoint, transformGeo } from 'fastgeo';\n\nconst P = createPoint('P', 2, 0);\nconst Q = transformGeo(P, { type: 'rotate', angleRad: Math.PI / 2, center: [0, 0] });\nreturn { transformed: [Q.x, Q.y] };"
            },
            {
              "id": "fastgeo-translate",
              "groupId": "fastgeo-data-transform",
              "name": "translate",
              "title": "translate (fastgeo)",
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
                "signature": "import { translate } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, translate } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst tri = createTriangle('T1', [0, 0], [3, 0], [1, 2]);\nconst shifted = translate(tri, 4, 1.5);\nreturn { originalArea: tri.area, shiftedArea: shifted.area, svg: renderSvg([tri, shifted]) };"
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
              "title": "computeAngle (fastgeo)",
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
                "signature": "import { computeAngle } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeAngle } from 'fastgeo';\n\nconst angle = computeAngle([3, 0], [0, 0], [0, 4]);\nreturn { radians: angle.value, display: angle.display };"
            },
            {
              "id": "fastgeo-computearea",
              "groupId": "fastgeo-compute-metrics",
              "name": "computeArea",
              "title": "computeArea (fastgeo)",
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
                "signature": "import { computeArea } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeArea, createCircle } from 'fastgeo';\n\nconst c = createCircle('C', [0, 0], 5);\nconst area = computeArea(c);\nreturn { area: area.value, display: area.display };"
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
              "id": "fastgeo-computepolygonarea",
              "groupId": "fastgeo-compute-metrics",
              "name": "computePolygonArea",
              "title": "computePolygonArea (fastgeo)",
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
                "signature": "import { computePolygonArea } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computePolygonArea } from 'fastgeo';\n\nconst area = computePolygonArea([[0, 0], [4, 0], [5, 3], [1, 4]]);\nreturn { polygonArea: area.value, display: area.display };"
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
              "title": "evalExpr (fastgeo)",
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
                "signature": "import { evalExpr } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { evalExpr } from 'fastgeo';\n\nconst res = evalExpr('sqrt(a^2 + b^2)', { a: 5, b: 12 });\nreturn { value: res.value, display: res.display };"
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
              "title": "getValue (fastgeo)",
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
                "signature": "import { getValue } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, getValue } from 'fastgeo';\n\nconst tri = createTriangle('T', [0, 0], [6, 0], [0, 8]);\nconst area = getValue(tri, 'area');\nconst perim = getValue(tri, 'perimeter');\nreturn { area: area.value, perimeter: perim.value };"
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
              "id": "fastgeo-computebitangents",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeBitangents",
              "title": "computeBitangents (fastgeo)",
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
                "signature": "import { computeBitangents } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeBitangents, createCircle } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst c1 = createCircle('C1', [-3, 0], 1.5);\nconst c2 = createCircle('C2', [3, 0], 2.5);\nconst lines = computeBitangents(c1, c2);\nreturn { bitangentCount: lines.length, svg: renderSvg([c1, c2, ...lines]) };"
            },
            {
              "id": "fastgeo-computelocussamples",
              "groupId": "fastgeo-compute-algorithms",
              "name": "computeLocusSamples",
              "title": "computeLocusSamples (fastgeo)",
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
                "signature": "import { computeLocusSamples } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { computeLocusSamples } from 'fastgeo';\nimport { renderSvg } from 'fastgeo/svg';\n\nconst pts = computeLocusSamples((t) => [3 * Math.cos(t), 2 * Math.sin(t)], [0, Math.PI], 12);\nreturn { sampleCount: pts.length, first: [pts[0].x, pts[0].y], svg: renderSvg(pts) };"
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
              "id": "fastgeo-frombarycentric",
              "groupId": "fastgeo-compute-algorithms",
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
              "id": "fastgeo-projectpointonline",
              "groupId": "fastgeo-compute-algorithms",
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
              "id": "fastgeo-solvegeo",
              "groupId": "fastgeo-compute-algorithms",
              "name": "solveGeo",
              "title": "solveGeo (fastgeo)",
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
                "signature": "import { solveGeo } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { solveGeo } from 'fastgeo';\n\nconst sol = solveGeo(([x, y]) => (x - 3) ** 2 + (y + 2) ** 2, [0, 0], { tolerance: 1e-8 });\nreturn { converged: sol.converged, params: sol.params, residual: sol.residual };"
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
              "title": "assertRelation (fastgeo)",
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
                "signature": "import { assertRelation } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { assertRelation, createLine } from 'fastgeo';\n\nconst l1 = createLine('L1', [0, 0], [4, 2]);\nconst l2 = createLine('L2', [1, 3], [5, 5]);\nconst res = assertRelation('parallel', [l1, l2]);\nreturn { passed: res.passed, residual: res.residual, message: res.message };"
            },
            {
              "id": "fastgeo-checkvalue",
              "groupId": "fastgeo-compute-predicates",
              "name": "checkValue",
              "title": "checkValue (fastgeo)",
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
                "signature": "import { checkValue } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { checkValue, computeDistance } from 'fastgeo';\n\nconst d = computeDistance([0, 0], [3, 4]);\nreturn { exact5: checkValue(d, 5, 1e-9), close: checkValue(3.14159, Math.PI, 1e-4) };"
            },
            {
              "id": "fastgeo-iscollinear",
              "groupId": "fastgeo-compute-predicates",
              "name": "isCollinear",
              "title": "isCollinear (fastgeo)",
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
                "signature": "import { isCollinear } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { isCollinear } from 'fastgeo';\n\nreturn {\n  collinear: isCollinear([0, 0], [2, 2], [5, 5]),\n  nonCollinear: isCollinear([0, 0], [2, 2], [5, 6]),\n};"
            },
            {
              "id": "fastgeo-isconcurrent",
              "groupId": "fastgeo-compute-predicates",
              "name": "isConcurrent",
              "title": "isConcurrent (fastgeo)",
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
                "signature": "import { isConcurrent } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createLine, isConcurrent } from 'fastgeo';\n\nconst l1 = createLine('L1', [0, 0], [2, 2]);\nconst l2 = createLine('L2', [0, 2], [2, 0]);\nconst l3 = createLine('L3', [1, -1], [1, 3]);\nreturn { concurrent: isConcurrent(l1, l2, l3) };"
            },
            {
              "id": "fastgeo-isconcyclic",
              "groupId": "fastgeo-compute-predicates",
              "name": "isConcyclic",
              "title": "isConcyclic (fastgeo)",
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
                "signature": "import { isConcyclic } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { isConcyclic } from 'fastgeo';\n\nreturn {\n  onUnitCircle: isConcyclic([1, 0], [0, 1], [-1, 0], [0, -1]),\n  offCircle: isConcyclic([1, 0], [0, 1], [-1, 0], [0, -2]),\n};"
            },
            {
              "id": "fastgeo-isdefined",
              "groupId": "fastgeo-compute-predicates",
              "name": "isDefined",
              "title": "isDefined (fastgeo)",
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
                "signature": "import { isDefined } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createPoint, isDefined } from 'fastgeo';\n\nconst P = createPoint('P', 1, 2);\nreturn { pointDefined: isDefined(P), nullDefined: isDefined(null) };"
            },
            {
              "id": "fastgeo-isinside",
              "groupId": "fastgeo-compute-predicates",
              "name": "isInside",
              "title": "isInside (fastgeo)",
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
                "signature": "import { isInside } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, isInside } from 'fastgeo';\n\nconst disk = createCircle('D', [0, 0], 5);\nreturn { inside: isInside([3, 3], disk), outside: isInside([4, 4], disk) };"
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
              "title": "Kiểm tra điểm thuộc đoạn thẳng",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Trả về true nếu điểm nằm trên đoạn thẳng ab trong sai số tolerance (mặc định 1e-9).",
              "definition": "Điểm thuộc đoạn khi khoảng cách tới đoạn ≤ tolerance.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "isPointOnSegment(point: PointInput, a: PointInput, b: PointInput, tolerance?: number): boolean",
                "parameters": []
              },
              "exampleCode": "import { isPointOnSegment } from 'fastgeo';\n\nreturn {\n  onSegment: isPointOnSegment([2, 0], [0, 0], [4, 0]),\n  pastEnd: isPointOnSegment([5, 0], [0, 0], [4, 0]),\n};"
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
              "title": "isType (fastgeo)",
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
                "signature": "import { isType } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createTriangle, isType } from 'fastgeo';\n\nconst tri = createTriangle('T', [0, 0], [3, 0], [0, 4]);\nreturn { isTriangle: isType(tri, 'triangle'), isCircle: isType(tri, 'circle') };"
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
              "title": "formatGeo (fastgeo)",
              "kind": "function",
              "subpath": "fastgeo",
              "summary": "Biểu tượng function thuộc nhóm errors-serialization, export từ \"fastgeo\".",
              "definition": "Thuộc hợp đồng công khai (fastgeo) của fastgeo v2.0.0.",
              "modules": [
                {
                  "name": "fastgeo",
                  "purpose": "Subpath export ."
                }
              ],
              "relatedApis": [],
              "syntax": {
                "signature": "import { formatGeo } from 'fastgeo';",
                "parameters": []
              },
              "exampleCode": "import { createCircle, formatGeo } from 'fastgeo';\n\nconst c = createCircle('C_fmt', [2, -3], 4);\nreturn { text: formatGeo(c, { precision: 2 }) };"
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
