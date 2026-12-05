import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import type { ContextSettings, GlobalSetupOptions } from '../types/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { assertPlainObject, rejectUnknownKeys, validateFinite } from '../internal/validation/index.js';

export const VERSION = '2.0.0';
export const VERSION_DATE = '2026-12-05';

let globalSetup: ContextSettings = Object.freeze({
  locale: 'vi',
  theme: 'sgk-vietnam',
  tolerance: 1e-9,
});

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

/** Update global default setup options. */
export function configureGlobal(options: GlobalSetupOptions): ContextSettings {
  assertPlainObject(options, 'configureGlobal');
  rejectUnknownKeys(options as Record<string, unknown>, ['locale', 'theme', 'tolerance'], 'configureGlobal');
  const locale = options.locale ?? globalSetup.locale;
  if (locale !== 'vi' && locale !== 'en') {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, 'configureGlobal', `Unsupported locale "${String(locale)}".`);
  }
  const theme = options.theme ?? globalSetup.theme;
  if (typeof theme !== 'string' || theme.length === 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, 'configureGlobal', 'Theme id must be a non-empty string.');
  }
  const tolerance =
    options.tolerance !== undefined ? validateFinite(options.tolerance, 'configureGlobal', 'tolerance') : globalSetup.tolerance;
  if (tolerance <= 0) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, 'configureGlobal', 'Tolerance must be > 0.');
  }
  globalSetup = deepFreeze({ locale, theme, tolerance });
  return globalSetup;
}

/** Read the current global setup configuration. */
export function getGlobalSetup(): ContextSettings {
  return globalSetup;
}
