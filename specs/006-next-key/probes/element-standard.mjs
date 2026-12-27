// standard: would a check that only reads the files have spoken? And do the six guardrails hold past BASIC?
// Run from the repository root: node specs/006-next-key/probes/element-standard.mjs
// Writes nothing. Each check is run first on a sample made to break it, then on a correct one, then on the files.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { globSync, readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { pathToFileURL } from 'node:url'

const blank = (s) => s.replace(/[^\n]/g, ' ')
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '))
const attrs = (s) => Object.fromEntries([...s.matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '']))

/** The elements of a unit, in order, each with its line and its ancestors. ponytail: a regex and a stack, not a parser; an unclosed p or li stays on the stack. */
function read(html, first = 1) {
  const bare = html.replace(/<!--[\s\S]*?-->/g, blank).replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(?=<\/\2>)/gi, (_, o, __, b) => o + blank(b))
  const stack = [], out = []
  for (const m of bare.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    const tag = m[2].toLowerCase()
    if (m[1]) { const i = stack.findLastIndex((e) => e.tag === tag); if (i >= 0) stack.length = i; continue }
    const e = { tag, a: attrs(m[3]), up: [...stack], line: first + bare.slice(0, m.index).split('\n').length - 1 }
    out.push(e)
    if (!VOID.has(tag) && !['html', 'head', 'body'].includes(tag) && !m[3].endsWith('/')) stack.push(e)
  }
  return out
}

/** dev/page.js writes a heading for each body section that has no name, with the id `<section>-heading`. */
const framed = (els, dev) => dev ? els.filter((e) => e.tag === 'section' && e.a.id && !e.up.length && !('aria-label' in e.a) && !('aria-labelledby' in e.a)) : []

const REFS = ['aria-labelledby', 'aria-describedby', 'aria-controls', 'commandfor', 'popovertarget', 'for', 'list', 'interestfor']
const checks = {
  references(els, dev) {
    const ids = new Set([...els.map((e) => e.a.id), ...framed(els, dev).map((e) => `${e.a.id}-heading`)])
    return els.flatMap((e) => REFS.flatMap((r) => (e.a[r] ?? '').split(/\s+/).filter((id) => id && !ids.has(id)).map((id) => [e.line, `${e.tag} ${r}="${id}"`])))
  },
  duplicates(els) {
    const seen = new Set()
    return els.flatMap((e) => (e.a.id ? (seen.has(e.a.id) ? [[e.line, `id="${e.a.id}" again`]] : (seen.add(e.a.id), [])) : []))
  },
  untyped(els) {
    return els.flatMap((e) => {
      if (e.tag !== 'button' || 'type' in e.a) return []
      const command = 'command' in e.a || 'commandfor' in e.a || 'popovertarget' in e.a
      const kit = e.up.findLast((u) => u.tag.includes('-'))?.tag
      const form = e.up.some((u) => u.tag === 'form')
      return command || kit || form ? [[e.line, `button ${command ? 'command' : ''}${kit ? ` in ${kit}` : ''}${form ? ' in form' : ''}`.replace(/ +/g, ' ')]] : []
    })
  },
  deadLink(els) {
    return els.flatMap((e) => (e.tag === 'a' && e.a['aria-disabled'] === 'true' && 'href' in e.a ? [[e.line, `a aria-disabled href="${e.a.href}"`]] : []))
  },
  headings(els, dev) {
    let last = dev ? 1 : 0
    const sections = new Set(framed(els, dev))
    return els.flatMap((e) => {
      if (sections.has(e)) { last = 2; return [] }
      const n = /^h([1-6])$/.exec(e.tag)?.[1]
      if (!n) return []
      const jump = last && n - last > 1 ? [[e.line, `h${last} then h${n}`]] : []
      last = Number(n)
      return jump
    })
  },
}
const run = (name, html, dev = false) => checks[name](read(html), dev).map((h) => h[1])

// Made to break, then correct (the negative control).
const samples = {
  references: ['<div aria-labelledby="gone"></div><button commandfor="x y"></button>', '<h2 id="t">T</h2><div aria-labelledby="t"></div><input list="l"><datalist id="l"></datalist>'],
  duplicates: ['<p id="a"></p><p id="a"></p>', '<p id="a"></p><p id="b"></p><!-- <p id="a"> -->'],
  untyped: ['<form><button>x</button></form><insufferable-tabs><button>y</button></insufferable-tabs><button commandfor="d" command="close">z</button>', '<button>x</button><form><button type="submit">y</button></form><insufferable-tabs><button type="button">z</button></insufferable-tabs>'],
  deadLink: ['<a href="/" aria-disabled="true">x</a>', '<a aria-disabled="true">x</a><a href="/">y</a>'],
  headings: ['<h1>a</h1><h3>b</h3>', '<h2>a</h2><h3>b</h3><h2>c</h2>'],
}
for (const [name, [broken, fine]] of Object.entries(samples)) {
  assert.ok(run(name, broken).length, `${name} is silent on its broken sample`)
  assert.deepEqual(run(name, fine), [], `${name} speaks on its correct sample`)
}

