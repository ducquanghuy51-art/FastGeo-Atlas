import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import type {
  BaseEntity,
  ContextOptions,
  ContextSettings,
  ContextStore,
  CoreEntityKind,
  Identifier,
} from '../types/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import {
  assertPlainObject,
  rejectUnknownKeys,
  validateEntityKind,
  validateFinite,
  validateId,
} from '../internal/validation/index.js';
import { getGlobalSetup } from './config.js';

const ALLOWED_KINDS: readonly CoreEntityKind[] = Object.freeze(["point","line","circle","arc","sector","triangle","vector","conic","plane","sphere"]);

/**
 * Standard 10-method Thin Context Store for fastgeo.
 */
export class FastGeoContext<T extends BaseEntity<CoreEntityKind> = BaseEntity<CoreEntityKind>>
  implements ContextStore<T>
{
  #store = new Map<Identifier, T>();
  #settings: ContextSettings;

  constructor(options: ContextOptions = {}) {
    assertPlainObject(options, 'FastGeoContext');
    rejectUnknownKeys(options as Record<string, unknown>, ['locale', 'theme', 'tolerance'], 'FastGeoContext');
    const base = getGlobalSetup();
    this.#settings = deepFreeze({
      locale: options.locale ?? base.locale,
      theme: options.theme ?? base.theme,
      tolerance:
        options.tolerance !== undefined
          ? validateFinite(options.tolerance, 'FastGeoContext', 'tolerance')
          : base.tolerance,
    });
  }

  register(entity: T): T {
    validateEntityKind(entity, ALLOWED_KINDS, 'FastGeoContext.register');
    const id = validateId(entity.id, 'FastGeoContext.register');
    const frozen = deepFreeze(entity) as T;
    this.#store.set(id, frozen);
    return frozen;
  }

  set(id: Identifier, entity: T): T {
    const validId = validateId(id, 'FastGeoContext.set');
    validateEntityKind(entity, ALLOWED_KINDS, 'FastGeoContext.set');
    const normalized = deepFreeze({ ...entity, id: validId }) as T;
    this.#store.set(validId, normalized);
    return normalized;
  }

  get(id: Identifier): T | undefined {
    return this.#store.get(id);
  }

  has(id: Identifier): boolean {
    return this.#store.has(id);
  }

  delete(id: Identifier): boolean {
    return this.#store.delete(id);
  }

  list(): readonly Identifier[] {
    return Object.freeze([...this.#store.keys()]);
  }

  clear(): void {
    this.#store.clear();
  }

  clone(): FastGeoContext<T> {
    const copy = new FastGeoContext<T>(this.#settings);
    for (const [k, v] of this.#store.entries()) {
      copy.set(k, v);
    }
    return copy;
  }

  configure(options: ContextOptions): ContextSettings {
    assertPlainObject(options, 'FastGeoContext.configure');
    rejectUnknownKeys(options as Record<string, unknown>, ['locale', 'theme', 'tolerance'], 'FastGeoContext.configure');
    const locale = options.locale ?? this.#settings.locale;
    if (locale !== 'vi' && locale !== 'en') {
      throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, 'FastGeoContext.configure', `Unsupported locale "${String(locale)}".`);
    }
    const theme = options.theme ?? this.#settings.theme;
    const tolerance =
      options.tolerance !== undefined
        ? validateFinite(options.tolerance, 'FastGeoContext.configure', 'tolerance')
        : this.#settings.tolerance;
    this.#settings = deepFreeze({ locale, theme, tolerance });
    return this.#settings;
  }

  getSettings(): ContextSettings {
    return this.#settings;
  }
}

/** Create an isolated FastGeoContext store instance. */
export function createContext<T extends BaseEntity<CoreEntityKind> = BaseEntity<CoreEntityKind>>(
  options: ContextOptions = {},
): FastGeoContext<T> {
  return new FastGeoContext<T>(options);
}

/** Shared default context instance. */
export const defaultContext: FastGeoContext = createContext();
