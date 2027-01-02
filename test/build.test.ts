import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { brotliDecompressSync } from 'node:zlib';
import postcss from 'postcss';
import { elements } from '../src/elements.ts';
// @ts-expect-error the build script is plain JavaScript
import { iconCharacters, loadSystem, MARKS, writeCss } from '../scripts/build.mjs';

const ICONS = ['check', 'quince-mark'];

/**
 * An app's resolver in a temp folder, of the shape the example app's has and the generated one will have. It is written
 * here rather than copied from the example, whose hand-written resolver gives way to a config. `family` is the inline
 * source that sets the icon font's token, left out to see the build refuse.
 */
function app(extension: object | undefined, family?: string) {
  const dir = mkdtempSync(join(tmpdir(), 'ins-build-'));
  const tokens = relative(dir, resolve('tokens'));
  mkdirSync(join(dir, 'icons'));
  writeFileSync(join(dir, 'icons/quince-mark.svg'), '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>');
  const sources: object[] = [{ $ref: `${tokens}/insufferable.resolver.json#/sets/base` }];
  if (family) sources.push({ ins: { font: { family: { icon: { $value: [family] } } } } });
  const path = join(dir, 'app.resolver.json');
  writeFileSync(path, JSON.stringify({
    version: '2025-11-01',
    name: 'insufferable',
    ...(extension && { $extensions: { 'dev.insufferable': extension } }),
    sets: { base: { sources } },
    resolutionOrder: [{ $ref: '#/sets/base' }, { $ref: '#/modifiers/theme' }],
    modifiers: {
      theme: {
        default: 'light',
        contexts: {
          light: [{ $ref: `${tokens}/theme.light.tokens.json` }],
          dark: [{ $ref: `${tokens}/theme.dark.tokens.json` }],
        },
        $extensions: { 'com.toghen': { css: { lightDark: { light: 'light', dark: 'dark' } } } },
      },
    },
  }));
  return { path, out: join(dir, 'out') };
}

/** Every file under a folder, by its path from there. */
const files = (dir: string) => (readdirSync(dir, { recursive: true }) as string[]).filter((file) => /\.\w+$/.test(file));

let quince: string;
let css: string;

before(async () => {
  const { path, out } = app({ prefix: 'quince', icons: ICONS }, 'quince-icons');
  await writeCss(path, out);
  quince = out;
  css = readFileSync(join(out, 'insufferable.css'), 'utf8');
});

test('an app gets every path of the layout', () => {
  const expected = [
    'insufferable.css',
    'fonts.css',
    'fonts/quince-icons.woff2',
    'fonts/quince-icons.ttf',
    'fonts/archivo-latin-standard-normal.woff2',
    'fonts/ibm-plex-serif-latin-500-normal.woff2',
    'fonts/ibm-plex-serif-latin-500-italic.woff2',
    'fonts/geist-mono-latin-wght-normal.woff2',
    'fonts/geist-mono-latin-wght-italic.woff2',
    ...['color', 'commands', 'dates', 'elements', 'icons', 'keys', ...elements.map((name) => `components/${name}`)].flatMap((name) => [`${name}.js`, `${name}.d.ts`]),
  ];
  for (const path of expected) assert.ok(existsSync(join(quince, path)), `${path} was not written`);
  assert.deepEqual(files(quince).filter((file) => file.endsWith('.woff')), [], 'a static face\'s woff fallback is shipped');
});

/** The characters a woff2 file has a glyph for, from its `cmap`. */
function letters(file: string) {
  const bytes = readFileSync(file);
  let at = 48;
  const number = () => { for (let n = 0; ;) { const byte = bytes[at++]; n = n * 128 + (byte & 127); if (byte < 128) return n; } };
  let offset = 0;
  let cmap = 0;
  for (let n = bytes.readUInt16BE(12); n > 0; n--) {
    const flags = bytes[at++];
    const tag = flags & 63;
    if (tag === 63) at += 4;
    const length = number();
    // Only glyf and loca are transformed by default, and their length is then another.
    const size = (tag === 10 || tag === 11 ? flags >> 6 !== 3 : flags >> 6 !== 0) ? number() : length;
    if (tag === 0) cmap = offset;
    offset += size;
  }
  const data = brotliDecompressSync(bytes.subarray(at, at + bytes.readUInt32BE(20))).subarray(cmap);
  const found = new Set<number>();
  for (let n = 0; n < data.readUInt16BE(2); n++) {
    const table = data.readUInt32BE(8 + 8 * n);
    if (data.readUInt16BE(table) !== 4) continue;
    const segments = data.readUInt16BE(table + 6) / 2;
    for (let s = 0; s < segments; s++) {
      const word = (row: number) => data.readUInt16BE(table + 14 + 2 * (row * segments + s) + (row ? 2 : 0));
      const [end, start, delta, range] = [word(0), word(1), word(2), word(3)];
      for (let code = start; code <= end && code < 0xffff; code++) {
        const glyph = range ? data.readUInt16BE(table + 16 + 2 * (3 * segments + s) + range + 2 * (code - start)) : code + delta;
        if (glyph & 0xffff) found.add(code);
      }
    }
  }
  return found;
}

