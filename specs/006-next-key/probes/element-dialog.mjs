// The dialog's stuck header and footer against the room they leave: the shipped sheet, and four cures.
// node element-dialog.mjs [sizes|same|words|focus|input|drawn ...]
// The shipped sheet is the case that comes out the other way: at 320 by 256 it must hide the paragraphs.
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const want = (name) => only.length === 0 || only.includes(name)

const unstick = `dialog > header, dialog > footer, dialog > form > footer { position: static; }
  dialog, dialog.drawer { scroll-padding-block: 0; }`
const cures = {
  shipped: '',
  // media, keeping one padding of scroll room so that a half-shown field is still brought in.
  mediapad: `@media (max-height: 30rem) { ${unstick.replace('scroll-padding-block: 0', 'scroll-padding-block: var(--ins-dialog-padding)')} }`,
  // A second, separate fault: one long word widens the dialog's only column, and every paragraph with it.
  word: `dialog > header > :is(h1, h2, h3, h4) { min-inline-size: 0; overflow-wrap: anywhere; }`,
  // For the wrapped footer in a tall, narrow window: scroll room for three rows of buttons.
  room: `dialog, dialog.drawer { scroll-padding-block-end: 10rem; }`,
  // mediapad, and above that height the room for a footer of three rows.
  both: `@media (max-height: 30rem) { ${unstick.replace('scroll-padding-block: 0', 'scroll-padding-block: var(--ins-dialog-padding)')} }
  @media (min-height: 30.0625rem) { dialog, dialog.drawer { scroll-padding-block-end: 10rem; } }`,
  // Only the close button sticks. The header must give up its box, or the button cannot leave it.
  close: `@media (max-height: 30rem) { ${unstick}
    dialog[open] { display: block; }
    dialog > header { display: contents; }
    dialog > header > button { float: inline-end; position: sticky; inset-block-start: 0; z-index: 2; }
    dialog > :not(header), dialog > form > * { margin-block-start: 0.75rem; } }`,
  // The header scrolls, the footer stays, at every height.
  footer: `dialog > header { position: static; }
  dialog, dialog.drawer { scroll-padding-block-start: 0; }`,
  // The nearest CSS has to "as tall as the header is": a ceiling on it, past which the title scrolls inside.
  cap: `dialog > header { max-block-size: 30dvh; overflow-y: auto; align-items: start; }
  dialog > footer, dialog > form > footer { max-block-size: 30dvh; overflow-y: auto; }`,
}

// The two rules that would be proposed together.
cures.all = cures.both + cures.word

const words = 'What should become of the quinces that fell from the old tree before they ripened'.split(' ')
const titles = { one: 'Edit', fifteen: words.slice(0, 15).join(' '), german: 'Grundstücksverkehrsgenehmigungszuständigkeit' }
const windows = [[1280, 800], [390, 700], [700, 320], [320, 256]]
const kinds = { default: '', small: 'small', drawer: 'drawer' }
const text = [
  'Gather them, wipe off the down, and leave them on a cool shelf, apart.',
  'A quince that fell early ripens off the tree; it only wants time.',
  'Do not stack them: a bruise spreads from one to the next.',
  'When they turn gold and the down rubs off, they are ready.',
  'Keep the peels and cores: they set the paste.',
  'It keeps for a year in a cool, dark place.',
]
const paragraphs = text.map((t) => `<p>${t}</p>`).join('')
const fields = [1, 2, 3, 4, 5, 6].map((n) => `<label>Field ${n} <input name="f${n}"></label>`).join('')
const short = '<button value="done" class="solid">Done</button>'
const long = '<button value="a" class="plain">Keep the draft for later</button><button value="b" class="plain">Throw the whole draft away</button><button value="c" class="solid">Save the recipe and close</button>'

function html({ cure = 'shipped', kind = 'default', title = 'Edit', form = true, body = paragraphs, actions = short }) {
  const footer = `<footer>${actions}</footer>`
  return `<style>${cures[cure]}</style><dialog class="${kinds[kind]}" aria-labelledby="t">
  <header><h2 id="t">${title}</h2><button class="plain" aria-label="Close" commandfor="d" command="close"><insufferable-icon name="x"></insufferable-icon></button></header>
  ${body}${form ? `<form method="dialog">${footer}</form>` : footer}</dialog>
  <script type="module" src="/dist/components/icon.js"></script>`
}

