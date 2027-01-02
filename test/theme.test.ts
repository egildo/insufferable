import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { contrast, failures, oklchToHex } from '../src/color.ts';
import { generateTheme } from '../scripts/theme.mjs';

test('contrast is the WCAG ratio', () => {
  assert.equal(contrast('#000000', '#ffffff').toFixed(2), '21.00');
  assert.equal(contrast('#777777', '#ffffff').toFixed(2), '4.48');
});

test('an OKLCH colour becomes its hex, and a colour outside the gamut loses chroma', () => {
  assert.equal(oklchToHex(1, 0, 0), '#ffffff');
  assert.equal(oklchToHex(0, 0, 0), '#000000');
  assert.match(oklchToHex(0.9, 0.4, 150), /^#[0-9a-f]{6}$/);
});

test('the gate names a pair that falls short, and none that holds', () => {
  const theme = { 'text.1': '#000000', 'text.2': '#777777', surface: '#ffffff', raised: '#ffffff', fill: '#ffffff', fillDeep: '#ffffff', sunk: '#ffffff', pasteboard: '#ffffff', okTint: '#ffffff', lineStrong: '#777777', accent: '#000000', accentStrong: '#000000', accentDeep: '#000000', onAccent: '#ffffff', ink: '#000000', inkStrong: '#000000', inkDeep: '#000000', onInk: '#ffffff', accentTint: '#ffffff', danger: '#000000', dangerTint: '#ffffff', ok: '#000000', warn: '#000000', warnTint: '#ffffff' };
  const short = failures(theme);
  assert.ok(short.length > 0 && short.every((line) => line.startsWith('text.2')), short.join('\n'));
  assert.deepEqual(failures({ ...theme, 'text.2': '#000000' }), []);
  const { sunk, ...without } = { ...theme, 'text.2': '#000000' };
  assert.match(failures(without).join('\n'), /no colour for sunk/);
  // A hair under the limit is not printed as the limit.
  assert.match(failures({ ...theme, 'text.1': '#007881', sunk: '#f0edea' }).join('\n'), /^text\.1 #007881 on sunk #f0edea: 4\.49, owes 4\.5$/m);
});

const config = (brand: object) => {
  const path = join(mkdtempSync(join(tmpdir(), 'ins-test-')), 'theme.config.json');
  writeFileSync(path, JSON.stringify({ brand, neutral: { hue: 80, chroma: 0.005 } }));
  return path;
};

test('the generator writes a theme that holds its contrast, and moves a brand role along the ramp when it must', () => {
  assert.deepEqual(generateTheme(config({ hue: 250, lock: '#0a6fb8' })).moved, []);
  const { moved } = generateTheme(config({ hue: 95, lock: '#ffe066' }));
  assert.ok(moved.some((line) => line.startsWith('light: the accent moved')), moved.join('\n'));
  assert.ok(moved.some((line) => line.startsWith('dark: the accent\'s tint moved')), moved.join('\n'));
});

test('the generator takes the theme object as well as a path, and writes the four files into the folder it is given', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'ins-test-')), 'theme');
  assert.deepEqual(generateTheme({ brand: { hue: 250, lock: '#0a6fb8' }, neutral: { hue: 80, chroma: 0.005 } }, out), { out, moved: [] });
  for (const file of ['palette', 'fonts', 'light', 'dark']) assert.ok(existsSync(join(out, `${file}.tokens.json`)), file);
});

test('the generator describes every family and step of an app\'s palette, the brand in the blue\'s words and any move it made', () => {
  const system = JSON.parse(readFileSync(new URL('../tokens/palette.tokens.json', import.meta.url), 'utf8')).palette;
  const held = join(mkdtempSync(join(tmpdir(), 'ins-test-')), 'theme');
  generateTheme({ brand: { hue: 250, lock: '#0a6fb8' }, neutral: { hue: 80, chroma: 0.005 } }, held);
  assert.equal(JSON.parse(readFileSync(join(held, 'palette.tokens.json'), 'utf8')).palette.brand.$description, system.blue.$description);
  const out = join(mkdtempSync(join(tmpdir(), 'ins-test-')), 'theme');
  const { moved } = generateTheme({ brand: { hue: 95, lock: '#ffe066' }, neutral: { hue: 80, chroma: 0.005 } }, out);
  const { palette } = JSON.parse(readFileSync(join(out, 'palette.tokens.json'), 'utf8'));
  assert.ok(moved.length > 0);
  assert.ok(palette.brand.$description.startsWith(system.blue.$description));
  for (const line of moved) assert.ok(palette.brand.$description.includes(line), line);
  assert.match(palette.brand['600'].$description, /#ffe066/);
  for (const [name, family] of Object.entries<Record<string, { $description?: string }>>(palette)) {
    assert.ok(family.$description, name);
    for (const [step, token] of Object.entries(family)) if (!step.startsWith('$')) assert.ok(token.$description, `${name}.${step}`);
  }
});
