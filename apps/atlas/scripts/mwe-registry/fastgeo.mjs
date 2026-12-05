export const FASTGEO_MWES = {
  createContext: {
    title: 'Quản lý workspace, scope cô lập & realize thực thể trên FastGeoContext',
    summary: 'Tạo FastGeoContext với hạt giống PRNG (seed), ngăn xếp setup tạm thời, scope cô lập thực thể và hiện thực hóa đối tượng từ thông số bằng realize().',
    definition: 'createContext(options?: ContextOptions) trả về FastGeoContext hỗ trợ beginScope/endScope/withScope, pushSetup/popSetup, setSeed/randomPoint và realize.',
    signature: 'createContext(options?: ContextOptions): FastGeoContext',
    exampleCode: `import { computeArea, createContext, createPoint, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const ws = createContext({ locale: 'vi', seed: 2026 });
const tri = ws.realize({ kind: 'triangle', id: 'ABC', b: 5, c: 4, angleA: 90, unit: 'deg' });
const randInTri = ws.randomPoint('P', { in: tri });

ws.withScope(() => {
  ws.register(createPoint('Temp', 99, 99));
});

return {
  storedIds: ws.list(),
  area: computeArea(tri).value,
  seededPoint: [Number(randInTri.x.toFixed(3)), Number(randInTri.y.toFixed(3))],
  tempLeaked: ws.has('Temp'),
  svg: renderSvg([tri, randInTri]),
};`,
  },
  createFigure: {
    title: 'Dựng SceneIR qua createFigure và xuất SVG',
    summary: 'Dùng createFigure từ fastgeo/ir kết hợp SvgDriver từ fastgeo/svg để xuất hình học ra SVG.',
    signature: 'createFigure(options?: SceneOptions): SceneBuilder',
    exampleCode: `import { createFigure } from 'fastgeo/ir';
import { SvgDriver } from 'fastgeo/svg';

const scene = createFigure({ title: 'Triangle ABC', bounds: { x: [-1, 5], y: [-1, 4] } })
  .addPolyline({ id: 'ABC', points: [[0, 0], [4, 0], [1.4, 2.8]], closed: true, stroke: '#1d4ed8' })
  .addCircle({ id: 'A', center: [0, 0], radiusPx: 4, fill: '#b91c1c' })
  .addCircle({ id: 'B', center: [4, 0], radiusPx: 4, fill: '#b91c1c' })
  .addCircle({ id: 'C', center: [1.4, 2.8], radiusPx: 4, fill: '#b91c1c' })
  .build();
return { svg: new SvgDriver().renderToString(scene) };`,
  },
  projectPointOnLine: {
    title: 'Hình chiếu vuông góc của điểm lên đường thẳng',
    summary: 'Trả về PointEntity là chân đường vuông góc hạ từ một điểm xuống đường thẳng (giữ nguyên z).',
    definition: 'Chiếu trực giao điểm P lên đường thẳng d trong mặt phẳng XY; chuẩn hóa theo a²+b² nên dùng được với đường thẳng chưa chuẩn hóa.',
    signature: 'projectPointOnLine(id: Identifier, point: PointInput, line: LineEntity, options?: { meta? }): PointEntity',
    exampleCode: `import { createLine, createPoint, projectPointOnLine } from 'fastgeo';

const line = createLine('d', createPoint('A', 0, 0), createPoint('B', 4, 0));
const H = projectPointOnLine('H', [1.5, 3], line);
return { x: H.x, y: H.y };`,
  },
  fromBarycentric: {
    title: 'Dựng điểm từ tọa độ tỷ cự (u : v : w)',
    summary: 'Hàm ngược của toBarycentric: tạo điểm từ tọa độ tỷ cự đối với tam giác (chuẩn hóa theo u+v+w).',
    definition: 'P = (uA + vB + wC) / (u + v + w). Báo lỗi nếu u+v+w = 0 (điểm vô cực).',
    signature: 'fromBarycentric(id: Identifier, triangle: TriangleEntity, u: number, v: number, w: number, options?: { meta? }): PointEntity',
    exampleCode: `import { createPoint, createTriangle, fromBarycentric, toBarycentric } from 'fastgeo';

const tri = createTriangle('T', createPoint('A', 0, 0), createPoint('B', 6, 0), createPoint('C', 0, 3));
const G = fromBarycentric('G', tri, 1, 1, 1);
return { centroid: [G.x, G.y], back: toBarycentric(tri, G) };`,
  },
  computeTriangleSides: {
    title: 'Độ dài ba cạnh của tam giác',
    summary: 'Trả về [|BC|, |CA|, |AB|] dưới dạng MathValue.',
    definition: 'Cho tam giác ABC, trả về bộ ba (a, b, c) = (|BC|, |CA|, |AB|), hỗ trợ cả z.',
    signature: 'computeTriangleSides(triangle: TriangleEntity): readonly [MathValue, MathValue, MathValue]',
    exampleCode: `import { computeTriangleSides, createPoint, createTriangle } from 'fastgeo';

const tri = createTriangle('T', createPoint('A', 0, 0), createPoint('B', 4, 0), createPoint('C', 0, 3));
const [a, b, c] = computeTriangleSides(tri);
return { a: a.value, b: b.value, c: c.value };`,
  },
  computePointToSegmentDistance: {
    title: 'Khoảng cách từ điểm đến đoạn thẳng',
    summary: 'Khoảng cách Euclid từ điểm tới đoạn thẳng hữu hạn ab (khác computeDistance tới đường thẳng vô hạn).',
    definition: 'Tính khoảng cách tới điểm gần nhất trên đoạn [a, b]; hỗ trợ cả z.',
    signature: 'computePointToSegmentDistance(point: PointInput, a: PointInput, b: PointInput): MathValue',
    exampleCode: `import { computePointToSegmentDistance } from 'fastgeo';

return {
  inside: computePointToSegmentDistance([2, 3], [0, 0], [4, 0]).value,
  beyondEnd: computePointToSegmentDistance([7, 4], [0, 0], [4, 0]).value,
};`,
  },
  isPointOnSegment: {
    title: 'Kiểm tra điểm thuộc đoạn thẳng (hỗ trợ strict & segmentLine)',
    summary: 'Trả về true nếu điểm nằm trên đoạn thẳng ab (2D/3D); hỗ trợ { strict: true } để loại trừ 2 đầu mút hoặc nhận segmentLine.',
    definition: 'Điểm thuộc đoạn khi khoảng cách tới đoạn ≤ tolerance; với strict = true yêu cầu điểm nằm thực sự ở phần trong đoạn (cách hai đầu mút > tolerance).',
    signature: 'isPointOnSegment(point: PointInput, aOrSegment: PointInput | LineEntity, bOrOptions?: PointInput | number | InsideOptions, toleranceOrOptions?: number | InsideOptions): boolean',
    exampleCode: `import { createLine, isPointOnSegment } from 'fastgeo';

const seg = createLine('AB', [0, 0], [4, 0], { segment: true });
return {
  onEndpoint: isPointOnSegment([0, 0], [0, 0], [4, 0]),
  strictInterior: isPointOnSegment([0, 0], [0, 0], [4, 0], { strict: true }),
  onSegEntity: isPointOnSegment([2, 0], seg, { strict: true }),
  pastEnd: isPointOnSegment([5, 0], [0, 0], [4, 0]),
};`,
  },
  createAngleBisectorFoot: {
    title: 'Chân đường phân giác trong và ngoài',
    summary: 'Xác định chân đường phân giác trong hoặc ngoài kẻ từ một đỉnh xuống đường thẳng cạnh đối diện.',
    definition: 'Hỗ trợ truyền TriangleEntity với { vertex, external } hoặc 3 điểm (A, B, C) với B là đỉnh góc và chân đường phân giác nằm trên đường thẳng AC.',
    signature: 'createAngleBisectorFoot(id: Identifier, triangle: TriangleEntity, options?: { vertex?: "A"|"B"|"C"; external?: boolean; meta? }): PointEntity',
    exampleCode: `import { createAngleBisectorFoot, createLine, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);
const [A] = tri.vertices;
const Da = createAngleBisectorFoot('Da', tri, { vertex: 'A' });
const DaExt = createAngleBisectorFoot('Da_ext', tri, { vertex: 'A', external: true });
const segIn = createLine('ADa', A, Da, { segment: true });
return {
  internal: [Da.x, Da.y],
  external: [DaExt.x, DaExt.y],
  svg: renderSvg([tri, segIn, Da, DaExt]),
};`,
  },
  createSymmedianFoot: {
    title: 'Chân đường đối trung của tam giác',
    summary: 'Xác định chân đường đối trung kẻ từ một đỉnh xuống cạnh đối diện theo tọa độ tỷ cự (b² : c²).',
    definition: 'Đường đối trung là ảnh đối xứng đẳng giác của đường trung tuyến; chân đường đối trung từ A lên BC có tọa độ tỷ cự (0 : b² : c²).',
    signature: 'createSymmedianFoot(id: Identifier, triangle: TriangleEntity, options?: { vertex?: "A"|"B"|"C"; meta? }): PointEntity',
    exampleCode: `import { createLine, createSymmedianFoot, createTriangle, createTriangleCenter } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [5, 0], [1.5, 4]);
const [A] = tri.vertices;
const Ka = createSymmedianFoot('Ka', tri, { vertex: 'A' });
const K = createTriangleCenter('K', tri, 'symmedian');
const sym = createLine('AKa', A, Ka, { segment: true });
return {
  symmedianFoot: [Ka.x, Ka.y],
  lemoinePoint: [K.x, K.y],
  svg: renderSvg([tri, sym, K, Ka]),
};`,
  },
  createTriangleTouchpoint: {
    title: 'Tiếp điểm đường tròn nội tiếp và bàng tiếp',
    summary: 'Tìm tiếp điểm của đường tròn nội tiếp hoặc đường tròn bàng tiếp với một cạnh (hoặc đường thẳng kéo dài cạnh) của tam giác.',
    definition: 'Với circleType = "incircle" chọn cạnh qua { side: "BC"|"CA"|"AB" }; với "excircle" chọn thêm góc { vertex: "A"|"B"|"C" } và cạnh tiếp xúc.',
    signature: 'createTriangleTouchpoint(id: Identifier, triangle: TriangleEntity, circleType: "incircle"|"excircle", options?: { vertex?: "A"|"B"|"C"; side?: "BC"|"CA"|"AB"; meta? }): PointEntity',
    exampleCode: `import { createSpecialCircle, createTriangle, createTriangleTouchpoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);
const inc = createSpecialCircle('inc', tri, 'incircle');
const exA = createSpecialCircle('exA', tri, 'excircle', { vertex: 'A' });
const Ta = createTriangleTouchpoint('Ta', tri, 'incircle', { side: 'BC' });
const Xa = createTriangleTouchpoint('Xa', tri, 'excircle', { vertex: 'A', side: 'BC' });
const Xab = createTriangleTouchpoint('Xab', tri, 'excircle', { vertex: 'A', side: 'AB' });
return {
  incircleBC: [Ta.x, Ta.y],
  excircleBC: [Xa.x, Xa.y],
  excircleAB: [Xab.x, Xab.y],
  svg: renderSvg([tri, inc, exA, Ta, Xa, Xab]),
};`,
  },
  intersectLines: {
    title: 'Giao điểm của hai đường thẳng / đoạn thẳng / tia (2D & 3D)',
    summary: 'Tìm giao điểm duy nhất của hai đường thẳng, đoạn thẳng hoặc tia 2D/3D theo domain = "line" | "segment" | "ray".',
    definition: 'Giải hệ phương trình 2D hoặc giao đồng phẳng 3D; báo lỗi COMPUTATION_FAILED nếu song song, chéo nhau hoặc ngoài miền đoạn/tia.',
    signature: 'intersectLines(id: Identifier, l1: LineEntity, l2: LineEntity, options?: { domain?; domain1?; domain2?; tolerance?; meta? }): PointEntity',
    exampleCode: `import { createLine, intersectLines } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const l1 = createLine('d1', [0, 0], [4, 4], { segment: true });
const l2 = createLine('d2', [0, 4], [4, 0], { segment: true });
const M = intersectLines('M', l1, l2, { domain: 'segment' });
return { intersection: [M.x, M.y], svg: renderSvg([l1, l2, M]) };`,
  },
  intersectLineCircle: {
    title: 'Giao điểm của đường thẳng / đoạn / tia và đường tròn',
    summary: 'Trả về 0, 1 hoặc 2 giao điểm; hỗ trợ domain ("segment"|"ray"), otherThan, which ("first"|"second"|"near"|"far"|"left"|"right"|"top"|"bottom") và filter.',
    definition: 'Tính hình chiếu tâm đường tròn lên đường thẳng rồi áp dụng lọc theo miền đoạn/tia và bộ chọn điểm.',
    signature: 'intersectLineCircle(line: LineEntity, circle: CircleEntity, options?: IntersectLineQueryOptions): readonly PointEntity[]',
    exampleCode: `import { createCircle, createLine, createPoint, intersectLineCircle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('cO', [0, 0], 5);
const A = createPoint('A', -5, 0);
const d = createLine('d', A, [3, 4]);
const pts = intersectLineCircle(d, c, { idPrefix: 'P' });
const [B] = intersectLineCircle(d, c, { id: 'B', otherThan: A });
return { count: pts.length, otherPoint: B ? [B.x, B.y] : null, svg: renderSvg([c, d, A, ...(B ? [B] : [])]) };`,
  },
  intersectCircles: {
    title: 'Giao điểm của hai đường tròn',
    summary: 'Trả về mảng 0, 1 hoặc 2 giao điểm giữa hai đường tròn, hỗ trợ otherThan, which, filter và id.',
    definition: 'Tính giao điểm dựa trên trục đẳng phương của hai đường tròn; hỗ trợ lọc trực tiếp giao điểm thứ hai bằng otherThan hoặc which.',
    signature: 'intersectCircles(c1: CircleEntity, c2: CircleEntity, options?: IntersectQueryOptions): readonly PointEntity[]',
    exampleCode: `import { createCircle, intersectCircles } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c1 = createCircle('c1', [0, 0], 5);
const c2 = createCircle('c2', [6, 0], 5);
const [topHit] = intersectCircles(c1, c2, { id: 'K1', which: 'top' });
const [bottomHit] = intersectCircles(c1, c2, { id: 'K2', otherThan: topHit });
return { top: [topHit.x, topHit.y], bottom: [bottomHit.x, bottomHit.y], svg: renderSvg([c1, c2, topHit, bottomHit]) };`,
  },
  computeTangentPoints: {
    title: 'Tiếp điểm kẻ từ một điểm tới đường tròn',
    summary: 'Tìm 1 tiếp điểm (nếu điểm nằm trên đường tròn) hoặc 2 tiếp điểm (nếu điểm nằm ngoài đường tròn).',
    definition: 'Báo lỗi COMPUTATION_FAILED nếu điểm nằm hẳn bên trong đường tròn.',
    signature: 'computeTangentPoints(point: PointInput, circle: CircleEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly PointEntity[]',
    exampleCode: `import { computeTangentPoints, createCircle, createLine, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('cO', [0, 0], 3);
const P = createPoint('P', 5, 0);
const [T1, T2] = computeTangentPoints(P, c, { idPrefix: 'T' });
const t1 = createLine('PT1', P, T1, { segment: true });
const t2 = createLine('PT2', P, T2, { segment: true });
return {
  t1: [T1.x, T1.y],
  t2: [T2.x, T2.y],
  svg: renderSvg([c, P, T1, T2, t1, t2]),
};`,
  },
  createParallelLine: {
    title: 'Đường thẳng song song qua một điểm',
    summary: 'Dựng đường thẳng đi qua điểm P và song song với đường thẳng cho trước.',
    definition: 'Lấy vectơ chỉ phương (-b, a) của đường thẳng ax + by + c = 0 để dựng đường thẳng song song đi qua P.',
    signature: 'createParallelLine(id: Identifier, line: LineEntity, throughPoint: PointInput, options?: { meta? }): LineEntity',
    exampleCode: `import { createLine, createParallelLine, createPoint, isParallel } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const d = createLine('d', [-2, -1], [4, 2]);
const P = createPoint('P', 0, 3);
const par = createParallelLine('par', d, P);
return {
  parallel: isParallel(d, par),
  equation: [par.a, par.b, par.c],
  svg: renderSvg([d, P, par]),
};`,
  },
  createPerpendicularBisector: {
    title: 'Đường trung trực của đoạn thẳng',
    summary: 'Dựng đường thẳng vuông góc với đoạn AB tại trung điểm của nó (hỗ trợ LineEntity hoặc 2 điểm).',
    definition: 'Hỗ trợ cả hai dạng gọi: createPerpendicularBisector(id, line) và createPerpendicularBisector(id, p1, p2).',
    signature: 'createPerpendicularBisector(id: Identifier, p1OrLine: PointInput | LineEntity, p2OrOpts?: PointInput | { meta? }, options?: { meta? }): LineEntity',
    exampleCode: `import { createLine, createPerpendicularBisector, isPerpendicular } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const AB = createLine('AB', [-3, 0], [3, 2], { segment: true });
const bis = createPerpendicularBisector('d', AB);
return {
  perpendicular: isPerpendicular(AB, bis),
  midpoint: [bis.p1.x, bis.p1.y],
  svg: renderSvg([AB, bis]),
};`,
  },
  createMedian: {
    title: 'Đường trung tuyến của tam giác',
    summary: 'Dựng đoạn/đường trung tuyến nối một đỉnh của tam giác với trung điểm cạnh đối diện.',
    definition: 'Mặc định chọn đỉnh A và segment = true; có thể truyền { vertex: "A"|"B"|"C", segment?: boolean }.',
    signature: 'createMedian(id: Identifier, triangle: TriangleEntity, options?: { vertex?: "A"|"B"|"C"; segment?: boolean; meta? }): LineEntity',
    exampleCode: `import { createMedian, createTriangle, createTriangleCenter, getValue, isConcurrent } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);
const mA = createMedian('mA', tri, { vertex: 'A' });
const mB = createMedian('mB', tri, { vertex: 'B' });
const mC = createMedian('mC', tri, { vertex: 'C' });
const G = createTriangleCenter('G', tri, 'centroid');
return {
  lengthA: getValue(mA, 'length').value,
  concurrent: isConcurrent(mA, mB, mC),
  svg: renderSvg([tri, mA, mB, mC, G]),
};`,
  },
  createAltitude: {
    title: 'Đường cao của tam giác',
    summary: 'Dựng đoạn/đường cao hạ từ một đỉnh vuông góc xuống đường thẳng cạnh đối diện.',
    definition: 'Tính chân đường cao bằng phép chiếu vuông góc và nối với đỉnh; ba đường cao đồng quy tại trực tâm H.',
    signature: 'createAltitude(id: Identifier, triangle: TriangleEntity, options?: { vertex?: "A"|"B"|"C"; segment?: boolean; meta? }): LineEntity',
    exampleCode: `import { createAltitude, createTriangle, createTriangleCenter, getValue, isConcurrent } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);
const hA = createAltitude('hA', tri, { vertex: 'A' });
const hB = createAltitude('hB', tri, { vertex: 'B' });
const hC = createAltitude('hC', tri, { vertex: 'C' });
const H = createTriangleCenter('H', tri, 'orthocenter');
return {
  ha: getValue(hA, 'length').value,
  concurrent: isConcurrent(hA, hB, hC),
  svg: renderSvg([tri, hA, hB, hC, H]),
};`,
  },
  createMidsegment: {
    title: 'Đường trung bình tam giác và hình thang',
    summary: 'Dựng đoạn nối trung điểm hai cạnh bên của tam giác (đối diện vertex) hoặc của hình thang ABCD (đáy AB, CD).',
    definition: 'Với tam giác: createMidsegment(id, tri, { vertex }). Với hình thang/tứ giác ABCD: createMidsegment(id, A, B, C, D) nối trung điểm AD và BC.',
    signature: 'createMidsegment(id: Identifier, triangleOrA: TriangleEntity | PointInput, ...): LineEntity',
    exampleCode: `import { createLine, createMidsegment, createTriangle, getValue, isParallel } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);
const mn = createMidsegment('MN', tri, { vertex: 'C' });
const trapMid = createMidsegment('EF', [-4, 2], [-2, 2], [-1, 0], [-5, 0]);
return {
  parallelToAB: isParallel(mn, createLine('AB', [0, 0], [6, 0])),
  triangleMidLength: getValue(mn, 'length').value,
  trapezoidMidLength: getValue(trapMid, 'length').value,
  svg: renderSvg([tri, mn, trapMid]),
};`,
  },
  computeTangentLines: {
    title: 'Tiếp tuyến của đường tròn tại điểm hoặc từ điểm ngoài',
    summary: 'Trả về mảng 1 tiếp tuyến (nếu điểm nằm trên đường tròn) hoặc 2 tiếp tuyến (nếu điểm nằm ngoài đường tròn).',
    definition: 'Báo lỗi COMPUTATION_FAILED nếu điểm nằm hẳn bên trong đường tròn.',
    signature: 'computeTangentLines(point: PointInput, circle: CircleEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly LineEntity[]',
    exampleCode: `import { computeTangentLines, createCircle, createPoint, isTangent } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('cO', [0, 0], 3);
const P = createPoint('P', 5, 0);
const lines = computeTangentLines(P, c, { idPrefix: 't' });
return {
  count: lines.length,
  allTangent: lines.every((l) => isTangent(l, c)),
  svg: renderSvg([c, P, ...lines]),
};`,
  },
  createCircleDiameter: {
    title: 'Đường tròn đường kính AB',
    summary: 'Dựng đường tròn nhận đoạn thẳng AB hoặc LineEntity làm đường kính (tâm là trung điểm AB, bán kính AB/2).',
    definition: 'Hỗ trợ cả hai dạng gọi: createCircleDiameter(id, line) và createCircleDiameter(id, p1, p2).',
    signature: 'createCircleDiameter(id: Identifier, lineOrP1: LineEntity | PointInput, p2OrOpts?: PointInput | { meta? }, options?: { meta? }): CircleEntity',
    exampleCode: `import { createCircleDiameter, createLine, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const A = createPoint('A', -3, 0);
const B = createPoint('B', 3, 2);
const seg = createLine('AB', A, B, { segment: true });
const c = createCircleDiameter('cAB', A, B);
return {
  center: [c.center.x, c.center.y],
  radius: c.radius,
  svg: renderSvg([c, seg, A, B, c.center]),
};`,
  },
  createCircleFromPoints: {
    title: 'Đường tròn đi qua 3 điểm không thẳng hàng',
    summary: 'Dựng trực tiếp đường tròn ngoại tiếp 3 điểm (A, B, C) mà không cần tạo TriangleEntity trung gian.',
    definition: 'Tính tâm ngoại tiếp theo công thức tọa độ tương đối để giữ ổn định số; báo lỗi COMPUTATION_FAILED nếu 3 điểm thẳng hàng.',
    signature: 'createCircleFromPoints(id: Identifier, p1: PointInput, p2: PointInput, p3: PointInput, options?: { meta? }): CircleEntity',
    exampleCode: `import { createCircleFromPoints, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const A = createPoint('A', 0, 0);
const B = createPoint('B', 4, 0);
const C = createPoint('C', 0, 3);
const c = createCircleFromPoints('cABC', A, B, C);
return {
  center: [c.center.x, c.center.y],
  radius: c.radius,
  svg: renderSvg([c, A, B, C, c.center]),
};`,
  },
  projectPointOnPlane: {
    title: 'Hình chiếu vuông góc của điểm lên mặt phẳng Oxyz',
    summary: 'Tìm hình chiếu trực giao H của điểm M(x, y, z) lên mặt phẳng ax + by + cz + d = 0 trong Oxyz.',
    definition: 'Chiếu trực giao điểm M theo vectơ pháp tuyến của PlaneEntity và trả về PointEntity 3D.',
    signature: 'projectPointOnPlane(id: Identifier, point: PointInput, plane: PlaneEntity, options?: { meta? }): PointEntity',
    exampleCode: `import { computeDistance, createPlane, createPoint, projectPointOnPlane } from 'fastgeo';

const plane = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });
const M = createPoint('M', 2, 2, 2);
const H = projectPointOnPlane('H', M, plane);
return {
  projection: [H.x, H.y, H.z],
  distFromHToPlane: computeDistance(H, plane).value,
};`,
  },
  reflect: {
    title: 'Phép đối xứng qua điểm, đường thẳng 2D/3D và mặt phẳng Oxyz',
    summary: 'Biến đổi đối xứng thực thể qua tâm đối xứng, đường thẳng 2D/3D, trục { point, direction } hoặc mặt phẳng Oxyz.',
    definition: 'Hỗ trợ cả đối xứng phẳng lẫn không gian Oxyz (qua PlaneEntity, LineEntity 3D hoặc { point, direction }).',
    signature: 'reflect<T extends GeoEntity>(entity: T, axis: LineEntity | PlaneEntity | PointInput | ReflectAxis3D): T',
    exampleCode: `import { createLine, createPlane, createPoint, reflect } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const axis2d = createLine('d', [0, 0], [1, 1]);
const A = createPoint('A', 3, 1);
const A2 = reflect(A, axis2d);

const plane = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });
const M3 = createPoint('M3', 2, 2, 2);
const M3Ref = reflect(M3, plane);
return {
  reflected2D: [A2.x, A2.y],
  reflectedPlane3D: [M3Ref.x, M3Ref.y, M3Ref.z],
  svg: renderSvg([axis2d, A, A2]),
};`,
  },
  computeConicFoci: {
    title: 'Tiêu điểm đường cô-nic (Elip, Hypebol, Parabol)',
    summary: 'Trích xuất mảng 1 hoặc 2 tiêu điểm của ConicEntity từ thông số bán trục/tiêu cự hoặc hệ số bậc hai.',
    definition: 'Hỗ trợ ellipse, hyperbola, parabola và general conic (tính cả góc xoay rotation và tọa độ tâm).',
    signature: 'computeConicFoci(conic: ConicEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly PointEntity[]',
    exampleCode: `import { computeConicFoci, createConic } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const ell = createConic({ id: 'E', conicType: 'ellipse', center: [0, 0], semiMajor: 5, semiMinor: 3 });
const [F1, F2] = computeConicFoci(ell, { idPrefix: 'F' });
const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
const [HF1, HF2] = computeConicFoci(hyp, { idPrefix: 'HF' });
return {
  ellipseFoci: [[F1.x, F1.y], [F2.x, F2.y]],
  hyperbolaFoci: [[HF1.x, HF1.y], [HF2.x, HF2.y]],
  svg: renderSvg([F1, F2]),
};`,
  },
  createLine3D: {
    title: 'Đường thẳng trong không gian Oxyz (tham số / chính tắc)',
    summary: 'Khởi tạo đường thẳng 3D trong Oxyz từ điểm đi qua và vectơ chỉ phương hoặc từ hai điểm 3D.',
    definition: 'Lưu trữ is3D = true và vectơ chỉ phương đơn vị direction: [ux, uy, uz], tương thích với computeDistance, computeAngle, isParallel, isPerpendicular và intersectLines.',
    signature: 'createLine3D(id: Identifier, point: PointInput, direction: VectorEntity | Point3D, options?): LineEntity',
    exampleCode: `import { computeAngle, computeDistance, createLine3D, createPlane, formatGeo, intersectLines, isParallel } from 'fastgeo';

const d1 = createLine3D('d1', [1, 0, 2], [2, 0, 0]);
const d2 = createLine3D({ id: 'd2', point: [4, -1, 2], direction: [0, 3, 0] });
const planeXY = createPlane({ id: 'Oxy', point: [0, 0, 0], normal: [0, 0, 1] });
const hit = intersectLines('M', d1, d2);
return {
  formatted: formatGeo(d1),
  intersection: [hit.x, hit.y, hit.z],
  angleDeg: ((computeAngle(d1, d2).value ?? 0) * 180) / Math.PI,
  parallelToOxy: isParallel(d1, planeXY),
  distToOxy: computeDistance(d1, planeXY).value,
};`,
  },
  intersectPlanes: {
    title: 'Giao tuyến của hai mặt phẳng trong Oxyz',
    summary: 'Xác định đường thẳng giao tuyến (P) ∩ (Q) của hai mặt phẳng không song song trong không gian Oxyz.',
    definition: 'Tính vectơ chỉ phương bằng tích có hướng hai vectơ pháp tuyến và một điểm chung trên giao tuyến; báo lỗi COMPUTATION_FAILED nếu hai mặt phẳng song song hoặc trùng nhau.',
    signature: 'intersectPlanes(id: Identifier, p1: PlaneEntity, p2: PlaneEntity, options?: { tolerance?: number; meta? }): LineEntity',
    exampleCode: `import { computeDistance, createPlane, formatGeo, intersectPlanes, isParallel } from 'fastgeo';

const P = createPlane({ id: 'P', normal: [1, 1, 1], d: -3 });
const Q = createPlane({ id: 'Q', normal: [1, -1, 1], d: -1 });
const line = intersectPlanes('inter', P, Q);
return {
  line: formatGeo(line),
  direction: line.direction,
  parallelToP: isParallel(line, P),
  distP1ToQ: computeDistance(line.p1, Q).value,
};`,
  },
  computeConicAsymptotes: {
    title: 'Hai đường tiệm cận của Hypebol',
    summary: 'Tìm hai đường thẳng tiệm cận của đường hypebol từ bán trục hoặc phương trình bậc hai tổng quát.',
    definition: 'Hỗ trợ cả góc xoay rotation và hypebol nhập qua coefficients; báo lỗi COMPUTATION_FAILED nếu đường cô-nic không phải hypebol.',
    signature: 'computeConicAsymptotes(conic: ConicEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly LineEntity[]',
    exampleCode: `import { computeConicAsymptotes, createConic, formatGeo } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const hyp = createConic({ id: 'H', conicType: 'hyperbola', semiMajor: 3, semiMinor: 4 });
const [a1, a2] = computeConicAsymptotes(hyp, { idPrefix: 'asym' });
return {
  asymptote1: formatGeo(a1),
  asymptote2: formatGeo(a2),
  svg: renderSvg([a1, a2, hyp.center]),
};`,
  },
  computeConicDirectrices: {
    title: 'Đường chuẩn của đường cô-nic (Elip, Hypebol, Parabol)',
    summary: 'Tìm 2 đường chuẩn (elip khác đường tròn, hypebol) hoặc 1 đường chuẩn (parabol) của ConicEntity.',
    definition: 'Trả về các LineEntity vuông góc trục tiêu; báo lỗi COMPUTATION_FAILED nếu là đường tròn (tâm sai e = 0).',
    signature: 'computeConicDirectrices(conic: ConicEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly LineEntity[]',
    exampleCode: `import { computeConicDirectrices, computeConicFoci, computeDistance, createConic, formatGeo } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const par = createConic({ id: 'P', conicType: 'parabola', center: [1, -1], focalLength: 2 });
const [F] = computeConicFoci(par);
const [dir] = computeConicDirectrices(par);
return {
  directrix: formatGeo(dir),
  focusToDirectrix: computeDistance(F, dir).value,
  svg: renderSvg([dir, F]),
};`,
  },
  intersectSpherePlane: {
    title: 'Đường tròn giao tuyến của mặt cầu và mặt phẳng Oxyz',
    summary: 'Tìm đường tròn giao tuyến 3D (H, r) khi mặt phẳng (P) cắt mặt cầu (S) trong không gian Oxyz.',
    definition: 'Trả về CircleEntity 3D có tâm H là hình chiếu của tâm cầu xuống (P), bán kính r = sqrt(R^2 - d^2) và vectơ pháp tuyến normal; báo lỗi COMPUTATION_FAILED nếu không cắt hoặc tiếp xúc.',
    signature: 'intersectSpherePlane(id: Identifier, sphere: SphereEntity, plane: PlaneEntity, options?: { tolerance?: number; meta? }): CircleEntity',
    exampleCode: `import { createPlane, createSphere, formatGeo, getValue, intersectSpherePlane } from 'fastgeo';

const S = createSphere('S', [1, 2, -1], 5);
const P = createPlane({ id: 'P', normal: [0, 0, 1], d: -2 });
const cir = intersectSpherePlane('C', S, P);
return {
  formatted: formatGeo(cir),
  center: [cir.center.x, cir.center.y, cir.center.z],
  radius: cir.radius,
  area: getValue(cir, 'area').value,
};`,
  },
  intersectLineSphere: {
    title: 'Giao điểm của đường thẳng và mặt cầu Oxyz',
    summary: 'Tìm 0, 1 (tiếp xúc) hoặc 2 giao điểm 3D giữa đường thẳng (2D/3D) và mặt cầu trong không gian Oxyz.',
    definition: 'Chiếu tâm mặt cầu lên đường thẳng d để tính khoảng cách và giải tham số giao điểm; luôn trả về mảng PointEntity 3D bất biến.',
    signature: 'intersectLineSphere(line: LineEntity, sphere: SphereEntity, options?: { idPrefix?: string; tolerance?: number; meta? }): readonly PointEntity[]',
    exampleCode: `import { createLine3D, createSphere, intersectLineSphere } from 'fastgeo';

const S = createSphere({ id: 'S', p1: [0, 0, -5], p2: [0, 0, 5] });
const d = createLine3D('d', [3, 0, 0], [0, 1, 0]);
const hits = intersectLineSphere(d, S, { idPrefix: 'M' });
return {
  count: hits.length,
  points: hits.map((p) => [p.x, p.y, p.z]),
};`,
  },
  createTriangleCenter: {
    title: 'Các tâm đặc biệt của tam giác (cơ bản & HSG/Olympic)',
    summary: 'Dựng trọng tâm, tâm ngoại tiếp, nội tiếp, trực tâm, tâm 9 điểm, Lemoine, Gergonne, Nagel, Feuerbach, Fermat, Spieker, Bevan, Brocard, Schiffler, Kosnita, Steiner, Tarry, Taylor, Isodynamic 1/2, Terquem, Musselman và Johnson.',
    definition: 'Hỗ trợ đầy đủ bộ TriangleCenterKind chuẩn hình học phẳng và Olympic Toán (bao gồm X(15)/X(16), X(495), X(1157), Terquem, Taylor).',
    signature: 'createTriangleCenter(id: Identifier, triangle: TriangleEntity, centerType: TriangleCenterKind, options?: { vertex?: TriangleVertexKind; point?: PointInput; meta? }): PointEntity',
    exampleCode: `import { createTriangle, createTriangleCenter } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [8, 0], [2.5, 5.5]);
const S1 = createTriangleCenter('S1', tri, 'isodynamic-1');
const S2 = createTriangleCenter('S2', tri, 'isodynamic-2');
const Tay = createTriangleCenter('Tay', tri, 'taylor');
const Ter = createTriangleCenter('Ter', tri, 'terquem');
const Mus = createTriangleCenter('Mus', tri, 'musselman');
const Jon = createTriangleCenter('Jon', tri, 'johnson');
return {
  isodynamic1: [S1.x, S1.y],
  isodynamic2: [S2.x, S2.y],
  taylor: [Tay.x, Tay.y],
  terquemOfG: [Ter.x, Ter.y],
  musselman: [Mus.x, Mus.y],
  johnsonMidpoint: [Jon.x, Jon.y],
  svg: renderSvg([tri, S1, Tay, Mus, Jon]),
};`,
  },
  createConjugatePoint: {
    title: 'Điểm liên hợp & điểm cực (đẳng giác, đẳng cự, điều hòa, cực cô-nic/mặt cầu, Terquem)',
    summary: 'Tính điểm liên hợp đẳng giác, đẳng cự, liên hợp điều hòa, điểm cực của đường thẳng qua đường tròn/cô-nic, cực của mặt phẳng qua mặt cầu và điểm Terquem.',
    definition: 'Hỗ trợ isogonal, isotomic, cyclocevian / terquem-point đối với tam giác; harmonic đối với 3 điểm; pole đối với đường tròn, cô-nic (2D) và mặt cầu + mặt phẳng (3D).',
    signature: 'createConjugatePoint(id: Identifier, target: ConjugateTarget, conjugateType: ConjugateKind, options?: { meta? }): PointEntity',
    exampleCode: `import { createConic, createConjugatePoint, createLine, createPlane, createSphere, createTriangle, createTriangleCenter } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);
const G = createTriangleCenter('G', tri, 'centroid');
const K = createConjugatePoint('K', { triangle: tri, point: G }, 'isogonal');
const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const polarLine = createLine('d', [2.5, -3], [2.5, 3]);
const conicPole = createConjugatePoint('P_conic', { conic: ell, line: polarLine }, 'pole');
const sph = createSphere('S', [1, 2, 3], 4);
const pl = createPlane({ id: 'Pl', polarOf: { sphere: sph, point: [1, 2, 11] } });
const spherePole = createConjugatePoint('P_sph', { sphere: sph, plane: pl }, 'pole');
return {
  isogonalOfG: [K.x, K.y],
  conicPole: [conicPole.x, conicPole.y],
  spherePole: [spherePole.x, spherePole.y, spherePole.z],
  svg: renderSvg([tri, G, K, ell, polarLine, conicPole]),
};`,
  },
  createSimilarityCenter: {
    title: 'Tâm vị tự (2 đường tròn/cầu) & Tâm đồng dạng xoắn (2 đoạn thẳng)',
    summary: 'Tìm tâm vị tự ngoài/trong của hai đường tròn 2D hoặc hai mặt cầu Oxyz, và tìm tâm đồng dạng xoắn (spiral similarity center) biến đoạn AB thành đoạn CD trong 2D hoặc 3D đồng phẳng.',
    definition: 'Với 2 hình tròn/cầu: S+ = (r1*O2 - r2*O1)/(r1 - r2), S- = (r1*O2 + r2*O1)/(r1 + r2). Với 2 đoạn AB và CD: s = (b*c - a*d)/((b - a) - (d - c)) trên mặt phẳng phức địa phương.',
    signature: 'createSimilarityCenter(id, c1OrSeg1, c2OrSeg2, options?) | createSimilarityCenter(id, A, B, C, D, options?)',
    exampleCode: `import { createCircle, createSimilarityCenter } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c1 = createCircle('c1', [0, 0], 3);
const c2 = createCircle('c2', [6, 0], 1);
const Splus = createSimilarityCenter('S_ext', c1, c2, { kind: 'external' });
const Sminus = createSimilarityCenter('S_int', c1, c2, { kind: 'internal' });
const Sspiral = createSimilarityCenter('S_sp', [1, 0], [3, 0], [0, 2], [0, 6]);
return {
  external: [Splus.x, Splus.y],
  internal: [Sminus.x, Sminus.y],
  spiralCenter: [Sspiral.x, Sspiral.y],
  svg: renderSvg([c1, c2, Splus, Sminus, Sspiral]),
};`,
  },
  createOrthopole: {
    title: 'Điểm trực cực (Orthopole) của đường thẳng đối với tam giác',
    summary: 'Tìm điểm đồng quy của 3 đường thẳng hạ từ hình chiếu các đỉnh lên đường thẳng d vuông góc với các cạnh tương ứng.',
    definition: 'Chiếu A, B xuống d được A\', B\'; lấy giao điểm đường thẳng qua A\' vuông góc BC và qua B\' vuông góc CA.',
    signature: 'createOrthopole(id: Identifier, triangle: TriangleEntity, line: LineEntity, options?: { meta? }): PointEntity',
    exampleCode: `import { createLine, createOrthopole, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);
const d = createLine('d', [-1, 2], [7, 3]);
const Op = createOrthopole('Op', tri, d);
return {
  orthopole: [Op.x, Op.y],
  svg: renderSvg([tri, d, Op]),
};`,
  },
  createMiquelPoint: {
    title: 'Điểm Miquel của tứ giác hoặc tứ giác toàn phần',
    summary: 'Tìm điểm đồng quy chung của 4 đường tròn ngoại tiếp 4 tam giác tạo bởi tứ giác ABCD hoặc 4 đường thẳng l1, l2, l3, l4.',
    definition: 'Tính qua phép đối xứng đỉnh qua đường nối tâm hai đường tròn ngoại tiếp; hỗ trợ truyền 4 điểm, 4 đường thẳng hoặc object options.',
    signature: 'createMiquelPoint(id: Identifier, aOrL1, bOrL2, cOrL3, dOrL4, options?): PointEntity',
    exampleCode: `import { createMiquelPoint, createPoint } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const A = createPoint('A', 0, 0);
const B = createPoint('B', 5, 0);
const C = createPoint('C', 4, 3);
const D = createPoint('D', 1, 2);
const M = createMiquelPoint('M', A, B, C, D);
return {
  miquel: [M.x, M.y],
  svg: renderSvg([A, B, C, D, M]),
};`,
  },
  createArcMidpoint: {
    title: 'Điểm chính giữa cung trên (O) hoặc trên đường tròn bất kỳ',
    summary: 'Tìm điểm chính giữa cung BC không chứa (hoặc chứa) đỉnh A trên (ABC), hoặc trung điểm cung nhỏ/lớn/gần điểm tham chiếu P1P2 trên đường tròn.',
    definition: 'Với tam giác, điểm chính giữa cung BC không chứa A là giao phân giác trong góc A với (O); với đường tròn hỗ trợ major, refPoint và which: 1 | 2.',
    signature: 'createArcMidpoint(id: Identifier, triOrCircle, p1OrOpts?, p2?, circleOpts?): PointEntity',
    exampleCode: `import { createArcMidpoint, createCircle, createSpecialCircle, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [6, 0], [2, 4]);
const circum = createSpecialCircle('O', tri, 'circumcircle');
const Ma = createArcMidpoint('Ma', tri, { vertex: 'A' });
const c = createCircle('C0', [0, 0], 5);
const Mnear = createArcMidpoint('Mnear', c, [5, 0], [0, 5], { refPoint: [4, 4] });
return {
  internalArcMidpoint: [Ma.x, Ma.y],
  circleArcMidpoint: [Mnear.x, Mnear.y],
  svg: renderSvg([tri, circum, Ma]),
};`,
  },
  createTheoremLine: {
    title: 'Đường thẳng định lý, Đường đối cực & Đường đặc biệt (HSG / Olympic & 3D)',
    summary: 'Dựng Euler, Simson, Steiner, Newton–Gauss, Pascal, Pappus, trục Desargues/Lemoine/trực tâm, Droz–Farny, Monge, đường đối cực qua đường tròn/cô-nic (polar), trilinear-polar, isogonal-line, splitter, cleaver, trục phân giác ngoài, chord-of-contact, butterfly-chord và đường vuông góc chung 3D.',
    definition: 'Hỗ trợ toàn bộ TheoremLineKind cho tam giác, tứ giác, đường tròn, cô-nic (bao gồm polar và chord-of-contact) và cặp đường chéo nhau Oxyz.',
    signature: 'createTheoremLine(id: Identifier, target: TheoremLineTarget, lineType: TheoremLineKind, options?: TheoremLineOptions): LineEntity',
    exampleCode: `import { createConic, createMedian, createSpecialCircle, createTheoremLine, createTriangle, createTriangleCenter, formatGeo } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [8, 0], [2.5, 5.5]);
const K = createTriangleCenter('K', tri, 'symmedian');
const euler = createTheoremLine('Euler', tri, 'euler');
const triPolar = createTheoremLine('TP', { triangle: tri, point: K }, 'trilinear-polar');
const medA = createMedian('mA', tri, { vertex: 'A' });
const symLine = createTheoremLine('Iso', { line: medA, triangle: tri, vertex: 'A' }, 'isogonal-line');
const spA = createTheoremLine('SpA', tri, 'splitter', { vertex: 'A' });
const clA = createTheoremLine('ClA', tri, 'cleaver', { vertex: 'A' });
const extAx = createTheoremLine('ExtAx', tri, 'external-bisector-axis');
const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const conicPolar = createTheoremLine('Epolar', { conic: ell, point: [10, 0] }, 'polar');
return {
  euler: formatGeo(euler),
  trilinearPolarOfK: formatGeo(triPolar),
  symmedianLine: formatGeo(symLine),
  splitter: formatGeo(spA),
  cleaver: formatGeo(clA),
  externalBisectorAxis: formatGeo(extAx),
  conicPolar: formatGeo(conicPolar),
  svg: renderSvg([tri, createSpecialCircle('O', tri, 'circumcircle'), euler, spA, clA]),
};`,
  },
  createSpecialCircle: {
    title: 'Đường tròn đặc biệt tam giác, Olympic & đường tròn tiếp xúc Apollonius',
    summary: 'Dựng ngoại tiếp, nội tiếp, bàng tiếp, 9 điểm, Apollonius, trực giao, đồng trục (coaxial), Mixtilinear, Spieker, Fuhrmann, Brocard, Lemoine 1/2, Taylor, Tucker, Adams, Hagge, Pedal, Terquem-circle và 5 bài toán tiếp xúc.',
    definition: 'Hỗ trợ 25 loại SpecialCircleKind với tham số { vertex, ratio, t, lambda, solution, contact }.',
    signature: 'createSpecialCircle(id: Identifier, target: SpecialCircleTarget, circleType: SpecialCircleKind, options?: SpecialCircleOptions): CircleEntity',
    exampleCode: `import { createCircle, createSpecialCircle, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [0, 0], [8, 0], [2.5, 5.5]);
const terqCircle = createSpecialCircle('Terq', { triangle: tri, point: [3.2, 1.9] }, 'terquem-circle');
const c1 = createCircle('c1', [-2, 0], 4);
const c2 = createCircle('c2', [4, 0], 4);
const coax = createSpecialCircle('Coax', { c1, c2 }, 'coaxial', { t: 0.4 });
return {
  terquemRadius: terqCircle.radius,
  coaxialCenter: [coax.center.x, coax.center.y],
  coaxialRadius: coax.radius,
  svg: renderSvg([tri, terqCircle, c1, c2, coax]),
};`,
  },
  computePolygonPerimeter: {
    title: 'Chu vi đa giác bất kỳ (2D/3D)',
    summary: 'Tính tổng độ dài các cạnh của đa giác khép kín từ mảng tọa độ đỉnh (từ 3 đỉnh trở lên).',
    definition: 'Dùng phép cộng bù sai Kahan để tính chu vi chính xác cho tam giác, tứ giác và n-giác trong 2D hoặc 3D.',
    signature: 'computePolygonPerimeter(points: readonly PointInput[]): MathValue',
    exampleCode: `import { computePolygonArea, computePolygonPerimeter } from 'fastgeo';

const rect = [[0, 0], [4, 0], [4, 3], [0, 3]];
return {
  perimeter: computePolygonPerimeter(rect).value,
  area: computePolygonArea(rect).value,
};`,
  },
  computeTriangleLengths: {
    title: 'Độ dài đường cao, trung tuyến và phân giác tam giác',
    summary: 'Tính bộ ba [v_a, v_b, v_c] cho cạnh, đường cao (ha, hb, hc), trung tuyến (ma, mb, mc), phân giác trong và ngoài.',
    definition: 'Hỗ trợ kind = "side" | "altitude" | "median" | "bisector" | "external-bisector"; tương đồng getValue(tri, "ha" | "ma" | "la").',
    signature: 'computeTriangleLengths(triangle: TriangleEntity, kind: TriangleLengthKind): readonly [MathValue, MathValue, MathValue]',
    exampleCode: `import { computeTriangleLengths, createTriangle, getValue } from 'fastgeo';

const tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);
const altitudes = computeTriangleLengths(tri, 'altitude').map((x) => x.value);
const medians = computeTriangleLengths(tri, 'median').map((x) => x.value);
const bisectors = computeTriangleLengths(tri, 'bisector').map((x) => x.value);
return {
  semiperimeter: getValue(tri, 'semiperimeter').value,
  altitudes,
  medians,
  bisectors,
};`,
  },
  computeChordLength: {
    title: 'Độ dài dây cung đường tròn / cung tròn / hình quạt',
    summary: 'Tính độ dài dây cung cắt bởi đường thẳng, theo khoảng cách tới tâm, góc ở tâm hoặc từ Arc/Sector.',
    definition: 'Công thức 2*sqrt(R^2 - d^2) hoặc 2*R*sin(theta/2); trả về 0 khi tiếp xúc và báo lỗi nếu đường thẳng không cắt đường tròn.',
    signature: 'computeChordLength(circleOrArcOrRadius, lineOrParam?, options?): MathValue',
    exampleCode: `import { computeChordLength, createCircle, createLine } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('cO', [0, 0], 5);
const sec = createLine('d', [-6, 3], [6, 3]);
return {
  chordFromLine: computeChordLength(c, sec).value,
  chordFromAngle60Deg: computeChordLength(5, Math.PI / 3, { mode: 'angle' }).value,
  svg: renderSvg([c, sec]),
};`,
  },
  computeCircularSegmentArea: {
    title: 'Diện tích hình viên phân (phần nhỏ và phần lớn)',
    summary: 'Tính diện tích hình viên phân từ Arc/Sector, từ (circle, line) hoặc từ bán kính và góc ở tâm.',
    definition: 'S = 0.5 * R^2 * (theta - sin(theta)); hỗ trợ { major: true } khi lấy phần viên phân lớn.',
    signature: 'computeCircularSegmentArea(circleOrArcOrRadius, lineOrAngle?, options?): MathValue',
    exampleCode: `import { computeCircularSegmentArea, createCircle, createLine } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('cO', [0, 0], 5);
const sec = createLine('d', [-6, 3], [6, 3]);
return {
  minorArea: computeCircularSegmentArea(c, sec).value,
  majorArea: computeCircularSegmentArea(c, sec, { major: true }).value,
  fromRadiusAngle90Deg: computeCircularSegmentArea(4, Math.PI / 2).value,
  svg: renderSvg([c, sec]),
};`,
  },
  computeAnnulusArea: {
    title: 'Diện tích hình vành khăn',
    summary: 'Tính diện tích phần nằm giữa hai đường tròn đồng tâm theo công thức pi * (R^2 - r^2).',
    definition: 'Hỗ trợ truyền hai bán kính (R, r) hoặc hai CircleEntity đồng tâm.',
    signature: 'computeAnnulusArea(outerCircleOrRadius: CircleEntity | number, innerCircleOrRadius: CircleEntity | number, options?): MathValue',
    exampleCode: `import { computeAnnulusArea, createCircle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const cOut = createCircle('cOut', [0, 0], 5);
const cIn = createCircle('cIn', [0, 0], 3);
return {
  fromRadii: computeAnnulusArea(5, 3).value,
  fromCircles: computeAnnulusArea(cOut, cIn).value,
  svg: renderSvg([cOut, cIn]),
};`,
  },
  computeSegmentRatio: {
    title: 'Tỉ số đoạn thẳng, Tỉ số đơn & Tỉ số kép xạ ảnh (Cross-ratio)',
    summary: 'Tính tỉ số độ dài |AB|/|CD|, tỉ số có hướng trên đoạn song song, tỉ số đơn (A, B; C) và tỉ số kép (A, B; C, D) của hàng điểm/chùm 4 đường thẳng.',
    definition: 'Hỗ trợ mode: "ratio" | "signed" | "simple-ratio" | "cross-ratio"; với 4 điểm liên hợp điều hòa (A, B; C, D) = -1.',
    signature: 'computeSegmentRatio(aOrSeg1, bOrSeg2, cOrOpts?, d?, options?): MathValue',
    exampleCode: `import { computeSegmentRatio, createConjugatePoint, createLine, createPoint } from 'fastgeo';

const A = createPoint('A', 0, 0);
const B = createPoint('B', 6, 0);
const C = createPoint('C', 2, 0);
const D = createConjugatePoint('D', { a: A, b: B, c: C }, 'harmonic');
const s1 = createLine('AB', A, B, { segment: true });
const s2 = createLine('CD', [0, 0], [0, 2], { segment: true });
return {
  ratioLines: computeSegmentRatio(s1, s2).value,
  simpleRatio: computeSegmentRatio(A, B, C, { mode: 'simple-ratio' }).value,
  crossRatio: computeSegmentRatio(A, B, C, D, { mode: 'cross-ratio' }).value,
};`,
  },
  computeTrigRatios: {
    title: 'Tỉ số lượng giác sin, cos, tan, cot của góc',
    summary: 'Tính đồng thời 4 tỉ số lượng giác sin, cos, tan, cot từ số đo góc (radian) hoặc từ 3 điểm A-B-C.',
    definition: 'Trả về MathValue với display = "undefined" (value = null) tại các điểm không xác định của tan hoặc cot.',
    signature: 'computeTrigRatios(angleOrA: number | MathValue | PointInput, vertex?: PointInput, c?: PointInput): TrigRatiosResult',
    exampleCode: `import { computeTrigRatios } from 'fastgeo';

const r60 = computeTrigRatios(Math.PI / 3);
const rABC = computeTrigRatios([4, 0], [0, 0], [0, 3]);
return {
  sin60: r60.sin.value,
  cos60: r60.cos.value,
  tan60: r60.tan.value,
  cot60: r60.cot.value,
  rightAngleTan: rABC.tan.display,
};`,
  },
  solveRightTriangle: {
    title: 'Giải hệ thức lượng trong tam giác vuông',
    summary: 'Giải toàn bộ cạnh huyền a, hai cạnh góc vuông b, c, đường cao h, hình chiếu b\', c\', góc nhọn, diện tích và chu vi.',
    definition: 'Nhận vào TriangleEntity vuông hoặc bất kỳ cặp thông số độc lập nào (b, c), (a, h), (h, bPrime), (a, angleB), v.v.',
    signature: 'solveRightTriangle(input: TriangleEntity | RightTriangleInput): RightTriangleMetrics',
    exampleCode: `import { solveRightTriangle } from 'fastgeo';

const sol = solveRightTriangle({ h: 4.8, bPrime: 3.6 });
return {
  a: sol.a.value,
  b: sol.b.value,
  c: sol.c.value,
  cPrime: sol.cPrime.value,
  area: sol.area.value,
  perimeter: sol.perimeter.value,
};`,
  },
  computeRegularPolygon: {
    title: 'Chu vi, diện tích và bán kính đa giác đều n cạnh',
    summary: 'Tính đầy đủ cạnh a, bán kính ngoại tiếp R, nội tiếp r (trung đoạn), chu vi, diện tích, góc trong và góc ngoài.',
    definition: 'Hỗ trợ truyền một trong ba đại lượng { side }, { circumradius }, hoặc { inradius } với số cạnh n >= 3.',
    signature: 'computeRegularPolygon(sides: number, spec: RegularPolygonSpec): RegularPolygonMetrics',
    exampleCode: `import { computeRegularPolygon } from 'fastgeo';

const hex = computeRegularPolygon(6, { side: 4 });
return {
  circumradius: hex.circumradius.value,
  inradius: hex.inradius.value,
  perimeter: hex.perimeter.value,
  area: hex.area.value,
  interiorDeg: (hex.interiorAngle.value * 180) / Math.PI,
};`,
  },
  computeQuadrilateralMetrics: {
    title: 'Diện tích và chu vi các tứ giác đặc biệt THCS',
    summary: 'Tính diện tích, chu vi và thông số phụ cho hình vuông, hình chữ nhật, hình bình hành, hình thoi và hình thang.',
    definition: 'Hỗ trợ đầy đủ các bộ tham số kích thước quen thuộc như hai đường chéo hình thoi, hai đáy & chiều cao hình thang (hoặc hình thang cân).',
    signature: 'computeQuadrilateralMetrics(kind: SpecialQuadrilateralKind, spec: SpecialQuadrilateralSpec): QuadrilateralMetrics',
    exampleCode: `import { computeQuadrilateralMetrics } from 'fastgeo';

const rhombus = computeQuadrilateralMetrics('rhombus', { d1: 6, d2: 8 });
const trapezoid = computeQuadrilateralMetrics('trapezoid', { base1: 4, base2: 10, height: 4, isosceles: true });
return {
  rhombusArea: rhombus.area.value,
  rhombusPerimeter: rhombus.perimeter.value,
  trapezoidArea: trapezoid.area.value,
  trapezoidMidsegment: trapezoid.midsegment?.value,
  trapezoidPerimeter: trapezoid.perimeter.value,
};`,
  },
  computeDotProduct: {
    title: 'Tích vô hướng hai vectơ (Oxy / Oxyz)',
    summary: 'Tính tích vô hướng u . v = dx1*dx2 + dy1*dy2 (+ dz1*dz2) từ hai VectorEntity hoặc bộ tọa độ 2D/3D.',
    definition: 'Hỗ trợ cả vectơ 2D trong Oxy và vectơ 3D trong Oxyz.',
    signature: 'computeDotProduct(u: VectorInput, v: VectorInput): MathValue',
    exampleCode: `import { computeDotProduct, createVector } from 'fastgeo';

const u = createVector('u', 1, 2, -1);
const v = createVector('v', 3, -1, 4);
return {
  dot3D: computeDotProduct(u, v).value,
  dotOrthogonal2D: computeDotProduct([3, 4], [-4, 3]).value,
};`,
  },
  computeCrossProduct: {
    title: 'Tích có hướng hai vectơ trong không gian Oxyz',
    summary: 'Tính tích có hướng [u, v] = u x v trả về VectorEntity 3D trực giao với cả hai vectơ.',
    definition: 'Dùng để tìm vectơ pháp tuyến mặt phẳng, diện tích hình bình hành/tam giác trong Oxyz.',
    signature: 'computeCrossProduct(u: VectorInput, v: VectorInput, options?: CrossProductOptions): VectorEntity',
    exampleCode: `import { computeCrossProduct, createVector, getValue } from 'fastgeo';

const u = createVector('u', 1, 2, -1);
const v = createVector('v', 3, -1, 4);
const w = computeCrossProduct(u, v, { id: 'uxv' });
return {
  dx: w.dx,
  dy: w.dy,
  dz: w.dz,
  magnitude: getValue(w, 'length').value,
};`,
  },
  computeTripleProduct: {
    title: 'Tích hỗn tạp ba vectơ [u, v] . w trong Oxyz',
    summary: 'Tính định thức cấp ba [u, v] . w để kiểm tra đồng phẳng và tính thể tích khối không gian.',
    definition: 'Trả về MathValue có dấu; bằng 0 khi và chỉ khi ba vectơ đồng phẳng.',
    signature: 'computeTripleProduct(u: VectorInput, v: VectorInput, w: VectorInput): MathValue',
    exampleCode: `import { computeTripleProduct, createVector } from 'fastgeo';

const u = createVector('u', 1, 2, -1);
const v = createVector('v', 3, -1, 4);
const w = [2, 1, 5];
return {
  tripleProduct: computeTripleProduct(u, v, w).value,
  coplanarCheck: computeTripleProduct([1, 0, 0], [0, 1, 0], [2, 3, 0]).value,
};`,
  },
  computeTetrahedronVolume: {
    title: 'Thể tích khối tứ diện ABCD trong Oxyz',
    summary: 'Tính V_ABCD = (1/6) | [AB, AC] . AD | từ bốn điểm bất kỳ trong không gian.',
    definition: 'Tương thích cả PointEntity và bộ tọa độ [x, y, z].',
    signature: 'computeTetrahedronVolume(a: PointInput, b: PointInput, c: PointInput, d: PointInput): MathValue',
    exampleCode: `import { computeTetrahedronVolume, createPoint } from 'fastgeo';

const A = createPoint('A', 0, 0, 0);
const B = createPoint('B', 3, 0, 0);
const C = createPoint('C', 0, 4, 0);
const D = createPoint('D', 0, 0, 5);
return {
  volume: computeTetrahedronVolume(A, B, C, D).value,
};`,
  },
  computeParallelepipedVolume: {
    title: 'Thể tích khối hộp từ 3 cạnh hoặc 4 đỉnh (Oxyz)',
    summary: 'Tính |[u, v] . w| từ 3 vectơ cạnh chung đỉnh hoặc từ 4 điểm (A, B, C, D) đại diện cho AB, AC, AD.',
    definition: 'Hỗ trợ hai overload: (u, v, w) cho 3 vectơ và (A, B, C, D) cho 4 đỉnh.',
    signature: 'computeParallelepipedVolume(uOrA, vOrB, wOrC, d?): MathValue',
    exampleCode: `import { computeParallelepipedVolume } from 'fastgeo';

return {
  fromVectors: computeParallelepipedVolume([1, 2, -1], [3, -1, 4], [2, 1, 5]).value,
  fromPoints: computeParallelepipedVolume([0, 0, 0], [3, 0, 0], [0, 4, 0], [0, 0, 5]).value,
};`,
  },
  computeSphereSectionRadius: {
    title: 'Bán kính đường tròn giao tuyến mặt cầu và mặt phẳng',
    summary: 'Tính r = sqrt(R^2 - d(I, (P))^2); trả về 0 khi tiếp xúc và báo lỗi nếu mặt phẳng không cắt mặt cầu.',
    definition: 'Phục vụ bài toán thiết diện mặt cầu cắt bởi mặt phẳng trong Oxyz.',
    signature: 'computeSphereSectionRadius(sphere: SphereEntity, plane: PlaneEntity, options?): MathValue',
    exampleCode: `import { computeSphereSectionRadius, createPlane, createSphere } from 'fastgeo';

const S = createSphere('S', [1, 2, 3], 5);
const P = createPlane('P', [1, 2, 6], [0, 0, 1]);
return {
  sectionRadius: computeSphereSectionRadius(S, P).value,
};`,
  },
  computeFocalRadii: {
    title: 'Bán kính qua tiêu của điểm trên đường Cô-nic',
    summary: 'Tính các khoảng cách từ điểm M đến các tiêu điểm (MF1, MF2 cho Elip/Hypebol; MF cho Parabol).',
    definition: 'Có tùy chọn { requireOnConic: true } để kiểm tra điểm M có thực sự nằm trên Cô-nic hay không.',
    signature: 'computeFocalRadii(conic: ConicEntity, point: PointInput, options?): readonly MathValue[]',
    exampleCode: `import { computeFocalRadii, createConic, getValue } from 'fastgeo';

const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const M = [5 * Math.cos(0.7), 3 * Math.sin(0.7)];
const radii = computeFocalRadii(ell, M, { requireOnConic: true });
return {
  mf1: radii[0].value,
  mf2: radii[1].value,
  perimeter: getValue(ell, 'perimeter').value,
};`,
  },
  computeSolidMetrics: {
    title: 'Diện tích xung quanh, toàn phần & thể tích khối không gian THPT',
    summary: 'Tính kích thước, S_xq, S_tp và thể tích V cho hình nón, trụ, nón cụt, cầu, lập phương, hộp chữ nhật, lăng trụ, chóp và tứ diện.',
    definition: 'Hỗ trợ cả tham số hình học (bán kính, chiều cao, đường sinh) lẫn tọa độ 3D đa diện (basePoints, apex, vertices).',
    signature: 'computeSolidMetrics(kind: SolidKind, spec: SolidSpec): SolidMetrics',
    exampleCode: `import { computeSolidMetrics } from 'fastgeo';

const cone = computeSolidMetrics('cone', { radius: 3, height: 4 });
const cyl = computeSolidMetrics('cylinder', { diameter: 6, height: 5 });
const pyr = computeSolidMetrics('pyramid', {
  basePoints: [[0, 0, 0], [4, 0, 0], [4, 4, 0], [0, 4, 0]],
  apex: [2, 2, 6],
});
return {
  coneSlant: cone.slantHeight?.value,
  coneTotalArea: cone.totalArea?.value,
  coneVolume: cone.volume.value,
  cylVolume: cyl.volume.value,
  pyramidVolume: pyr.volume.value,
};`,
  },
  computeDistanceExtrema: {
    title: 'Cực trị khoảng cách từ điểm đến đường tròn, mặt cầu hoặc Cô-nic',
    summary: 'Tìm khoảng cách ngắn nhất, dài nhất và các điểm đạt cực trị từ điểm P tới CircleEntity, SphereEntity hoặc ConicEntity.',
    definition: 'Dùng giải tích chính xác cho đường tròn/mặt cầu/parabol và tối ưu chuẩn xác cho elip/hypebol.',
    signature: 'computeDistanceExtrema(point: PointInput, target: CircleEntity | SphereEntity | ConicEntity, options?): DistanceExtremaResult',
    exampleCode: `import { computeDistanceExtrema, createCircle, createConic, createSphere } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('cO', [1, 2], 3);
const resC = computeDistanceExtrema([5, 5], c);
const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const resEll = computeDistanceExtrema([10, 0], ell);
const sph = createSphere('S', [0, 0, 0], 4);
const resSph = computeDistanceExtrema([0, 6, 8], sph);
return {
  circleMin: resC.minDistance.value,
  circleMax: resC.maxDistance?.value,
  ellipseMin: resEll.minDistance.value,
  sphereMax: resSph.maxDistance?.value,
  svg: renderSvg([c, resC.closestPoint, resC.farthestPoint]),
};`,
  },
  solveLinePlaneExtrema: {
    title: 'Bài toán cực trị trên đường thẳng Oxy hoặc mặt phẳng Oxyz',
    summary: 'Giải min(MA + MB), max|MA - MB|, min(sum w_i MP_i^2) và min|sum w_i vec(MP_i)| với M chạy trên đường thẳng hoặc mặt phẳng.',
    definition: 'Hỗ trợ đường thẳng 2D/3D và mặt phẳng 3D với phép đối xứng giải tích và tâm tỉ cự.',
    signature: 'solveLinePlaneExtrema(target: LineEntity | PlaneEntity, points: readonly PointInput[], options?): LinePlaneExtremaResult',
    exampleCode: `import { createLine, createPlane, solveLinePlaneExtrema } from 'fastgeo';

const ox = createLine('ox', [0, 0], [1, 0]);
const sumMin = solveLinePlaneExtrema(ox, [[0, 1], [4, 3]], { objective: 'sum-distances' });
const diffMax = solveLinePlaneExtrema(ox, [[0, 1], [2, 3]], { objective: 'diff-distances' });
const pZ0 = createPlane('P', [0, 0, 0], [0, 0, 1]);
const vecMin = solveLinePlaneExtrema(pZ0, [[1, 2, 3], [4, -1, 6]], {
  objective: 'weighted-vector',
  weights: [2, 1],
});
return {
  sumMinPoint: [sumMin.point.x, sumMin.point.y],
  sumMinValue: sumMin.value.value,
  diffMaxPoint: [diffMax.point.x, diffMax.point.y],
  vecMinPoint: [vecMin.point.x, vecMin.point.y, vecMin.point.z],
  vecMinValue: vecMin.value.value,
};`,
  },
  createLine: {
    title: 'Khởi tạo đường thẳng 2D/3D (hệ số góc, đoạn chắn, góc, pháp tuyến, song song/vuông góc)',
    summary: 'Tạo LineEntity theo 2 điểm, phương trình tổng quát, slope+intercept, intercepts, horizontal/vertical, angle, normal, parallelTo hoặc perpTo (2D & 3D).',
    definition: 'Hỗ trợ cả đường thẳng Oxy và đoạn/đường thẳng Oxyz khi đầu vào có tọa độ z hoặc tham chiếu đường 3D.',
    signature: 'createLine(options: CreateLineOptions) | createLine(id, p1, p2, options?)',
    exampleCode: `import { createLine, isPerpendicular } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const lSlope = createLine({ id: 'd1', slope: 1, intercept: 1 });
const lInt = createLine({ id: 'd2', intercepts: [4, 4] });
const lVert = createLine({ id: 'd3', vertical: 2 });
const lHoriz = createLine({ id: 'd4', horizontal: 3 });
return {
  slopeEq: [lSlope.a, lSlope.b, lSlope.c],
  interceptEq: [lInt.a, lInt.b, lInt.c],
  orthogonalAxes: isPerpendicular(lVert, lHoriz),
  svg: renderSvg([lSlope, lInt, lVert, lHoriz]),
};`,
  },
  createPlane: {
    title: 'Khởi tạo mặt phẳng Oxyz (VTCP, đoạn chắn, tiếp diện, phân giác, đẳng phương, mặt đối cực)',
    summary: 'Tạo PlaneEntity 3D qua 3 điểm, điểm + pháp tuyến, 2 VTCP, đoạn chắn, mặt tọa độ (xy/yz/zx), trung trực đoạn 3D, tiếp diện mặt cầu, mặt phân giác, mặt phẳng đẳng phương hoặc mặt phẳng đối cực polarOf của điểm qua mặt cầu.',
    definition: 'Mặt phẳng được chuẩn hóa dạng ax + by + cz + d = 0 với normal đơn vị.',
    signature: 'createPlane(options: CreatePlaneOptions) | createPlane(id, point, normal, options?)',
    exampleCode: `import { computeDistance, createPlane, createSphere, formatGeo } from 'fastgeo';

const oxy = createPlane({ id: 'Oxy', special: 'Oxy' });
const pInt = createPlane({ id: 'P', intercepts: [2, 3, 6] });
const sph = createSphere('S', [0, 0, 0], 3);
const pTan = createPlane({ id: 'T', tangentTo: sph, at: [1, 2, 2] });
const pPolar = createPlane({ id: 'Pol', polarOf: { sphere: sph, point: [0, 0, 9] } });
return {
  oxy: formatGeo(oxy),
  pInt: formatGeo(pInt),
  distToSphereCenter: computeDistance([0, 0, 0], pTan).value,
  polarPlane: formatGeo(pPolar),
};`,
  },
  createCircle: {
    title: 'Khởi tạo đường tròn 2D/3D (hệ số bậc 2, đường kính, 3 điểm, đồng tâm, tiếp xúc, tâm thuộc đường)',
    summary: 'Dựng CircleEntity từ tâm–bán kính, điểm đi qua, hệ số x²+y²+Dx+Ey+F=0, đường kính, 3 điểm (2D/3D), đồng tâm, tiếp xúc đường thẳng hoặc tâm nằm trên đường thẳng và qua 2 điểm.',
    definition: 'Hỗ trợ cả đường tròn trong không gian Oxyz khi truyền normal hoặc 3 điểm 3D.',
    signature: 'createCircle(options: CreateCircleOptions) | createCircle(id, center, radiusOrThrough, options?)',
    exampleCode: `import { createCircle, createLine } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const cCoeffs = createCircle({ id: 'c1', coefficients: [-4, 6, -12] });
const tan = createLine({ id: 't', horizontal: 5 });
const cTan = createCircle({ id: 'c2', concentricTo: cCoeffs, tangentTo: tan });
return {
  center: [cCoeffs.center.x, cCoeffs.center.y],
  radiusCoeffs: cCoeffs.radius,
  radiusTangent: cTan.radius,
  svg: renderSvg([cCoeffs, cTan, tan]),
};`,
  },
  createSphere: {
    title: 'Khởi tạo mặt cầu Oxyz (hệ số bậc 2, đường kính, 4 điểm, đồng tâm, tiếp xúc mặt phẳng)',
    summary: 'Dựng SphereEntity từ tâm–bán kính, điểm đi qua, đường kính, 4 điểm không đồng phẳng, phương trình khai triển, đồng tâm hoặc tiếp xúc mặt phẳng.',
    definition: 'Hỗ trợ cả [D, E, F, G] và [A, B, C, D, E] cho phương trình mặt cầu trong Oxyz.',
    signature: 'createSphere(options: CreateSphereOptions) | createSphere(id, center, radiusOrThrough, options?)',
    exampleCode: `import { createPlane, createSphere, formatGeo } from 'fastgeo';

const s1 = createSphere({ id: 'S1', coefficients: [-2, 4, -6, -11] });
const plane = createPlane({ id: 'P', normal: [0, 0, 1], d: -1 });
const s2 = createSphere({ id: 'S2', concentricTo: s1, tangentTo: plane });
return {
  sphere1: formatGeo(s1),
  sphere2Radius: s2.radius,
};`,
  },
  createArc: {
    title: 'Khởi tạo cung tròn (theo 2 điểm trên đường tròn, 3 điểm, hoặc dây cung + bán kính)',
    summary: 'Tạo ArcEntity theo góc đầu/cuối, theo đường tròn + 2 điểm mút (cung nhỏ/lớn hoặc chiều quay), đi qua 3 điểm, hoặc theo 2 đầu dây cung và bán kính.',
    definition: 'Tương thích trực tiếp với getValue(arc, "angle"|"length"|"chordLength") và renderSvg.',
    signature: 'createArc(options: CreateArcOptions) | createArc(id, center, radius, startAngle, endAngle, options?)',
    exampleCode: `import { createArc, createCircle, getValue } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('O', [0, 0], 4);
const arcMinor = createArc({ id: 'arc1', circle: c, from: [4, 0], to: [0, 4] });
const arc3 = createArc({ id: 'arc2', points: [[4, 0], [0, -4], [-4, 0]] });
return {
  minorLength: getValue(arcMinor, 'length').value,
  arc3Angle: getValue(arc3, 'angle').value,
  svg: renderSvg([c, arcMinor, arc3]),
};`,
  },
  createSector: {
    title: 'Khởi tạo hình quạt, hình viên phân và hình vành khăn',
    summary: 'Tạo SectorEntity với sectorType = "sector" (quạt tròn), "segment" (viên phân) hoặc "annulus" (vành khăn có innerRadius).',
    definition: 'Hỗ trợ đầy đủ computeArea và getValue("area"|"perimeter"|"innerRadius") cho cả 3 loại miền tròn.',
    signature: 'createSector(options: CreateSectorOptions) | createSector(id, center, radius, startAngle, endAngle, options?)',
    exampleCode: `import { computeArea, createSector, getValue } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const sec = createSector({ id: 'Q', center: [0, 0], radius: 4, startAngle: 0, endAngle: Math.PI / 2 });
const seg = createSector({ id: 'VP', center: [0, 0], radius: 4, startAngle: 0, endAngle: Math.PI / 2, sectorType: 'segment' });
const ann = createSector({ id: 'VK', center: [0, 0], radius: 5, innerRadius: 3, sectorType: 'annulus' });
return {
  sectorArea: computeArea(sec).value,
  segmentArea: computeArea(seg).value,
  annulusArea: computeArea(ann).value,
  annulusPerimeter: getValue(ann, 'perimeter').value,
  svg: renderSvg([sec]),
};`,
  },
  createConic: {
    title: 'Khởi tạo Elip, Hypebol, Parabol (2 tiêu điểm, tiêu điểm + đường chuẩn + tâm sai, 5 điểm)',
    summary: 'Tạo ConicEntity từ thông số chính tắc, phương trình bậc 2 tổng quát, cặp tiêu điểm + tổng/hiệu khoảng cách, tiêu điểm + đường chuẩn + tâm sai, hoặc khớp chính xác qua 5 điểm.',
    definition: 'Tự động nhận dạng conicType khi dùng coefficients hoặc points (5 điểm).',
    signature: 'createConic(options: CreateConicOptions): ConicEntity',
    exampleCode: `import { computeArea, computeConicFoci, createConic, createLine } from 'fastgeo';

const ell = createConic({ id: 'E', foci: [[-3, 0], [3, 0]], sumDistances: 10 });
const par = createConic({ id: 'P', focus: [2, 0], directrix: createLine({ id: 'd', vertical: -2 }) });
const fit = createConic({ id: 'C5', points: [[3, 0], [-3, 0], [0, 2], [0, -2], [3 * Math.SQRT1_2, 2 * Math.SQRT1_2]] });
return {
  ellipseArea: computeArea(ell).value,
  parabolaFocus: computeConicFoci(par).map((p) => [p.x, p.y]),
  fittedType: fit.conicType,
  fittedSemiMajor: fit.semiMajor,
};`,
  },
  intersectLinePlane: {
    title: 'Giao điểm của đường thẳng và mặt phẳng trong không gian Oxyz',
    summary: 'Tìm giao điểm duy nhất của đường thẳng (2D hoặc 3D) với mặt phẳng ax + by + cz + d = 0, có hỗ trợ domain ("line"|"segment"|"ray").',
    definition: 'Giải tham số t từ phương trình đường thẳng P0 + t*u và phương trình mặt phẳng; báo lỗi nếu đường thẳng song song hoặc nằm trong mặt phẳng.',
    signature: 'intersectLinePlane(id: Identifier, line: LineEntity, plane: PlaneEntity, options?: { domain?; tolerance?; meta? }): PointEntity',
    exampleCode: `import { computeDistance, createLine3D, createPlane, intersectLinePlane } from 'fastgeo';

const plane = createPlane({ id: 'P', coeffs: [1, 1, 1, -6] });
const d = createLine3D('d', [0, 0, 0], [1, 2, 3]);
const M = intersectLinePlane('M', d, plane);
return {
  point: [M.x, M.y, M.z],
  distToPlane: computeDistance(M, plane).value,
};`,
  },
  intersectLineConic: {
    title: 'Giao điểm của đường thẳng / đoạn / tia và đường Cô-nic',
    summary: 'Tìm 0, 1 hoặc 2 giao điểm giữa đường thẳng 2D và Elip, Hypebol hoặc Parabol (hỗ trợ cả cô-nic xoay và hệ số bậc 2), kèm domain/otherThan/which.',
    definition: 'Chuyển đường thẳng về hệ tọa độ chính tắc của ConicEntity để giải chính xác các trường hợp cắt, tiếp xúc và song song tiệm cận/trục.',
    signature: 'intersectLineConic(line: LineEntity, conic: ConicEntity, options?: IntersectLineQueryOptions): readonly PointEntity[]',
    exampleCode: `import { createConic, createLine, intersectLineConic } from 'fastgeo';

const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const sec = createLine('d', [0, 3], [5, 0]);
const hits = intersectLineConic(sec, ell, { idPrefix: 'I' });
const par = createConic({ id: 'P', conicType: 'parabola', focalLength: 1 });
const [pTop] = intersectLineConic(createLine('v', [4, -5], [4, 5]), par, { id: 'T', which: 'top' });
return {
  ellipseHits: hits.map((p) => [p.x, p.y]),
  parabolaTop: [pTop.x, pTop.y],
};`,
  },
  computeBitangents: {
    title: 'Tiếp tuyến chung ngoài & chung trong của hai đường tròn',
    summary: 'Tìm tối đa 4 tiếp tuyến chung (2 tiếp tuyến chung ngoài, 2 tiếp tuyến chung trong) của hai đường tròn 2D.',
    definition: 'Hỗ trợ lọc nhánh branch ("all" | "external" | "internal") và chọn tiếp tuyến which ("all" | "first" | "second" | 1 | 2).',
    signature: 'computeBitangents(circle1: CircleEntity, circle2: CircleEntity, options?: BitangentsOptions): readonly LineEntity[]',
    exampleCode: `import { computeBitangents, createCircle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c1 = createCircle('C1', [-4, 0], 2);
const c2 = createCircle('C2', [4, 0], 1);
const ext = computeBitangents(c1, c2, { branch: 'external', idPrefix: 'ext' });
const int1 = computeBitangents(c1, c2, { branch: 'internal', which: 1, idPrefix: 'int' });
return {
  externalCount: ext.length,
  internalFirstSlope: int1[0].slope,
  svg: renderSvg([c1, c2, ...ext, ...int1]),
};`,
  },
  createAngleBisector: {
    title: 'Phân giác góc 3 điểm hoặc 2 đường thẳng cắt nhau',
    summary: 'Dựng đường phân giác trong/ngoài qua 3 điểm (hoặc góc ở đỉnh) và dựng phân giác góc tạo bởi 2 đường thẳng cắt nhau (2D hoặc 3D đồng phẳng).',
    definition: 'Với 2 đường thẳng cắt nhau, hỗ trợ chọn nhánh which ("first" | "second" | 1 | 2 | "acute" | "obtuse") và external.',
    signature: 'createAngleBisector(id, p1OrL1, vOrL2, p2OrOpts?, options?): LineEntity',
    exampleCode: `import { createAngleBisector, createLine } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const l1 = createLine('l1', [0, 0], [4, 1]);
const l2 = createLine('l2', [0, 0], [1, 4]);
const bisAcute = createAngleBisector('bAcute', l1, l2, { which: 'acute' });
const bisObtuse = createAngleBisector('bObtuse', l1, l2, { which: 'obtuse' });
return {
  acuteSlope: bisAcute.slope,
  obtuseSlope: bisObtuse.slope,
  svg: renderSvg([l1, l2, bisAcute, bisObtuse]),
};`,
  },
  computeParallelTangents: {
    title: 'Tiếp tuyến đường tròn / Cô-nic song song với phương cho trước',
    summary: 'Tìm các tiếp tuyến của CircleEntity hoặc ConicEntity (Elip, Hypebol, Parabol) song song với một đường thẳng, vector hoặc góc nghiêng.',
    definition: 'Hỗ trợ bộ chọn which ("all" | "first" | "second" | "near" | "far" | "left" | "right" | "top" | "bottom" | 0 | 1) và điểm tham chiếu nearTo.',
    signature: 'computeParallelTangents(directionOrLine: DirectionTargetInput, target: CircleEntity | ConicEntity, options?: ParallelTangentsOptions): readonly LineEntity[]',
    exampleCode: `import { computeParallelTangents, createCircle, createConic, createLine } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const dir = createLine('d', [0, 0], [3, 4]);
const circle = createCircle('O', [0, 0], 5);
const circleTangents = computeParallelTangents(dir, circle, { idPrefix: 'tc' });
const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const topTangent = computeParallelTangents([1, 0], ell, { which: 'top', idPrefix: 'te' });
return {
  circleTangentCount: circleTangents.length,
  topEllipseInterceptY: topTangent[0].yIntercept,
  svg: renderSvg([circle, dir, ...circleTangents]),
};`,
  },
  createSecant: {
    title: 'Dựng cát tuyến qua điểm cắt đường tròn hoặc Cô-nic',
    summary: 'Dựng đường thẳng hoặc đoạn dây cung cát tuyến đi qua điểm P và cắt CircleEntity hoặc ConicEntity tại 2 giao điểm.',
    definition: 'Hỗ trợ định hướng theo angle/direction/line, quét tham số đối xứng param t ∈ [0, 1], hoặc ép độ dài dây cung chordLength qua P trên đường tròn.',
    signature: 'createSecant(id: Identifier, point: PointInput, target: CircleEntity | ConicEntity, options?: CreateSecantOptions): LineEntity',
    exampleCode: `import { computeDistance, createCircle, createConic, createSecant } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('O', [0, 0], 5);
const secLen = createSecant('secL', [10, 0], c, { chordLength: 6, solution: 1, segment: true });
const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const secEll = createSecant('secE', [0, 0], ell, { angle: Math.PI / 6, segment: true });
return {
  circleChordLength: computeDistance(secLen.p1, secLen.p2).value,
  ellipseChordLength: computeDistance(secEll.p1, secEll.p2).value,
  svg: renderSvg([c, secLen]),
};`,
  },
  createChordOfLength: {
    title: 'Dựng dây cung có độ dài L cho trước trên đường tròn',
    summary: 'Dựng đoạn dây cung (hoặc đường thẳng chứa dây) có độ dài 0 < L ≤ 2R của đường tròn, đi qua điểm M cho trước hoặc song song với hướng cho trước.',
    definition: 'Đáp ứng đúng khoảng cách d = √(R² - (L/2)²) từ tâm O đến đường dây; hỗ trợ chọn nghiệm solution: 1 | 2 và mode segment (mặc định true).',
    signature: 'createChordOfLength(id: Identifier, circle: CircleEntity, length: number, options?: CreateChordOfLengthOptions): LineEntity',
    exampleCode: `import { computeDistance, createChordOfLength, createCircle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const c = createCircle('O', [0, 0], 5);
const chordFromPt = createChordOfLength('AB', c, 8, { point: [3, 0], solution: 1 });
const chordDir = createChordOfLength('CD', c, 6, { direction: [1, 0], solution: 2 });
return {
  abLength: computeDistance(chordFromPt.p1, chordFromPt.p2).value,
  cdLength: computeDistance(chordDir.p1, chordDir.p2).value,
  svg: renderSvg([c, chordFromPt, chordDir]),
};`,
  },
  computeTangentCircles: {
    title: 'Giải 5 bài toán đường tròn tiếp xúc & Bài toán Apollonius (PPL, PLL, PPC, LLR, CCC)',
    summary: 'Tìm toàn bộ đường tròn thỏa điều kiện tiếp xúc: qua 2 điểm + tiếp xúc đường (PPL), qua 1 điểm + tiếp xúc 2 đường (PLL), qua 2 điểm + tiếp xúc đường tròn (PPC), bán kính R + tiếp xúc 2 đường (LLR), và tiếp xúc 3 đường tròn (Apollonius CCC).',
    definition: 'Hỗ trợ lọc kiểu tiếp xúc contact ("all" | "external" | "internal" | "enclosing" | "enclosed" | [m1, m2, m3]) cho CCC và bộ chọn solution/which/nearTo/filter.',
    signature: 'computeTangentCircles(spec: TangentCirclesSpec, options?: TangentCirclesOptions): readonly CircleEntity[]',
    exampleCode: `import { computeTangentCircles, createCircle, createLine } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const ox = createLine('Ox', [0, 0], [1, 0]);
const oy = createLine('Oy', [0, 0], [0, 1]);
const ppl = computeTangentCircles({ kind: 'ppl', p1: [0, 1], p2: [0, 9], line: ox });
const pll = computeTangentCircles({ kind: 'pll', point: [1, 2], line1: ox, line2: oy });
const c1 = createCircle('C1', [-4, 0], 1);
const c2 = createCircle('C2', [4, 0], 1.5);
const c3 = createCircle('C3', [0, 5], 2);
const ccc = computeTangentCircles({ kind: 'ccc', c1, c2, c3 });
const cccExt = computeTangentCircles({ c1, c2, c3 }, { contact: 'external', id: 'ApExt' });
return {
  pplCount: ppl.length,
  pllRadii: pll.map((c) => c.radius).sort((a, b) => a - b),
  cccTotalSolutions: ccc.length,
  externalApolloniusRadius: cccExt[0].radius,
  svg: renderSvg([c1, c2, c3, cccExt[0]]),
};`,
  },
  createPoint: {
    title: 'Khởi tạo Điểm 2D/3D, Hình bình hành, Tâm thấu xạ, Poncelet, Johnson & Điểm ngẫu nhiên',
    summary: 'Tạo điểm từ tọa độ (x, y, z?), hoàn thành hình bình hành ABCD (parallelogram), tâm phối cảnh Desargues (perspectiveCenter), điểm Euler–Poncelet của 4 điểm (poncelet), điểm đồng quy 3 đường tròn Johnson (johnson), hoặc sinh điểm ngẫu nhiên có hạt giống (random).',
    definition: 'Hỗ trợ cả chữ ký truyền tham số createPoint(id, x, y, z?) lẫn object options { id, parallelogram | perspectiveCenter | poncelet | johnson | random }.',
    signature: 'createPoint(idOrOpts: Identifier | CreatePointOptions, x?, y?, zOrOpts?, opts?): PointEntity',
    exampleCode: `import { createCircle, createPoint, createTriangle, homothety } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const P = createPoint('P', 1, 2);
const paraD = createPoint({ id: 'D', parallelogram: [[0, 0], [4, 1], [5, 4]] });
const t1 = createTriangle('T1', [0, 0], [4, 0], [1, 3]);
const t2 = homothety(t1, [-2, 1], 1.5);
const persp = createPoint({ id: 'S', perspectiveCenter: { t1, t2 } });
const ponc = createPoint({ id: 'Ponc', poncelet: [[0, 0], [6, 0], [5, 4], [1, 3.5]] });
const randPt = createPoint({ id: 'R0', random: { circle: createCircle('C', [0, 0], 5), seed: 42 } });
return {
  pointP: [P.x, P.y],
  parallelogramD: [paraD.x, paraD.y],
  perspectiveCenter: [persp.x, persp.y],
  poncelet: [ponc.x, ponc.y],
  randomOnCircle: [randPt.x, randPt.y],
  svg: renderSvg([t1, t2, persp, ponc, randPt]),
};`,
  },
  createPerpendicularLine: {
    title: 'Đường vuông góc qua điểm (2D) & Đường vuông góc chung của hai đường chéo nhau (3D)',
    summary: 'Dựng đường thẳng đi qua P vuông góc với đường thẳng d, hoặc dựng đoạn/đường vuông góc chung H1H2 cho hai đường thẳng chéo nhau trong không gian Oxyz.',
    definition: 'Khi truyền hai LineEntity (l1, l2), tự động tìm hai chân vuông góc chung H1 ∈ l1, H2 ∈ l2 (với p1 = H1, p2 = H2, mặc định segment = true).',
    signature: 'createPerpendicularLine(id: Identifier, line1: LineEntity, throughPointOrLine2: PointInput | LineEntity, options?): LineEntity',
    exampleCode: `import { computeDistance, createLine, createLine3D, createPerpendicularLine, isPerpendicular } from 'fastgeo';

const d = createLine('d', [0, 0], [4, 2]);
const perp2d = createPerpendicularLine('p2d', d, [1, 4]);
const l1 = createLine3D('l1', [0, 0, 0], [1, 0, 0]);
const l2 = createLine3D('l2', [0, 0, 5], [0, 1, 0]);
const commonPerp = createPerpendicularLine('H1H2', l1, l2);
return {
  perp2d: [perp2d.a, perp2d.b, perp2d.c],
  footH1: [commonPerp.p1.x, commonPerp.p1.y, commonPerp.p1.z],
  footH2: [commonPerp.p2.x, commonPerp.p2.y, commonPerp.p2.z],
  commonPerpLength: computeDistance(commonPerp.p1, commonPerp.p2).value,
  skewDistance: computeDistance(l1, l2).value,
  orthogonalToBoth: isPerpendicular(commonPerp, l1) && isPerpendicular(commonPerp, l2),
};`,
  },
  computeLocusSamples: {
    title: 'Lấy mẫu quỹ tích tham số & Sinh tập điểm ngẫu nhiên có hạt giống (12 chế độ)',
    summary: 'Lấy mẫu các điểm trên đường cong tham số P(t) hoặc sinh n điểm ngẫu nhiên có seed cố định trên/trong đoạn, đường thẳng, đường tròn, tam giác, cung tròn, cô-nic, hình hộp và mặt cầu.',
    definition: 'Hỗ trợ đủ 12 mode: on-segment, on-line, on-circle, in-circle, on-triangle, in-triangle, on-arc, on-conic, in-conic, in-box, on-sphere, in-sphere với mulberry32 PRNG xác định.',
    signature: 'computeLocusSamples(fnOrSpec, rangeOrCount?, stepsOrOptions?, maybeOptions?): readonly PointEntity[]',
    exampleCode: `import { computeLocusSamples, createCircle, createTriangle, isInside } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const locusPts = computeLocusSamples((t) => [2 * Math.cos(t), Math.sin(t)], [0, 2 * Math.PI], 12);
const cir = createCircle('C', [0, 0], 4);
const tri = createTriangle('T', [-3, -2], [3, -2], [0, 4]);
const inCir = computeLocusSamples({ mode: 'in-circle', circle: cir }, 16, { seed: 7 });
const onTri = computeLocusSamples({ on: tri }, 12, { seed: 19 });
return {
  locusCount: locusPts.length,
  inCircleAllInside: inCir.every((p) => isInside(p, cir)),
  onTriangleCount: onTri.length,
  svg: renderSvg([cir, tri, ...inCir, ...onTri]),
};`,
  },
  computeArea: {
    title: 'Tính diện tích phẳng và diện tích có hướng của Tam giác, Đường tròn, Hình quạt, Elip',
    summary: 'Đo diện tích không âm mặc định hoặc diện tích đại số có hướng { signed: true, normal? } theo thứ tự đỉnh tam giác 2D/3D.',
    definition: 'Hỗ trợ TriangleEntity (2D/3D kèm vectơ pháp tuyến tham chiếu), CircleEntity, SectorEntity và Ellipse ConicEntity.',
    signature: 'computeArea(entity: TriangleEntity | CircleEntity | SectorEntity | ConicEntity, options?: AreaOptions): MathValue',
    exampleCode: `import { computeArea, createTriangle } from 'fastgeo';

const triCCW = createTriangle('T1', [0, 0], [4, 0], [0, 3]);
const triCW = createTriangle('T2', [0, 0], [0, 3], [4, 0]);
const triYZ = createTriangle('Tyz', [0, 0, 0], [0, 4, 0], [0, 0, 3]);
return {
  unsigned: computeArea(triCW).value,
  signedCCW: computeArea(triCCW, { signed: true }).value,
  signedCW: computeArea(triCW, { signed: true }).value,
  signed3D: computeArea(triYZ, { signed: true, normal: [1, 0, 0] }).value,
};`,
  },
  computePolygonArea: {
    title: 'Diện tích đa giác 2D/3D & Diện tích có hướng theo công thức dây giày',
    summary: 'Tính diện tích đa giác bất kỳ (2D hoặc đồng phẳng 3D) bằng tổng bù trừ Kahan chính xác cao; hỗ trợ { signed: true, normal? }.',
    definition: 'Thứ tự đỉnh ngược chiều kim đồng hồ cho giá trị dương, cùng chiều kim đồng hồ cho giá trị âm khi bật signed = true.',
    signature: 'computePolygonArea(points: readonly PointInput[], options?: AreaOptions): MathValue',
    exampleCode: `import { computePolygonArea } from 'fastgeo';

const ccw = [[0, 0], [5, 0], [5, 2], [2, 2], [2, 4], [0, 4]];
const cw = [...ccw].reverse();
return {
  area: computePolygonArea(ccw).value,
  signedCCW: computePolygonArea(ccw, { signed: true }).value,
  signedCW: computePolygonArea(cw, { signed: true }).value,
  planar3D: computePolygonArea([[1, 0, 0], [1, 4, 0], [1, 4, 3], [1, 0, 3]], { signed: true, normal: [1, 0, 0] }).value,
};`,
  },
  computeAngle: {
    title: 'Tính góc không dấu và góc định hướng (Radian / Độ) cho 2D & 3D',
    summary: 'Đo góc giữa 3 điểm, 2 vectơ, 2 đường thẳng, 2 mặt phẳng hoặc đường–mặt; hỗ trợ đổi đơn vị { unit: "deg" | "rad" } và góc định hướng { directed: true, normal? }.',
    definition: 'Với 3 điểm (A, B, C), góc định hướng đo từ tia BA sang tia BC trong (-π, π] (hoặc (-180°, 180°]); với 2 đường thẳng 2D trả về trong (-π/2, π/2].',
    signature: 'computeAngle(a, b, cOrOptions?, maybeOptions?): MathValue',
    exampleCode: `import { computeAngle, createVector } from 'fastgeo';

const u = createVector('u', 1, 0);
const v = createVector('v', -1, 1);
return {
  rightDeg: computeAngle([1, 0], [0, 0], [0, 1], { unit: 'deg' }).value,
  directedCW: computeAngle([0, 1], [0, 0], [1, 0], { directed: true, unit: 'deg' }).value,
  vecAngleDeg: computeAngle(u, v, { directed: true, unit: 'deg' }).value,
};`,
  },
  evalExpr: {
    title: 'Đánh giá biểu thức toán học an toàn kèm truy xuất thuộc tính id.attr',
    summary: 'Parser đệ quy an toàn (không dùng eval) hỗ trợ biến số, MathValue, thuộc tính thực thể GeoEntity (A.x, tri.area, tri.signedArea) và hàm lượng giác/đổi góc.',
    definition: 'Hỗ trợ rad(deg), deg(rad), cot, sec, csc, cbrt, clamp, pow cùng các hằng pi, e, tau.',
    signature: 'evalExpr(expr: string, scope?: Record<string, ExprScopeValue>): MathValue',
    exampleCode: `import { createCircle, createPoint, createTriangle, evalExpr } from 'fastgeo';

const A = createPoint('A', 2, 5);
const tri = createTriangle('T', [0, 0], [4, 0], [0, 3]);
const cir = createCircle('C', [0, 0], 3);
const res = evalExpr('A.x + tri.area * sin(rad(30)) + cir.radius + deg(pi / 6)', { A, tri, cir });
return { value: res.value, display: res.display };`,
  },
  getValue: {
    title: 'Truy xuất thuộc tính số học với tùy chọn strict, unit & định dạng',
    summary: 'Đọc các thuộc tính hình học từ mọi GeoEntity (bao gồm đường dẫn center.x, signedArea, angleA..C); hỗ trợ { strict: false } trả về nan thay vì báo lỗi.',
    definition: 'Có thể kết hợp { unit: "deg", format: "surd" | "frac" | "dec" | "raw", parenthesized: true } để xuất trực tiếp biểu thức toán học.',
    signature: 'getValue(entity: GeoEntity, property: string, options?: GetValueOptions): MathValue',
    exampleCode: `import { createTriangle, getValue } from 'fastgeo';

const tri = createTriangle('T', [0, 0], [0, 3], [4, 0]);
return {
  signedArea: getValue(tri, 'signedArea', { format: 'frac', parenthesized: true }).display,
  angleADeg: getValue(tri, 'angleA', { unit: 'deg', precision: 1 }).value,
  missingSafe: getValue(tri, 'unknownProp', { strict: false }).display,
};`,
  },
  formatGeo: {
    title: 'Định dạng thực thể và giá trị số theo dec, frac, surd (căn thức) hoặc raw',
    summary: 'Chuyển GeoEntity, MathValue hoặc số thực sang chuỗi toán học gọn với phân số liên phân (frac) và căn bậc hai/bội số π (surd).',
    definition: 'Hỗ trợ parenthesized: true để bọc dấu ngoặc an toàn khi ghép vào công thức đại số.',
    signature: 'formatGeo(entityOrValue: GeoEntity | MathValue | number, options?: FormatGeoOptions): string',
    exampleCode: `import { createPoint, formatGeo } from 'fastgeo';

return {
  frac: formatGeo(-0.75, { format: 'frac', parenthesized: true }),
  surdRoot: formatGeo(2 * Math.sqrt(3), { format: 'surd' }),
  surdPi: formatGeo((3 * Math.PI) / 4, { format: 'surd' }),
  pointSurd: formatGeo(createPoint('Q', 0.5, -Math.SQRT2), { format: 'surd' }),
};`,
  },
  solveGeo: {
    title: 'Giải phương trình hình học số & Bộ đo lường có cấu trúc GeoSolveSpec',
    summary: 'Tìm nghiệm số theo vector tham số ban đầu hoặc thực hiện phép đo trực tiếp theo spec (distance, angle, area, polygon-area, perimeter, tetrahedron-volume, power, barycentric-coords).',
    definition: 'Khi truyền hàm mục tiêu f(params) -> number, giải f(x) = 0 bằng tìm kiếm tọa độ; khi truyền object { type, ... }, trả về trực tiếp kết quả đo 2D/3D.',
    signature: 'solveGeo(objectiveOrSpec, initialGuess?, options?): SolveResult | MathValue | TrigRatiosResult | readonly [number, number, number]',
    exampleCode: `import { createTriangle, solveGeo } from 'fastgeo';

const root = solveGeo(([x = 0]) => x * x - 9, [1.5]);
const tri = createTriangle('T', [0, 0], [4, 0], [0, 3]);
const ang = solveGeo({ type: 'angle', between: [[1, 0], [0, 0], [0, 1]], unit: 'deg' });
const signed = solveGeo({ type: 'polygon-area', points: [[0, 0], [0, 3], [4, 0]], signed: true });
return {
  rootX: root.params[0],
  angleDeg: ang.angle.value,
  signedArea: signed.value,
  bary: solveGeo({ type: 'barycentric-coords', point: [1, 1], triangle: tri }),
};`,
  },
  isDefined: {
    title: 'Kiểm tra giá trị, thực thể hoặc thuộc tính tồn tại và hữu hạn',
    summary: 'Kiểm tra GeoEntity, số thực, MathValue, BigRat hoặc thuộc tính prop (vd. isDefined(tri, "area")) có xác định và hữu hạn hay không.',
    definition: 'Trả về true nếu giá trị hoặc thuộc tính truy xuất từ thực thể khác null/undefined và mọi thành phần số đều hữu hạn (Number.isFinite).',
    signature: 'isDefined(value: unknown, prop?: string): boolean',
    exampleCode: `import { createCircle, createTriangle, isDefined } from 'fastgeo';

const tri = createTriangle('ABC', [0, 0], [4, 0], [0, 3]);
const cir = createCircle('C', [1, 2], 5);
return {
  triArea: isDefined(tri, 'area'),
  centerX: isDefined(cir, 'center.x'),
  missingProp: isDefined(tri, 'unknownAttr'),
  nanValue: isDefined(Number.NaN),
};`,
  },
  isType: {
    title: 'Kiểm tra kiểu thực thể hình học (bao gồm phân loại 2D/3D, segment, conic)',
    summary: 'Kiểm tra thực thể khớp với một kiểu, chuỗi nhiều kiểu cách nhau bởi dấu phẩy ("line2d,line3d") hoặc mảng kiểu.',
    definition: 'Hỗ trợ cả CoreEntityKind và bí danh chi tiết: point2d, point3d, line2d, line3d, segment, circle2d, circle3d, vector2d, vector3d, ellipse, hyperbola, parabola, annulus, circular-segment.',
    signature: 'isType(entity: unknown, kind: CoreEntityKind | string | readonly (CoreEntityKind | string)[]): boolean',
    exampleCode: `import { createConic, createLine, createLine3D, createPoint, isType } from 'fastgeo';

const seg = createLine('AB', [0, 0], [4, 0], { segment: true });
const l3d = createLine3D('d', [0, 0, 0], [1, 1, 1]);
const ell = createConic({ id: 'E', foci: [[-3, 0], [3, 0]], sumDistances: 10 });
return {
  isSeg: isType(seg, 'segment'),
  isLineAnyDim: isType(l3d, 'line2d,line3d'),
  isPoint3D: isType(createPoint('P', 1, 2, 3), 'point3d'),
  isEllipse: isType(ell, ['ellipse', 'parabola']),
};`,
  },
  isCollinear: {
    title: 'Kiểm tra ≥ 3 điểm thẳng hàng (2D & 3D)',
    summary: 'Kiểm tra bộ 3 điểm trở lên (truyền rời rạc hoặc dạng mảng PointInput[]) có thẳng hàng trong sai số tolerance hay không.',
    definition: 'Tính khoảng cách trực giao lớn nhất từ các điểm tới đường thẳng nối cặp điểm xa nhất trong không gian 2D/3D.',
    signature: 'isCollinear(points: readonly PointInput[], tolerance?: number): boolean | isCollinear(p1, p2, p3, ...rest): boolean',
    exampleCode: `import { isCollinear } from 'fastgeo';

return {
  fourPoints2D: isCollinear([0, 0], [1, 1], [2, 2], [5, 5]),
  points3D: isCollinear([[0, 0, 0], [1, 2, 3], [2, 4, 6], [-1, -2, -3]]),
  nonCollinear: isCollinear([0, 0], [2, 0], [4, 0.2]),
};`,
  },
  isConcyclic: {
    title: 'Kiểm tra ≥ 4 điểm đồng viên (2D & đồng phẳng 3D)',
    summary: 'Kiểm tra 4 điểm trở lên (rời rạc hoặc mảng PointInput[]) có cùng thuộc một đường tròn trong 2D hoặc 3D.',
    definition: 'Dựng đường tròn từ bộ 3 điểm không thẳng hàng tốt nhất, kiểm tra độ đồng phẳng 3D và sai số bán kính; nhóm ≥ 3 điểm phân biệt thẳng hàng trả về false.',
    signature: 'isConcyclic(points: readonly PointInput[], tolerance?: number): boolean | isConcyclic(p1, p2, p3, p4, ...rest): boolean',
    exampleCode: `import { isConcyclic } from 'fastgeo';

return {
  fiveOnCircle2D: isConcyclic([5, 0], [0, 5], [-5, 0], [0, -5], [3, 4]),
  coplanar3D: isConcyclic([[5, 0, 2], [0, 5, 2], [-5, 0, 2], [3, 4, 2]]),
  collinearFour: isConcyclic([0, 0], [1, 0], [2, 0], [3, 0]),
};`,
  },
  isConcurrent: {
    title: 'Kiểm tra ≥ 3 đường thẳng đồng quy (2D & 3D)',
    summary: 'Kiểm tra 3 đường thẳng trở lên có cùng đi qua một điểm chung trong 2D hoặc Oxyz (bao gồm xử lý đường trùng nhau và đường chéo nhau).',
    definition: 'Xác định giao điểm từ cặp đường thẳng có góc xen lớn nhất rồi đo khoảng cách cực đại tới các đường còn lại.',
    signature: 'isConcurrent(lines: readonly LineEntity[], tolerance?: number): boolean | isConcurrent(l1, l2, l3, ...rest): boolean',
    exampleCode: `import { createLine, createLine3D, isConcurrent } from 'fastgeo';

const l1 = createLine('l1', [0, 0], [2, 2]);
const l2 = createLine('l2', [0, 2], [2, 0]);
const l3 = createLine('l3', [1, 0], [1, 5]);
const l4 = createLine('l4', [0, 1], [5, 1]);
const d3a = createLine3D('a', [1, 1, 1], [1, 0, 0]);
const d3b = createLine3D('b', [1, 1, 1], [0, 1, 0]);
const d3c = createLine3D('c', [1, 1, 1], [0, 0, 1]);
return {
  fourLines2D: isConcurrent(l1, l2, l3, l4),
  threeLines3D: isConcurrent(d3a, d3b, d3c),
};`,
  },
  isInside: {
    title: 'Kiểm tra điểm nằm trong miền hình học (hỗ trợ strict & đa giác 2D/3D)',
    summary: 'Kiểm tra điểm nằm trong hình tròn, tam giác, mặt cầu, hình elip hoặc đa giác; hỗ trợ { strict: true } để loại trừ biên.',
    definition: 'Mặc định tính cả biên (khoảng cách ra ngoài ≤ tolerance); khi bật strict = true yêu cầu điểm nằm chặt bên trong miền.',
    signature: 'isInside(point: PointInput, region: CircleEntity | TriangleEntity | SphereEntity | ConicEntity | readonly PointInput[], toleranceOrOptions?: number | InsideOptions): boolean',
    exampleCode: `import { createCircle, createSphere, isInside } from 'fastgeo';

const disk = createCircle('D', [0, 0], 5);
const sph = createSphere('S', [0, 0, 0], 5);
const square = [[0, 0], [4, 0], [4, 4], [0, 4]];
return {
  onCircleBoundary: isInside([5, 0], disk),
  strictCircleBoundary: isInside([5, 0], disk, { strict: true }),
  strictSphereInside: isInside([3, 0, 0], sph, { strict: true }),
  strictSquareInside: isInside([2, 2], square, { strict: true }),
};`,
  },
  checkValue: {
    title: 'So sánh giá trị số / MathValue / BigRat theo sai số tuyệt đối hoặc tương đối',
    summary: 'Kiểm tra hai giá trị có xấp xỉ bằng nhau trong ngưỡng tolerance (hỗ trợ { tolerance, relative: true }).',
    definition: 'Hỗ trợ so sánh số thực, MathValue từ hàm tính toán và phân số chính xác BigRat.',
    signature: 'checkValue(actual: number | MathValue | BigRat, expected: number | MathValue | BigRat, toleranceOrOptions?: number | CheckValueOptions): boolean',
    exampleCode: `import { checkValue, computeDistance } from 'fastgeo';

const d = computeDistance([0, 0], [3, 4]);
return {
  exact5: checkValue(d, 5),
  bigRatMatch: checkValue({ num: 1n, den: 3n }, 1 / 3),
  relativeMatch: checkValue(1000, 1005, { tolerance: 0.01, relative: true }),
};`,
  },
  assertRelation: {
    title: 'Kiểm chứng định lý & quan hệ hình học kèm sai số định lượng (residual)',
    summary: 'Kiểm tra 17 quan hệ hình học và trả về AssertResult { passed, residual, tolerance, message }.',
    definition: 'Hỗ trợ: collinear, concyclic, concurrent, parallel, perpendicular, orthogonal, tangent, inside, between, on-segment, midpoint, equal, equal-distances, power, equal-power, bisector, supplementary.',
    signature: 'assertRelation(relation: RelationKind, args: readonly unknown[], options?: AssertRelationOptions): AssertResult',
    exampleCode: `import { assertRelation, createAngleBisector, createCircle } from 'fastgeo';

const cA = createCircle('CA', [0, 0], 1);
const cB = createCircle('CB', [4, 0], 3);
const bis = createAngleBisector('bis', [4, 0], [0, 0], [0, 4]);
return {
  midpoint: assertRelation('midpoint', [[2, 0], [0, 0], [4, 0]]).passed,
  equalDistances: assertRelation('equal-distances', [[[0, 0], [3, 4]], [[1, 1], [4, 5]]]).passed,
  equalPower: assertRelation('equal-power', [[1, 5], cA, [1, 5], cB]).passed,
  bisector: assertRelation('bisector', [bis, [4, 0], [0, 0], [0, 4]]).passed,
  supplementary: assertRelation('supplementary', [55, 125], { unit: 'deg' }).passed,
  collinearResidual: assertRelation('collinear', [[0, 0], [2, 0], [5, 1]]).residual,
};`,
  },
  translate: {
    title: 'Phép tịnh tiến 2D/3D theo tọa độ (dx, dy, dz?) hoặc VectorInput',
    summary: 'Tịnh tiến điểm, đoạn thẳng, tam giác, cung, quạt, đường tròn, cô-nic, vectơ và mặt phẳng theo thành phần hoặc vectơ trực tiếp.',
    definition: 'Hỗ trợ cả translate(entity, dx, dy, dz?) và overload translate(entity, vector) với VectorEntity hoặc tuple [dx, dy] / [dx, dy, dz].',
    signature: 'translate<T extends GeoEntity>(entity: T, dxOrVector: number | VectorInput, dy?: number, dz?: number): T',
    exampleCode: `import { createConic, createPoint, createVector, translate } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const P = createPoint('P', 1, 2);
const v = createVector('v', 3, -1);
const Q = translate(P, v);
const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 4, semiMinor: 2 });
const ellShifted = translate(ell, [2, 1]);
return {
  translatedPoint: [Q.x, Q.y],
  shiftedConicCenter: [ellShifted.center.x, ellShifted.center.y],
  svg: renderSvg([P, Q, ell, ellShifted]),
};`,
  },
  rotate: {
    title: 'Phép quay 2D quanh tâm & phép quay 3D quanh trục Oxyz (hỗ trợ rad/deg)',
    summary: 'Quay mọi thực thể 2D quanh tâm (bao gồm cô-nic, cung, quạt, vectơ) hoặc quay thực thể 3D theo công thức Rodrigues quanh trục LineEntity, VectorEntity hoặc { point, direction }.',
    definition: 'Cho phép chọn đơn vị góc "rad" (mặc định) hoặc "deg" thông qua options { center?, axis?, unit? }.',
    signature: 'rotate<T extends GeoEntity>(entity: T, angle: number, target?: PointInput | LineEntity | RotateAxisSpec | RotateOptions): T',
    exampleCode: `import { createConic, createLine3D, createPoint, rotate } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const ell = createConic({ id: 'E', conicType: 'ellipse', semiMajor: 5, semiMinor: 3 });
const ellRot = rotate(ell, 90, { unit: 'deg' });
const yAxis = createLine3D('Oy', [0, 0, 0], [0, 1, 0]);
const p3 = createPoint('P3', 2, 0, 0);
const p3Rot = rotate(p3, 90, { axis: yAxis, unit: 'deg' });
return {
  rotatedConicAngleRad: ellRot.rotation,
  rotated3DPoint: [p3Rot.x, p3Rot.y, p3Rot.z],
  svg: renderSvg([ell, ellRot]),
};`,
  },
  invert: {
    title: 'Phép nghịch đảo 2D qua đường tròn & 3D qua mặt cầu (hỗ trợ phương tích âm)',
    summary: 'Nghịch đảo điểm, đường thẳng 2D/3D, đường tròn 2D/3D, mặt phẳng và mặt cầu qua CircleEntity, SphereEntity hoặc { center, radius | power }.',
    definition: 'Biến đổi bảo toàn đường/tròn tổng quát trong cả mặt phẳng lẫn Oxyz; tự xử lý trường hợp đi qua tâm nghịch đảo (đường <-> tròn, mặt phẳng <-> mặt cầu).',
    signature: 'invert(entity: PointEntity | LineEntity | CircleEntity | PlaneEntity | SphereEntity, target: CircleEntity | SphereEntity | InversionSpec)',
    exampleCode: `import { createCircle, createLine, createPlane, createPoint, createSphere, invert } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const invC = createCircle('Inv', [0, 0], 3);
const L = createLine('L', [6, -2], [6, 2]);
const L_inv = invert(L, invC);
const sph = createSphere('S', [0, 0, 0], 2);
const P3_neg = invert(createPoint('P', 2, 0, 0), { center: [0, 0, 0], power: -4 });
const planeZ4 = createPlane({ id: 'Z4', normal: [0, 0, 1], point: [0, 0, 4] });
const sphImg = invert(planeZ4, sph);
return {
  invertedLineCenter: L_inv.kind === 'circle' ? [L_inv.center.x, L_inv.center.y] : null,
  negativePowerPt: [P3_neg.x, P3_neg.y, P3_neg.z],
  planeToSphereRadius: sphImg.kind === 'sphere' ? sphImg.radius : null,
  svg: renderSvg([invC, L, L_inv]),
};`,
  },
  transformGeo: {
    title: 'Bộ điều phối phép biến hình (tịnh tiến, quay, đối xứng, vị tự, nghịch đảo, xoắn, đối xứng trượt, chép góc)',
    summary: 'Áp dụng linh hoạt 8 phép biến hình qua TransformSpec: translate, rotate, reflect, homothety, invert, spiral, glide-reflection và angle-copy.',
    definition: 'Bổ sung 3 phép biến hình hợp thành 1 bước: spiral (vị tự quay), glide-reflection (đối xứng trượt 2D/3D) và angle-copy (quay theo góc định hướng).',
    signature: 'transformGeo(entity: GeoEntity, spec: TransformSpec): GeoEntity',
    exampleCode: `import { createLine, createPoint, transformGeo } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const P = createPoint('P', 2, 1);
const P_spiral = transformGeo(P, { type: 'spiral', center: [0, 0], ratio: 2, angle: 90, unit: 'deg' });
const axis = createLine('Ox', [0, 0], [1, 0]);
const P_glide = transformGeo(P, { type: 'glide-reflection', axis, distance: 3 });
const P_copy = transformGeo(P, { type: 'angle-copy', between: [[1, 0], [0, 0], [0, 1]], vertex: [0, 0] });
return {
  spiral: [P_spiral.x, P_spiral.y],
  glideReflection: [P_glide.x, P_glide.y],
  angleCopy: [P_copy.x, P_copy.y],
  svg: renderSvg([axis, P, P_spiral, P_glide, P_copy]),
};`,
  },
  createTriangle: {
    title: 'Khởi tạo tam giác & Tam giác đối cực (polarOf)',
    summary: 'Tạo TriangleEntity từ 3 điểm 2D/3D hoặc dựng tam giác đối cực (polar triangle) của tam giác cho trước qua đường tròn hoặc cô-nic.',
    definition: 'Với { polarOf: { triangle, wrt } }, ba đỉnh của tam giác mới lần lượt là điểm cực của 3 đường thẳng cạnh BC, CA, AB qua đường tròn hoặc cô-nic.',
    signature: 'createTriangle(id, A, B, C, opts?) | createTriangle({ id, vertices?, polarOf?, meta? }): TriangleEntity',
    exampleCode: `import { createCircle, createTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tri = createTriangle('ABC', [2, 1], [-1, 3], [0, -2]);
const c = createCircle('O', [0, 0], 2);
const polarTri = createTriangle({ id: 'Polar', polarOf: { triangle: tri, wrt: c } });
return {
  vertices: polarTri.vertices.map((v) => [Number(v.x.toFixed(3)), Number(v.y.toFixed(3))]),
  svg: renderSvg([c, tri, polarTri]),
};`,
  },
  configureGlobal: {
    title: 'Cấu hình toàn cục, ngăn xếp setup (push/pop) & hạt giống PRNG (setSeed)',
    summary: 'Thiết lập tolerance/locale/theme/seed toàn cục và lưu/khôi phục tạm thời qua configureGlobal.push(), configureGlobal.pop(), configureGlobal.withSetup() hoặc setSeed().',
    definition: 'Dung sai mặc định từ getGlobalSetup().tolerance ảnh hưởng trực tiếp tới các hàm kiểm tra như isCollinear, checkValue và assertRelation.',
    signature: 'configureGlobal: ConfigureGlobalFn (call + .push() / .pop() / .withSetup() / .setSeed() / .nextRandom() / .reset())',
    exampleCode: `import { configureGlobal, createCircle, createPoint, getGlobalSetup, isCollinear } from 'fastgeo';

const beforeStrict = isCollinear([0, 0], [2, 0], [4, 1e-4]);
const relaxedInside = configureGlobal.withSetup({ tolerance: 1e-3, angleUnit: 'deg' }, () => {
  return isCollinear([0, 0], [2, 0], [4, 1e-4]);
});
const disk = createCircle('D', [0, 0], 4);
configureGlobal.setSeed(42);
const r1 = createPoint({ id: 'R1', random: { in: disk } });
configureGlobal.setSeed(42);
const r2 = createPoint({ id: 'R2', random: { in: disk } });
configureGlobal.setSeed(null);

return {
  beforeStrict,
  relaxedInside,
  restoredTolerance: getGlobalSetup().tolerance,
  reproducibleSeed: r1.x === r2.x && r1.y === r2.y,
};`,
  },
  FastGeoContext: {
    title: 'Ngăn xếp cấu hình, scope cô lập, PRNG & realize trên FastGeoContext',
    summary: 'Quản lý vòng đời dựng hình theo khối lệnh: pushSetup/popSetup/withSetup, beginScope/endScope/withScope, setSeed/randomPoint và realize đa thực thể.',
    definition: 'FastGeoContext giữ kho lưu trữ bất biến cục bộ, cho phép hoàn tác mọi thêm/sửa/xóa thực thể khi rời scope hoặc khôi phục cấu hình/PRNG.',
    signature: 'class FastGeoContext<T> (pushSetup, popSetup, withSetup, beginScope, endScope, withScope, setSeed, randomPoint, realize)',
    exampleCode: `import { computeArea, createPoint, FastGeoContext } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const ws = new FastGeoContext({ locale: 'vi', seed: 101 });
ws.register(createPoint('Base', 0, 0));
ws.pushSetup({ tolerance: 1e-4, precision: 4 });
ws.beginScope({ restoreSetup: true, isolateSeed: true });
const c = ws.realize({ kind: 'circle', id: 'C', area: 9 * Math.PI, center: [1, 1] });
ws.popSetup();
ws.endScope(); // tự động thu hồi C và khôi phục trạng thái trước scope

const eqTri = ws.realize({ kind: 'triangle', id: 'Eq', equilateral: 4 });
return {
  workspaceIds: ws.list(),
  circleRemovedAfterScope: !ws.has('C'),
  restoredTolerance: ws.getSettings().tolerance,
  equilateralArea: Number(computeArea(eqTri).value.toFixed(4)),
  svg: renderSvg([eqTri, c]),
};`,
  },
  createRealizedTriangle: {
    title: 'Hiện thực hóa tam giác từ các ràng buộc cạnh & góc (SSS, SAS, ASA/AAS)',
    summary: 'Dựng TriangleEntity từ độ dài 3 cạnh (a, b, c) hoặc object cấu hình hỗ trợ SAS, ASA/AAS, tam giác đều, anchor, góc xoay (rad/deg) và hướng đỉnh (ccw/cw).',
    definition: 'Hỗ trợ cả signature cổ điển createRealizedTriangle(id, a, b, c) và overload RealizeTriangleSpec với { sides | equilateral | b, c, angleA | a, angleB, angleC, unit, anchor, rotation, orientation }.',
    signature: 'createRealizedTriangle(id, a, b, c, opts?) | createRealizedTriangle(options: Omit<RealizeTriangleSpec, "kind" | "register">): TriangleEntity',
    exampleCode: `import { computeArea, computeTriangleSides, createRealizedTriangle } from 'fastgeo';
import { renderSvg } from 'fastgeo/svg';

const tSAS = createRealizedTriangle({ id: 'TSAS', b: 4, c: 3, angleA: 90, unit: 'deg' });
const tASA = createRealizedTriangle({
  id: 'TASA',
  a: 5,
  angleB: 60,
  angleC: 60,
  unit: 'deg',
  anchor: [5, 0],
});
return {
  sasArea: computeArea(tSAS).value,
  asaSides: computeTriangleSides(tASA).map((s) => Number(s.value.toFixed(3))),
  svg: renderSvg([tSAS, tASA]),
};`,
  },
};