async function open(t, size, options) {
  await t.page.setViewportSize({ width: size[0], height: size[1] })
  await t.blank(html(options))
  await t.page.waitForFunction(() => customElements.get('insufferable-icon'))
  await t.page.evaluate(async () => {
    const d = document.querySelector('dialog')
    d.showModal()
    d.getBoundingClientRect()
    await document.fonts.ready
  })
}

// In the page: the heights, and whether some scroll position shows each paragraph or field whole.
function measure() {
  const d = document.querySelector('dialog'), head = d.querySelector('header'), foot = d.querySelector('footer')
  const stuck = (e) => getComputedStyle(e).position === 'sticky' ? e.offsetHeight : 0
  const items = [...d.querySelectorAll('p, input')]
  const seen = new Set()
  const max = d.scrollHeight - d.clientHeight
  for (let s = 0; ; s = Math.min(s + 4, max)) {
    d.scrollTop = s
    const box = d.getBoundingClientRect()
    for (const e of items) {
      const r = e.getBoundingClientRect()
      if (r.top < box.top || r.bottom > Math.min(box.bottom, innerHeight)) continue
      const x = r.left + r.width / 2
      // the left and right ends as well: a floating button covers a corner, not the middle
      if ([[x, r.top + 2], [x, r.bottom - 2], [r.left + 3, r.top + 2], [r.right - 3, r.top + 2]].every(([px, py]) => document.elementFromPoint(px, py) === e)) seen.add(e)
    }
    if (s >= max) break
  }
  d.scrollTop = 0
  const box = d.getBoundingClientRect()
  const close = head.querySelector('button')
  const at = (e) => { const r = e.getBoundingClientRect(); return r.top >= box.top - 1 && r.bottom <= box.bottom + 1 }
  const closeTop = at(close)
  d.scrollTop = max
  const closeEnd = at(close)
  d.scrollTop = 0
  return { box: d.clientHeight, head: head.offsetHeight, stuck: stuck(head) + stuck(foot), foot: foot.offsetHeight,
    between: d.clientHeight - stuck(head) - stuck(foot), unseen: items.length - seen.size, scroll: max,
    sideways: d.scrollWidth - d.clientWidth, closeTop, closeEnd }
}

const row = (m) => `box ${m.box} head ${m.head} foot ${m.foot} stuck ${m.stuck} between ${m.between} unseen ${m.unseen} scroll ${m.scroll} sideways ${m.sideways} close ${+m.closeTop}${+m.closeEnd}`

if (want('sizes')) {
  await probe('sizes', async (t) => {
    const unseen = {}
    for (const cure of ['shipped', 'mediapad', 'word', 'close', 'footer', 'cap']) {
      for (const size of windows) for (const kind of Object.keys(kinds)) for (const title of Object.keys(titles)) {
        let last = ''
        for (const form of [false, true]) {
          await open(t, size, { cure, kind, title: titles[title], form })
          const m = await t.page.evaluate(measure)
          const line = row(m)
          const name = `${cure} ${size.join('x')} ${kind} ${title}`
          if (line !== last) t.see(`${name}${form ? ' form' : ''}`, line)
          else if (form) t.see(`${name} form`, 'as bare')
          last = line
          unseen[`${cure} ${size.join('x')}`] = Math.max(unseen[`${cure} ${size.join('x')}`] ?? 0, m.unseen)
        }
      }
    }
    t.see('most paragraphs never seen whole, by cure and window', unseen)
    t.expect('shipped hides paragraphs at 320x256', unseen['shipped 320x256'] > 0, true)
    // the long word is its own fault: the height rule is judged without it
    for (const kind of Object.keys(kinds)) {
      await open(t, windows[3], { cure: 'mediapad', kind, title: titles.fifteen })
      t.expect(`mediapad shows all at 320x256, ${kind}`, (await t.page.evaluate(measure)).unseen, 0)
      await open(t, windows[0], { cure: 'word', kind, title: titles.german })
      t.expect(`the long word rule shows all, ${kind}`, (await t.page.evaluate(measure)).unseen, 0)
    }
  }, { reducedMotion: 'reduce' })
}

