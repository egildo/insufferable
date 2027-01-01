import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { load, Resolver } from '@toghen/lib';
import { buildApp, composeResolver, readConfig } from '../scripts/config.mjs';

const CHECKOUT = resolve(fileURLToPath(new URL('../', import.meta.url)));
const folder = () => mkdtempSync(join(tmpdir(), 'ins config test-'));
const withConfig = (config: object, dir = folder()) => {
  const path = join(dir, 'insufferable.config.json');
  writeFileSync(path, JSON.stringify(config));
  return path;
};
const refuses = (config: object, ...culprits: string[]) =>
  assert.throws(
    () => readConfig(withConfig(config)),
    (error: Error) => culprits.every((culprit) => error.message.includes(culprit)) || assert.fail(error.message),
  );

test('an unknown key is refused by name, with the keys the config accepts', () => {
  refuses({ prefx: 'quince' }, '"prefx"', 'prefix, icons, theme, tokens, light, dark, resolver, out');
});

test('an unknown key inside the theme is refused by name too', () => {
  refuses({ theme: { brand: { hue: 38, loc: '#000000' }, neutral: { hue: 80, chroma: 0 } } }, '"loc"', 'hue, lock');
});

test('a token file that is not there is refused by its path as resolved from the config folder', () => {
  const dir = folder();
  assert.throws(() => readConfig(withConfig({ tokens: ['missing.tokens.json'] }, dir)), (error: Error) => error.message.includes(join(dir, 'missing.tokens.json')));
});

test('a prefix that cannot start a custom element name is refused by its value and the rule', () => {
  refuses({ prefix: 'Quince' }, '"Quince"', '^[a-z][a-z0-9]*$');
});

test('an icon name that cannot be a ligature is refused by its value and the rule', () => {
  refuses({ icons: ['chevron down'] }, '"chevron down"', '^[a-z0-9]+(-[a-z0-9]+)*$');
});

test('a resolver beside a theme is refused, saying that the resolver replaces the composed one', () => {
  refuses({ resolver: 'mine.resolver.json', theme: { brand: { hue: 38 }, neutral: { hue: 80, chroma: 0 } } }, '"resolver"', '"theme"', 'replaces the composed one');
});

test('a valid config comes back as it was written, with its folder', () => {
  const dir = folder();
  mkdirSync(join(dir, 'icons'));
  writeFileSync(join(dir, 'icons/quince-mark.svg'), '<svg viewBox="0 0 24 24"/>');
  const config = { prefix: 'quince', icons: ['check', 'quince-mark'], out: 'site' };
  assert.deepEqual(readConfig(withConfig(config, dir)), { config, dir });
});

test('a drawing off the grid is refused with the config, also one that takes the place of ours and is in no list', () => {
  const dir = folder();
  mkdirSync(join(dir, 'icons'));
  writeFileSync(join(dir, 'icons/arrow-up.svg'), '<svg viewBox="0 0 48 48"/>');
  assert.throws(() => readConfig(withConfig({ icons: ['check'] }, dir)), /"arrow-up".*24px grid/);
});

test('a full config composes the whole document, with every path relative to the output', () => {
  const config = { prefix: 'quince', icons: ['check'], theme: { brand: { hue: 38 }, neutral: { hue: 80, chroma: 0 } }, tokens: ['shape.tokens.json'], light: ['paper.tokens.json'], dark: ['ink.tokens.json'] };
  assert.deepEqual(composeResolver(config, '/app', '/app', '/app/node_modules/insufferable'), {
    description: 'Written by insufferable build from insufferable.config.json: do not edit.',
    version: '2025-11-01',
    name: 'insufferable',
    sets: {
      base: { sources: [{ $ref: 'node_modules/insufferable/tokens/insufferable.resolver.json#/sets/base' }] },
      app: {
        sources: [
          { $ref: 'theme/palette.tokens.json' },
          { $ref: 'theme/fonts.tokens.json' },
          { $ref: 'shape.tokens.json' },
          { ins: { font: { family: { icon: { $value: ['quince-icons'] } } } } },
        ],
      },
    },
    resolutionOrder: [{ $ref: '#/sets/base' }, { $ref: '#/sets/app' }, { $ref: '#/modifiers/theme' }],
    modifiers: {
      theme: {
        default: 'light',
        contexts: {
          light: [{ $ref: 'node_modules/insufferable/tokens/theme.light.tokens.json' }, { $ref: 'theme/light.tokens.json' }, { $ref: 'paper.tokens.json' }],
          dark: [{ $ref: 'node_modules/insufferable/tokens/theme.dark.tokens.json' }, { $ref: 'theme/dark.tokens.json' }, { $ref: 'ink.tokens.json' }],
        },
        $extensions: { 'com.toghen': { css: { lightDark: { light: 'light', dark: 'dark' } } } },
      },
    },
    $extensions: { 'dev.insufferable': { prefix: 'quince', icons: ['check'] } },
  });
});

