/**
 * The standard of a basic element, held as `specs/003-basic-components/contracts/standard.md` writes it: a page and a
 * document for each, written to one shape. The six guardrails of the contract are one test each, a seventh holds what
 * a reader copies, an eighth the token names a document gives, a ninth how every element's document opens, and each failure is one line that names the element and its file, so the list a run prints is the
 * work left.
 *
 * As in `test/rules.test.ts`, each guardrail is a function from what it reads, pages, documents, stylesheets, tokens,
 * to its failures, so that its test first runs it on something made to break it, in memory, and only then on the
 * files as they are.
 */

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { before, test } from 'node:test';
// @ts-expect-error the build script is plain JavaScript
import { buildCss } from '../scripts/build.mjs';

type Node = { [key: string]: any };
type Text = { file: string; text: string };
/** An element with the files the standard reads for it; a file that does not exist is null. */
type Element = { name: string; page: Text | null; document: Text | null; sheet: Text | null; tokens: Node | null };

/**
 * The basic elements, as `data-model.md` lists them under "The groups": the only list kept by hand. The structure and
 * the occasional elements are held by guardrail 1 alone, their page; the spinner and the splitter have no stylesheet,
 * and are shown on the page of the stylesheet they live in, progress and shell, so no page of their own is owed.
 */
const BASIC = ['button', 'link', 'field', 'choice', 'listbox', 'segmented', 'disclosure', 'dialog', 'popover', 'tooltip', 'table', 'divider', 'callout', 'tag', 'count', 'chips', 'status', 'tabs', 'toolbar', 'menu', 'icon', 'kbd'];

/**
 * The pages of `dev/` that do not stand on the frame, and are not read by guardrail 3: the type specimen, the studio
 * benchmark and the shadow proof each show something no element's page shows, in a layout of their own; the density
 * page writes the index back with two overrides in a style element, which is what it measures. `dev/page.css` is
 * the frame itself and is not a page.
 */
const OUTSIDE = ['type', 'studio', 'shadow', 'density'];

const SECTIONS = ['anatomy', 'variants', 'states', 'long-text', 'rtl', 'composition', 'events'];
const HEADINGS = ['Writes', 'Reads', 'Sends', 'Default', 'States', 'Keyboard', 'Focus', 'Right to left', 'Contrast', 'Without script', 'Not built'];

const failure = (element: string, file: string, rule: string, why = '') => `${element} in ${file}: ${rule}${why && ` (${why})`}`;

/** The file and line of a match. */
const where = (file: string, text: string, index = 0) => `${file}:${text.slice(0, index).split('\n').length}`;

/** A stretch of text blanked to spaces, its lines kept, so a line still counts true after it is taken out. */
const blank = (match: string) => match.replace(/[^\n]/g, ' ');

const RULE = {
  page: 'a stylesheet has a page of its name',
  document: 'a basic element has a document',
  headings: 'a document has the twelve headings, in order',
  colour: 'a page writes no colour by hand',
  style: 'a basic element holds no style element on its page',
  figure: 'a figure follows its token and agrees with it',
  variant: 'a variant is a row of the state table',
  sections: 'a page has the seven written sections, in order',
  copied: 'what is copied works: a name points at something, a button with a command has a type, a link that is off has no href',
  named: 'a token a document names exists',
  opens: 'a document opens with what it is, when not, its recipes and the sample',
};

/** Guardrail 1. */
const owed = (sheets: string[], pages: string[], documents: string[], basic: string[]) => [
  ...sheets.filter((name) => !pages.includes(name)).map((name) => failure(name, `dev/${name}.html`, RULE.page, `src/components/${name}.css has no page`)),
  ...basic.filter((name) => !documents.includes(name)).map((name) => failure(name, `src/components/${name}.md`, RULE.document, 'there is none')),
];

/**
 * A document with what is not its text blanked: its comments, and its fenced blocks, opened by three backticks or
 * three tildes at any indent, as the model indents its samples under a list item, and closed by the same mark.
 */