// At 1280 by 800 the height rule must change nothing: same measures, same picture.
if (want('same')) {
  await probe('same at 1280x800', async (t) => {
    const differ = []
    for (const kind of Object.keys(kinds)) for (const title of Object.keys(titles)) for (const form of [false, true]) {
      const got = []
      for (const cure of ['shipped', 'mediapad']) {
        await open(t, windows[0], { cure, kind, title: titles[title], form })
        got.push(row(await t.page.evaluate(measure)) + (await t.page.screenshot()).toString('base64'))
      }
      if (got[0] !== got[1]) differ.push(`${kind} ${title} ${form}`)
    }
    t.expect('cases that differ with the height rule', differ, [])
    for (const kind of Object.keys(kinds)) for (const [name, title] of Object.entries(titles)) {
      await open(t, windows[3], { cure: 'all', kind, title, body: paragraphs + fields })
      t.expect(`320x256, both rules, ${kind} ${name}: paragraphs and fields never seen whole`, (await t.page.evaluate(measure)).unseen, 0)
    }
  }, { reducedMotion: 'reduce' })
}

// The number of title words at which something can no longer be seen whole.
if (want('words')) {
  await probe('words', async (t) => {
    for (const cure of ['shipped', 'mediapad']) for (const size of windows.slice(1)) for (const kind of Object.keys(kinds)) {
      let found = 'none up to 40', header = 0
      for (let n = 1; n <= 40; n++) {
        await open(t, size, { cure, kind, title: Array.from({ length: n }, (_, i) => words[i % words.length]).join(' ') })
        const m = await t.page.evaluate(measure)
        if (m.unseen) { found = `${n} words, head ${m.head} foot ${m.foot} box ${m.box} unseen ${m.unseen}`; break }
        header = m.head
      }
      t.see(`${cure} ${size.join('x')} ${kind} breaks at`, found)
    }
    for (const width of [320, 390]) for (const [label, actions] of [['one', short], ['three', long]]) {
      let from = 'none up to 900'
      for (let height = 256; height <= 900; height += 8) {
        await open(t, [width, height], { title: titles.fifteen, actions })
        if (!(await t.page.evaluate(measure)).unseen) { from = height; break }
      }
      t.see(`shipped, 15 words, ${width} wide, ${label}: all seen from height`, from)
    }
  }, { reducedMotion: 'reduce' })
}

// Tab through six fields, both ways. A field is covered if a point of it is not the field: `under` says
// how many px the footer or header lies over it, `cut` how many are past the dialog's edge.
function focused() {
  const e = document.activeElement
  if (e.localName !== 'input') return null
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
  const hit = (px, py) => document.elementFromPoint(px, py) === e
  const bad = [[x, y], [x, r.top + 1], [x, r.bottom - 1], [r.left + 3, y], [r.right - 3, y]].filter(([px, py]) => !hit(px, py)).length
  const d = e.closest('dialog')
  const box = d.getBoundingClientRect()
  const stuck = (q) => { const f = d.querySelector(q); return getComputedStyle(f).position === 'sticky' ? f.getBoundingClientRect() : null }
  const h = stuck('header'), f = stuck('footer')
  const under = Math.round(Math.max(0, (h?.bottom ?? -1e4) - r.top, r.bottom - (f?.top ?? 1e4)))
  const cut = Math.round(Math.max(0, box.top + d.clientTop - r.top, r.bottom - (box.top + d.clientTop + d.clientHeight)))
  return { name: e.name, bad, under, cut }
}