// The faults map/elements.md marks Code or Page, sorted by hand: F a pure function test could have caught it, R reading
// the files could, B only a browser, J no test, it is a judgement. `true` marks a hesitation. Sentences that document
// only asks a page to add, with nothing broken today, are left out; a fault listed twice is counted once.
const FAULTS = [
  ['shared', 'B', 'modified arrows are taken from the browser (nextIndex is never asked about them)', true],
  ['shared', 'B', 'the menu opens on a Down that was already used'],
  ['shared', 'R', 'a command button has no type'],
  ['shared', 'B', 'marks vanish in forced colours'],
  ['shared', 'B', 'WebKit forgets custom states nothing holds'],
  ['table', 'B', 'the header box counts the wrong boxes'],
  ['table', 'B', 'no recount after Back or reset'],
  ['table', 'B', 'the grid misses a person already inside'],
  ['table', 'B', 'the grid loses its Tab stop with a hidden column'],
  ['table', 'R', 'a sort button has no type'],
  ['table', 'J', "a date under a name takes over the column's sorting", true],
  ['table', 'B', 'a row header is drawn like a column header', true],
  ['chips', 'B', 'hidden inputs lose the words'],
  ['chips', 'B', 'the focus has nowhere to go after the last chip'],
  ['chips', 'B', "the manual's tag input adds a chip at every change"],
  ['combobox', 'B', 'a rewritten list keeps or loses the reached option wrongly'],
  ['combobox', 'B', 'composition keys are taken', true],
  ['combobox', 'F', "Enter on one's own word leaves the list open (keys.test.ts asserts it)"],
  ['combobox', 'B', 'shortening a closed list raises an error'],
  ['combobox', 'J', "Escape also empties the field (keys.test.ts asserts it; the author's ruling)"],
  ['combobox', 'B', 'a disabled option is counted differently by Firefox'],
  ['combobox', 'B', 'the empty line covers the next control'],
  ['combobox', 'J', '"{n} results" reads badly'],
  ['combobox', 'B', 'removing the element leaves three attributes'],
  ['combobox', 'J', 'one change event means both choice and leaving'],
  ['field', 'J', 'a measure is a number field, so 1,5 can become 15'],
  ['field', 'B', 'a stale aria-invalid stays in the starter'],
  ['choice', 'J', 'choices.md says rows of checkboxes are not built'],
  ['choice', 'B', 'a list of several loses the set to one arrow'],
  ['calendar', 'B', 'what is written inside is erased'],
  ['calendar', 'B', 'a day out of bounds still sends its command'],
  ['properties', 'B', 'the words on the source squeeze the value'],
  ['properties', 'B', 'two rows send one name', true],
  ['properties', 'J', 'reset means two things'],
  ['properties', 'B', 'clearing leaves 400 on show'],
  ['properties', 'B', 'Take theirs does nothing, and page.js throws'],
  ['tabs', 'B', 'ids made from a position'],
  ['tabs', 'B', 'a link into a panel shows nothing'],
  ['tabs', 'B', 'a late script takes away what is being read'],
  ['tabs', 'J', 'the document and the code scroll the strip differently', true],
  ['disclosure', 'B', 'a closed fold is missing on paper'],
  ['disclosure', 'B', 'a linked passage hides its own title'],
  ['link', 'B', 'aria-current is not drawn', true],
  ['pagination', 'R', 'the unreachable Previous keeps its href'],
  ['pagination', 'B', 'chevrons are wrong way round right to left'],
  ['shell', 'B', 'the focused pane disappears when the window narrows'],
  ['shell', 'B', 'a hidden pane with an empty required field stops Save'],
  ['shell', 'J', 'no Wider and Narrower beside the splitter'],
  ['shell', 'R', 'a pane points at a heading that is not there'],
  ['shell', 'B', 'Close Styles does nothing: it has no command'],
  ['splitter', 'B', 'a click that moves nothing sends change'],
  ['toolbar', 'B', 'the stop leaves the focused button'],
  ['toolbar', 'B', 'Escape in a narrow shell raises an error'],
  ['tree', 'F', 'Space scrolls instead of choosing (treeAction has no Space)', true],
  ['tree', 'F', 'an arrow at either end scrolls the page (the test asserts null, read as not mine)', true],
  ['menu', 'B', "the menu stays open over its item's work"],
  ['menu', 'B', 'a disabled item drops the focus'],
  ['menu', 'B', 'items do not wrap and the reason is 2.6 to 1'],
  ['menu', 'B', "the menu takes the wrong button's name"],
  ['dialog', 'B', 'a sticky header leaves no room at 400%'],
  ['dialog', 'J', 'the example asks "Discard the draft?"'],
  ['tooltip', 'B', 'one Escape closes two layers'],
  ['toast', 'J', 'the example has Undo and a failure that leave with the message'],
  ['toast', 'B', 'the toast covers the field in use'],
  ['toast', 'B', 'the toast is printed'],
  ['log', 'B', 'the end is followed within 32 px, not 2'],
  ['button', 'B', "a word in a span loses the busy button's name"],
  ['button', 'B', 'the advised aria-disabled stops nothing and fades the ring'],
]
const tally = (rows) => Object.fromEntries(['F', 'R', 'B', 'J'].map((k) => [k, rows.filter((r) => r[1] === k).length]))
console.log(`faults: ${FAULTS.length} ${JSON.stringify(tally(FAULTS))}, of which hesitated ${JSON.stringify(tally(FAULTS.filter((r) => r[3])))}`)
assert.deepEqual(tally(FAULTS), { F: 3, R: 4, B: 50, J: 11 })

