import { buildScene, toViewportPoint, type BuildSceneInput } from '../../ir/index.js';
import { resolveTheme } from '../../themes/index.js';
import type { SceneIR, ScenePrimitive, SvgRenderOptions, Viewport } from '../../types/index.js';
import { assertPlainObject, rejectUnknownKeys } from '../../internal/validation/index.js';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPrimitiveSvg(prim: ScenePrimitive, vp: Viewport, defaultInk: string): string {
  switch (prim.kind) {
    case 'line': {
      const [x1, y1] = toViewportPoint(vp, prim.from);
      const [x2, y2] = toViewportPoint(vp, prim.to);
      const dash = prim.dash ? ` stroke-dasharray="${prim.dash.join(' ')}"` : '';
      const op = prim.opacity !== undefined ? ` stroke-opacity="${prim.opacity}"` : '';
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${escapeXml(prim.stroke ?? defaultInk)}" stroke-width="${prim.width ?? 1.5}"${dash}${op}/>`;
    }
    case 'polyline': {
      const pts = prim.points.map((p) => toViewportPoint(vp, p).join(',')).join(' ');
      const tag = prim.closed ? 'polygon' : 'polyline';
      const dash = prim.dash ? ` stroke-dasharray="${prim.dash.join(' ')}"` : '';
      return `<${tag} points="${pts}" fill="${escapeXml(prim.fill ?? 'none')}" stroke="${escapeXml(prim.stroke ?? defaultInk)}" stroke-width="${prim.width ?? 1.8}"${dash}/>`;
    }
    case 'circle': {
      const [cx, cy] = toViewportPoint(vp, prim.center);
      return `<circle cx="${cx}" cy="${cy}" r="${prim.radiusPx}" fill="${escapeXml(prim.fill ?? 'none')}" stroke="${escapeXml(prim.stroke ?? defaultInk)}" stroke-width="${prim.width ?? 1.5}"/>`;
    }
    case 'rect': {
      const rx = prim.isPixelSpace ? prim.x : toViewportPoint(vp, [prim.x, prim.y])[0];
      const ry = prim.isPixelSpace ? prim.y : toViewportPoint(vp, [prim.x, prim.y])[1];
      return `<rect x="${rx}" y="${ry}" width="${prim.width}" height="${prim.height}" fill="${escapeXml(prim.fill ?? 'none')}" stroke="${escapeXml(prim.stroke ?? 'none')}" stroke-width="${prim.strokeWidth ?? 1}"/>`;
    }
    case 'text': {
      const [tx, ty] = toViewportPoint(vp, prim.at);
      const x = tx + (prim.dx ?? 0);
      const y = ty + (prim.dy ?? 0);
      return `<text x="${x}" y="${y}" fill="${escapeXml(prim.fill ?? defaultInk)}" font-size="${prim.fontSize ?? 12}" font-family="sans-serif" text-anchor="${prim.align ?? 'start'}">${escapeXml(prim.text)}</text>`;
    }
  }
}

/** SSR-safe SVG string driver for fastgeo. */
export class SvgDriver {
  readonly #defaults: SvgRenderOptions;

  constructor(defaultOptions: SvgRenderOptions = {}) {
    assertPlainObject(defaultOptions, 'SvgDriver');
    rejectUnknownKeys(
      defaultOptions,
      ['theme', 'includeBackground', 'ariaLabel', 'className'],
      'SvgDriver',
    );
    this.#defaults = { ...defaultOptions };
  }

  renderToString(sceneOrTarget: SceneIR | BuildSceneInput, options: SvgRenderOptions = {}): string {
    assertPlainObject(options, 'SvgDriver.renderToString');
    rejectUnknownKeys(
      options,
      ['theme', 'includeBackground', 'ariaLabel', 'className'],
      'SvgDriver.renderToString',
    );
    const merged: SvgRenderOptions = { ...this.#defaults, ...options };
    const scene =
      sceneOrTarget !== null &&
      typeof sceneOrTarget === 'object' &&
      !Array.isArray(sceneOrTarget) &&
      (sceneOrTarget as { kind?: unknown }).kind === 'scene'
        ? (sceneOrTarget as SceneIR)
        : buildScene(sceneOrTarget, merged.theme ? { theme: merged.theme } : {});

    const theme = resolveTheme(merged.theme ?? scene.theme);
    const includeBg = merged.includeBackground ?? theme.showBackground;
    const aria = escapeXml(merged.ariaLabel ?? scene.title ?? 'fastgeo figure');
    const cls = merged.className ? ` class="${escapeXml(merged.className)}"` : '';

    const parts: string[] = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${scene.width} ${scene.height}" width="${scene.width}" height="${scene.height}" role="img" aria-label="${aria}"${cls}>`,
    ];
    if (includeBg) {
      parts.push(`<rect width="${scene.width}" height="${scene.height}" fill="${escapeXml(theme.slots.canvas)}"/>`);
    }
    for (const layer of scene.layers) {
      const body = layer.primitives.map((p) => renderPrimitiveSvg(p, scene.viewport, theme.slots.ink)).join('');
      parts.push(`<g data-layer="${escapeXml(layer.id)}">${body}</g>`);
    }
    parts.push('</svg>');
    return parts.join('');
  }
}

/** Render a SceneIR or entity directly to an SSR-safe SVG string. */
export function renderSvg(sceneOrTarget: SceneIR | BuildSceneInput, options: SvgRenderOptions = {}): string {
  return new SvgDriver().renderToString(sceneOrTarget, options);
}
