export const FASTGEO_MWES = {
  createContext: {
    title: 'Khởi tạo không gian hình học FastGeoContext',
    summary: 'Tạo context store quản lý đối tượng hình học 2D/3D, kết hợp pure factory createPoint & createTriangle.',
    definition: 'Hàm factory tạo FastGeoContext đóng vai trò Thin Store quản lý các đối tượng hình học theo id.',
    signature: 'createContext(options?: ContextOptions): FastGeoContext',
    exampleCode: `import { createContext, createPoint, createTriangle } from 'fastgeo';

const ws = createContext({ locale: 'vi' });
const A = ws.register(createPoint({ id: 'A', x: 0, y: 0 }));
const B = ws.register(createPoint({ id: 'B', x: 6, y: 0 }));
const C = ws.register(createPoint({ id: 'C', x: 2, y: 4 }));
const tri = ws.register(createTriangle('ABC', A, B, C));
return { stored: ws.list(), perimeter: tri.perimeter };`,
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
    title: 'Kiểm tra điểm thuộc đoạn thẳng',
    summary: 'Trả về true nếu điểm nằm trên đoạn thẳng ab trong sai số tolerance (mặc định 1e-9).',
    definition: 'Điểm thuộc đoạn khi khoảng cách tới đoạn ≤ tolerance.',
    signature: 'isPointOnSegment(point: PointInput, a: PointInput, b: PointInput, tolerance?: number): boolean',
    exampleCode: `import { isPointOnSegment } from 'fastgeo';

return {
  onSegment: isPointOnSegment([2, 0], [0, 0], [4, 0]),
  pastEnd: isPointOnSegment([5, 0], [0, 0], [4, 0]),
};`,
  },
};
