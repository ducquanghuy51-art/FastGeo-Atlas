export const FASTSTAT_MWES = {
  createRaw: {
    title: 'Khởi tạo tập dữ liệu thô (RawDataset)',
    summary: 'Tạo RawDataset bất biến từ mảng số liệu để tính thống kê mô tả.',
    signature: 'createRaw(values: readonly number[], options?: DatasetOptions): RawDataset',
    exampleCode: `import { createRaw, statMean, statMedian, statStdDev } from 'faststats';

const ds = createRaw([12, 15, 18, 22, 25, 28, 30], { id: 'Scores' });
return {
  mean: statMean(ds),
  median: statMedian(ds),
  stdDev: Number(statStdDev(ds).toFixed(4)),
};`,
  },
  buildScene: {
    title: 'Dựng SceneIR và render SVG biểu đồ thống kê',
    summary: 'Biến đổi Dataset thành SceneIR trung gian để render SVG hoặc Canvas.',
    signature: 'buildScene(input?: BuildSceneInput, options?: SceneOptions): SceneIR',
    exampleCode: `import { createRaw } from 'faststats';
import { buildScene, chartLayer, fitViewport } from 'faststats/ir';
import { SvgDriver } from 'faststats/svg';

const ds = createRaw([4, 7, 9, 11, 12, 15, 18, 21], { id: 'HistData' });
const vp = fitViewport({ x: [0, 25], y: [0, 5] });
const layer = chartLayer(ds, 'histogram', vp);
const scene = buildScene([layer], { bounds: vp.bounds });
return { svg: new SvgDriver().renderToString(scene) };`,
  },
};
