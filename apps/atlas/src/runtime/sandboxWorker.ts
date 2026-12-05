/// <reference lib="webworker" />

type ModuleLoader = () => Promise<Record<string, unknown>>;

const MODULE_LOADERS: Record<string, ModuleLoader> = {
  fastgeo: () => import('fastgeo') as Promise<Record<string, unknown>>,
  'fastgeo/ir': () => import('fastgeo/ir') as Promise<Record<string, unknown>>,
  'fastgeo/svg': () => import('fastgeo/svg') as Promise<Record<string, unknown>>,
  'fastgeo/canvas': () => import('fastgeo/canvas') as Promise<Record<string, unknown>>,
  'fastgeo/themes': () => import('fastgeo/themes') as Promise<Record<string, unknown>>,
  'fastgeo/errors': () => import('fastgeo/errors') as Promise<Record<string, unknown>>,
  'fastgeo/serialization': () => import('fastgeo/serialization') as Promise<Record<string, unknown>>,



};

function transformImports(rawCode: string): { specifiers: string[]; body: string } {
  const specifiers = new Set<string>();
  const lines = rawCode.split(/\r?\n/);
  const transformedLines: string[] = [];

  for (const line of lines) {
    const namedMatch = line.match(
      /^\s*import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]\s*;?\s*$/
    );
    if (namedMatch) {
      const bindings = namedMatch[1].replace(/\s+as\s+/g, ': ');
      const spec = namedMatch[2];
      specifiers.add(spec);
      transformedLines.push(`const { ${bindings} } = __modules[${JSON.stringify(spec)}];`);
      continue;
    }

    const nsMatch = line.match(
      /^\s*import\s+\*\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from\s+['"]([^'"]+)['"]\s*;?\s*$/
    );
    if (nsMatch) {
      const alias = nsMatch[1];
      const spec = nsMatch[2];
      specifiers.add(spec);
      transformedLines.push(`const ${alias} = __modules[${JSON.stringify(spec)}];`);
      continue;
    }

    transformedLines.push(line);
  }

  return { specifiers: [...specifiers], body: transformedLines.join('\n') };
}

function safeJsonStringify(value: unknown): string {
  return JSON.stringify(
    value,
    (_key, val) => (typeof val === 'bigint' ? `${val.toString()}n` : val),
    2
  );
}

const COLOR_VALUE_RX = /^(#[0-9a-fA-F]{3,8}|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)|rgba\([^)]+\))$/;

function formatScalarValue(val: unknown): string | undefined {
  if (val === null || val === undefined) return undefined;
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return String(val);
    return Number.isInteger(val) ? String(val) : String(Math.round(val * 1e6) / 1e6);
  }
  if (typeof val === 'bigint') return val.toString();
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'string') return val.length <= 80 ? val : undefined;
  if (typeof val === 'object' && 'num' in val && 'den' in val) {
    const r = val as { num: unknown; den: unknown };
    if ((typeof r.num === 'bigint' || typeof r.num === 'number') && (typeof r.den === 'bigint' || typeof r.den === 'number')) {
      return String(r.den) === '1' ? String(r.num) : `${r.num}/${r.den}`;
    }
  }
  if (Array.isArray(val) && val.length <= 12) {
    const parts = val.map((item) => formatScalarValue(item));
    if (parts.every((p) => p !== undefined)) {
      return `[${parts.join(', ')}]`;
    }
  }
  return undefined;
}

function parseMarkdownTable(text: string): { headers: string[]; rows: string[][] } | undefined {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|') && l.endsWith('|'));
  if (lines.length < 2) return undefined;
  const sepCells = lines[1]
    .slice(1, -1)
    .split('|')
    .map((c) => c.trim());
  if (!sepCells.every((c) => /^:?-{2,}:?$/.test(c))) return undefined;
  const parseRow = (line: string) =>
    line
      .slice(1, -1)
      .split('|')
      .map((c) => c.replace(/\\\|/g, '|').trim());
  const headers = parseRow(lines[0]);
  const rows = lines.slice(2).map(parseRow);
  return { headers, rows };
}

function extractSwatches(value: unknown, prefix = '', out: Array<{ label: string; color: string }> = [], depth = 0): Array<{ label: string; color: string }> {
  if (depth > 3 || out.length >= 24 || !value || typeof value !== 'object') return out;
  if (Array.isArray(value)) return out;
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (out.length >= 24) break;
    const label = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string' && COLOR_VALUE_RX.test(v.trim())) {
      out.push({ label, color: v.trim() });
    } else if (v && typeof v === 'object') {
      extractSwatches(v, label, out, depth + 1);
    }
  }
  return out;
}

function extractMetrics(value: unknown): Array<{ label: string; value: string }> | undefined {
  const direct = formatScalarValue(value);
  if (direct !== undefined) {
    return [{ label: 'Kết quả', value: direct }];
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const rec = value as Record<string, unknown>;
  const keys = Object.keys(rec);
  if (keys.length === 1 && keys[0] === 'exported') return undefined;
  if (keys.length === 2 && 'method' in rec && 'type' in rec) return undefined;

  const metrics: Array<{ label: string; value: string }> = [];
  for (const [k, v] of Object.entries(rec)) {
    if (k === 'svg' || k === 'html' || k === 'table' || k === 'markdown') continue;
    const formatted = formatScalarValue(v);
    if (formatted !== undefined) {
      metrics.push({ label: k, value: formatted });
    }
    if (metrics.length >= 16) break;
  }
  return metrics.length > 0 ? metrics : undefined;
}

self.onmessage = async (event: MessageEvent<{ id: number; code: string }>) => {
  const { id, code } = event.data;
  const start = performance.now();

  try {
    const { specifiers, body } = transformImports(code);
    const modules: Record<string, Record<string, unknown>> = {};

    for (const spec of specifiers) {
      const loader = MODULE_LOADERS[spec];
      if (!loader) {
        throw new Error(`Unsupported import specifier in sandbox: "${spec}"`);
      }
      modules[spec] = await loader();
    }

    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
      arg: string,
      fnBody: string
    ) => (mods: Record<string, Record<string, unknown>>) => Promise<unknown>;

    const fn = new AsyncFunction('__modules', body);
    const result = await fn(modules);
    const durationMs = Math.round((performance.now() - start) * 100) / 100;

    let svg: string | undefined;
    let table: { headers: string[]; rows: string[][] } | undefined;

    if (typeof result === 'string') {
      const trimmed = result.trim();
      if (trimmed.startsWith('<svg')) svg = result;
      else table = parseMarkdownTable(trimmed);
    } else if (result && typeof result === 'object') {
      const rec = result as Record<string, unknown>;
      if (typeof rec.svg === 'string') svg = rec.svg;
      if (typeof rec.table === 'string') table = parseMarkdownTable(rec.table);
      else if (typeof rec.markdown === 'string') table = parseMarkdownTable(rec.markdown);
    }

    const swatchesList = extractSwatches(result);
    const swatches = swatchesList.length > 0 ? swatchesList : undefined;
    const metrics = extractMetrics(result);

    self.postMessage({
      id,
      ok: true,
      durationMs,
      svg,
      metrics,
      table,
      swatches,
      json: result === undefined ? 'undefined' : safeJsonStringify(result),
    });
  } catch (err) {
    const durationMs = Math.round((performance.now() - start) * 100) / 100;
    const errorObj = err as { code?: string; message?: string; name?: string };
    self.postMessage({
      id,
      ok: false,
      durationMs,
      errorCode: errorObj?.code,
      errorName: errorObj?.name ?? 'Error',
      errorMessage: errorObj?.message ?? String(err),
    });
  }
};
