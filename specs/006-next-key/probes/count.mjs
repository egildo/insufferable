// Counts the kit by name, one row per element. Reads files only; writes nothing.
//   node specs/006-next-key/probes/count.mjs           checks, then prints the tables
// It fails if a count, a name or a gap differs from what elements/count.md states.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

process.chdir(new URL('../../../', import.meta.url).pathname);
const read = (f) => readFileSync(f, 'utf8');
const json = (f) => JSON.parse(read(f));
const list = (dir, end) => readdirSync(dir).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)).sort();

const sheets = list('src/components', '.css');
const documents = list('src/components', '.md');
const modules = list('src/components', '.ts');
const drawings = list('src/components', '.component.kdl');
const pages = list('dev', '.html');
const registered = [...read('src/elements.ts').match(/elements = \[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
const imported = [...read('src/index.css').matchAll(/@import '\.\/components\/(\w+)\.css'/g)].map((m) => m[1]);
const exported = Object.keys(json('package.json').exports);
const basic = [...read('test/standard.test.ts').match(/const BASIC = \[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);

// An element is a name that has a document.
const elements = documents;

// Resolver: the base set's files, and which file holds which group under `ins`.
const sources = json('tokens/insufferable.resolver.json').sets.base.sources.map((s) => s.$ref.replace('.tokens.json', ''));
const shared = ['vocabulary', 'palette', 'scales', 'type', 'page'];
const elementFiles = sources.filter((s) => !shared.includes(s));
const groups = Object.fromEntries(elementFiles.map((f) => [f, Object.keys(json(`tokens/${f}.tokens.json`).ins)]));
const fileOfGroup = Object.fromEntries(Object.entries(groups).flatMap(([f, gs]) => gs.map((g) => [g, f])));

// A drawing belongs to the element of its own name; else to the element whose token group it reads, the component line first.
const ownerOf = (name, text) => {
  if (elements.includes(name)) return name;
  const groupsIn = (s) => [...s.matchAll(/\{ins\.(\w+)/g)].map((m) => m[1]).filter((g) => fileOfGroup[g]);
  const group = groupsIn(text.match(/^component .*$/m)[0])[0] ?? groupsIn(text)[0];
  return group ? fileOfGroup[group] : null;
};
const drawn = drawings.map((d) => [d, ownerOf(d, read(`src/components/${d}.component.kdl`))]);
const orphans = (pairs) => pairs.filter(([, o]) => !elements.includes(o)).map(([d]) => d);
// The check is seen to fail: a drawing that reads no element's group has no owner.
assert.deepEqual(orphans([['ghost', ownerOf('ghost', 'component Ghost tokens="{ins.ghost}"')]]), ['ghost']);
assert.deepEqual(orphans(drawn), []);

// Tests that name an element: a function it imports from src that a test imports too, or the test reading its files.
const imports = (text) => [...text.matchAll(/import \{([^}]*)\} from '[./]*(?:src\/)?((?:keys|dates)\.ts)'/g)]
  .flatMap((m) => m[1].split(',').map((s) => `${m[2]}:${s.trim()}`));
const tests = readdirSync('test').filter((f) => f.endsWith('.test.ts')).sort();
const ownTests = (element) => {
  const mine = existsSync(`src/components/${element}.ts`) ? imports(read(`src/components/${element}.ts`)) : [];
  return tests.flatMap((t) => {
    const text = read(`test/${t}`);
    const called = imports(text).filter((i) => mine.includes(i)).map((i) => i.split(':')[1]);
    const file = new RegExp(`src/components/${element}\\.(ts|css)['"]`).test(text);
    return called.length || file ? [`${t.replace('.test.ts', '')}${called.length ? ` (${called.join(', ')})` : ''}`] : [];
  });
};
assert.deepEqual(ownTests('tooltip'), []);
assert.deepEqual(ownTests('menu'), ['keys (nextIndex)']);

const pageOf = { splitter: 'shell', spinner: 'progress' }; // checked below
assert.match(read('dev/shell.html'), /<insufferable-splitter/);
assert.match(read('dev/progress.html'), /class="spinner"/);

const yes = (b) => (b ? 'yes' : '—');
const exportsOf = (e) => [exported.includes(`./components/${e}.js`) && 'components/', exported.includes(`./${e}.js`) && 'short'].filter(Boolean).join(' + ') || '—';
const rows = elements.map((e) => ({
  element: e,
  sheet: yes(sheets.includes(e)),
  doc: yes(documents.includes(e)),
  registered: yes(registered.includes(e)),
  drawings: drawn.filter(([, o]) => o === e).map(([d]) => d).join(', ') || '—',
  page: pages.includes(e) ? 'own' : pageOf[e] ? `on ${pageOf[e]}` : '—',
  imported: yes(imported.includes(e)),
  tokens: groups[e] ? groups[e].join(', ') : e === 'splitter' ? '(in shell)' : '—',
  exports: exportsOf(e),
  standard: basic.includes(e) ? 'full' : sheets.includes(e) ? 'page' : '—',
  own: ownTests(e).join('; ') || '—',
}));

// What elements/count.md states.
const has = (k) => rows.filter((r) => r[k] !== '—').length;
const without = (k) => rows.filter((r) => r[k] === '—').map((r) => r.element);
assert.deepEqual(
  { sheets: sheets.length, documents: documents.length, registered: registered.length, modules: modules.length, drawings: drawings.length, pages: pages.length, imported: imported.length, basic: basic.length, sources: sources.length, elementFiles: elementFiles.length },
  { sheets: 40, documents: 42, registered: 11, modules: 11, drawings: 55, pages: 46, imported: 40, basic: 22, sources: 46, elementFiles: 41 },
);
assert.deepEqual([...registered].sort(), modules);
assert.deepEqual([...imported].sort(), sheets);
assert.deepEqual(sheets.filter((s) => !elements.includes(s)), []);
assert.deepEqual(without('sheet'), ['spinner', 'splitter']);
assert.deepEqual(without('tokens'), []);
assert.deepEqual(without('drawings'), ['icon', 'spinner']);
// The icon's drawing is written by scripts/figcraft.mjs, outside src/components.
assert.match(read('scripts/figcraft.mjs'), /figcraft\/out\/icon\.component\.kdl/);
assert.deepEqual(elements.filter((e) => !basic.includes(e) && !sheets.includes(e)), ['spinner', 'splitter']);
// The other two lists of names agree with the documents: the map's table, and the three reading tables of phase 2.
const names = (text) => [...text.matchAll(/^\| \[?([A-Z][a-z]+)\b/gm)].map((m) => m[1].toLowerCase()).filter((n) => !['element'].includes(n)).sort();
assert.deepEqual(names(read('specs/006-next-key/map.md').split('## The elements, one by one')[1].split(/^## /m)[0]), elements);
assert.deepEqual(names(read('docs/next/2-elements.md').split('## Questions to take to the source')[1].split(/^## /m)[0]), elements);
const sections = [...read('specs.md').split(/^## Elements$/m)[1].split(/^## /m)[0].matchAll(/^### (.+)$/gm)].length;
assert.equal(sections, 42);
assert.equal(exported.length, 29);

const table = (heads, keys) => [`| ${heads.join(' | ')} |`, `|${' --- |'.repeat(heads.length)}`, ...rows.map((r) => `| ${keys.map((k) => r[k]).join(' | ')} |`)].join('\n');
console.log(table(
  ['Element', 'Sheet', 'Document', 'Registered', 'Drawings', 'Page', 'Imported', 'Token groups', 'Exports', 'Standard', 'Own tests'],
  ['element', 'sheet', 'doc', 'registered', 'drawings', 'page', 'imported', 'tokens', 'exports', 'standard', 'own'],
));
console.log('\nPages with no element:', pages.filter((p) => !elements.includes(p)).join(', '));
console.log('Exports with no element:', exported.filter((x) => !elements.some((e) => x === `./components/${e}.js` || x === `./${e}.js`)).join(', '));
console.log('Exports:', exported.length, '| sections in specs.md, Elements:', sections);
console.log('No drawing:', without('drawings').join(', '), '| no own test:', without('own').join(', '));
