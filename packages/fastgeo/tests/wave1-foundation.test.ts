import test from 'node:test';
import assert from 'node:assert/strict';

import {
  VERSION,
  VERSION_DATE,
  requireVersion,
  configureGlobal,
  getGlobalSetup,
  createContext,
  defaultContext,
  FastGeoContext,
} from '../src/index.js';
import {
  FASTGEO_ERROR_CODES,
  FastGeoError,
  isFastGeoError,
  isFastGeoErrorCode,
} from '../src/errors/index.js';
import {
  THEMES,
  THEME_IDS,
  getTheme,
  defineTheme,
  resolveTheme,
  withTheme,
  relativeLuminance,
  contrastRatio,
  resolveContrastSafeColor,
  toThemeCssVars,
} from '../src/themes/index.js';
import {
  encodeJson,
  decodeJson,
  exportTable,
  exportDelimited,
} from '../src/serialization/index.js';
import {
  ratParse,
  ratAdd,
  ratDiv,
  ratToNumber,
  ratToString,
  kahanSum,
  welfordStats,
} from '../src/internal/math/index.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateId,
  checkAborted,
} from '../src/internal/validation/index.js';

const SAMPLE_KIND = 'point' as const;

test('fastgeo v2 config & version contract', () => {
  assert.equal(VERSION, '2.0.0');
  assert.equal(VERSION_DATE, '2026-12-05');
  assert.doesNotThrow(() => requireVersion('2.0.0'));
  assert.throws(() => requireVersion('3.0.0'), isFastGeoError);
  const cfg = configureGlobal({ locale: 'en', tolerance: 1e-8 });
  assert.equal(cfg.locale, 'en');
  assert.equal(getGlobalSetup().tolerance, 1e-8);
  assert.ok(Object.isFrozen(cfg));
  configureGlobal({ locale: 'vi', tolerance: 1e-9 });
});

test('fastgeo v2 10-method ContextStore & deepFreeze', () => {
  const ctx = createContext({ locale: 'vi' });
  assert.ok(ctx instanceof FastGeoContext);
  assert.ok(defaultContext instanceof FastGeoContext);
  const entity = ctx.register({ kind: SAMPLE_KIND, id: 'E1', meta: { nested: [1, 2] } });
  assert.ok(Object.isFrozen(entity));
  assert.ok(Object.isFrozen(entity.meta));
  assert.equal(ctx.has('E1'), true);
  assert.equal(ctx.get('E1')?.id, 'E1');
  ctx.set('E2', { kind: SAMPLE_KIND, id: 'temp' });
  assert.deepEqual(ctx.list(), ['E1', 'E2']);
  const cloned = ctx.clone();
  cloned.delete('E2');
  assert.equal(ctx.has('E2'), true);
  assert.equal(cloned.has('E2'), false);
  ctx.configure({ locale: 'en' });
  assert.equal(ctx.getSettings().locale, 'en');
  ctx.clear();
  assert.deepEqual(ctx.list(), []);
});

test('fastgeo v2 unified 12 error codes & fail-fast validation', () => {
  const codes = Object.keys(FASTGEO_ERROR_CODES);
  assert.equal(codes.length, 12);
  for (const c of codes) {
    assert.equal(isFastGeoErrorCode(c), true);
  }
  assert.equal(isFastGeoErrorCode('NOT_A_CODE'), false);

  const err = new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, 'testOp', 'bad opt');
  assert.equal(isFastGeoError(err), true);
  assert.equal(isFastGeoError(new Error('plain')), false);

  assert.throws(() => assertPlainObject(null, 'op'), (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_OPTION');
  assert.throws(() => rejectUnknownKeys({ foo: 1 }, ['bar'], 'op'), (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_OPTION');
  assert.throws(() => validateId('123bad', 'op'), (e: unknown) => isFastGeoError(e) && e.code === 'INVALID_ID');
  assert.throws(() => checkAborted({ aborted: true }, 'op'), (e: unknown) => isFastGeoError(e) && e.code === 'ABORTED');
});

test('fastgeo v2 unified 2-tier math (BigRat + Kahan + Welford)', () => {
  const a = ratParse('1/3');
  const b = ratParse('1/6');
  const sum = ratAdd(a, b);
  assert.equal(ratToString(sum), '1/2');
  assert.equal(ratToNumber(sum), 0.5);
  assert.throws(() => ratDiv(a, ratParse(0)), (e: unknown) => isFastGeoError(e) && e.code === 'COMPUTATION_FAILED');

  assert.ok(Math.abs(kahanSum([1e16, 1, -1e16]) - 1) < 1e-9);
  const w = welfordStats([1e9 + 1, 1e9 + 2, 1e9 + 3]);
  assert.equal(w.n, 3);
  assert.equal(w.varSample, 1);
});

test('fastgeo v2 12 unified themes, 10 APIs & WCAG AA (>= 4.5:1)', () => {
  assert.equal(THEME_IDS.length, 12);
  for (const id of THEME_IDS) {
    const t = getTheme(id);
    assert.ok(Object.isFrozen(t));
    assert.ok(Object.isFrozen(t.slots));
    const ratio = contrastRatio(t.slots.ink, t.slots.canvas);
    assert.ok(ratio >= 4.5, `Theme ${id} failed WCAG AA: ${ratio}`);
  }
  const base = THEMES['sgk-vietnam'];
  const custom = defineTheme('custom-test', { ...base, meta: { ...base.meta, name: 'Custom' } });
  assert.equal(getTheme('custom-test').id, custom.id);
  const resolved = resolveTheme('nordic-textbook', { slots: { primary: '#0f172a' } });
  assert.equal(resolved.slots.primary, '#0f172a');
  const inside = withTheme('cinema-dark', (t) => t.meta.mode);
  assert.equal(inside, 'dark');
  assert.equal(relativeLuminance('#ffffff'), 1);
  const safe = resolveContrastSafeColor('#cbd5e1', '#0f172a', '#ffffff', 4.5);
  assert.ok(contrastRatio(safe, '#ffffff') >= 4.5);
  assert.ok('--fc-canvas' in toThemeCssVars('sgk-vietnam'));
});

test('fastgeo v2 serialization (BigInt & Infinity safe) + RFC 4180 CSV', () => {
  const payload = { kind: SAMPLE_KIND, id: 'S1', big: 9007199254740993n, inf: Infinity, negInf: -Infinity };
  const json = encodeJson(payload);
  const decoded = decodeJson<typeof payload>(json);
  assert.equal(decoded.big, 9007199254740993n);
  assert.equal(decoded.inf, Infinity);
  assert.equal(decoded.negInf, -Infinity);
  assert.ok(Object.isFrozen(decoded));
  assert.throws(() => decodeJson('{"bad":true}'), (e: unknown) => isFastGeoError(e) && e.code === 'IO_ERROR');

  const tbl = exportTable([{ x: 1, label: 'a, "b"' }, { x: 2, label: 'c' }]);
  assert.equal(tbl.kind, 'table');
  assert.ok(Object.isFrozen(tbl));
  const csv = exportDelimited(tbl);
  assert.equal(csv, 'x,label\n1,"a, ""b"""\n2,c');
});