test('a house font has a stand-in, without a file, and only for letters that font holds', () => {
  const modules = fileURLToPath(new URL('../node_modules/', import.meta.url));
  for (const [name, text] of [['insufferable.css', css], ['fonts.css', readFileSync(join(quince, 'fonts.css'), 'utf8')]]) {
    const faces = text.match(/@font-face \{[^}]+\}/g) ?? [];
    for (const [family, folder, files] of [['Archivo Stand-in', '@fontsource-variable/archivo/files', /-standard-(normal|italic)\.woff2$/], ['Plex Stand-in', '@fontsource/ibm-plex-serif/files', /-500-(normal|italic)\.woff2$/]] as const) {
      const face = faces.find((rule) => rule.includes(`'${family}'`)) ?? '';
      assert.match(face, /local\(/, `${name}: ${family}`);
      assert.doesNotMatch(face, /url\(/, `${name}: ${family}`);
      const ranges = (/unicode-range: ([^;}]+)/.exec(face)?.[1] ?? '').split(/,\s*/).map((range) => range.trim().slice(2).split('-').map((code) => Number.parseInt(code, 16)));
      assert.ok(ranges.length > 5, `${name}: ${family}`);
      for (const style of ['normal', 'italic']) {
        const has = new Set(readdirSync(join(modules, folder)).filter((file) => files.test(file) && file.includes(style)).flatMap((file) => [...letters(join(modules, folder, file))]));
        assert.ok(has.size > 300, `${folder} ${style} could not be read`);
        for (const [from, to = from] of ranges) for (let code = from; code <= to; code++) assert.ok(has.has(code), `${name}: ${family} claims U+${code.toString(16)}, which the house font's ${style} has not got`);
      }
    }
  }
  assert.match(css, /--ins-font-family-sans: Archivo, "Archivo Stand-in"/);
});

test('each house font claims the accents written apart, in the file that holds the letters they make', () => {
  const faces = (css.match(/@font-face \{[^}]+\}/g) ?? []).filter((rule) => /-latin-ext-/.test(rule));
  assert.equal(faces.length, 6, 'three families, normal and italic');
  for (const face of faces) assert.match(face, /U\+0300-036F/, face);
});

test('each script has its types, and both carry the app\'s prefix', () => {
  const scripts = files(quince).filter((file) => file.endsWith('.js'));
  for (const script of scripts) assert.ok(existsSync(join(quince, script.replace(/\.js$/, '.d.ts'))), `${script} has no types`);
  for (const file of ['components/icon.js', 'components/icon.d.ts']) {
    const text = readFileSync(join(quince, file), 'utf8');
    assert.match(text, /quince-icon/, file);
    assert.doesNotMatch(text, /insufferable-icon/, file);
  }
});

test('the stylesheet names the app\'s font in the face and the icon rule, and no other', () => {
  assert.match(css, /font-family: "quince-icons"/);
  assert.match(css, /url\("\.\/fonts\/quince-icons\.woff2"\)/);
  assert.match(css, /--ins-font-family-icon: quince-icons/);
  assert.match(css, /quince-icon\[name='quince-mark'\]::before/);
  assert.doesNotMatch(css, /tabler-icons|insufferable-icons/);
});

test('the app\'s list is in icons.js and in icons.d.ts', async () => {
  const { icons } = await import(join(quince, 'icons.js'));
  assert.deepEqual(icons, [...ICONS, ...MARKS]);
  const types = readFileSync(join(quince, 'icons.d.ts'), 'utf8');
  assert.match(types, /"quince-mark"/);
  assert.doesNotMatch(types, /adjustments-horizontal/);
});