test('a config that names nothing composes no app set, and the system\'s prefix', () => {
  const document = composeResolver({}, '/app', '/app/site', '/insufferable');
  assert.deepEqual(Object.keys(document.sets), ['base']);
  assert.deepEqual(document.resolutionOrder, [{ $ref: '#/sets/base' }, { $ref: '#/modifiers/theme' }]);
  assert.equal(document.sets.base.sources[0].$ref, '../../insufferable/tokens/insufferable.resolver.json#/sets/base');
  assert.deepEqual(document.$extensions['dev.insufferable'], { prefix: 'insufferable' });
});

test('the written document loads, and an app\'s radius and icon family win with no collision in the app set', async () => {
  const dir = folder();
  writeFileSync(join(dir, 'shape.tokens.json'), JSON.stringify({ ins: { radius: { 1: { $value: { value: 0, unit: 'px' } } } } }));
  const config = { prefix: 'quince', tokens: ['shape.tokens.json'] };
  const path = join(dir, 'insufferable.resolver.json');
  writeFileSync(path, JSON.stringify(composeResolver(config, dir, dir, CHECKOUT)));

  const { document, collisions } = await load(path, { read: (file: string) => readFile(file, 'utf8') });
  assert.deepEqual(collisions.filter(({ set }) => set === 'app'), []);
  const { tokens } = new Resolver(document).resolveContextsToDesignSystem().collections.get('insufferable');
  assert.equal(tokens.ins.radius[1].get('light').$value.value, 0);
  assert.deepEqual(tokens.ins.font.family.icon.get('light').$value, ['quince-icons']);
  assert.ok(readFileSync(path, 'utf8').startsWith('{"description":"Written by insufferable build'));
});

