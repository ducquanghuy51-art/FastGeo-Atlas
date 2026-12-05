import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const pkgRoot = path.resolve(import.meta.dirname, '..', '..');
const pkgJson = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8')) as {
  name: string;
  version: string;
  sideEffects: boolean;
  dependencies?: Record<string, string>;
  exports: Record<string, { types: string; import: string }>;
};

test('fastgeo v2 package.json contract (8 subpaths, 0 deps, sideEffects: false)', () => {
  assert.equal(pkgJson.name, 'fastgeo');
  assert.equal(pkgJson.version, '2.0.0');
  assert.equal(pkgJson.sideEffects, false);
  assert.equal(Object.keys(pkgJson.dependencies ?? {}).length, 0);
  assert.deepEqual(Object.keys(pkgJson.exports), [
    '.',
    './ir',
    './svg',
    './canvas',
    './themes',
    './errors',
    './serialization',
    './types',
  ]);
  for (const [, target] of Object.entries(pkgJson.exports)) {
    assert.ok(fs.existsSync(path.join(pkgRoot, target.import)), `Missing ${target.import}`);
    assert.ok(fs.existsSync(path.join(pkgRoot, target.types)), `Missing ${target.types}`);
  }
});

test('fastgeo v2 runtime API surface budget (60-110) & all exports defined', async () => {
  const unique = new Set<string>();
  for (const [sub, target] of Object.entries(pkgJson.exports)) {
    if (sub === './types') continue;
    const mod = (await import(pathToFileURL(path.join(pkgRoot, target.import)).href)) as Record<string, unknown>;
    for (const [key, val] of Object.entries(mod)) {
      assert.notEqual(val, undefined, `Export ${sub}#${key} is undefined`);
      unique.add(key);
    }
  }
  assert.ok(
    unique.size >= 60 && unique.size <= 110,
    `Runtime exports (${unique.size}) outside budget [60, 110]`,
  );
});
