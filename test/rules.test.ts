/**
 * The rules of the tokens, held as `specs/002-token-refinement/contracts/rules.md` writes them, and not as the tokens
 * stand. A rule that lived only in a document was broken unseen as soon as a batch of tokens was added; here each one
 * fails the run naming the token's path, its file and the rule. No rule has a list of exceptions: a token that cannot
 * keep a rule changes the contract first.
 *
 * Each rule is a function from what it reads, token files or stylesheets or scripts, to its failures, so that its test
 * can first run it on something made to break it, in memory, and only then on the files as they are.
 */

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { before, test } from 'node:test';
// @ts-expect-error the build script is plain JavaScript
import { buildCss } from '../scripts/build.mjs';

type Node = { [key: string]: any };
type File = { file: string; doc: Node };
type Text = { file: string; text: string };

/** The token files the resolver names, by their path from the checkout, in its order. */
function tokenFiles(): File[] {
  const refs: string[] = [];
  const walk = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === 'object') {
      const ref = (node as { $ref?: string }).$ref;
      if (ref?.endsWith('.tokens.json')) refs.push(ref);
      Object.values(node).forEach(walk);
    }
  };
  walk(JSON.parse(readFileSync('tokens/insufferable.resolver.json', 'utf8')));
  return [...new Set(refs)].map((ref) => ({ file: `tokens/${ref}`, doc: JSON.parse(readFileSync(`tokens/${ref}`, 'utf8')) }));
}

/** Every token and every group of a document, with its path; a key that starts with `$` is a property, not a child. */
function* nodes(node: Node, path: string[] = []): Generator<{ path: string[]; node: Node; token: boolean }> {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || !child || typeof child !== 'object') continue;
    const at = [...path, key];
    const token = '$value' in child;
    yield { path: at, node: child, token };
    if (!token) yield* nodes(child, at);
  }
}

/** The path a value names when the value is one whole reference, `{ins.space.2}`, or null. */
const reference = (value: unknown) => (typeof value === 'string' ? /^\{([^{}]+)\}$/.exec(value)?.[1].split('.') ?? null : null);

const SCALES = ['space', 'radius', 'border', 'size', 'motion', 'shadow'];
const ROLES = ['color', 'typography', 'ring'];

/** The layer of the contract's table a path is in: a literal's primitive, a scale cut from it, a role, or an element. */
function layer([root, group, sub]: string[]): 'primitive' | 'scale' | 'role' | 'element' {
  if (root === 'palette' || group === 'quanta' || (group === 'font' && sub === 'size')) return 'primitive';
  if (SCALES.includes(group) || group === 'font') return 'scale';
  if (ROLES.includes(group)) return 'role';
  return 'element';
}

/** Every token of an element, with the file that holds it. */
const elementTokens = (files: File[]) =>
  files.flatMap(({ file, doc }) => [...nodes(doc)].filter((n) => n.token && n.path[0] === 'ins' && layer(n.path) === 'element').map((n) => ({ ...n, file })));

const failure = (path: string[] | string, file: string, rule: string, why = '') =>
  `${Array.isArray(path) ? path.join('.') : path} in ${file}: ${rule}${why && ` (${why})`}`;

/**
 * The documents laid over one another, as the resolver lays its sources, so a group is seen whole. A token defined
 * twice, a colour role in each scheme, keeps a description either of its files gives it.
 */
function merged(files: File[]): Node {
  const into = (target: Node, source: Node) => {
    for (const [key, value] of Object.entries(source)) {
      if (value && typeof value === 'object' && !Array.isArray(value) && !('$value' in value) && target[key] && typeof target[key] === 'object') into(target[key], value);
      else target[key] = { ...target[key], ...value };
    }
    return target;
  };
  return files.reduce((all, { doc }) => into(all, structuredClone(doc)), {} as Node);
}

/** The file that first defines each token and group, by its dotted path. */
const owners = (files: File[]) => {
  const owner = new Map<string, string>();
  for (const { file, doc } of files) for (const { path } of nodes(doc)) if (!owner.has(path.join('.'))) owner.set(path.join('.'), file);
  return owner;
};

