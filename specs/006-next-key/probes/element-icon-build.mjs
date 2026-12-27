// What an app loses when it names its own icons, what the repair costs, and what a drawing off the 24 grid becomes.
// Everything is built in a temporary folder; dist/ and src/ are only read.
import { cpSync, globSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'
import { buildApp } from '../../../scripts/config.mjs'
import { iconFont, buildIconFont } from '../../../scripts/icons.mjs'
import { iconCharacters } from '../../../scripts/build.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const require = createRequire(join(root, 'scripts/icons.mjs'))
const opentype = require('opentype.js')
const postcss = require('postcss')
const read = (p) => readFileSync(join(root, p), 'utf8')
const tmp = mkdtempSync(join(tmpdir(), 'ins-icon-build-'))

// 1. Every icon the kit needs, from the sheets (characters) and the modules (names).
const tablerCss = readFileSync(join(dirname(require.resolve('@tabler/icons-webfont/package.json')), 'dist/tabler-icons.css'), 'utf8')
const nameOf = new Map()
for (const [, name, code] of tablerCss.matchAll(/\.ti-([a-z0-9-]+):before\s*\{\s*content:\s*"\\([0-9a-f]+)"/g)) nameOf.set(code, [...(nameOf.get(code) ?? []), name])
const needed = []
for (const file of globSync('src/**/*.css', { cwd: root })) {
  postcss.parse(read(file)).walkDecls('content', (d) => {
    const text = d.value.match(/^(['"])(.*?)\1/)?.[2]
    if (!text) return
    const code = text.match(/^\\([0-9a-f]{4,6})$/)?.[1]
    needed.push({ file, by: 'character', code: code ?? text, name: nameOf.get(code)?.join(' ') ?? '(not Tabler)', where: d.parent.selector })
  })
}
for (const file of globSync('src/**/*.ts', { cwd: root })) {
  const source = read(file)
  if (file === 'src/icons.ts' || !/createElement\('insufferable-icon'\)|<insufferable-icon[^>]*name=.*`/.test(source.replace(/^\s*(\*|\/\/).*$/gm, ''))) continue
  for (const [, name] of source.matchAll(/'([a-z0-9-]+)'/g)) if ([...nameOf.values()].flat().includes(name) && /^(chevron|arrow|selector|x$|check)/.test(name)) needed.push({ file, by: 'name', name })
}
const KIT = [...new Set(needed.map((n) => n.name))].sort()

// A copy of the package with patched scripts: (a) add the marks, (c) only warn, and scale to the drawing's grid.
function patched(kind) {
  const pkg = join(tmp, `pkg-${kind}`)
  mkdirSync(pkg)
  for (const entry of ['node_modules', 'dist', 'src', 'tokens', 'icons', 'package.json']) symlinkSync(join(root, entry), join(pkg, entry))
  cpSync(join(root, 'scripts'), join(pkg, 'scripts'), { recursive: true })
  const file = join(pkg, 'scripts/build.mjs')
  const swap = (from, to) => {
    const text = readFileSync(file, 'utf8')
    if (!text.includes(from)) throw new Error(`patch misses: ${from}`)
    writeFileSync(file, text.replace(from, to))
  }
  const kit = JSON.stringify(KIT)
  if (kind === 'add') {
    swap('const characters = iconCharacters(names, dirs);', `const characters = iconCharacters(names && [...new Set([...names, ...${kit}])], dirs);`)
    swap('JSON.stringify(names)};\\n`, \'utf8\');\n  writeFileSync', `JSON.stringify([...new Set([...names, ...${kit}])])};\\n\`, 'utf8');\n  writeFileSync`)
  }
  if (kind === 'warn') swap('const characters = iconCharacters(names, dirs);', `const characters = iconCharacters(names, dirs);\n  for (const mark of ${kit}) if (names && !names.includes(mark)) console.warn(\`missing kit mark: \${mark}\`);`)
  return import(join(pkg, 'scripts/config.mjs'))
}

async function app(label, icons, build = buildApp, own = {}, outDir = 'out') {
  const dir = join(tmp, label)
  mkdirSync(join(dir, 'icons'), { recursive: true })
  for (const [name, svg] of Object.entries(own)) writeFileSync(join(dir, 'icons', `${name}.svg`), svg)
  writeFileSync(join(dir, 'insufferable.config.json'), JSON.stringify({ icons, out: outDir }))
  const said = []
  const { warn, log } = console
  console.warn = console.log = (m) => said.push(String(m))
  try { said.push(await build(join(dir, 'insufferable.config.json'))) } finally { Object.assign(console, { warn, log }) }
  const out = join(dir, outDir)
  const ttf = readFileSync(join(out, 'fonts/insufferable-icons.ttf'))
  const font = opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength))
  const has = (name) => font.charToGlyphIndex(String.fromCodePoint(parseInt(iconCharacters([name])[0].code, 16))) > 0
  return { out, font, said, missing: KIT.filter((n) => !has(n)), woff2: readFileSync(join(out, 'fonts/insufferable-icons.woff2')).length, css: readFileSync(join(out, 'insufferable.css')).length, js: readFileSync(join(out, 'icons.js'), 'utf8') }
}

const PAGE = `<!doctype html><html lang="en"><meta charset="utf-8"><title>marks</title><link rel="stylesheet" href="insufferable.css">
<style>body{display:grid;grid-template-columns:repeat(2,1fr);gap:2rem;align-items:start;padding:1rem}</style>
<insufferable-table><table aria-label="t"><thead><tr><th aria-sort="ascending"><button>Up</button></th><th aria-sort="descending"><button>Down</button></th><th aria-sort="none"><button>Unsorted</button></th></tr></thead></table></insufferable-table>
<insufferable-tree aria-label="tree"><ul><li aria-expanded="false"><span>Closed node</span><ul><li><span>Child</span></li></ul></li></ul></insufferable-tree>
<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a href="#">Home</a></li><li><span aria-current="page">Page</span></li></ol></nav>
<insufferable-calendar value="2026-12-27" previous="Previous" next="Next"></insufferable-calendar>
<script type="module" src="components/calendar.js"></script><script type="module" src="components/icon.js"></script><script type="module" src="components/tree.js"></script>`

await probe('icons an app names', async ({ page, base, see, expect }) => {
  console.log('\n-- 1. needed by the kit'); for (const n of needed) see(n.name, [n.file, n.by, n.code, n.where].filter(Boolean).join(' | '))
  see('kit marks', KIT)

  console.log('\n-- 2. an app that names only check')
  const bad = await app('bad', ['check'])
  const good = await app('good', ['check', ...KIT])
  expect('marks absent from the font', bad.missing, KIT)
  expect('control: none absent when listed', good.missing, [])
  see('everything the build said', bad.said)
  // The breadcrumb's own markup, as its page writes it.
  const crumb = read('src/components/breadcrumb.md').match(/```html\n([\s\S]*?)```/)[1]
  const html = PAGE.replace(/<nav aria-label="Breadcrumb">.*<\/nav>/, crumb)
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }
  let folder
  await page.route(`${base}/app/**`, (route) => {
    const path = new URL(route.request().url()).pathname.slice(5)
    const body = path === 'index.html' ? html : readFileSync(join(folder, path))
    route.fulfill({ body, contentType: types[extname(path)] })
  })
  const warned = []
  page.on('console', (m) => warned.push(m.text()))
  for (const [label, built] of [['only-check', bad], ['kit-list', good]]) {
    folder = built.out; warned.length = 0
    await page.goto(`${base}/app/index.html`)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500)
    await page.screenshot({ path: fileURLToPath(new URL(`../notes/elements/icon-build-${label}.png`, import.meta.url)), clip: { x: 0, y: 0, width: 1000, height: 340 } })
    see(`${label}: console`, warned)
  }

  console.log('\n-- 3. repairs')
  const add = (await patched('add')).buildApp
  const added = await app('added', ['check'], add)
  expect('(a) marks absent', added.missing, [])
  see('(a) woff2 bytes, only check / plus marks / growth', [bad.woff2, added.woff2, added.woff2 - bad.woff2])
  see('(a) css bytes growth', added.css - bad.css)
  see('(a) icons.js', added.js.split('\n')[1])
  const shipped = await app('shipped-list', iconCharacters().map((c) => c.name))
  see('woff2 bytes of the shipped 28', shipped.woff2)
  const warnOnly = await app('warned', ['check'], (await patched('warn')).buildApp)
  expect('(c) one warning a mark', warnOnly.said.filter((s) => s.startsWith('missing')).length, KIT.length)

  // (b) the sheets' characters can be read from what buildCss holds before it draws the font.
  const sheets = globSync('src/components/*.css', { cwd: root }).map(read).join('\n')
  const scanned = [...new Set([...sheets.matchAll(/content:\s*'\\([0-9a-f]{4,6})'/g)].map(([, c]) => nameOf.get(c).join(' ')))].sort()
  see('(b) found by scanning CSS', scanned)
  see('(b) left out, so still needing a hand list', KIT.filter((n) => !scanned.includes(n)))

  const mine = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16v16h-16z"/></svg>'
  const box = (font, code) => { const b = font.charToGlyph(String.fromCodePoint(code)).getPath(0, 0, 1000).getBoundingBox(); return [b.x1, -b.y2, b.x2, -b.y1].map(Math.round) }
  const listed = await app('own-listed', ['check', 'arrow-up'], buildApp, { 'arrow-up': mine }, '.')
  const unlisted = await app('own-unlisted', ['check'], add, { 'arrow-up': mine }, '.')
  see('own arrow-up.svg, listed: box at U+EA25', box(listed.font, 0xea25))
  see('own arrow-up.svg, not listed, (a): box at U+EA25', box(unlisted.font, 0xea25))
  see('Tabler arrow-up box', box(added.font, 0xea25))
  const ignored = await app('own-out-arrow', ['check', 'arrow-up'], buildApp, { 'arrow-up': mine })
  see('same file, config with out: "out": box at U+EA25', box(ignored.font, 0xea25))
  see('an own name with out: "out"', await app('own-out-mark', ['quince-mark'], buildApp, { 'quince-mark': mine }).then(() => 'built', (e) => e.message.replaceAll(tmp, '')))
  see('the same with out: "."', await app('own-dot-mark', ['quince-mark'], buildApp, { 'quince-mark': mine }, '.').then(() => 'built', (e) => e.message))
  expect('an app file of a Tabler name keeps Tabler\'s character', iconCharacters(['arrow-up'], [join(tmp, 'own-listed/icons')])[0].code, 'ea25')
  const dirs = [join(tmp, 'order')]; mkdirSync(dirs[0])
  for (const n of ['aa-mark', 'bb-mark']) writeFileSync(join(dirs[0], `${n}.svg`), mine)
  const codes = (list) => Object.fromEntries(iconCharacters(list, dirs).filter((c) => c.name.endsWith('mark')).map((c) => [c.name, c.code]))
  see('private characters, marks appended', codes(['aa-mark', 'bb-mark', ...KIT]))
  see('private characters, app reorders its own two', codes(['bb-mark', 'aa-mark']))

  console.log('\n-- 4. off the grid (glyph box in font units: x1 y1 x2 y2, y up; the em is 0..1000 by -100..900)')
  const svg = (attrs, body) => `<svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${body}</svg>`
  const stroked = 'fill="none" stroke="currentColor" stroke-width="2"'
  const cases = {
    'control-24-stroke': svg(`viewBox="0 0 24 24" ${stroked}`, '<circle cx="12" cy="12" r="9"/>'),
    'grid-512-filled': svg('viewBox="0 0 512 512"', '<circle cx="256" cy="256" r="192"/>'),
    'grid-1024-filled': svg('viewBox="0 0 1024 1024"', '<circle cx="512" cy="512" r="384"/>'),
    'grid-2048-filled': svg('viewBox="0 0 2048 2048"', '<circle cx="1024" cy="1024" r="768"/>'),
    'grid-24-filled': svg('viewBox="0 0 24 24"', '<circle cx="12" cy="12" r="9"/>'),
    'no-viewbox-512': svg('width="512" height="512"', '<circle cx="256" cy="256" r="192"/>'),
    'centred-origin': svg(`viewBox="-12 -12 24 24" ${stroked}`, '<circle cx="0" cy="0" r="9"/>'),
    'viewbox-24-drawn-past-it': svg(`viewBox="0 0 24 24" ${stroked}`, '<circle cx="24" cy="24" r="20"/>'),
    'viewbox-48-small-inside': svg(`viewBox="0 0 48 48" ${stroked}`, '<circle cx="12" cy="12" r="9"/>'),
    'stroked-but-no-fill-none': svg('viewBox="0 0 24 24" stroke="currentColor"', '<circle cx="12" cy="12" r="9"/>'),
  }
  const off = join(tmp, 'off'); mkdirSync(off)
  for (const [name, text] of Object.entries(cases)) {
    writeFileSync(join(off, `${name}.svg`), text)
    const said = []; const { warn } = console; console.warn = (m) => said.push(m)
    let result
    try {
      const { ttf } = buildIconFont([{ name, code: 0xf0000 }], 1.5, [off], 'x-icons')
      const font = opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength))
      const memory = iconFont([{ name, code: 0xf0000 }], 1.5, [off], 'x-icons')
      result = { written: box(font, 0xf0000), asked: box(memory, 0xf0000), holes: font.charToGlyph('\u{f0000}').path.commands.filter((c) => c.type === 'M').length }
    } catch (error) { result = { error: error.message } } finally { console.warn = warn }
    see(name, { ...result, said })
  }

  // Scaling instead of refusing: the viewBox maps onto the grid, and the weight is written in the drawing's units.
  const { outlineSvg } = await import(join(dirname(require.resolve('unstroke')), 'index.js'))
  const scaled = (text) => {
    const [x, y, w, h] = text.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
    const side = Math.max(w, h)
    const d = [...outlineSvg(text, { strokeWidth: 1.5 * side / 24 }).matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(([, p]) => p).join(' ')
    const b = opentype.Path.fromSVG(d, { scale: 1000 / side, x: -x * 1000 / side, y: 900 + y * 1000 / side, flipY: true, flipYBase: 0 }).getBoundingBox()
    return [b.x1, b.y1, b.x2, b.y2].map(Math.round)
  }
  for (const name of ['control-24-stroke', 'grid-512-filled', 'centred-origin']) see(`scaled ${name}`, scaled(cases[name]))

  // What a box test must allow: Tabler's own outlines, all of them.
  const tabler = dirname(require.resolve('@tabler/icons/outline/check.svg'))
  const extreme = [1e9, 1e9, -1e9, -1e9]; let outside = 0; let off24 = 0; const files = globSync('*.svg', { cwd: tabler })
  for (const f of files) {
    const text = readFileSync(join(tabler, f), 'utf8')
    if (!text.includes('viewBox="0 0 24 24"')) off24++
    const d = [...outlineSvg(text, { strokeWidth: 1.5 }).matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(([, p]) => p).join(' ')
    if (!d) continue
    const b = opentype.Path.fromSVG(d, { scale: 1000 / 24, flipY: true, flipYBase: 0, y: 900 }).getBoundingBox()
    extreme[0] = Math.min(extreme[0], b.x1); extreme[1] = Math.min(extreme[1], b.y1); extreme[2] = Math.max(extreme[2], b.x2); extreme[3] = Math.max(extreme[3], b.y2)
    if (b.x1 < 0 || b.x2 > 1000 || b.y1 < -100 || b.y2 > 900) outside++
  }
  see('Tabler outlines: count, not on viewBox 24, past the em, extreme box', [files.length, off24, outside, extreme.map(Math.round)])
  console.log(`\ntmp: ${tmp}`)
}, { engines: ['chromium'], viewport: { width: 1000, height: 340 } })