test('an app that chooses neither prefix nor icons gets the same layout, with the system\'s list', async () => {
  const { path, out } = app(undefined);
  await writeCss(path, out);
  for (const file of ['fonts/insufferable-icons.woff2', 'fonts/insufferable-icons.ttf', 'components/tabs.js', 'components/tabs.d.ts', 'icons.d.ts']) {
    assert.ok(existsSync(join(out, file)), `${file} was not written`);
  }
  const { icons } = await import(join(out, 'icons.js'));
  assert.ok(icons.includes('adjustments-horizontal'));
});

test('a token and a prefix that disagree on the font fail the build, by name', async () => {
  const { path, out } = app({ prefix: 'quince' });
  await assert.rejects(writeCss(path, out), /ins\.font\.family\.icon.*insufferable-icons.*quince-icons/);
});

test('an app\'s files are never written into the system\'s dist', async () => {
  const { path } = app(undefined);
  await assert.rejects(writeCss(path, 'dist'), /dist/);
  await assert.rejects(writeCss(path), /dist/);
});

test('the system\'s own build names its font insufferable-icons', () => {
  const system = readFileSync('dist/insufferable.css', 'utf8');
  assert.match(system, /font-family: "insufferable-icons"/);
  assert.match(system, /--ins-font-family-icon: insufferable-icons/);
  assert.doesNotMatch(system, /tabler-icons/);
  for (const file of ['insufferable-icons.woff2', 'insufferable-icons.ttf']) assert.ok(existsSync(join('dist/fonts', file)), `${file} was not written`);
});

