import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const source = readFileSync(fileURLToPath(new URL('../src/quality.js', import.meta.url)), 'utf8');
const ctx = { };
vm.runInNewContext(source + '\nthis.__qualityTesting = {QUALITY, TIERS, qualityCaps, resolveQuality};', ctx);
const { QUALITY, TIERS, resolveQuality } = ctx.__qualityTesting;

test('quality options stay exposed', () => {
  assert.deepEqual(Array.from(QUALITY), ['auto', 'low', 'medium', 'high']);
  assert.deepEqual(Array.from(TIERS), ['low', 'medium', 'high']);
});

test('auto quality keeps desktop high and manual preferences unchanged', () => {
  assert.equal(resolveQuality('auto', { coarse: false, mem: 0, cores: 0 }), 'high');
  for (const pref of ['low', 'medium', 'high']) {
    assert.equal(resolveQuality(pref, { coarse: true, mem: 0, cores: 0 }), pref);
    assert.equal(resolveQuality(pref, { coarse: false, mem: 32, cores: 32 }), pref);
  }
});

test('touch devices with unknown capability metrics default to medium (iOS Safari/Edge)', () => {
  assert.equal(resolveQuality('auto', { coarse: true, mem: 0, cores: 0 }), 'medium');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 0, cores: 6 }), 'medium');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 0, cores: 8 }), 'medium');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 0, cores: 4 }), 'medium');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 8, cores: 0 }), 'medium');
});

test('only constrained mobile hardware resolves to low', () => {
  assert.equal(resolveQuality('auto', { coarse: true, mem: 2, cores: 8 }), 'low');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 4, cores: 8 }), 'low');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 0, cores: 2 }), 'low');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 6, cores: 4 }), 'low');
});

test('strong and ordinary touch devices resolve to medium, not forced low', () => {
  assert.equal(resolveQuality('auto', { coarse: true, mem: 8, cores: 8 }), 'medium');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 8, cores: 6 }), 'medium');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 6, cores: 8 }), 'medium');
  assert.equal(resolveQuality('auto', { coarse: true, mem: 16, cores: 12 }), 'medium');
});
