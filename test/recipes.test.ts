/**
 * The form of a recipe, held as `specs/007-recipes/brief.md` writes it. A recipe is for somebody who has never heard of
 * the kit, so the rules are about finding the answer, copying it and knowing what was tried.
 *
 * As in `test/standard.test.ts`, each rule is a function from what it reads to its failures, one line each, so that the
 * test first runs it on a page made to break it, in memory, and only then on the pages as they are.
 */

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { test } from 'node:test';

type Page = { name: string; text: string };

const DIR = 'docs/recipes';
const CHECKS = 'specs/007-recipes/probes';
/** What the recipes stand on: their headings are facts, so only the first and the last parts are held. */
const GROUND = ['what-a-form-does', 'focus-and-keys', 'names-and-announcements'];
/** About our own elements, or about the pages themselves. */
const OURS = ['README', 'how-it-was-tried', 'one-element-alone'];
/** The parts of a recipe, in order. The first is a choice, and is named after what is chosen. */
const PARTS = [/^Which /, /^The HTML$/, /^What a script adds$/, /^What the server does$/, /^The mistake$/, /^Tested$/, /^With insufferable$/];
const OWED = ['The HTML', 'Tested', 'With insufferable'];
const LONGEST = 1200;
const ANSWER = 60;

/** Words of the study the recipes came from, and the names of the author's other tools. */
const STUDY = /practical-pig|tabularius|beltype|testbench|sibardoc|giuf[aà]|lazeby|specimen|the study|the lead'?s?\b|phase \d|wave \d|\((?:observed|read|reasoned)\)|\bprobes?\b|\bI\b|—/i;

