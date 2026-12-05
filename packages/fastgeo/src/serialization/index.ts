import { FastGeoError, FASTGEO_ERROR_CODES } from '../errors/index.js';
import type { DelimitedOptions, LegendItem, LegendSpec, Table, TableOptions } from '../types/index.js';
import { deepFreeze } from '../internal/utils/freeze.js';
import { assertPlainObject, rejectUnknownKeys } from '../internal/validation/index.js';

function replacer(_key: string, value: unknown): unknown {
  if (typeof value === 'bigint') {
    return { __type: 'bigint', value: value.toString() };
  }
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return { __type: 'special-number', value: 'NaN' };
    if (value === Infinity) return { __type: 'special-number', value: 'Infinity' };
    if (value === -Infinity) return { __type: 'special-number', value: '-Infinity' };
  }
  return value;
}

function reviver(_key: string, value: unknown): unknown {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const rec = value as Record<string, unknown>;
    if (rec['__type'] === 'bigint' && typeof rec['value'] === 'string') {
      return BigInt(rec['value']);
    }
    if (rec['__type'] === 'special-number' && typeof rec['value'] === 'string') {
      if (rec['value'] === 'NaN') return Number.NaN;
      if (rec['value'] === 'Infinity') return Number.POSITIVE_INFINITY;
      if (rec['value'] === '-Infinity') return Number.NEGATIVE_INFINITY;
    }
  }
  return value;
}

/** Serialize any payload or entity to schema-versioned JSON (BigInt & ±Infinity safe). */
export function encodeJson(target: unknown): string {
  try {
    return JSON.stringify(
      {
        schemaVersion: '2.0',
        package: 'fastgeo',
        data: target,
      },
      replacer,
    );
  } catch (err) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.IO_ERROR,
      'encodeJson',
      `Failed to serialize payload: ${err instanceof Error ? err.message : String(err)}`,
      { reason: 'serialize-failed' },
    );
  }
}

/** Decode and validate JSON created by encodeJson into a deeply frozen payload. */
export function decodeJson<T = unknown>(json: string): Readonly<T> {
  if (typeof json !== 'string' || json.trim().length === 0) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.IO_ERROR,
      'decodeJson',
      'Input JSON must be a non-empty string.',
      { reason: 'empty-json' },
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json, reviver);
  } catch (err) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.IO_ERROR,
      'decodeJson',
      `Invalid JSON syntax: ${err instanceof Error ? err.message : String(err)}`,
      { reason: 'json-parse-error' },
    );
  }
  if (
    parsed === null ||
    typeof parsed !== 'object' ||
    Array.isArray(parsed) ||
    (parsed as Record<string, unknown>)['schemaVersion'] !== '2.0' ||
    (parsed as Record<string, unknown>)['package'] !== 'fastgeo' ||
    !('data' in parsed)
  ) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.IO_ERROR,
      'decodeJson',
      'JSON envelope does not match fastgeo v2.0 schema.',
      { reason: 'schema-mismatch' },
    );
  }
  return deepFreeze((parsed as { data: T }).data);
}

/** Export an array of records into an immutable Table structure. */
export function exportTable(
  records: readonly Record<string, string | number | boolean | null>[],
  options: TableOptions = {},
): Table {
  assertPlainObject(options, 'exportTable');
  rejectUnknownKeys(options as Record<string, unknown>, ['columns', 'headers'], 'exportTable');
  if (!Array.isArray(records)) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, 'exportTable', 'Expected an array of records.');
  }
  const first = records[0];
  const columns = options.columns ?? (first ? Object.keys(first) : []);
  const headers = options.headers ?? columns;
  if (headers.length !== columns.length) {
    throw new FastGeoError(
      FASTGEO_ERROR_CODES.INVALID_INPUT,
      'exportTable',
      'Headers length must match columns length.',
      { reason: 'header-column-mismatch' },
    );
  }
  const rows = records.map((rec) => columns.map((col) => rec[col] ?? null));
  return deepFreeze({
    kind: 'table',
    headers: [...headers],
    rows,
  });
}

