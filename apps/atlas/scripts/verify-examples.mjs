import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FASTGEO_MWES } from './mwe-registry/fastgeo.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(__dirname, '../../../packages');

const SPECIFIER_PATHS = {
  fastgeo: 'fastgeo/dist/index.js',
  'fastgeo/ir': 'fastgeo/dist/ir/index.js',
  'fastgeo/svg': 'fastgeo/dist/drivers/svg/index.js',
  'fastgeo/canvas': 'fastgeo/dist/drivers/canvas/index.js',
  'fastgeo/themes': 'fastgeo/dist/themes/index.js',
  'fastgeo/errors': 'fastgeo/dist/errors/index.js',
  'fastgeo/serialization': 'fastgeo/dist/serialization/index.js',
  'fastgeo/types': 'fastgeo/dist/types/index.js',
};

function transformImports(rawCode) {
  const specifiers = new Set();
  const lines = rawCode.split(/\r?\n/);
  const out = [];

  for (const line of lines) {
    const namedMatch = line.match(
      /^\s*import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]\s*;?\s*$/
    );
    if (namedMatch) {
      const bindings = namedMatch[1].replace(/\s+as\s+/g, ': ');
      const spec = namedMatch[2];
      specifiers.add(spec);
      out.push(`const { ${bindings} } = __modules[${JSON.stringify(spec)}];`);
      continue;
    }
    const nsMatch = line.match(
      /^\s*import\s+\*\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)\s+from\s+['"]([^'"]+)['"]\s*;?\s*$/
    );
    if (nsMatch) {
      specifiers.add(nsMatch[2]);
      out.push(`const ${nsMatch[1]} = __modules[${JSON.stringify(nsMatch[2])}];`);
      continue;
    }
    out.push(line);
  }
  return { specifiers: [...specifiers], body: out.join('\n') };
}

const ALL_REGISTRIES = [
  ['fastgeo', FASTGEO_MWES],
];

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
let passed = 0;
let failed = 0;

for (const [libId, mwes] of ALL_REGISTRIES) {
  for (const [name, entry] of Object.entries(mwes)) {
    try {
      const { specifiers, body } = transformImports(entry.exampleCode);
      const modules = {};
      for (const spec of specifiers) {
        const rel = SPECIFIER_PATHS[spec];
        if (!rel) throw new Error(`Unknown specifier: ${spec}`);
        modules[spec] = await import(pathToFileURL(path.join(workspaceRoot, rel)).href);
      }
      const fn = new AsyncFunction('__modules', body);
      const result = await fn(modules);
      if (result === undefined) {
        throw new Error('MWE returned undefined');
      }
      passed++;
      console.log(`[PASS] ${libId}/${name}`);
    } catch (err) {
      failed++;
      console.error(`[FAIL] ${libId}/${name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

console.log(`\nRegistry MWE verification summary: ${passed} passed, ${failed} failed.`);

// Also verify all non-stub generated MWEs in src/data/libraries/*.ts
let genPassed = 0;
let genFailed = 0;
let stubCount = 0;
const libDir = path.resolve(__dirname, '../src/data/libraries');
const moduleCache = new Map();

async function loadSpec(spec) {
  if (moduleCache.has(spec)) return moduleCache.get(spec);
  const rel = SPECIFIER_PATHS[spec];
  if (!rel) throw new Error(`Unknown specifier: ${spec}`);
  const mod = await import(pathToFileURL(path.join(workspaceRoot, rel)).href);
  moduleCache.set(spec, mod);
  return mod;
}

for (const libId of ['fastgeo']) {
  const src = fs.readFileSync(path.join(libDir, `${libId}.ts`), 'utf8');
  const itemRe = /"name":\s*"([^"]+)",[\s\S]*?"kind":\s*"([^"]+)",[\s\S]*?"subpath":\s*"([^"]+)",[\s\S]*?"exampleCode":\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = itemRe.exec(src)) !== null) {
    const [, name, kind, subpath, rawCode] = m;
    if (kind === 'type' || subpath === 'src/internal') continue;
    const code = JSON.parse('"' + rawCode + '"');
    if (/exported:\s*typeof|method:\s*'[^']+',\s*type:\s*typeof/.test(code)) {
      stubCount++;
      continue;
    }
    try {
      const { specifiers, body } = transformImports(code);
      const modules = {};
      for (const spec of specifiers) modules[spec] = await loadSpec(spec);
      const fn = new AsyncFunction('__modules', body);
      const result = await fn(modules);
      if (result === undefined) throw new Error('Returned undefined');
      genPassed++;
    } catch (err) {
      genFailed++;
      console.error(`[FAIL] ${libId}/${name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

console.log(`All non-stub MWE verification: ${genPassed} passed, ${genFailed} failed (remaining typeof stubs: ${stubCount}).`);
if (failed > 0 || genFailed > 0) process.exitCode = 1;