test('the colours an app ends with are measured: one that breaks a pair stops the build, with its scheme, its file and what is owed', async () => {
  const text = (value: unknown) => JSON.stringify({ ins: { color: { text: { 1: { $value: value } } } } });
  const theme = { brand: { hue: 250 }, neutral: { hue: 80, chroma: 0.005 } };
  const build = (config: object, value: unknown) => {
    const dir = folder();
    writeFileSync(join(dir, 'ours.json'), text(value));
    return { dir, built: buildApp(withConfig(config, dir)) };
  };
  const short = build({ theme, dark: ['ours.json'] }, '{ins.color.surface}');
  await assert.rejects(short.built, (error: Error) => /dark: text\.1 #\w+ \(ours\.json\) on surface #\w+: 1\.00, owes 4\.5/.test(error.message) && !error.message.includes('light: '));
  assert.ok(!existsSync(join(short.dir, 'insufferable.css')));
  await assert.rejects(build({ dark: ['ours.json'] }, { colorSpace: 'srgb', components: [1, 1, 1], alpha: 0.9 }).built, /text\.1 \(ours\.json\) is see-through/);
  await build({ theme, light: ['ours.json'] }, { colorSpace: 'oklch', components: [0.2, 0.02, 80] }).built;

  // The role is ours and its step of the palette is the app's: the file is named all the same.
  const step = folder();
  writeFileSync(join(step, 'step.json'), JSON.stringify({ palette: { brand: { 600: { $value: { colorSpace: 'srgb', components: [0.8, 0.8, 0.8] } } } } }));
  await assert.rejects(buildApp(withConfig({ theme, tokens: ['step.json'] }, step)), /light: accent #cccccc \(step\.json\) on surface/);

  // A resolver of the app's own meets no generator, and is measured all the same.
  const own = folder();
  writeFileSync(join(own, 'ours.json'), text('{ins.color.surface}'));
  writeFileSync(join(own, 'my.resolver.json'), JSON.stringify(composeResolver({ prefix: 'quince', light: ['ours.json'] }, own, own, CHECKOUT)));
  await assert.rejects(buildApp(withConfig({ resolver: 'my.resolver.json' }, own)), /light: text\.1 #\w+ \(ours\.json\) on surface/);
});

test('the message names only the files whose own value was read, and a resolver with no name is left to the build', async () => {
  const role = (name: object) => JSON.stringify({ ins: { color: name } });
  const white = { colorSpace: 'srgb', components: [1, 1, 1] };
  const black = { colorSpace: 'srgb', components: [0, 0, 0] };
  const refused = async (config: object, files: Record<string, string>) => {
    const dir = folder();
    for (const [file, text] of Object.entries(files)) writeFileSync(join(dir, file), text);
    return buildApp(withConfig(config, dir)).then(() => assert.fail('it built'), (error: Error) => error.message);
  };

  // A file of the other scheme sets the role too.
  const other = await refused({ light: ['light.json'], dark: ['dark.json'] }, { 'light.json': role({ text: { 1: { $value: black } } }), 'dark.json': role({ surface: { $value: white } }) });
  assert.match(other, /dark: text\.1 #\w+ on surface #ffffff \(dark\.json\)/);
  assert.doesNotMatch(other, /light\.json/);

  // The system's theme comes after the `tokens` files, so theirs is overridden, odd as its value may be.
  for (const $value of [white, { colorSpace: 'srgb', components: ['{no.such}', 0, 0] }]) {
    const overridden = await refused({ tokens: ['base.json'], light: ['surface.json'] }, { 'base.json': role({ text: { 1: { $value } } }), 'surface.json': role({ surface: { $value: black } }) });
    assert.match(overridden, /light: text\.1 #\w+ on surface #000000 \(surface\.json\)/);
    assert.doesNotMatch(overridden, /base\.json/);
  }

  // A colour whose parts are tokens is the file's all the same; one with no value of its own is refused by its role.
  const parts = { app: { n: { $type: 'number', $value: 0.8 } }, ins: { color: { lineStrong: { $value: { colorSpace: 'srgb', components: ['{app.n}', '{app.n}', '{app.n}'] } } } } };
  assert.match(await refused({ light: ['light.json'] }, { 'light.json': JSON.stringify(parts) }), /light: lineStrong #cccccc \(light\.json\) on surface/);
  assert.match(await refused({ light: ['light.json'] }, { 'light.json': role({ lineStrong: { $value: 'currentColor' } }) }), /light: lineStrong \(light\.json\) cannot be measured/);

  // A resolver of the app's own: a role written in the document itself, and a document with no name.
  const mine = (change: (document: any) => void) => {
    const dir = folder();
    const document = composeResolver({}, dir, dir, CHECKOUT);
    change(document);
    return refused({ resolver: 'my.resolver.json' }, { 'my.resolver.json': JSON.stringify(document) });
  };
  assert.match(await mine((document) => document.modifiers.theme.contexts.light.push(JSON.parse(role({ surface: { $value: black } })))), /light: text\.1 #\w+ on surface #000000 \(my\.resolver\.json\)/);
  assert.match(await mine((document) => delete document.name), /The resolver is named/);
});

test('a config builds whole, and a token path the system does not define stops the build before the stylesheet', async () => {
  const dir = folder();
  writeFileSync(join(dir, 'shape.tokens.json'), JSON.stringify({ ins: { radius: { 1: { $value: { value: 0, unit: 'px' } } } } }));
  await buildApp(withConfig({ prefix: 'quince', theme: { brand: { hue: 250 }, neutral: { hue: 80, chroma: 0.005 } }, tokens: ['shape.tokens.json'] }, dir));
  for (const file of ['insufferable.resolver.json', 'theme/palette.tokens.json', 'insufferable.css']) assert.ok(existsSync(join(dir, file)), file);
  assert.match(readFileSync(join(dir, 'insufferable.css'), 'utf8'), /--ins-radius-1: 0px/);

  const bad = folder();
  writeFileSync(join(bad, 'shape.tokens.json'), JSON.stringify({ ins: { radius: { 3: { $value: { value: 0, unit: 'px' } } } } }));
  await assert.rejects(buildApp(withConfig({ tokens: ['shape.tokens.json'] }, bad)), /ins\.radius\.3/);
  assert.ok(!existsSync(join(bad, 'insufferable.css')));
});

test('an app\'s own icons are read beside its config, wherever it writes', async () => {
  const dir = folder();
  mkdirSync(join(dir, 'icons'));
  writeFileSync(join(dir, 'icons/quince-mark.svg'), '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="8"/></svg>');
  await buildApp(withConfig({ icons: ['quince-mark'], out: 'site' }, dir));
  assert.match(readFileSync(join(dir, 'site/insufferable.css'), 'utf8'), /insufferable-icon\[name='quince-mark'\]/);
});

test('a value that cannot be read, or that points at no token, is refused with the file that writes it', async () => {
  for (const [$value, why] of [['banana', 'cannot be computed'], ['{ins.radius.9}', 'no token at path']]) {
    const dir = folder();
    writeFileSync(join(dir, 'ours.json'), JSON.stringify({ ins: { radius: { 1: { $value } } } }));
    writeFileSync(join(dir, 'fine.json'), JSON.stringify({ ins: { radius: { 2: { $value: '{ins.radius.1}' } } } }));
    await assert.rejects(buildApp(withConfig({ tokens: ['ours.json', 'fine.json'] }, dir)), (error: Error) => error.message.includes(why) && error.message.includes(`written in ${join(dir, 'ours.json')}.`) && !error.message.includes('fine.json') || assert.fail(error.message));
  }
});
