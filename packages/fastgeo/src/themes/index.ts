import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import type { ThemeId, ThemeSpec } from '../types/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { assertPlainObject, rejectUnknownKeys } from '../internal/validation/index.js';

const PRESET_LIST: readonly ThemeSpec[] = [
  {
    id: 'sgk-vietnam',
    meta: { name: 'SGK Việt Nam', mode: 'light', printSafe: true, colorblindSafe: true, category: 'textbook' },
    showBackground: true,
    slots: {
      canvas: '#ffffff', grid: '#e2e8f0', axis: '#1e293b', ink: '#0f172a',
      primary: '#1d4ed8', secondary: '#b91c1c', accent: '#047857', highlight: '#d97706', muted: '#475569',
      series: ['#1d4ed8', '#b91c1c', '#047857', '#d97706', '#7c3aed', '#0e7490'],
    },
  },
  {
    id: 'nordic-textbook',
    meta: { name: 'Nordic Textbook', mode: 'light', printSafe: true, colorblindSafe: true, category: 'textbook' },
    showBackground: true,
    slots: {
      canvas: '#f8fafc', grid: '#cbd5e1', axis: '#334155', ink: '#0f172a',
      primary: '#0369a1', secondary: '#be123c', accent: '#0f766e', highlight: '#b45309', muted: '#475569',
      series: ['#0369a1', '#be123c', '#0f766e', '#b45309', '#4338ca', '#334155'],
    },
  },
  {
    id: 'ams-classic',
    meta: { name: 'AMS Classic Monograph', mode: 'light', printSafe: true, colorblindSafe: true, category: 'editorial' },
    showBackground: true,
    slots: {
      canvas: '#ffffff', grid: '#d4d4d8', axis: '#18181b', ink: '#09090b',
      primary: '#18181b', secondary: '#991b1b', accent: '#1e40af', highlight: '#92400e', muted: '#52525b',
      series: ['#18181b', '#1e40af', '#991b1b', '#065f46', '#6b21a8', '#52525b'],
    },
  },
  {
    id: 'swiss-editorial',
    meta: { name: 'Swiss Editorial Grid', mode: 'light', printSafe: true, colorblindSafe: true, category: 'editorial' },
    showBackground: true,
    slots: {
      canvas: '#fafafa', grid: '#e5e5e5', axis: '#171717', ink: '#0a0a0a',
      primary: '#dc2626', secondary: '#171717', accent: '#2563eb', highlight: '#ca8a04', muted: '#525252',
      series: ['#dc2626', '#171717', '#2563eb', '#059669', '#d97706', '#7c3aed'],
    },
  },
  {
    id: 'architect-sketch',
    meta: { name: 'Architect Ink Sketchbook', mode: 'light', printSafe: true, colorblindSafe: true, category: 'technical' },
    showBackground: true,
    slots: {
      canvas: '#fffdf7', grid: '#e7e5e4', axis: '#292524', ink: '#1c1917',
      primary: '#1e3a8a', secondary: '#9a3412', accent: '#065f46', highlight: '#b45309', muted: '#57534e',
      series: ['#1e3a8a', '#9a3412', '#065f46', '#7e22ce', '#b45309', '#374151'],
    },
  },
  {
    id: 'blueprint-cad',
    meta: { name: 'Blueprint CAD', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'technical' },
    showBackground: true,
    slots: {
      canvas: '#0f172a', grid: '#1e3a5f', axis: '#93c5fd', ink: '#f8fafc',
      primary: '#38bdf8', secondary: '#fb7185', accent: '#34d399', highlight: '#fbbf24', muted: '#94a3b8',
      series: ['#38bdf8', '#fbbf24', '#34d399', '#fb7185', '#c084fc', '#e2e8f0'],
    },
  },
  {
    id: 'chalkboard-atelier',
    meta: { name: 'Chalkboard Atelier', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'presentation' },
    showBackground: true,
    slots: {
      canvas: '#14261c', grid: '#234231', axis: '#d1fae5', ink: '#f8fafc',
      primary: '#6ee7b7', secondary: '#fda4af', accent: '#93c5fd', highlight: '#fde047', muted: '#a7f3d0',
      series: ['#fde047', '#6ee7b7', '#93c5fd', '#fda4af', '#d8b4fe', '#f8fafc'],
    },
  },
  {
    id: 'cinema-dark',
    meta: { name: 'Cinema Dark Presentation', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'presentation' },
    showBackground: true,
    slots: {
      canvas: '#111827', grid: '#1f2937', axis: '#9ca3af', ink: '#f9fafb',
      primary: '#60a5fa', secondary: '#f87171', accent: '#34d399', highlight: '#fbbf24', muted: '#9ca3af',
      series: ['#60a5fa', '#fbbf24', '#34d399', '#f87171', '#a78bfa', '#f472b6'],
    },
  },
  {
    id: 'obsidian-glass',
    meta: { name: 'Obsidian Glass', mode: 'dark', printSafe: false, colorblindSafe: true, category: 'presentation' },
    showBackground: true,
    slots: {
      canvas: '#09090b', grid: '#27272a', axis: '#a1a1aa', ink: '#fafafa',
      primary: '#22d3ee', secondary: '#fb7185', accent: '#4ade80', highlight: '#facc15', muted: '#a1a1aa',
      series: ['#22d3ee', '#facc15', '#fb7185', '#4ade80', '#c084fc', '#fafafa'],
    },
  },
  {
    id: 'risograph-studio',
    meta: { name: 'Risograph Studio', mode: 'light', printSafe: true, colorblindSafe: true, category: 'editorial' },
    showBackground: true,
    slots: {
      canvas: '#fefce8', grid: '#fde68a', axis: '#1e1b4b', ink: '#1e1b4b',
      primary: '#0284c7', secondary: '#e11d48', accent: '#059669', highlight: '#d97706', muted: '#4338ca',
      series: ['#0284c7', '#e11d48', '#059669', '#d97706', '#7c3aed', '#1e1b4b'],
    },
  },
  {
    id: 'manuscript-parchment',
    meta: { name: 'Manuscript Parchment', mode: 'light', printSafe: true, colorblindSafe: true, category: 'editorial' },
    showBackground: true,
    slots: {
      canvas: '#fdf6e3', grid: '#eee8d5', axis: '#3c3836', ink: '#1d2021',
      primary: '#076678', secondary: '#9d0006', accent: '#79740e', highlight: '#b57614', muted: '#504945',
      series: ['#076678', '#9d0006', '#79740e', '#b57614', '#8f3f71', '#3c3836'],
    },
  },
  {
    id: 'exam-universal',
    meta: { name: 'Exam Universal Monochrome', mode: 'light', printSafe: true, colorblindSafe: true, category: 'textbook' },
    showBackground: false,
    slots: {
      canvas: '#ffffff', grid: '#d4d4d4', axis: '#000000', ink: '#000000',
      primary: '#000000', secondary: '#404040', accent: '#262626', highlight: '#525252', muted: '#525252',
      series: ['#000000', '#404040', '#737373', '#262626', '#525252', '#171717'],
    },
  },
];