if (want('focus')) {
  await probe('focus', async (t) => {
    const total = {}
    const tabs = [...windows.map((size) => [size, 6]), [[320, 640], 12]]
    for (const cure of (process.env.CURES?.split(',') ?? ['shipped', 'media', 'mediapad', 'room', 'footer', 'close', 'cap'])) for (const [size, n] of tabs) for (const kind of ['default', 'drawer']) for (const [label, actions] of [['one', short], ['three', long]]) {
      const body = Array.from({ length: n }, (_, i) => `<label>Field ${i + 1} <input name="f${i + 1}"></label>`).join('')
      await open(t, size, { cure, kind, body, actions })
      const out = []
      let covered = 0
      for (const [dir, key] of [['fwd', 'Tab'], ['back', 'Shift+Tab']]) {
        if (dir === 'fwd') await t.page.focus('dialog header button')
        else await t.page.evaluate(() => { const d = document.querySelector('dialog'); d.querySelector('footer button').focus(); d.scrollTop = d.scrollHeight })
        let count = 0
        for (let i = 0; i < n + 4 && count < n; i++) {
          await t.page.keyboard.press(key)
          await t.page.waitForTimeout(t.engine === 'webkit' ? 120 : 30)
          const f = await t.page.evaluate(focused)
          if (!f) continue
          count++
          if (f.bad) { covered++; out.push(`${dir} ${f.name} under ${f.under} cut ${f.cut}`) }
        }
        if (count !== n) out.push(`${dir} reached ${count}`)
      }
      const m = await t.page.evaluate(() => { const d = document.querySelector('dialog'); return [d.querySelector('footer').offsetHeight, getComputedStyle(d).scrollPaddingBottom] })
      const name = `${cure} ${size.join('x')} ${kind} ${label}`
      t.see(name, `foot ${m[0]} scroll-padding ${m[1]} covered ${covered} | ${out.join(', ')}`)
      total[name] = covered
    }
    if (total['shipped 390x700 default one'] === undefined) return
    t.expect('one-line footer covers nothing at 390x700 (control)', total['shipped 390x700 default one'], 0)
    t.expect('the wrapped footer covers fields at 320x640', total['shipped 320x640 default three'] > 0, true)
  }, { reducedMotion: 'reduce' })
}

// Wheel and keys as the person has them: the paragraphs seen whole at any position the input stops at.
if (want('input')) {
  await probe('wheel and keys', async (t) => {
    for (const cure of ['shipped', 'media']) for (const size of [windows[3], windows[1]]) for (const kind of ['default', 'drawer']) {
      for (const way of ['wheel', 'ArrowDown', 'PageDown', 'Space']) {
        await open(t, size, { cure, kind, title: titles.fifteen })
        const seen = new Set()
        const look = () => t.page.evaluate(() => [...document.querySelectorAll('dialog p')].flatMap((p, i) => {
          const r = p.getBoundingClientRect(), x = r.left + r.width / 2
          return document.elementFromPoint(x, r.top + 2) === p && document.elementFromPoint(x, r.bottom - 2) === p ? [i] : []
        }))
        // Space presses a focused button, so the keys start from the dialog's title.
        if (way !== 'wheel') await t.page.evaluate(() => { const h = document.querySelector('h2'); h.tabIndex = -1; h.focus() })
        await t.page.mouse.move(size[0] - (kind === 'drawer' ? 40 : size[0] / 2), size[1] / 2)
        let at = 0, still = 0
        for (let i = 0; i < 80; i++) {
          for (const n of await look()) seen.add(n)
          if (way === 'wheel') await t.page.mouse.wheel(0, 20)
          else await t.page.keyboard.press(way)
          await t.page.waitForTimeout(150)
          const now = await t.page.evaluate(() => document.querySelector('dialog').scrollTop)
          still = now === at ? still + 1 : 0
          if (still > 4) break
          at = now
        }
        await t.page.waitForTimeout(400)
        for (const n of await look()) seen.add(n)
        const end = await t.page.evaluate(() => { const d = document.querySelector('dialog'); return `${Math.round(d.scrollTop)}/${d.scrollHeight - d.clientHeight}` })
        t.see(`${cure} ${size.join('x')} ${kind} ${way}`, `seen ${seen.size}/6, scrolled ${end}`)
      }
    }
  }, { reducedMotion: 'reduce' })
}

// Pictures, when SHOTS names a folder.
if (want('drawn') && process.env.SHOTS) {
  await probe('drawn', async (t) => {
    for (const cure of Object.keys(cures)) for (const kind of ['default', 'drawer']) for (const size of [windows[3], windows[1]]) {
      await open(t, size, { cure, kind, title: titles.fifteen, body: fields })
      await t.page.screenshot({ path: `${process.env.SHOTS}/${cure}-${kind}-${size[0]}-top.png` })
      await t.page.focus('input[name=f4]')
      await t.page.screenshot({ path: `${process.env.SHOTS}/${cure}-${kind}-${size[0]}-f4.png` })
    }
  }, { reducedMotion: 'reduce', engines: ['chromium'] })
}