function escapeCsvCell(cell: string | number | boolean | null | undefined, delimiter: string): string {
  const s = cell === null || cell === undefined ? '' : String(cell);
  if (s.includes(delimiter) || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/** Export a Table or array of records to RFC 4180 delimited text (CSV/TSV). */
export function exportDelimited(
  tableOrRecords: Table | readonly Record<string, string | number | boolean | null>[],
  options: DelimitedOptions = {},
): string {
  assertPlainObject(options, 'exportDelimited');
  rejectUnknownKeys(options as Record<string, unknown>, ['delimiter', 'includeHeader'], 'exportDelimited');
  const delimiter = options.delimiter ?? ',';
  const includeHeader = options.includeHeader ?? true;
  const table = Array.isArray(tableOrRecords)
    ? exportTable(tableOrRecords)
    : (tableOrRecords as Table);
  const lines: string[] = [];
  if (includeHeader) {
    lines.push(table.headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter));
  }
  for (let i = 0; i < table.rows.length; i += 1) {
    const row = table.rows[i];
    if (row) {
      lines.push(row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter));
    }
  }
  return lines.join('\n');
}

// ============================================================================
// Wave 3 Serialization Extensions: Legend Builders & Renderers
// ============================================================================

export interface BuildLegendOptions {
  readonly title?: string | undefined;
}

/** Build an immutable LegendSpec from legend items. */
export function buildLegend(
  items: readonly LegendItem[],
  options: BuildLegendOptions = {},
): LegendSpec {
  const op = 'buildLegend';
  assertPlainObject(options, op);
  rejectUnknownKeys(options, ['title'], op);
  if (!Array.isArray(items)) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'items must be an array.');
  }
  const normalized = items.map((rawItem, idx) => {
    assertPlainObject(rawItem, op);
    rejectUnknownKeys(rawItem, ['label', 'color', 'dash'], op);
    const item = rawItem as LegendItem;
    if (typeof item.label !== 'string' || item.label.length === 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, `Legend item[${idx}] requires a non-empty label.`);
    }
    if (typeof item.color !== 'string' || item.color.length === 0) {
      throw new FastGeoError(FASTGEO_ERROR_CODES.MISSING_FIELD, op, `Legend item[${idx}] requires a non-empty color.`);
    }
    return {
      label: item.label,
      color: item.color,
      ...(item.dash !== undefined ? { dash: [...item.dash] } : {}),
    };
  });
  return deepFreeze({
    kind: 'legend',
    ...(options.title !== undefined ? { title: options.title } : {}),
    items: normalized,
  });
}

function escapeXmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Render a LegendSpec or LegendItem[] as SVG, Markdown, or plain text. */
export function renderLegend(
  legendOrItems: LegendSpec | readonly LegendItem[],
  format: 'svg' | 'markdown' | 'text' = 'svg',
): string {
  const op = 'renderLegend';
  const spec: LegendSpec = Array.isArray(legendOrItems)
    ? buildLegend(legendOrItems)
    : (legendOrItems as LegendSpec);
  if (spec.kind !== 'legend' || !Array.isArray(spec.items)) {
    throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_INPUT, op, 'Expected a LegendSpec or LegendItem array.');
  }

  if (format === 'text') {
    const lines = spec.title ? [spec.title] : [];
    for (const item of spec.items) {
      lines.push(`- ${item.label} (${item.color})`);
    }
    return lines.join('\n');
  }

  if (format === 'markdown') {
    const lines = spec.title ? [`**${spec.title}**`, ''] : [];
    for (const item of spec.items) {
      lines.push(`- \`${item.color}\` **${item.label}**`);
    }
    return lines.join('\n');
  }

  if (format === 'svg') {
    const rowH = 20;
    const headerH = spec.title ? 22 : 8;
    const height = headerH + spec.items.length * rowH + 8;
    const parts: string[] = [
      `<g class="fastgeo-legend" data-count="${spec.items.length}">`,
      `<rect x="0" y="0" width="180" height="${height}" rx="4" fill="#ffffff" stroke="#d1d5db" />`,
    ];
    if (spec.title) {
      parts.push(
        `<text x="10" y="16" font-size="12" font-weight="600" fill="#111827">${escapeXmlText(spec.title)}</text>`,
      );
    }
    for (let i = 0; i < spec.items.length; i += 1) {
      const item = spec.items[i]!;
      const y = headerH + 12 + i * rowH;
      const dashAttr = item.dash && item.dash.length > 0 ? ` stroke-dasharray="${item.dash.join(',')}"` : '';
      parts.push(
        `<line x1="10" y1="${y}" x2="32" y2="${y}" stroke="${escapeXmlText(item.color)}" stroke-width="2.2"${dashAttr} />`,
        `<text x="40" y="${y + 4}" font-size="11" fill="#111827">${escapeXmlText(item.label)}</text>`,
      );
    }
    parts.push('</g>');
    return parts.join('');
  }

  throw new FastGeoError(FASTGEO_ERROR_CODES.INVALID_OPTION, op, `Unsupported legend format "${String(format)}".`);
}
