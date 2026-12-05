export const FASTGRAPH_MWES = {
  dijkstra: {
    title: 'Tìm đường đi ngắn nhất Dijkstra',
    summary: 'Tính đường đi ngắn nhất trên đồ thị có trọng số hữu tỷ chính xác.',
    signature: 'dijkstra(graph: Graph, options: DijkstraOptions): DijkstraResult',
    exampleCode: `import { createGraph, dijkstra } from 'fastgraph';
import { renderSvg } from 'fastgraph/svg';

const road = createGraph('CityRoutes', {
  vertices: ['Start', 'Mid1', 'Mid2', 'Goal'],
  edges: ['Start--Mid1/2', 'Mid1--Goal/5', 'Start--Mid2/4', 'Mid2--Goal/1', 'Mid1--Mid2/1'],
});
const res = dijkstra(road, 'Start', 'Goal');
return {
  distance: res.distance,
  path: res.path,
  svg: renderSvg(road),
};`,
  },
  colorGraph: {
    title: 'Tô màu đồ thị (Graph Coloring)',
    summary: 'Tìm phép tô màu đỉnh hợp lệ với số màu tối thiểu.',
    signature: 'colorGraph(graph: Graph, options?: ColoringOptions): ColoringResult',
    exampleCode: `import { createGraph, colorGraph } from 'fastgraph';

const g = createGraph('Wheel4', {
  vertices: ['H', 'R1', 'R2', 'R3', 'R4'],
  edges: ['H--R1', 'H--R2', 'H--R3', 'H--R4', 'R1--R2', 'R2--R3', 'R3--R4', 'R4--R1'],
});
const res = colorGraph(g, { algorithm: 'dsatur' });
return { chromaticNumber: res.chromaticNumber, colors: res.colors };`,
  },
};
