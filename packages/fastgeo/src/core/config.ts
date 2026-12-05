import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import type { ConfigureGlobalFn, ContextSettings, GlobalSetupOptions } from '../types/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { assertPlainObject, rejectUnknownKeys, validateFinite } from '../internal/validation/index.js';

export const VERSION = '2.0.0';
export const VERSION_DATE = '2026-12-05';

const MAX_SETUP_STACK = 256;

const DEFAULT_GLOBAL_SETUP: ContextSettings = Object.freeze({
  locale: 'vi',
  theme: 'sgk-vietnam',
  tolerance: 1e-9,
});

let globalSetup: ContextSettings = DEFAULT_GLOBAL_SETUP;
let globalPrngState: number | undefined;
const globalSetupStack: {
  readonly settings: ContextSettings;
  readonly prngState: number | undefined;
}[] = [];

/** Advance one Mulberry32 deterministic PRNG step. */
export function nextMulberry32(state: number): readonly [number, number] {
  const next = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(next ^ (next >>> 15), 1 | next);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const val = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [next >>> 0, val] as const;
}

export function hasGlobalSeed(): boolean {
  return globalPrngState !== undefined;
}

export function nextGlobalRandom(): number {
  if (globalPrngState === undefined) {
    return Math.random();
  }
  const [nextState, value] = nextMulberry32(globalPrngState);
  globalPrngState = nextState;
  return value;
}

function setGlobalSeedInternal(seed: number | null, op: string): number | undefined {
  if (seed === null) {
    globalPrngState = undefined;
    const base: Record<string, unknown> = { ...globalSetup };
    delete base.seed;
    globalSetup = deepFreeze(base as unknown as ContextSettings);
    return undefined;
  }
  const normalized = Math.floor(validateFinite(seed, op, 'seed')) >>> 0;
  globalPrngState = normalized;
  globalSetup = deepFreeze({ ...globalSetup, seed: normalized });
  return normalized;
}

function applyGlobalSetup(options: GlobalSetupOptions, op: string): ContextSettings {
  assertPlainObject(options, op);
  rejectUnknownKeys(
    options as Record<string, unknown>,
    ['locale', 'theme', 'tolerance', 'seed', 'angleUnit', 'precision'],
    op,
  );
  const locale = options.locale ?? globalSetup.locale;
  if (locale !== 'vi' && locale !== 'en') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, `Unsupported locale "${String(locale)}".`);
  }
  const theme = options.theme ?? globalSetup.theme;
  if (typeof theme !== 'string' || theme.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Theme id must be a non-empty string.');
  }
  const tolerance =
    options.tolerance !== undefined ? validateFinite(options.tolerance, op, 'tolerance') : globalSetup.tolerance;
  if (tolerance <= 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Tolerance must be > 0.');
  }
  const angleUnit = options.angleUnit ?? globalSetup.angleUnit;
  if (angleUnit !== undefined && angleUnit !== 'rad' && angleUnit !== 'deg') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `Unsupported angleUnit "${String(angleUnit)}".`);
  }
  let precision = globalSetup.precision;
  if (options.precision !== undefined) {
    const p = validateFinite(options.precision, op, 'precision');
    if (!Number.isInteger(p) || p < 0 || p > 15) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Precision must be an integer between 0 and 15.');
    }
    precision = p;
  }

  let seed = globalSetup.seed;
  if (options.seed === null) {
    seed = undefined;
    globalPrngState = undefined;
  } else if (options.seed !== undefined) {
    const normalized = Math.floor(validateFinite(options.seed, op, 'seed')) >>> 0;
    seed = normalized;
    globalPrngState = normalized;
  }

  globalSetup = deepFreeze({
    locale,
    theme,
    tolerance,
    ...(seed !== undefined ? { seed } : {}),
    ...(angleUnit !== undefined ? { angleUnit } : {}),
    ...(precision !== undefined ? { precision } : {}),
  });
  return globalSetup;
}

function parseSemver(v: string): readonly [number, number, number] {
  const parts = v.trim().split('.').map((p) => Number(p));
  if (parts.length !== 3 || parts.some((n) => !Number.isSafeInteger(n) || n < 0)) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      'requireVersion',
      `Invalid semver "${v}". Expected "major.minor.patch".`,
      { reason: 'invalid-semver', version: v },
    );
  }
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0] as const;
}

/** Verify that current package version satisfies minimum required semver. */
export function requireVersion(minVersion: string): void {
  const [minMaj, minMin, minPat] = parseSemver(minVersion);
  const [curMaj, curMin, curPat] = parseSemver(VERSION);
  const ok =
    curMaj > minMaj ||
    (curMaj === minMaj && (curMin > minMin || (curMin === minMin && curPat >= minPat)));
  if (!ok) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      'requireVersion',
      `Requires fastgeo >= ${minVersion}, current version is ${VERSION}.`,
      { reason: 'version-mismatch', minVersion, current: VERSION },
    );
  }
}

function configureGlobalBase(options: GlobalSetupOptions): ContextSettings {
  return applyGlobalSetup(options, 'configureGlobal');
}

/**
 * Update global default setup options, or manage global setup stack & seeded PRNG
 * via `.push()`, `.pop()`, `.withSetup()`, `.setSeed()`, `.nextRandom()`, `.getDepth()`, `.reset()`.
 */
export const configureGlobal: ConfigureGlobalFn = Object.assign(configureGlobalBase, {
  push(options: GlobalSetupOptions = {}): ContextSettings {
    const op = 'configureGlobal.push';
    if (globalSetupStack.length >= MAX_SETUP_STACK) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.LIMIT_EXCEEDED,
        op,
        `Global setup stack exceeded maximum depth (${MAX_SETUP_STACK}).`,
      );
    }
    globalSetupStack.push({ settings: globalSetup, prngState: globalPrngState });
    return applyGlobalSetup(options, op);
  },
  pop(): ContextSettings {
    const op = 'configureGlobal.pop';
    const prev = globalSetupStack.pop();
    if (!prev) {
      throw new FastGeoError(
        FASTGEO_ERROR_CODES.COMPUTATION_FAILED,
        op,
        'Cannot pop from an empty global setup stack.',
        { reason: 'empty-setup-stack' },
      );
    }
    globalSetup = prev.settings;
    globalPrngState = prev.prngState;
    return globalSetup;
  },
  withSetup<R>(options: GlobalSetupOptions, fn: (settings: ContextSettings) => R): R {
    const active = configureGlobal.push(options);
    try {
      return fn(active);
    } finally {
      configureGlobal.pop();
    }
  },
  setSeed(seed: number | null): number | undefined {
    return setGlobalSeedInternal(seed, 'configureGlobal.setSeed');
  },
  nextRandom(): number {
    return nextGlobalRandom();
  },
  getDepth(): number {
    return globalSetupStack.length;
  },
  reset(): ContextSettings {
    globalSetupStack.length = 0;
    globalPrngState = undefined;
    globalSetup = DEFAULT_GLOBAL_SETUP;
    return globalSetup;
  },
});

/** Read the current global setup configuration. */
export function getGlobalSetup(): ContextSettings {
  return globalSetup;
}