const prose = (text: string) => {
  let fence = '';
  return text.replace(/<!--[\s\S]*?-->/g, blank).split('\n').map((line) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (mark?.[0] === fence[0] && mark.length >= fence.length && /^\s*[`~]+\s*$/.test(line)) fence = '';
      return blank(line);
    }
    if (mark) fence = mark;
    return mark ? blank(line) : line;
  }).join('\n');
};

/** A page's attributes, read as the HTML parser reads them: quoted either way or bare, the character references a colour can be spelled with decoded. */
const attributes = (source: string) =>
  new Map([...source.matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)].map(({ 1: key, 2: a, 3: b, 4: c }) => [key.toLowerCase(), decode(a ?? b ?? c ?? '')]));
// ponytail: the numeric references and the few named ones a colour can be spelled with, not HTML's whole table.
const NAMED_REFERENCES: Record<string, string> = { num: '#', lpar: '(', rpar: ')', colon: ':', semi: ';', comma: ',', period: '.', quot: '"', apos: "'", amp: '&' };
const decode = (value: string) =>
  value.replace(/&#x([0-9a-f]+);?|&#(\d+);?|&([a-z]+);/gi, (match, hex, decimal, named) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : decimal ? String.fromCodePoint(Number(decimal)) : (NAMED_REFERENCES[named.toLowerCase()] ?? match));

/**
 * Guardrail 2. A heading is read as CommonMark reads it: up to three spaces before its hashes, closing hashes taken
 * off, or underlined by a setext line; a heading inside a fenced block or a comment is not one. A heading of the third
 * level or lower is free. The first-level heading is the element's name: its file's, or its page's title, or one of
 * the elements that title names, since a document keeps the specification's words, "Checkbox, radio, switch" for
 * `choice`, and one page can show two elements, "status and log".
 */
const headings = ({ name, page, document }: Element) => {
  if (!document) return [];
  const title = /<title>[^<]*·\s*([^<]*?)\s*<\/title>/.exec(page?.text ?? '')?.[1] ?? name;
  const lines = prose(document.text).split('\n');
  const found = lines.flatMap((line, n) => {
    const atx = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/.exec(line);
    const setext = /^ {0,3}(=+|-+)[ \t]*$/.exec(line);
    const above = lines[n - 1] ?? '';
    const heading = atx
      ? { level: atx[1].length, words: atx[2] ?? '', line: n }
      : setext && above.trim() && !/^\s*([#>|]|[-*+][ \t]|\d+[.)][ \t])/.test(above)
        ? { level: setext[1][0] === '=' ? 1 : 2, words: above.trim(), line: n - 1 }
        : null;
    return heading && heading.level <= 2 ? [{ ...heading, at: `${document.file}:${heading.line + 1}` }] : [];
  });
  const allowed = [name, title, ...title.split(/,\s*|\s+and\s+/)].map((words) => words.toLowerCase());
  const want = [`# ${title}`, ...HEADINGS.map((words) => `## ${words}`)];
  const have = found.map(({ level, words }) => `${'#'.repeat(level)} ${words}`);
  const i = want.findIndex((line, n) => (n ? have[n] !== line : found[0]?.level !== 1 || !allowed.includes(found[0].words.toLowerCase())));
  if (i < 0 && have.length === want.length) return [];
  const at = found[i]?.at ?? found[want.length]?.at ?? document.file;
  return [failure(name, at, RULE.headings, i < 0 ? `"${have[want.length]}" after "Not built"` : `"${want[i]}" is owed where ${have[i] ? `"${have[i]}" stands` : 'the document ends'}`)];
};

/** CSS Color 4's named colours and system colours, and `transparent`: every colour keyword but `currentColor`. */
const NAMED = `transparent aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown
  burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
  darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue
  darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite
  forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory
  khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen
  lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime
  limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue
  mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive
  olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum
  powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow
  yellowgreen accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field fieldtext
  graytext highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext`.split(/\s+/);
/** A hex or a colour function: a colour wherever it stands, but for a reference to a paint server, `url(#fade)`. */
const LITERAL = /#[0-9a-f]{3,8}(?![\w-])|(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
/** A colour keyword standing alone, judged only in a property that paints, so `grid-area: mark` is no colour. */
const NAME = new RegExp(`(?<![\\w.'"-])(${NAMED.join('|')})(?![\\w.'"-])`, 'i');
const PAINTS = /^--|color|background|border|outline|shadow|fill|stroke|caret|decoration|accent/i;
/** The presentational attributes whose value is a colour, and those an SVG animation paints with. */
const COLOUR_ATTRIBUTES = /^(fill|stroke|color|stop-color|flood-color|lighting-color|bgcolor|text|link|vlink|alink|values|from|to|by)$/;
const colour = (value: string, paints = true) => {
  const v = value.replace(/url\([^)]*\)/gi, '');
  return LITERAL.test(v) || (paints && NAME.test(v));
};
/** The declarations of a style, each judged as a colour where its property paints. */
const declarations = (style: string) => [...style.matchAll(/([-\w]+)\s*:\s*([^;]*)/g)].filter(({ 1: property, 2: v }) => colour(v, PAINTS.test(property))).map(([declaration]) => declaration.trim());

/**
 * Guardrail 3. A colour is judged where it paints: in a style attribute, in a style element's rules, in a presentational colour attribute or an
 * animation's values, in the theme colour a meta element gives, and in an inline script's strings, where a hex as a
 * value, a colour function, a declaration that paints, or a value given to a property or attribute that paints is a
 * colour set by hand. The prose of a page, a script's comments and a fragment such as `#apple` are not judged.
 */
const handColours = ({ file, text }: Text) => {
  const bare = text.replace(/<!--[\s\S]*?-->/g, blank);
  const out: string[] = [];
  const element = file.replace(/^dev\/|\.html$/g, '');
  const flag = (index: number, why: string) => out.push(failure(element, where(file, bare, index), RULE.colour, why));
  // A basic element's page holds no style element. Any other page on the frame may hold one for a layout of its own,
  // the shell's window among them, and never a colour, so its rules are read.
  for (const { 1: sheet = '', index } of bare.matchAll(/<style\b[^>]*>(?:([\s\S]*?)<\/style>)?/gi)) {
    if (BASIC.includes(element)) out.push(failure(element, where(file, bare, index), RULE.style));
    else for (const declaration of declarations(sheet.replace(/\/\*[\s\S]*?\*\//g, '').replace(/[{}]/g, ';'))) flag(index, `${declaration} in a style element`);
  }
  const tags = bare.replace(/(<script\b[^>]*>)([\s\S]*?)(?=<\/script>)/gi, (_, open, body) => open + blank(body));
  for (const { 1: tag, 2: source, index } of tags.matchAll(/<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    const found = attributes(source);
    for (const declaration of declarations(found.get('style') ?? '')) flag(index, `style="${declaration}"`);
    for (const [key, value] of found) if (COLOUR_ATTRIBUTES.test(key) && colour(value)) flag(index, `${key}="${value}"`);
    if (tag.toLowerCase() === 'meta' && found.get('name')?.toLowerCase() === 'theme-color' && colour(found.get('content') ?? '')) flag(index, `theme-color ${found.get('content')}`);
  }
  for (const { 1: script, index } of bare.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const start = index + bare.slice(index).indexOf('>') + 1;
    // ponytail: a regular expression literal that holds a quote can mislead this reading; a page's script has none today.
    for (const { 0: token, 2: string, index: at } of script.matchAll(/(['"`])((?:\\[\s\S]|(?!\1)[^\\])*)\1|\/\/[^\n]*|\/\*[\s\S]*?\*\//g)) {
      if (string === undefined) continue;
      const before = script.slice(Math.max(0, at - 80), at);
      const property = /\.style\.(\w+)\s*=\s*$/.exec(before)?.[1] ?? /\.setProperty\(\s*(['"`])([-\w]+)\1\s*,\s*$/.exec(before)?.[2];
      const attribute = /\.setAttribute\(\s*(['"`])([-\w]+)\1\s*,\s*$/.exec(before)?.[2];
      if (
        /(?:^|[\s:,(/])#[0-9a-f]{3,8}(?![\w-])/i.test(string) ||
        /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i.test(string) ||
        declarations(string).length ||
        (property && PAINTS.test(property) && colour(string)) ||
        (attribute && COLOUR_ATTRIBUTES.test(attribute) && colour(string))
      )
        flag(start + at, `${token} in a script`);
    }
  }
  return out;
};

/** The custom property a token's path is written as in the built stylesheet: `size.iconLarge` is `--ins-size-icon-large`. */
const property = (path: string) => `--ins-${path.split('.').map((key) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)).join('-')}`;

/** A token resolved through the built stylesheet's first declaration of each name, as a length in px or a time in ms. */
function resolve(sheet: string, path: string): { value: number; kind: 'px' | 'ms' } | string {
  let value = `var(${property(path)})`;
  for (let hops = 0; /^var\(--[\w-]+\)$/.test(value); hops++) {
    const name = value.slice(4, -1);
    const declared = new RegExp(`${name}\\s*:\\s*([^;}]+)`).exec(sheet);
    if (!declared) return hops ? `it resolves to ${name}, which is not declared` : `no token ${path} is declared, as ${name}`;
    value = declared[1].trim();
  }
  const figure = /^(-?\d*\.?\d+)(px|rem|ms|s)$/.exec(value);
  if (!figure) return `${path} resolves to ${value}, which is no single length or time`;
  const n = Number(figure[1]);
  return { px: { value: n, kind: 'px' }, rem: { value: n * 16, kind: 'px' }, ms: { value: n, kind: 'ms' }, s: { value: n * 1000, kind: 'ms' } }[figure[2]] as { value: number; kind: 'px' | 'ms' };
}

/**
 * Guardrail 4. A figure with a unit is written after its token's path in code, without the leading "ins.", the
 * figure in brackets: `size.control` (34 px); a rem is 16 px and a second 1000 ms. Every figure of the text is read,
 * in a code span too, whatever space stands before its unit, and in words, "two pixels"; a unit no token resolves to,
 * em, % or deg, is a figure no token holds. A ratio such as 4.5:1, or a contrast owed as 4.5, is no figure here: it
 * has no unit, and it is the contrast gate's to hold. A fenced block is markup quoted for the reader, as a sample an
 * app writes, and is not read.
 */
const UNIT = String.raw`(px|rem|em|ms|s|%|deg|pixels?|milliseconds?|seconds?)(?![\w%])`;
const KIND: Record<string, { kind: 'px' | 'ms'; times: number }> = { px: { kind: 'px', times: 1 }, pixel: { kind: 'px', times: 1 }, pixels: { kind: 'px', times: 1 }, rem: { kind: 'px', times: 16 }, ms: { kind: 'ms', times: 1 }, millisecond: { kind: 'ms', times: 1 }, milliseconds: { kind: 'ms', times: 1 }, s: { kind: 'ms', times: 1000 }, second: { kind: 'ms', times: 1000 }, seconds: { kind: 'ms', times: 1000 } };
const figures = ({ name, document }: Element, sheet: string) => {
  if (!document) return [];
  const { file } = document;
  let bare = prose(document.text);
  const out: string[] = [];
  bare = bare.replace(new RegExp(String.raw`\`([^\`\s]+)\`[^\S\n]*\((-?\d*\.?\d+)[^\S\n]*${UNIT}\)`, 'g'), (match, path: string, n: string, unit: string, index: number) => {
    const at = where(file, bare, index);
    if (path.startsWith('ins.')) out.push(failure(name, at, RULE.figure, `${path} is written without the leading "ins."`));
    else {
      const token = resolve(sheet, path);
      const written = KIND[unit];
      if (typeof token === 'string') out.push(failure(name, at, RULE.figure, token));
      else if (token.kind !== written?.kind || Math.abs(token.value - Number(n) * written.times) > 0.01)
        out.push(failure(name, at, RULE.figure, `${path} is ${token.value} ${token.kind}, not ${n} ${unit}`));
    }
    return blank(match);
  });
  const bareFigure = new RegExp(String.raw`(?<![\w.])(?:-?\d*\.?\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)[^\S\n]*${UNIT}`, 'gi');
  for (const { 0: figure, index } of bare.matchAll(bareFigure))
    if (/\d/.test(figure) || /pixel|second/i.test(figure)) out.push(failure(name, where(file, bare, index), RULE.figure, `${figure} has no token before it`));
  return out;
};

/**
 * A page's own sections, in order, each with its id and its markup: comments taken out, and a section inside another,
 * a sample's, left inside the one that holds it.
 */
const pageSections = (text: string) => {
  const bare = text.replace(/<!--[\s\S]*?-->/g, blank);
  const out: { id: string; inner: string; index: number }[] = [];
  let depth = 0;
  for (const { 0: tag, 1: source, index } of bare.matchAll(/<section\b((?:"[^"]*"|'[^']*'|[^'">])*)>|<\/section\s*>/gi)) {
    if (tag.startsWith('</')) {
      if (--depth === 0) out.at(-1)!.inner = bare.slice(out.at(-1)!.index, index).replace(/^<section\b(?:"[^"]*"|'[^']*'|[^'">])*>/i, '');
    } else if (depth++ === 0) out.push({ id: attributes(source).get('id') ?? '(no id)', inner: '', index });
  }
  return out;
};

/** The classes a stylesheet's selectors name, with comments, strings and attribute selectors taken out first. */
const classes = (sheet: string) => {
  const bare = sheet.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '""').replace(/\[[^\]]*\]/g, '[]');
  return new Set([...bare.matchAll(/(?:^|[{};])([^{};]*)\{/g)].flatMap(([, prelude]) => [...prelude.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map(([, name]) => name)));
};

/**
 * The words of the `variant` axis in force at an element's group, read as `vocabularyAt` in `test/rules.test.ts`
 * reads them: from the system's vocabulary down to the group, a lower one overriding a value and `false` clearing it.
 */
const variantWords = (vocabulary: Node, group: Node | undefined) => {
  let words: Record<string, string> = {};
  for (const node of [vocabulary.ins, group]) {
    const parts = node?.$extensions?.['com.toghen']?.css?.parts;
    if (parts === false) words = {};
    else if (parts?.variant) words = { ...words, ...parts.variant };
  }
  return words;
};

/**
 * Guardrail 5. A variant is a class the element's own stylesheet names, but for the class that is the element's own
 * name, `small.tag`, which is the element and not a shape of it; or a subgroup of its tokens that the vocabulary reads
 * as a variant, `ins.button.solid`. Each is a row of the state table: a row header that is the class in code, and
 * nothing more, and cells whose every element is written with that class, as an app writes it.
 */
const variants = ({ name, page, sheet, tokens }: Element, vocabulary: Node) => {
  const group = tokens?.ins?.[name];
  const words = variantWords(vocabulary, group);
  const fromTokens = Object.keys(group ?? {}).filter((key) => key in words).map((key) => words[key].replace(/^\./, ''));
  const all = [...new Set([...(sheet ? classes(sheet.text) : []), ...fromTokens])].filter((c) => c !== name);
  if (!all.length) return [];
  if (!page) return [failure(name, `dev/${name}.html`, RULE.variant, `there is no page to hold ${all.join(', ')}`)];
  const states = pageSections(page.text).find(({ id }) => id === 'states');
  if (!states) return [failure(name, page.file, RULE.variant, `there is no section "states" to hold ${all.join(', ')}`)];
  const rows = [...states.inner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)].flatMap(({ 1: row }) => {
    const header = /<th\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/th\s*>/i.exec(row);
    if (!header || attributes(header[1]).get('scope') !== 'row') return [];
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td\s*>/gi)].map(({ 1: cell }) => [...cell.matchAll(/<[a-zA-Z][\w-]*((?:"[^"]*"|'[^']*'|[^'">])*)>/g)].map(({ 1: source }) => attributes(source).get('class')?.split(/\s+/) ?? []));
    return [{ header: header[2].trim(), cells: cells.filter((tags) => tags.length) }];
  });
  const at = where(page.file, page.text, states.index);
  return all.flatMap((c) => {
    const row = rows.find(({ header }) => new RegExp(`^<code>\\s*${c}\\s*</code>$`).test(header));
    if (!row) return [failure(name, at, RULE.variant, `no row header is <code>${c}</code>`)];
    if (!row.cells.length || row.cells.some((tags) => !tags.some((list) => list.includes(c)))) return [failure(name, at, RULE.variant, `a cell of the row <code>${c}</code> has no element of class ${c}`)];
    return [];
  });
};

/**
 * Guardrail 6. Only the page's own sections count: one inside another, a sample's, is not a section of the page. A
 * section with nothing to show still holds a sentence that says so, so none is empty.
 */
const sections = ({ name, page }: Element) => {
  if (!page) return [failure(name, `dev/${name}.html`, RULE.sections, 'there is no page')];
  const found = pageSections(page.text);
  const ids = found.map(({ id }) => id);
  const empty = found.filter(({ inner }) => !inner.replace(/<\/?(?:p|div|span)\b[^>]*>/gi, '').trim());
  return [
    ...(ids.join() === SECTIONS.join() ? [] : [failure(name, page.file, RULE.sections, `it has ${ids.join(', ') || 'none'}`)]),
    ...empty.map(({ id, index }) => failure(name, where(page.file, page.text, index), RULE.sections, `section "${id}" is empty, without a sentence that says so`)),
  ];
};

/** Attributes that name other elements by id. */
const POINTERS = ['aria-controls', 'aria-describedby', 'aria-labelledby', 'commandfor', 'for', 'interestfor', 'list', 'popovertarget'];

/**
 * Guardrail 7. A page, or the samples of a document, which show a part of a page and so may name what they leave out.
 * In a form, HTML gives a button with a command and no type nothing to do. The frame names each section's heading.
 */
const copied = ({ file, text }: Text) => {
  const page = file.endsWith('.html');
  const samples = page ? text : text.replace(/^(?:(?! *```html$).*\n)|^( *```html\n[\s\S]*?^ *```)$/gm, (line, sample) => sample ?? blank(line));
  const shown = samples.replace(/<!--[\s\S]*?-->/g, blank).replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(?=<\/\2>)/gi, (_, open, __, body) => open + blank(body));
  const tags = [...shown.matchAll(/<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)].map((m) => ({ tag: m[1].toLowerCase(), has: attributes(m[2]), at: where(file, shown, m.index) }));
  const ids = new Set(tags.flatMap(({ tag, has }) => [has.get('id'), tag === 'section' && `${has.get('id')}-heading`]));
  const name = file.split('/').at(-1)!.split('.')[0];
  return tags.flatMap(({ tag, has, at }) => [
    ...(tag === 'button' && (has.has('command') || has.has('commandfor')) && !has.has('type') ? ['a button with a command and no type'] : []),
    ...(tag === 'a' && has.get('aria-disabled') === 'true' && has.has('href') ? ['a link that is off, with an href'] : []),
    ...(page ? POINTERS : []).flatMap((pointer) => (has.get(pointer) ?? '').split(/\s+/).filter((id) => id && !ids.has(id)).map((id) => `nothing is called ${id}`)),
  ].map((why) => failure(name, at, RULE.copied, why)));
};

/** The path of every token and group under a node. */
const paths = (node: Node, at: string[] = []): string[] => Object.entries(node).flatMap(([key, value]) =>
  key.startsWith('$') || typeof value !== 'object' ? [] : [[...at, key].join('.'), ...paths(value, [...at, key])]);

/** The stylesheet's layers, and the guide's example of a token that does not exist, are written as tokens are. */
const NO_TOKENS = ['ins.tokens', 'ins.base', 'ins.components', 'ins.last', 'ins.radius.3'];

/** Guardrail 8: every token or group a document names between backticks is one of the system's. */
const named = ({ file, text }: Text, known: Set<string>): string[] =>
  [...text.matchAll(/`[^`\n]*`/g)].flatMap((code) => [...code[0].matchAll(/(?<![\w.])ins(?:\.\w+)+/g)].map(([path]) => path)
    .filter((path) => !known.has(path) && !NO_TOKENS.includes(path))
    .map((path) => failure(file.split('/').at(-1)!.split('.')[0], where(file, text, code.index), RULE.named, `no token ${path}`)));

const WHEN_NOT = '**When not.** ';
const RECIPES = 'In plain HTML, with what was tried: ';
const WHEN_NOT_LONGEST = 60;

/** Guardrail 9: what it is, when not, the recipes if it has any, and only then the first sample. */
const opens = ({ file, text }: Text): string[] => {
  const name = file.split('/').at(-1)!.split('.')[0];
  const [title, what, not, next] = text.split(/\n\n+/);
  const why = (line: string) => [failure(name, file, RULE.opens, line)];
  return [
    ...(!/^# .+$/.test(title) || !/^[^\s*`#>|-]|^`</.test(what ?? '') ? why('the first paragraph says what it is') : []),
    ...(!not?.startsWith(WHEN_NOT) ? why(`the second paragraph begins ${WHEN_NOT}`)
      : not.replace(/\]\([^)]*\)/g, ']').split(/\s+/).length > WHEN_NOT_LONGEST + 2 ? why(`${WHEN_NOT}is over ${WHEN_NOT_LONGEST} words`) : []),
    ...(text.split(WHEN_NOT).length > 2 ? why(`${WHEN_NOT}is there twice`) : []),
    ...(text.includes('/docs/recipes/') && !next?.startsWith(RECIPES) ? why('the line of its recipes comes third') : []),
  ];
};

/** Asserts no failure, printing every one: the list is the work left. */
const none = (failures: string[]) => assert.ok(!failures.length, `${failures.length} failures:\n${failures.join('\n')}`);

/** Asserts that a guardrail caught the broken thing, naming the element, its file and the rule. */
const caught = (failures: string[], element: string, file: string, rule: string) =>
  assert.ok(failures.some((line) => line.startsWith(`${element} in ${file}`) && line.includes(rule)), `not caught: ${element} in ${file}\n${failures.join('\n')}`);

const read = (file: string): Text | null => (existsSync(file) ? { file, text: readFileSync(file, 'utf8') } : null);
const names = (dir: string, extension: string) => readdirSync(dir).filter((file) => file.endsWith(extension)).map((file) => file.slice(0, -extension.length));

let sheet: string;
let vocabulary: Node;
let elements: Element[];
let pages: Text[];

before(async () => {
  sheet = (await buildCss()).css;
  vocabulary = JSON.parse(readFileSync('tokens/vocabulary.tokens.json', 'utf8'));
  elements = BASIC.map((name) => ({
    name,
    page: read(`dev/${name}.html`),
    document: read(`src/components/${name}.md`),
    sheet: read(`src/components/${name}.css`),
    tokens: existsSync(`tokens/${name}.tokens.json`) ? JSON.parse(readFileSync(`tokens/${name}.tokens.json`, 'utf8')) : null,
  }));
  pages = names('dev', '.html').filter((name) => !OUTSIDE.includes(name)).map((name) => read(`dev/${name}.html`)!);
});

/** The model, the button, as a page and a document made in memory, to break one thing at a time. */
const model = (): Element => elements.find(({ name }) => name === 'button')!;
const probe = (change: Partial<Element>): Element => ({ ...structuredClone(model()), ...change });

test('1. every stylesheet has a page of its name, and every basic element a document', () => {
  const broken = owed(['probe', 'button'], ['button'], ['button'], ['button', 'probe']);
  caught(broken, 'probe', 'dev/probe.html', RULE.page);
  caught(broken, 'probe', 'src/components/probe.md', RULE.document);
  assert.equal(broken.length, 2, broken.join('\n'));
  none(owed(names('src/components', '.css'), names('dev', '.html'), names('src/components', '.md'), BASIC));
});

test('2. every basic element has a document with the twelve headings, in order', () => {
  const text = model().document!.text;
  const file = 'src/components/probe.md';
  const broken = (change: string) => headings(probe({ name: 'probe', document: { file, text: change } }));
  caught(broken(text.replace('## Focus\n', '## Focusing\n')), 'probe', `${file}:`, RULE.headings);
  caught(broken(text.replace(/^# Button$/m, '## Button')), 'probe', `${file}:`, RULE.headings);
  caught(broken(text.replace(/^# Button$/m, '# Totally wrong')), 'probe', `${file}:1`, RULE.headings);
  caught(broken(`${text}\n## Later\n`), 'probe', `${file}:`, RULE.headings);
  caught(broken(`${text}\n ## Later\n`), 'probe', `${file}:`, RULE.headings);
  caught(broken(`${text}\nLater\n-----\n`), 'probe', `${file}:`, RULE.headings);
  caught(broken(text.split('## Not built')[0]), 'probe', file, RULE.headings);
  caught(broken(text.replace('## Writes\n', '~~~\n## Writes\n~~~\n')), 'probe', `${file}:`, RULE.headings);
  caught(broken(text.replace('## Writes\n', '<!--\n## Writes\n-->\n')), 'probe', `${file}:`, RULE.headings);
  assert.deepEqual(headings(probe({ document: { file, text: `${text}\n\`\`\`md\n## In a fence\n\`\`\`\n- a list\n\n  \`\`\`md\n  ## In a list's fence\n  \`\`\`\n` } })), []);
  assert.deepEqual(headings(probe({ document: { file, text: text.replace('## Writes\n', '## Writes ##\n') } })), []);
  none(elements.flatMap(headings));
});

test('3. no page on the frame writes a colour by hand, and no basic element\'s page holds a style element', () => {
  const file = 'dev/button.html';
  const text = [
    '<p style="color: red">x</p>',
    '<style>p {}</style>',
    '<svg><circle fill="#decaf0"/></svg>',
    '<p style="grid-area: mark">x</p>',
    '<a href="#decade">x</a>',
    `<script type="module">el.style.background = 'rgb(0 0 0)'; el.style.color = '#fade1a';</script>`,
    `<p style='color: #f00'>x</p>`,
    '<p style=color:red>x</p>',
    '<p style="color: &#35;f00">x</p>',
    '<svg><stop stop-color=red /></svg>',
    '<svg><animate attributeName="fill" values="red;blue"/></svg>',
    '<meta name="theme-color" content="#123456">',
    `<script type="module">el.style.cssText = 'color: #f00'; el.style.color = 'red';`,
    '// like rgb(0 0 0)',
    '</script>',
    '<svg><rect fill="url(#fade)"/></svg>',
  ].join('\n');
  const failures = handColours({ file, text });
  for (const line of [1, 3, 6, 7, 8, 9, 10, 11, 12, 13]) caught(failures, 'button', `${file}:${line}`, RULE.colour);
  caught(failures, 'button', `${file}:2`, RULE.style);
  assert.equal(failures.length, 13, failures.join('\n'));
  // A page that is no basic element's keeps a style element for its layout, and loses it for a colour.
  const shell = 'dev/shell.html';
  assert.deepEqual(handColours({ file: shell, text: '<style>/* color: red */ body { margin: 0; }</style>' }), []);
  caught(handColours({ file: shell, text: '<style>a:hover { color: red; }</style>' }), 'shell', `${shell}:1`, RULE.colour);
  none(pages.flatMap(handColours));
});

test('4. every figure in a document follows its token and agrees with it', () => {
  const file = 'src/components/probe.md';
  const text = [
    'Tall `size.control` (34 px), wide `size.control` (40 px), `ins.space.2` (8 px), `size.nothing` (1 px), a gap of 8 px,',
    '`motion.fast` (144 ms), `space.3` (0.8125 rem), a ratio of 4.5:1, a delay of 2s, a delay of 0.3 s.',
    'Wide 2em, half 50%, turns 90deg, two pixels wide, gap 8\u00a0px, a gap of 8  px.',
    'Tall `size.control` (40\u00a0px), focus ring `2px` outside, `motion.fast` (0.144 s).',
    '- a list\n\n  ```html\n  <div style="width: 2px"></div>\n  ```\n\n~~~\nwidth: 3px\n~~~',
  ].join('\n');
  const failures = figures(probe({ name: 'probe', document: { file, text } }), sheet);
  const want: [number, string][] = [[1, 'not 40 px'], [1, 'without the leading'], [1, 'no token size.nothing'], [1, '8 px has no token'], [2, '2s has'], [2, '0.3 s has'],
    [3, '2em has'], [3, '50% has'], [3, '90deg has'], [3, 'two pixels has'], [3, '8\u00a0px has'], [3, '8  px has'], [4, 'not 40 px'], [4, '2px has']];
  for (const [line, why] of want) assert.ok(failures.some((found) => found.startsWith(`probe in ${file}:${line}:`) && found.includes(why)), `not caught: ${why}\n${failures.join('\n')}`);
  assert.equal(failures.length, want.length, failures.join('\n'));
  none(elements.flatMap((element) => figures(element, sheet)));
});

test('5. every class variant of a basic element is a row of its page state table', () => {
  const text = model().page!.text;
  const file = 'dev/probe.html';
  const broken = (change: string, css = '') => variants(probe({ page: { file, text: change }, sheet: { file: 'probe.css', text: `${model().sheet!.text}\n${css}` } }), vocabulary);
  const why = (failures: string[]) => failures.map((line) => line.split(`${RULE.variant} (`)[1]?.slice(0, -1));
  assert.deepEqual(why(broken(text.replaceAll('<code>plain</code></th>', 'plain</th>'), 'button.loud { gap: 0 }')), ['no row header is <code>loud</code>', 'no row header is <code>plain</code>']);
  assert.deepEqual(why(broken(text.replaceAll('class="solid"', ''))), ['a cell of the row <code>solid</code> has no element of class solid']);
  assert.deepEqual(why(broken(text.replace(/<tr>\s*<th scope="row"><code>plain<\/code><\/th>[\s\S]*?<\/tr>/, '<!-- $& -->'))), ['no row header is <code>plain</code>']);
  assert.deepEqual(why(broken(text.replace('<code>solid</code></th>', 'Not <code>solid</code></th>'))), ['no row header is <code>solid</code>']);
  assert.deepEqual(broken(text.replaceAll('scope="row"', "scope='row'")), []);
  none(elements.flatMap((element) => variants(element, vocabulary)));
});

test('6. every basic element has a page with the seven written sections, in order', () => {
  const text = model().page!.text;
  const file = 'dev/probe.html';
  caught(sections(probe({ name: 'probe', page: { file, text: text.replace('<section id="rtl">', '<section id="right-to-left">') } })), 'probe', file, RULE.sections);
  caught(sections(probe({ name: 'probe', page: { file, text: text.replace('<section id="states">', '<section id="events-first">') } })), 'probe', file, RULE.sections);
  caught(sections(probe({ name: 'probe', page: null })), 'probe', file, RULE.sections);
  caught(sections(probe({ name: 'probe', page: { file, text: text.replace(/<section id="variants">[\s\S]*?<\/section>/, '<section id="variants"><p> </p></section>') } })), 'probe', `${file}:`, RULE.sections);
  assert.deepEqual(sections(probe({ page: { file, text: text.replace('<div id="pear">A pear.</div>', '<div id="pear"><section id="inner">A pear.</section></div>') } })), []);
  assert.deepEqual(sections(probe({ page: { file, text: text.replace('<section id="anatomy">', "<section id='anatomy'>") } })), []);
  none(elements.flatMap(sections));
});

test('7. what is copied from a page or a document works', () => {
  const page = 'dev/probe.html';
  const text = ['<button commandfor="box" command="--remove">x</button>', '<ul id="box"></ul>', '<a aria-disabled="true" href="?p=1">Previous</a>', '<input list="gone" aria-describedby="box missing">', '<!-- <button command="close"> -->', '<script>a = `<button command="close">`;</script>'].join('\n');
  const failures = copied({ file: page, text });
  for (const [line, why] of [[1, 'no type'], [3, 'an href'], [4, 'called gone'], [4, 'called missing']]) assert.ok(failures.some((found) => found.startsWith(`probe in ${page}:${line}:`) && found.includes(String(why))), `not caught: ${why}\n${failures.join('\n')}`);
  assert.equal(failures.length, 4, failures.join('\n'));
  const document = 'src/components/probe.md';
  const sample = 'A `<button command="close">` in a sentence.\n\n  ```html\n  <button command="close" commandfor="elsewhere">x</button>\n  ```\n\n```ts\nconst a = `<button command="close">`;\n```\n';
  assert.deepEqual(copied({ file: document, text: sample }).map((line) => line.split(': ')[0]), [`probe in ${document}:4`]);
  assert.deepEqual(copied({ file: page, text: '<section id="states"></section><p aria-labelledby="states-heading"><button type="button" commandfor="states" command="--x">x</button></p><a href="/">y</a>' }), []);
  const everyPage = names('dev', '.html').map((name) => read(`dev/${name}.html`)!);
  const everyDocument = names('src/components', '.md').map((name) => read(`src/components/${name}.md`)!);
  none([...everyPage, read('examples/app/index.html')!, ...everyDocument, read('README.md')!, read('guide.md')!, read('manual.md')!, ...names('docs/recipes', '.md').map((name) => read(`docs/recipes/${name}.md`)!)].flatMap(copied));
});

test('8. every token a document names exists', () => {
  const known = new Set(names('tokens', '.tokens.json').flatMap((name) => paths(JSON.parse(readFileSync(`tokens/${name}.tokens.json`, 'utf8')))));
  const file = 'src/components/probe.md';
  assert.deepEqual(named({ file, text: 'The accent (`ins.combobox.option`).\n\nThe accent (`ins.comboboxOption`), in `@layer ins.last`.' }, known), [failure('probe', `${file}:3`, RULE.named, 'no token ins.comboboxOption')]);
  none([...names('src/components', '.md').map((name) => `src/components/${name}.md`), 'README.md', 'guide.md', 'manual.md', 'specs.md'].flatMap((path) => named(read(path)!, known)));
});

test('9. every document opens with what it is, when not, its recipes and the sample', () => {
  const file = 'src/components/probe.md';
  const good = '# Probe\n\nThe native `<probe>`.\n\n**When not.** For a wait, a [spinner](./spinner.md).\n\nIn plain HTML, with what was tried: [waiting](https://example.org/docs/recipes/waiting.md).\n\n```html\n<probe></probe>\n```\n';
  assert.deepEqual(opens({ file, text: good }), []);
  const broken = (from: string | RegExp, to: string) => caught(opens({ file, text: good.replace(from, to) }), 'probe', file, RULE.opens);
  broken('The native `<probe>`.\n\n', '');
  broken('The native', '- The native');
  broken(/\*\*When not.+\n\n/, '');
  broken('For a wait', 'For a wait '.repeat(20));
  broken('```html', '**When not.** Again.\n\n```html');
  broken(/(In plain.+)\n\n(```[\s\S]+```)/, '$2\n\n$1');
  none(names('src/components', '.md').map((name) => read(`src/components/${name}.md`)!).flatMap(opens));
});