/**
 * The parts vocabulary in force at a group, as `@toghen/lib`'s `vocabularyAt` reads it: each group's
 * `$extensions["com.toghen"].css.parts` from the root down, a lower one overriding one value of an axis and keeping the
 * rest, `false` clearing it. Read here from the plain documents, so a broken token in memory is judged the same way.
 */
function vocabularyAt(root: Node, path: string[]): Record<string, Record<string, string>> {
  const vocabulary: Record<string, Record<string, string>> = {};
  let node: Node | undefined = root;
  for (let i = 0; i <= path.length && node; node = node[path[i++]]) {
    const parts = node.$extensions?.['com.toghen']?.css?.parts;
    if (parts === false) for (const axis of Object.keys(vocabulary)) delete vocabulary[axis];
    else if (parts) for (const [axis, values] of Object.entries(parts)) vocabulary[axis] = { ...vocabulary[axis], ...(values as object) };
  }
  return vocabulary;
}

const isWord = (root: Node, parent: string[], key: string) => Object.values(vocabularyAt(root, parent)).some((values) => key in values);

/**
 * A key and the families it may read: the contract's table, whole. A key not in it fails rule 3 until it is added
 * there with its reason. The ring's rows name the ring's own measures and not the ring itself, so that a width does not
 * read the ring's colour. An outline's colour may read the ring's colour as well as a colour role, because task T011
 * points every outline at `ring` and research.md keeps the selected option's ring on a colour role; no other colour
 * key may.
 */
const FAMILIES: Record<string, string[]> = {
  '^(color|backgroundColor|border\\w*Color|accentColor)$': ['color'],
  '^outlineColor$': ['color', 'ring.color'],
  '^(padding\\w*|margin\\w*|gap|rowGap|columnGap|inset\\w*)$': ['space'],
  '^border\\w*Radius$': ['radius'],
  '^(border\\w*Width|textDecorationThickness|textUnderlineOffset)$': ['border'],
  '^outlineWidth$': ['ring.width'],
  '^outlineOffset$': ['ring.inset', 'ring.edge', 'ring.outset'],
  '^(inlineSize|blockSize|(min|max)(Inline|Block)Size)$': ['size'],
  '^fontSize$': ['size.icon', 'size.iconLarge'],
  '^font$': ['typography'],
  '^fontFamily$': ['font.family'],
  '^fontWeight$': ['font.weight'],
  '^lineHeight$': ['font.lineHeight'],
  '^boxShadow$': ['shadow'],
  '^(transitionDuration|animationDuration|interestDelayStart|interestDelayEnd|transitionTimingFunction|animationTimingFunction)$': ['motion'],
};

const RULE = {
  alias: 'an element token is an alias, one whole reference',
  primitive: 'an element token reads no primitive',
  family: 'a key reads its own family',
  logical: 'a key is logical',
  nested: 'a sub-element is nested',
  word: 'a nested group is not a vocabulary word by accident',
  stylesheetReads: 'a stylesheet reads no role or scale',
  stylesheetNames: 'a stylesheet names no easing by keyword but linear, and no colour but currentColor, or GrayText in forced colours',
  description: 'a description is owed',
  type: 'an alias repeats no $type',
  written: 'a name written by hand exists',
  unread: 'nothing is declared and never read',
};

/** Rule 1. */
const aliases = (files: File[]) =>
  elementTokens(files).filter(({ node }) => !reference(node.$value)).map(({ path, file }) => failure(path, file, RULE.alias));

/** Rule 2. */
const primitives = (files: File[]) =>
  elementTokens(files).flatMap(({ path, node, file }) => {
    const to = reference(node.$value);
    return to && layer(to) === 'primitive' ? [failure(path, file, RULE.primitive, `it reads ${to.join('.')}`)] : [];
  });

/** Rule 3. */
const families = (files: File[]) =>
  elementTokens(files).flatMap(({ path, node, file }) => {
    const key = path.at(-1)!;
    const row = Object.entries(FAMILIES).find(([pattern]) => new RegExp(pattern).test(key));
    if (!row) return [failure(path, file, RULE.family, `the key ${key} is not in the table`)];
    const to = reference(node.$value);
    if (!to) return [];
    if (to[0] !== 'ins') return [failure(path, file, RULE.family, `${key} reads ${to.join('.')}, outside the system`)];
    const read = to.slice(1).join('.');
    return row[1].some((family) => read === family || read.startsWith(`${family}.`)) ? [] : [failure(path, file, RULE.family, `${key} reads ${read}, not ${row[1].join(' or ')}`)];
  });