// The units a person copies: a page whole, a fence whole.
const units = []
for (const f of globSync('dev/*.html').sort()) units.push({ file: f, text: readFileSync(f, 'utf8'), first: 1, dev: true })
units.push({ file: 'examples/app/index.html', text: readFileSync('examples/app/index.html', 'utf8'), first: 1 })
const init = readFileSync('scripts/init.mjs', 'utf8')
const at = init.indexOf('const PAGE = `') + 'const PAGE = `'.length
units.push({ file: 'scripts/init.mjs', text: init.slice(at, init.indexOf('`;', at)), first: init.slice(0, at).split('\n').length })
for (const f of [...globSync('src/components/*.md').sort(), 'manual.md', 'guide.md']) {
  const text = readFileSync(f, 'utf8')
  for (const m of text.matchAll(/^([ \t]*)(```+|~~~+)html[^\n]*\n([\s\S]*?)^[ \t]*\2/gm))
    units.push({ file: f, text: m[3], first: text.slice(0, m.index).split('\n').length + 1, fence: true })
}

console.log(`units: ${units.length} (${units.filter((u) => u.fence).length} fences)`)
const counts = {}
for (const [name, check] of Object.entries(checks)) {
  const hits = units.flatMap((u) => check(read(u.text, u.first), u.dev).map(([line, what]) => ({ fence: !!u.fence, at: `${u.file}:${line}`, what })))
  counts[name] = [hits.filter((h) => !h.fence).length, hits.filter((h) => h.fence).length]
  if (name === 'untyped') {
    // Dead where it stands; only when copied into a form; or the form's own button, meant to send.
    const of = (h) => (/command/.test(h.what) ? (/in form/.test(h.what) ? 'command, in a form' : 'command, no form') : /in form/.test(h.what) ? (/ in [a-z]+-/.test(h.what) ? 'kit element, in a form' : 'a plain button of a form') : 'kit element, no form')
    const by = Object.groupBy(hits, of)
    console.log('\nuntyped by kind: ' + JSON.stringify(Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.length]))))
    for (const h of by['command, in a form'] ?? []) console.log(`  dead now: ${h.at}`)
  }
  console.log(`\n${name}: ${hits.length} (${counts[name][0]} in pages, ${counts[name][1]} in fences); ${check.toString().split('\n').length} lines`)
  if (name !== 'untyped') for (const h of hits) console.log(`  ${h.at}  ${h.what}`)
}

// The six guardrails of test/standard.test.ts, run over the names that are not in BASIC. The file is read, its list
// swapped in memory, and piped to a second node: nothing is written.
const source = readFileSync('test/standard.test.ts', 'utf8')
const basic = [...source.match(/^const BASIC = \[(.*)\];$/m)[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
const others = globSync('src/components/*.md').map((f) => f.slice('src/components/'.length, -3)).filter((n) => !basic.includes(n)).sort()
const swapped = stripTypeScriptTypes(source.replace(/^const BASIC = .*$/m, `const BASIC = ${JSON.stringify(others)};`))
  .replace("'../scripts/build.mjs'", `'${pathToFileURL('scripts/build.mjs')}'`)
  // The guardrails' own broken samples are made from the button, which the swapped list does not hold.
  .replace("elements.find(({ name }) => name === 'button')", "({ name: 'button', page: read('dev/button.html'), document: read('src/components/button.md'), sheet: read('src/components/button.css'), tokens: JSON.parse(readFileSync('tokens/button.tokens.json', 'utf8')) })")
const out = spawnSync(process.execPath, ['--input-type=module', '--test-reporter=spec'], { input: swapped, encoding: 'utf8' }).stdout
const lines = [...new Set(out.split('\n').map((l) => l.trim()).filter((l) => / in (dev|src)\/\S+: /.test(l) && !/^(probe|button) /.test(l)))]
console.log(`\nguardrails over ${others.length} names outside BASIC: ${others.join(', ')}`)
for (const l of lines) console.log(`  ${l}`)
console.log(out.split('\n').filter((l) => /^ℹ (tests|pass|fail)/.test(l)).join('\n'))
console.log('\n' + JSON.stringify(counts))
assert.deepEqual(counts, { references: [3, 7], duplicates: [0, 0], untyped: [383, 24], deadLink: [2, 1], headings: [1, 0] })