const BUILTIN_RECORD: Record<string, ThemeSpec> = {};
for (const spec of PRESET_LIST) {
  BUILTIN_RECORD[spec.id] = spec;
}

export const THEME_IDS: readonly ThemeId[] = Object.freeze(
  PRESET_LIST.map((p) => p.id as ThemeId),
);

export const THEMES: Readonly<Record<ThemeId, ThemeSpec>> = deepFreeze(
  BUILTIN_RECORD as Record<ThemeId, ThemeSpec>,
);

const customThemes = new Map<string, ThemeSpec>();
const themeStack: ThemeSpec[] = [];

function parseHexRgb(hex: string): readonly [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  const expanded =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      'parseHexRgb',
      `Invalid hex color "${hex}". Expected #RGB or #RRGGBB.`,
      { reason: 'invalid-hex-color', hex },
    );
  }
  const r = Number.parseInt(expanded.slice(0, 2), 16);
  const g = Number.parseInt(expanded.slice(2, 4), 16);
  const b = Number.parseInt(expanded.slice(4, 6), 16);
  return [r, g, b] as const;
}

function channelLuminance(c8: number): number {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function resolveContrastSafeColor(
  preferred: string,
  fallback: string,
  background: string,
  minRatio = 4.5,
): string {
  if (contrastRatio(preferred, background) >= minRatio) {
    return preferred;
  }
  if (contrastRatio(fallback, background) >= minRatio) {
    return fallback;
  }
  return relativeLuminance(background) > 0.5 ? '#000000' : '#ffffff';
}

export function getTheme(id: string): ThemeSpec {
  const custom = customThemes.get(id);
  if (custom) return custom;
  const builtin = (THEMES as Record<string, ThemeSpec | undefined>)[id];
  if (builtin) return builtin;
  throw new FastGeoError(
    FASTGEO_ERROR_CODES.NOT_FOUND,
    'getTheme',
    `Unknown theme "${id}".`,
    { reason: 'unknown-theme', id },
  );
}

export function defineTheme(id: string, spec: ThemeSpec): ThemeSpec {
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_ID, 'defineTheme', 'Theme id must be a non-empty string.');
  }
  assertPlainObject(spec, 'defineTheme');
  const frozen = deepFreeze({ ...spec, id });
  customThemes.set(id, frozen);
  return frozen;
}

export function resolveTheme(
  themeOrId: string | ThemeSpec = 'sgk-vietnam',
  overrides?: Partial<Omit<ThemeSpec, 'slots'>> & { readonly slots?: Partial<ThemeSpec['slots']> },
): ThemeSpec {
  const base =
    typeof themeOrId === 'string'
      ? getTheme(themeOrId)
      : (deepFreeze(themeOrId) as ThemeSpec);
  if (!overrides) return base;
  assertPlainObject(overrides, 'resolveTheme');
  rejectUnknownKeys(
    overrides as Record<string, unknown>,
    ['id', 'meta', 'showBackground', 'slots'],
    'resolveTheme',
  );
  return deepFreeze({
    ...base,
    ...overrides,
    meta: overrides.meta ? { ...base.meta, ...overrides.meta } : base.meta,
    slots: overrides.slots ? { ...base.slots, ...overrides.slots } : base.slots,
  });
}

export function withTheme<T>(themeOrId: string | ThemeSpec, fn: (active: ThemeSpec) => T): T {
  const active = resolveTheme(themeOrId);
  themeStack.push(active);
  try {
    return fn(active);
  } finally {
    themeStack.pop();
  }
}

export function toThemeCssVars(themeOrId: string | ThemeSpec = 'sgk-vietnam'): Readonly<Record<string, string>> {
  const t = resolveTheme(themeOrId);
  return Object.freeze({
    '--fc-canvas': t.slots.canvas,
    '--fc-grid': t.slots.grid,
    '--fc-axis': t.slots.axis,
    '--fc-ink': t.slots.ink,
    '--fc-primary': t.slots.primary,
    '--fc-secondary': t.slots.secondary,
    '--fc-accent': t.slots.accent,
    '--fc-highlight': t.slots.highlight,
    '--fc-muted': t.slots.muted,
  });
}
