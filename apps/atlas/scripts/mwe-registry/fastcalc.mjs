export const FASTCALC_MWES = {
  FastCalcContext: {
    title: 'Khởi tạo ngữ cảnh giải tích FastCalcContext',
    summary: 'Khởi tạo trực tiếp lớp FastCalcContext độc lập và tính tóm tắt hàm số.',
    signature: 'new FastCalcContext(options?: ContextOptions)',
    exampleCode: `import { FastCalcContext, createFunction, computeSummary } from 'fastcalc';

const isolated = new FastCalcContext({ locale: 'en' });
createFunction('x^3 - 3*x', { id: 'isoCubic', context: isolated });
const summary = computeSummary(isolated.get('isoCubic'), { range: [-2, 2] });
return { stored: isolated.list(), range: summary.range, roots: summary.roots };`,
  },
  renderSvg: {
    title: 'Vẽ đồ thị hàm số ra chuỗi SVG',
    summary: 'Dựng SceneIR từ buildScene / curveLayer và xuất SVG qua renderSvg.',
    signature: 'renderSvg(sceneOrTarget: SceneIR | BuildSceneInput, options?: SvgRenderOptions): string',
    exampleCode: `import { createFunction } from 'fastcalc';
import { renderSvg } from 'fastcalc/svg';

const f = createFunction('x^3 - x', { id: 'svgCubic' });
const svg = renderSvg(f, { theme: 'swiss-editorial', includeBackground: true });
return { isSvg: svg.startsWith('<svg'), length: svg.length };`,
  },
};