/** Rule 4. */
const logical = (files: File[]) =>
  elementTokens(files).filter(({ path }) => /Top|Bottom|Left|Right|^(top|bottom|left|right)$|^(min|max)?(width|height|Width|Height)$/.test(path.at(-1)!)).map(({ path, file }) => failure(path, file, RULE.logical));

/** Rule 5. */
const nested = (files: File[]) => {
  const owner = owners(files);
  const top = Object.keys(merged(files).ins ?? {}).filter((key) => !key.startsWith('$'));
  return top.flatMap((name) => {
    const of = top.find((other) => other !== name && name.startsWith(other) && /[A-Z]/.test(name[other.length]));
    return of ? [failure(['ins', name], owner.get(`ins.${name}`)!, RULE.nested, `it is ${of} and a capital`)] : [];
  });
};

/**
 * Rule 6. A group named a word of the vocabulary in force at its parent is read as that state of the parent. It sits
 * where the vocabulary puts a state when each of its tokens re-points a key the element has at rest, which is what a
 * state is for; a token whose twin at rest does not exist shows a sub-element named a word by accident. A word of the
 * `variant` axis is spared that: a variant is another shape of the element and may add what the plain shape lacks, as
 * the round skeleton adds a width.
 */
const words = (files: File[]) => {
  const root = merged(files);
  const owner = owners(files);
  const tokens = new Set([...nodes(root)].filter((n) => n.token).map((n) => n.path.join('.')));
  return [...nodes(root)].flatMap(({ path, token }) => {
    if (token || path.length < 3 || path[0] !== 'ins' || layer(path) !== 'element' || !isWord(root, path.slice(0, -1), path.at(-1)!)) return [];
    if (path.at(-1)! in (vocabularyAt(root, path.slice(0, -1)).variant ?? {})) return [];
    const lost = [...tokens].filter((t) => t.startsWith(`${path.join('.')}.`)).filter((t) => {
      const segments = t.split('.');
      const rest = segments.filter((key, i) => i < 2 || i === segments.length - 1 || !isWord(root, segments.slice(0, i), key));
      return !tokens.has(rest.join('.'));
    });
    return lost.length ? [failure(path, owner.get(path.join('.'))!, RULE.word, `${path.at(-1)} is a state at ${path.slice(0, -1).join('.')}, which has no ${lost.map((t) => t.split('.').at(-1)).join(', ')} at rest`)] : [];
  });
};

/** The file and line of a match, so two failures on one name in one file are told apart. */
const where = (file: string, text: string, index = 0) => `${file}:${text.slice(0, index).split('\n').length}`;

/** Rule 7. */
const stylesheetReads = (sheets: Text[]) =>
  sheets.flatMap(({ file, text }) =>
    [...text.matchAll(/t\(\s*insufferable\.([\w.]+)\s*\)/g)].filter(([, path]) => layer(path.split('.')) !== 'element').map(({ 1: path, index }) => failure(path, where(file, text, index), RULE.stylesheetReads)),
  );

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
/** A word stands alone: not part of a longer name, a custom property, a token path or a string. */
const word = (words: string) => new RegExp(`(?<![\\w.'"-])(${words})(?![\\w.'"-])`, 'i');
const COLOUR = new RegExp(`#[0-9a-f]{3,8}\\b|(?<![\\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\\(|${word(NAMED.join('|')).source}`, 'i');
/**
 * A colour keyword is judged only in a property that paints, so that `grid-area: mark` or an animation named `snow` is
 * not taken for a colour; a hex or a colour function is judged everywhere.
 */