test('the stylesheet lives in a shadow root as well as in a document', () => {
  const system = readFileSync('dist/insufferable.css', 'utf8');
  // The tokens and the page's text are on the root of either tree, and nothing is left that only a document's root matches.
  assert.match(system, /@layer defaults \{\s*:root, :host \{\s*--ins-/);
  assert.match(system, /@layer ins\.base \{\s*:root, :host \{\s*color-scheme/);
  // Firefox matches nothing in a scope that starts at a host and has a limit.
  assert.doesNotMatch(system, /@scope[^{]*:host[^{]*\) to/);
  assert.doesNotMatch(system.replaceAll(':root, :host', ''), /:root|(^|[\s,}])html\b/);
});

test('what holds for every element comes after every element', () => {
  const system = readFileSync('dist/insufferable.css', 'utf8');
  assert.match(system, /^@layer ins\.tokens, ins\.base, ins\.components, ins\.last;/m);
  const last = system.slice(system.indexOf('@layer ins.last {'));
  assert.match(last, /\[hidden\]:not\(\[hidden='until-found' i\]\) \{\s*display: none;/);
  assert.match(last, /@media \(forced-colors: active\) \{\s*:is\([^{]+:not\([^{]+\) \{\s*outline-style: none;/);
  assert.match(last, /\[type='radio'\]\):not\(:focus-visible\) \{\s*outline-style: dashed;/);
});

test('every outline drawn at rest belongs to a control that forced colours clear by name', () => {
  // Read from the built sheet, so tokens and mixins are resolved. It cannot see outlines set by a script, by a page or by a
  // shadow root's own styles, and it takes a subject by its tag and class alone: what else a listed selector asks is not judged.
  const names: string[] = [];
  const drawn: string[] = [];
  // Splits where `at` matches outside every bracket.
  const split = (text: string, at = /,/) => {
    const parts = [''];
    let depth = 0;
    for (const c of text) {
      depth += '(['.includes(c) ? 1 : ')]'.includes(c) ? -1 : 0;
      if (!depth && at.test(c)) parts.push('');
      else parts[parts.length - 1] += c;
    }
    return parts.map((part) => part.trim()).filter(Boolean);
  };
  const full = (rule: any): string[] => {
    let parent = rule.parent;
    while (parent && parent.type !== 'rule') parent = parent.parent;
    const own = split(rule.selector);
    return parent ? full(parent).flatMap((outer) => own.map((one) => one.includes('&') ? one.replaceAll('&', outer) : `${outer} ${one}`)) : own;
  };
  // What is drawn inside a forced-colours query is meant to be seen there.
  const forced = (node: any): boolean => !!node && ((node.type === 'atrule' && node.params.includes('forced-colors')) || forced(node.parent));
  postcss.parse(readFileSync('dist/insufferable.css', 'utf8')).walkDecls(/^outline(-style)?$/, ({ value, parent }) => {
    const selector = (parent as any).selector as string;
    if (value === 'none' && selector.startsWith(':is(') && selector.includes(':not(:focus-visible')) names.push(...split(selector.slice(4, selector.indexOf('):not('))));
    else if (!forced(parent) && /solid|dashed|dotted|double|groove|ridge|inset|outset|auto|var\(/.test(value)) drawn.push(...full(parent));
  });
  assert.ok(names.includes('button'), 'the list of last.css was not found');

  const exceptions = [
    /::-(webkit-slider|moz-range)-(runnable-track|track|thumb)$/, // the slider's parts: no element rule reaches them, and it draws them for forced colours itself
    /^insufferable-splitter(?![\w-])/, // the splitter: the browser gives it no style at rest, and last.css draws its focus
  ];
  const unnamed = drawn.filter((selector) => {
    if (/:focus/.test(selector.replace(/:not\(:focus[\w-]*\)/g, ''))) return false;
    if (exceptions.some((exception) => exception.test(selector))) return false;
    const plain = selector.replaceAll(/['"]/g, '');
    const subject = split(plain, /[\s>+~]/).at(-1)!;
    const group = /^:(?:is|where)\((.*)\)$/.exec(subject);
    const each = group ? split(group[1]) : [subject];
    return !each.every((one) => names.some((name) => {
      if (name.includes('>')) return plain.endsWith(' > span') && plain.includes(name.replaceAll(/['"]/g, '').split(' ')[0]);
      const [tag, ...classes] = name.split('.');
      return new RegExp(`^${tag}(?![\\w-])`).test(one) && classes.every((c) => one.includes(`.${c}`));
    }));
  });
  assert.deepEqual(unnamed, [], 'name it in src/last.css, or forced colours paint it at rest');
});

test('fonts.css holds every face the stylesheet declares, and nothing else', () => {
  const faces = (text: string) => text.match(/@font-face \{[^}]+\}/g)?.map((face) => face.replace(/\s+/g, ' ')) ?? [];
  for (const dir of ['dist', quince]) {
    const fonts = readFileSync(join(dir, 'fonts.css'), 'utf8');
    const declared = faces(readFileSync(join(dir, 'insufferable.css'), 'utf8'));
    assert.ok(declared.length > 1, `${dir} declares its faces`);
    assert.deepEqual(faces(fonts), declared, dir);
    assert.equal(fonts.replace(/@font-face \{[^}]+\}|\/\*.*?\*\//g, '').trim(), '', `${dir}/fonts.css holds only faces, and Fontsource's comments naming them`);
  }
});

test('the system loads with @toghen/lib\'s own result beside its fields', async () => {
  const { load, prefix, name } = await loadSystem();
  assert.equal(prefix, 'insufferable');
  assert.equal(name, 'insufferable');
  assert.ok(load.origins instanceof Map);
});

test('a form in a dialog hands the dialog\'s ground on to its footer, which sticks over what scrolls', () => {
  // The footer inherits its ground from its parent, so a form between the two that kept its own, clear, would let the fields show through.
  const sheet = readFileSync('src/components/dialog.css', 'utf8');
  assert.match(sheet, /& > form > footer \{\s*position: sticky;[^}]*background-color: inherit;/);
  assert.match(sheet, /\ndialog > form \{[^}]*background-color: inherit;/);
});

test('every icon the kit draws for itself is one it always ships', () => {
  const byCode = new Map(iconCharacters().map(({ name, code }: { name: string; code: string }) => [code, name]));
  const read = (extension: string) => files('src/components').filter((file) => file.endsWith(extension)).map((file) => readFileSync(join('src/components', file), 'utf8')).join('\n');
  const drawn = [
    ...[...read('.css').matchAll(/content: '\\([0-9a-f]+)'/g)].map(([, code]) => byCode.get(code)),
    // The calendar is the one script that writes an icon, and it names each where it calls for it.
    ...[...read('calendar.ts').matchAll(/'(chevron-[a-z]+)'/g)].map(([, name]) => name),
  ];
  assert.deepEqual([...new Set(drawn)].sort(), [...MARKS].sort());
});