const fences = /^( *)```[\s\S]*?^\1```$/gm;
const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
/** The page with its code taken out, its lines kept. */
const prose = (text: string) => text.replace(fences, (match) => match.replace(/[^\n]/g, ''));
const headings = (text: string) => [...prose(text).matchAll(/^## (.+)$/gm)].map(([, title]) => title!);
const part = (text: string, title: string) => text.split(/^## /m).find((piece) => piece.startsWith(`${title}\n`)) ?? '';
const slug = (title: string) => title.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase().replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '').trim().replaceAll(' ', '-');

/** 1. The answer comes first: a title, the same thing as a person says it, and the answer in bold. */
const opens = ({ name, text }: Page) => {
  const top = /^# .+\n\n\*[^*\n].+\*\n\n\*\*[^\n]+?\*\*/.exec(text);
  return !top ? [`${name}: opens with a title, a line in italics and the answer in bold`]
    : words(top[0]) > ANSWER ? [`${name}: the answer ends at word ${words(top[0])}, and ${ANSWER} is the most`] : [];
};

/** 2. The parts are the same on every page, and in one order. */
const parts = ({ name, text }: Page) => {
  const found = headings(text);
  if (GROUND.includes(name)) return found.at(-1) === 'Tested' ? [] : [`${name}: ends with Tested`];
  const places = found.map((title) => PARTS.findIndex((expected) => expected.test(title)));
  return [
    ...found.filter((_, i) => places[i] === -1).map((title) => `${name}: “${title}” is not a part of a recipe`),
    ...(places.some((place, i) => i && place !== -1 && place <= Math.max(...places.slice(0, i))) ? [`${name}: the parts are out of order`] : []),
    ...OWED.filter((title) => !found.includes(title)).map((title) => `${name}: has no “${title}”`),
  ];
};

/** 3. A page that needs more is two pages. */
const long = ({ name, text }: Page) => (words(text) > LONGEST ? [`${name}: ${words(text)} words, and ${LONGEST} is the most`] : []);

/** 4. The words are for a stranger: nothing of the study, and the kit only where it belongs. What a person says, in quotes or italics, is theirs. */
const stranger = ({ name, text }: Page) => prose(text).split('\n').flatMap((line, i) => {
  const said = line.replace(/\]\([^)]*\)/g, ']').replace(/“[^”]*”/g, '').replace(/(?<!\*)\*(?!\*)[^*]+\*(?!\*)/g, '').replace(/`[^`]*`/g, '');
  const word = STUDY.exec(said)?.[0];
  return word ? [`${name}:${i + 1}: “${word}” belongs to the study`] : [];
});
const kit = ({ name, text }: Page) => (OURS.includes(name) ? [] : text.split(/^## With insufferable$/m)[0]!.split('\n').flatMap((line, i) => (/insufferable|--ins-|\bthe kit\b/i.test(line.replaceAll(CHECKS, '')) ? [`${name}:${i + 1}: names the kit before its part`] : [])));

/** 5. A paragraph is one line. */
const wrapped = ({ name, text }: Page) => {
  const lines = prose(text).split('\n');
  const plain = (line?: string) => !!line && !/^\s*(?:[|>#-]|\d+\.|$)/.test(line);
  return lines.flatMap((line, i) => (plain(line) && plain(lines[i - 1]) ? [`${name}:${i + 1}: a paragraph is one line`] : []));
};

/** 6. It says what was tried, what was not, and how to see it again. */
const tested = ({ name, text }: Page, checks: string[]) => {
  const last = part(text, 'Tested');
  return [
    ...(/^\| Tried, \d{1,2} \w+ 20\d\d \|/m.test(last) ? [] : [`${name}: Tested has no row “Tried” with its day`]),
    ...(/^\| Not tried \|/m.test(last) ? [] : [`${name}: Tested has no row “Not tried”`]),
    ...(last.includes(`${CHECKS}/${name}.mjs`) ? [] : [`${name}: Tested does not link its check`]),
    ...(checks.includes(name) ? [] : [`${name}: has no check in ${CHECKS}`]),
  ];
};

/** 7. It can be found: from the index, and from the page of each element it ends with. */
const found = ({ name, text }: Page, index: string, element: (name: string) => string | null) => [
  ...(index.includes(`](./${name}.md)`) ? [] : [`${name}: the index does not link it`]),
  ...[...part(text, 'With insufferable').matchAll(/src\/components\/([\w-]+)\.md/g)].map(([, to]) => to!).filter((to) => !element(to)?.includes(`/${DIR}/${name}.md`)).map((to) => `${name}: src/components/${to}.md does not link back`),
];

/** 8. Every link inside the repository leads to a file, and to a heading in it. */
const links = ({ name, text }: Page) => [...prose(text).replace(/`[^`\n]*`/g, '').matchAll(/\]\(([^)\s]+)\)/g)].map(([, href]) => href!).filter((href) => !/^[a-z]+:/.test(href)).flatMap((href) => {
  const [path, anchor] = href.split('#') as [string, string?];
  const to = path ? normalize(join(DIR, path)) : `${DIR}/${name}.md`;
  if (path && !existsSync(to)) return [`${name}: ${href} leads to no file`];
  const target = path ? (statSync(to).isFile() ? readFileSync(to, 'utf8') : '') : text;
  return !anchor || [...prose(target).matchAll(/^#{1,6} (.+)$/gm)].some(([, title]) => slug(title!) === anchor) ? [] : [`${name}: ${href} leads to no heading`];
});

const none = (failures: string[]) => assert.equal(failures.length, 0, `\n${failures.join('\n')}`);
const names = (dir: string, extension: string) => readdirSync(dir).filter((file) => file.endsWith(extension)).map((file) => file.slice(0, -extension.length));
const pages: Page[] = names(DIR, '.md').map((name) => ({ name, text: readFileSync(`${DIR}/${name}.md`, 'utf8') }));
const recipes = pages.filter(({ name }) => !OURS.includes(name));
const index = pages.find(({ name }) => name === 'README')!.text;
const checks = names(CHECKS, '.mjs');
const element = (name: string) => (existsSync(`src/components/${name}.md`) ? readFileSync(`src/components/${name}.md`, 'utf8') : null);

/** The model page, to break one thing at a time. */
const model = pages.find(({ name }) => name === 'decimal-numbers')!;
const broken = (from: string | RegExp, to: string): Page => {
  const text = model.text.replace(from, to);
  assert.notEqual(text, model.text, `nothing to break: ${from}`);
  return { name: model.name, text };
};

test('1. a recipe opens with its answer', () => {
  assert.equal(opens(broken('**If a comma', 'If a comma')).length, 1);
  assert.equal(opens(broken('**If a comma', `${'Well. '.repeat(60)}\n\n**If a comma`)).length, 1);
  assert.match(opens(broken('*One and a half kilos.', `*${'One. '.repeat(40)}`))[0]!, /ends at word/);
  none(recipes.flatMap(opens));
});

test('2. a recipe has its parts, in order', () => {
  assert.match(parts(broken('## The mistake', '## The near miss'))[0]!, /not a part/);
  assert.match(parts(broken('## The mistake', '## The HTML'))[0]!, /out of order/);
  assert.match(parts(broken('## Tested', '### Tested'))[0]!, /no “Tested”/);
  none(recipes.flatMap(parts));
});

test('3. a recipe is not too long', () => {
  assert.equal(long(broken(/$/, ' word'.repeat(LONGEST))).length, 1);
  none(recipes.flatMap(long));
});

test('4. a recipe speaks to a stranger', () => {
  for (const line of ['It was seen (observed).', 'I would keep it.', 'As tabularius does.', 'The Specimen has it.', 'One — two.']) assert.equal(stranger(broken('## The mistake', `${line}\n\n## The mistake`)).length, 1, line);
  assert.deepEqual(stranger(broken('## The mistake', '“Where am I?” Then `I`.\n\n## The mistake')), []);
  assert.equal(kit(broken('## The mistake', 'The kit draws it.\n\n## The mistake')).length, 1);
  none([...pages.filter(({ name }) => name !== 'how-it-was-tried').flatMap(stranger), ...recipes.flatMap(kit)]);
});

test('5. a paragraph is one line', () => {
  assert.equal(wrapped(broken('It works with no script', 'It works\nwith no script')).length, 1);
  none(pages.flatMap(wrapped));
});

test('6. a recipe says what was tried', () => {
  assert.match(tested(broken('| Not tried |', '| Later |'), checks)[0]!, /Not tried/);
  assert.match(tested(broken(/\| Tried, 1 January 2027 \|/, '| Tried |'), checks)[0]!, /its day/);
  assert.equal(tested({ ...model, name: 'nobody' }, checks).length, 2);
  none(recipes.flatMap((page) => tested(page, checks)));
});

test('7. a recipe can be found', () => {
  assert.equal(found(model, '', () => null).length, 2);
  none(recipes.flatMap((page) => found(page, index, element)));
});

test('8. a link leads somewhere', () => {
  assert.match(links(broken('## The mistake', '[a](./nowhere.md)\n\n## The mistake'))[0]!, /no file/);
  assert.match(links(broken('## The mistake', '[a](#nowhere)\n\n## The mistake'))[0]!, /no heading/);
  none(pages.flatMap(links));
});