const PAINTS = /^--|color|background|border|outline|shadow|fill|stroke|caret|decoration|rule|accent/i;
const NAMES = new RegExp(word(NAMED.join('|')).source, 'gi');
const EASING = word('ease|ease-in|ease-out|ease-in-out|step-start|step-end');
/** Inside a gradient `transparent` draws a shape, the edge of a dot or of a sweep, and is no colour of a theme. */
const shape = (value: string) => (/gradient\(/i.test(value) ? value.replace(/(?<![\w-])transparent(?![\w-])/gi, '') : value);

/** A block for forced colours, with its rules nested up to three deep. */
const FORCED = /@media \(forced-colors: active\) \{(?:[^{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*\}/g;

/** Rule 8, over each declaration's value. A comment is blanked to spaces, so the lines still count true. */
const stylesheetNames = (sheets: Text[]) =>
  sheets.flatMap(({ file, text }) => {
    const bare = text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' ')).replace(FORCED, (block) => block.replace(/\bGrayText\b/g, 'currentColor'));
    return [...bare.matchAll(/([-\w]+)\s*:\s*([^;{}]*)(?=[;}])/g)]
      .filter(([property, , value]) => COLOUR.test(PAINTS.test(property) ? shape(value) : value.replace(NAMES, '')) || EASING.test(value))
      .map(({ 1: property, 2: value, index }) => failure(`${property}: ${value.trim()}`, where(file, bare, index), RULE.stylesheetNames));
  });

/**
 * Rule 9: a description on every primitive, scale step, role and palette step, once over its files, and on every group
 * of an element. The ladder is described once, itself and each of its two rows: a step of it is its own number and
 * means nothing until a scale names it, so a step owes no words.
 */
const descriptions = (files: File[]) => {
  const root = merged(files);
  const owner = owners(files);
  return [...nodes(root)].flatMap(({ path, node, token }) => {
    const element = path[0] === 'ins' && layer(path) === 'element';
    const ladder = path[0] === 'ins' && path[1] === 'quanta';
    const owed = ladder ? !token : token ? !element : element && path.length >= 2;
    return owed && !node.$description?.trim?.() ? [failure(path, owner.get(path.join('.'))!, RULE.description)] : [];
  });
};

/**
 * Rule 9, its second half: a `$type` on the alias itself, or on a group whose every token is an alias, where the type
 * serves none but the aliases. A group that also holds a literal keeps its type for the literal.
 */
const types = (files: File[]) =>
  files.flatMap(({ file, doc }) =>
    [...nodes(doc)]
      .filter(({ node, token }) => {
        if (!('$type' in node)) return false;
        if (token) return !!reference(node.$value);
        const held = [...nodes(node)].filter((n) => n.token);
        return held.length > 0 && held.every((n) => reference(n.node.$value));
      })
      .map(({ path }) => failure(path, file, RULE.type)),
  );

/**
 * The scripts' text with comments left out: a name in a comment is an example, not a read. A string is matched first
 * and kept whole, so a `/*` or a `//` inside one does not start a comment.
 */
const code = (text: string) =>
  text.replace(/('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/.*$/gm, (match, string) => string ?? '');
/** The custom properties a stylesheet declares, its comments left out first so a declaration after one is seen. */
const declared = (sheet: string) =>
  new Set([...sheet.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[{;])\s*(--[\w-]+)\s*:/gm)].map(([, name]) => name));

/** Rule 10. */
const written = (scripts: Text[], sheet: string) => {
  const names = declared(sheet);
  return scripts.flatMap(({ file, text }) => [...code(text).matchAll(/--ins-[\w-]+/g)].filter(([name]) => !names.has(name)).map(([name]) => failure(name, file, RULE.written)));
};

/**
 * Rule 11. The steps of the ladder, of the palette and the colour roles are an app's to read, and are spared; so are the
 * sizes of type, primitives as the ladder's steps are, of which one may wait for its style; so is the icon's stroke, which the build reads from the token itself to draw the icon font and no `var()` ever does.
 */
const unread = (sheet: string, scripts: Text[]) => {
  const read = new Set([...sheet.matchAll(/var\(\s*(--[\w-]+)/g)].map(([, name]) => name));
  for (const { text } of scripts) for (const [name] of code(text).matchAll(/--ins-[\w-]+/g)) read.add(name);
  return [...declared(sheet)].filter((name) => !/^--(ins-quanta|palette|ins-color|ins-font-size)-|^--ins-border-icon$/.test(name) && !read.has(name)).map((name) => failure(name, 'the built stylesheet', RULE.unread));
};

/** Asserts no failure, printing every one: the list is the work left. */
const none = (failures: string[]) => assert.deepEqual(failures, [], `${failures.length} failures:\n${failures.join('\n')}`);

/** Asserts that a rule caught the broken thing, naming it, its file and the rule. */
const caught = (failures: string[], path: string, file: string, rule: string) =>
  assert.ok(failures.some((line) => line.includes(path) && line.includes(file) && line.includes(rule)), `not caught: ${path}\n${failures.join('\n')}`);

const vocabulary = () => tokenFiles().filter(({ file }) => file.endsWith('vocabulary.tokens.json'));
const broken = (ins: Node): File[] => [...vocabulary(), { file: 'broken.tokens.json', doc: { ins } }];

let tokens: File[];
let sheet: string;
let stylesheets: Text[];
let scripts: Text[];

before(async () => {
  tokens = tokenFiles();
  sheet = (await buildCss()).css;
  const read = (file: string) => ({ file, text: readFileSync(file, 'utf8') });
  stylesheets = readdirSync('src/components').filter((name) => name.endsWith('.css')).map((name) => read(`src/components/${name}`));
  scripts = (readdirSync('src', { recursive: true }) as string[]).filter((name) => name.endsWith('.ts')).map((name) => read(`src/${name}`));
});

test('an element token is an alias: its value is one whole reference', () => {
  caught(aliases(broken({ probe: { color: { $value: '#000000' } } })), 'ins.probe.color', 'broken.tokens.json', RULE.alias);
  none(aliases(tokens));
});

test('an element token reads no primitive: no quantum, no palette step, no font size', () => {
  caught(primitives(broken({ probe: { gap: { $value: '{ins.quanta.fi.8}' } } })), 'ins.probe.gap', 'broken.tokens.json', RULE.primitive);
  none(primitives(tokens));
});

test('a key reads its own family, by the table of the contract', () => {
  caught(families(broken({ probe: { gap: { $value: '{ins.radius.1}' } } })), 'ins.probe.gap', 'broken.tokens.json', RULE.family);
  caught(families(broken({ probe: { indent: { $value: '{ins.space.1}' } } })), 'ins.probe.indent', 'broken.tokens.json', RULE.family);
  caught(families(broken({ probe: { gap: { $value: '{acme.card.padding}' } } })), 'ins.probe.gap', 'broken.tokens.json', RULE.family);
  caught(families(broken({ probe: { outlineWidth: { $value: '{ins.ring.color}' } } })), 'ins.probe.outlineWidth', 'broken.tokens.json', RULE.family);
  caught(families(broken({ probe: { backgroundColor: { $value: '{ins.ring.color}' } } })), 'ins.probe.backgroundColor', 'broken.tokens.json', RULE.family);
  assert.deepEqual(families(broken({ probe: { outlineColor: { $value: '{ins.ring.color}' }, outlineWidth: { $value: '{ins.ring.width}' } } })), []);
  none(families(tokens));
});

test('a key is logical: no top, bottom, left, right, width or height', () => {
  caught(logical(broken({ probe: { borderTopColor: { $value: '{ins.color.line}' } } })), 'ins.probe.borderTopColor', 'broken.tokens.json', RULE.logical);
  caught(logical(broken({ probe: { left: { $value: '{ins.space.1}' } } })), 'ins.probe.left', 'broken.tokens.json', RULE.logical);
  none(logical(tokens));
});

test("a sub-element is nested: no top-level group is another's name and a capital", () => {
  caught(nested(broken({ probe: {}, probeLabel: {} })), 'ins.probeLabel', 'broken.tokens.json', RULE.nested);
  none(nested(tokens));
});

test('a nested group is named a word of the vocabulary only where the vocabulary puts a state', () => {
  const breadcrumb = { color: { $value: '{ins.color.text.1}' }, current: { color: { $value: '{ins.color.text.1}' }, fontWeight: { $value: '{ins.font.weight.medium}' } } };
  caught(words(broken({ probe: breadcrumb })), 'ins.probe.current', 'broken.tokens.json', RULE.word);
  none(words(tokens));
});

test('a stylesheet reads no role or scale: every t() names a token of an element', () => {
  caught(stylesheetReads([{ file: 'broken.css', text: 'a { gap: t(insufferable.ins.space.2); }' }]), 'ins.space.2', 'broken.css', RULE.stylesheetReads);
  caught(stylesheetReads([{ file: 'broken.css', text: 'a { gap: t( insufferable.ins.space.3 ); }' }]), 'ins.space.3', 'broken.css', RULE.stylesheetReads);
  none(stylesheetReads(stylesheets));
});

test('a stylesheet names no easing by keyword but linear, and no colour but currentColor', () => {
  const text = `a { white-space: nowrap; color: currentColor; animation-timing-function: ease-in-out; background: transparent;
    gap: t(insufferable.ins.probe.red); content: "red"; grid-area: mark; border-color: gray; outline-color: Canvas; transition-timing-function: EASE-IN }`;
  const failures = stylesheetNames([{ file: 'broken.css', text }]);
  for (const name of ['ease-in-out', 'transparent', 'gray', 'Canvas', 'EASE-IN']) caught(failures, name, 'broken.css', RULE.stylesheetNames);
  assert.deepEqual(stylesheetNames([{ file: 'shape.css', text: 'a { background-image: linear-gradient(90deg, transparent, currentColor); }' }]), []);
  assert.equal(failures.length, 5, failures.join('\n'));
  // What is unavailable may take the system's own grey, in forced colours alone, and no other system colour may be named there.
  const forced = (colour: string) => stylesheetNames([{ file: 'forced.css', text: `a { @media (forced-colors: active) { &[x] { color: ${colour}; } } }` }]);
  assert.deepEqual(forced('GrayText'), []);
  caught(forced('Canvas'), 'Canvas', 'forced.css', RULE.stylesheetNames);
  caught(stylesheetNames([{ file: 'plain.css', text: 'a { @media (forced-colors: active) { b { gap: 0; } } color: GrayText; }' }]), 'GrayText', 'plain.css', RULE.stylesheetNames);
  none(stylesheetNames(stylesheets));
});

test('a description is owed by every primitive, scale step, role, palette step and group of an element', () => {
  const failures = descriptions(broken({ $description: 'x', probe: { $description: 'x', hover: { color: { $value: '{ins.color.fill}' } }, active: { $description: ' ' } }, space: { 9: { $value: { value: 1, unit: 'px' } } }, quanta: { $description: 'x', fi: { 9: { $value: { value: 1, unit: 'rem' } } } } }));
  caught(failures, 'ins.probe.hover', 'broken.tokens.json', RULE.description);
  caught(failures, 'ins.probe.active', 'broken.tokens.json', RULE.description);
  caught(failures, 'ins.space.9', 'broken.tokens.json', RULE.description);
  caught(failures, 'ins.quanta.fi', 'broken.tokens.json', RULE.description);
  assert.equal(failures.length, 4, failures.join('\n'));
  none(descriptions(tokens));
});

test('an alias repeats no $type', () => {
  caught(types(broken({ probe: { color: { $type: 'color', $value: '{ins.color.text.1}' } } })), 'ins.probe.color', 'broken.tokens.json', RULE.type);
  caught(types(broken({ probe: { $type: 'color', color: { $value: '{ins.color.text.1}' } } })), 'ins.probe ', 'broken.tokens.json', RULE.type);
  none(types(tokens));
});

test('a name written by hand in a script is declared in the built stylesheet', () => {
  caught(written([{ file: 'broken.ts', text: "style.getPropertyValue('--ins-probe-gone');" }], ':root { --ins-probe: 1px; }'), '--ins-probe-gone', 'broken.ts', RULE.written);
  const glob = "const files = 'src/*.css'; style.getPropertyValue('--ins-probe-lost'); // a */ later";
  caught(written([{ file: 'broken.ts', text: glob }], ':root { --ins-probe: 1px; }'), '--ins-probe-lost', 'broken.ts', RULE.written);
  none(written(scripts, sheet));
});

test('nothing is declared and never read but the ladder, the palette and the colour roles', () => {
  const probe = ':root { --ins-probe: 1px; --ins-quanta-fi-2: 1px; --palette-gray-25: #fff; --ins-color-sunk: #fff; --ins-read: 1px; } a { gap: var(--ins-read); }';
  assert.deepEqual(unread(probe, []), [failure('--ins-probe', 'the built stylesheet', RULE.unread)]);
  assert.deepEqual(unread(':root { /* a step */ --ins-probe: 1px; }', []), [failure('--ins-probe', 'the built stylesheet', RULE.unread)]);
  none(unread(sheet, scripts));
});
