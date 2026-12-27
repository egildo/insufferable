// Jumps and returns: footnotes, a popover note, skip links, deep links under a sticky bar, :target.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const specimen = readFileSync(new URL('reading-travel-and-return.html', import.meta.url), 'utf8')
const bar = '<header class="bar">Bar</header>'
const barCss = '<style>.bar{position:sticky;top:0;height:60px;background:Canvas;z-index:1;margin:0}body{margin:0}</style>'

await probe('travel and return', async ({ page, base, engine, blank, see, expect }) => {
  const TAB = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const SHIFT = engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'
  const wait = () => page.waitForTimeout(250)
  const key = async (k) => { await page.keyboard.press(k); await wait() }
  const state = (mark) => page.evaluate((mark) => {
    const a = document.activeElement
    const name = a === document.body ? 'body' : `${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ' "' + a.textContent.trim().slice(0, 25) + '"'}`
    const m = mark && document.getElementById(mark)
    return `y=${Math.round(scrollY)} focus=${name}${a !== document.body && a.matches(':focus-visible') ? ' (ring)' : ''} target=${document.querySelector(':target')?.id ?? '-'}${m ? ` ${mark}.top=${Math.round(m.getBoundingClientRect().top)}` : ''}`
  }, mark)
  const load = async (html = specimen, hash = '') => {
    await page.goto('about:blank')
    await blank(html, { css: false })
    if (hash) { await page.goto('about:blank'); await page.goto(`${base}/blank.html${hash}`) }
    await page.evaluate(() => document.fonts.ready); await wait()
  }
  const at = async (id) => { await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }) }, id); await wait() }
  const tabTo = async (id) => { for (let i = 1; i <= 8; i++) { await key(TAB); if (await page.evaluate((id) => document.activeElement.id === id, id)) return i } return 'not reached' }

  console.log(' -- footnote, return by the link back')
  await load(); await at('r1'); see('before', await state('r1'))
  await key('Enter'); see('after Enter on mark', await state('r1'))
  see('next Tab', (await key(TAB), await state()))
  see('Tabs to back1 (counting the one above)', 1 + await tabTo('back1'))
  await key('Enter'); see('after the link back', await state('r1'))
  await key(TAB); see('next Tab', await state('r1'))

  console.log(' -- footnote, return by Back at once')
  await load(); await at('r1'); await key('Enter'); await page.goBack(); await wait(); see('after Back', await state('r1'))
  await key(TAB); see('next Tab', await state('r1'))

  console.log(' -- footnote, Tab into the note first, then Back')
  await load(); await at('r1'); await key('Enter'); await key(TAB); see('in the note', await state())
  await page.goBack(); await wait(); see('after Back', await state('r1'))
  await key(TAB); see('next Tab', await state('r1'))

  console.log(' -- note cited twice, from the second mark')
  await load(); await at('r2b'); see('before', await state('r2b'))
  await key('Enter'); await key(TAB); see('next Tab in the note (the only link back, if there were one)', await state())
  await key('Enter'); see('after first-mention link back', await state('r2b'))
  await load(); await at('r2b'); await key('Enter'); await page.goBack(); await wait(); see('Back instead', await state('r2b'))

  console.log(' -- link to an id that does not exist (must fail)')
  await load(); await key(TAB); await key(TAB); await key(TAB); see('before', await state())
  await key('Enter'); see('after Enter', await state()); see('hash', await page.evaluate(() => location.hash))
  expect('nothing focused elsewhere', await page.evaluate(() => document.activeElement.id), 'skip-nowhere')
  await key(TAB); see('next Tab', await state())

  console.log(' -- skip links')
  for (const [ti, html] of [['no tabindex', specimen], ['tabindex=-1', specimen.replace('<main id="main">', '<main id="main" tabindex="-1">').replace('<div id="results">', '<div id="results" tabindex="-1">')]]) {
    for (const [link, n] of [['skip-main', 1], ['skip-results', 2]]) {
      await load(html); for (let i = 0; i < n; i++) await key(TAB)
      await key('Enter'); see(`${ti}, ${link}, after Enter`, await state())
      if (ti !== 'no tabindex') see('outline on target', await page.evaluate(() => { const s = getComputedStyle(document.querySelector(':target')); return `${s.outlineStyle} ${s.outlineWidth}` }))
      await key(TAB); see('next Tab', await state())
    }
  }
  console.log(' -- control: the same target, no jump (must give a different next Tab)')
  await load(); await key(TAB); await key(TAB); await key(TAB); await key(TAB); see('fourth Tab without a jump', await state())

  console.log(' -- popover note')
  await load(); await at('pnb'); see('before', await state('pnb'))
  await key('Enter'); see('open', await state('pnb')); see('popover open', await page.evaluate(() => pn.matches(':popover-open')))
  await key(TAB); see('next Tab', await state())
  await key('Escape'); see('after Escape', await state('pnb'))
  await key('Enter'); await key(TAB); await key('Enter'); see('follow the link inside the note', await state()); see('popover still open', await page.evaluate(() => pn.matches(':popover-open')))
  await page.goBack(); await wait(); see('Back', await state('pnb')); see('popover open after Back', await page.evaluate(() => pn.matches(':popover-open')))
  await load(); await page.emulateMedia({ media: 'print' })
  see('print: popover note display', await page.evaluate(() => getComputedStyle(pn).display))
  see('print: endnote display', await page.evaluate(() => getComputedStyle(fn1).display))
  await page.emulateMedia({ media: 'screen' })
  await blank('<p id="p">Word <button popovertarget="n">1</button><div popover id="n">Note</div> rest of the sentence.</p>')
  see('a div popover written inside a p', await page.evaluate(() => `p holds "${document.getElementById('p').textContent.trim()}"; after it comes <${n.tagName.toLowerCase()}> and then "${n.nextSibling.textContent.trim()}"`))

  console.log(' -- deep link from cold under a 60px sticky bar')
  for (const [label, css] of [['nothing', ''], ['html{scroll-padding-top:60px}', '<style>html{scroll-padding-top:60px}</style>'], ['h2{scroll-margin-top:60px}', '<style>h2{scroll-margin-top:60px}</style>']]) {
    await load(barCss + css + bar + specimen, '#s4')
    see(`${label}: cold #s4`, await page.evaluate(() => `heading top=${Math.round(s4.getBoundingClientRect().top)} bottom=${Math.round(s4.getBoundingClientRect().bottom)} y=${Math.round(scrollY)}`))
    await key(TAB); see('next Tab', await state())
    await at('r1'); await key('Enter'); await tabTo('back1'); await key('Enter'); see('footnote round trip, mark top', await state('r1'))
    // Shift+Tab onto a link that sits above the fold, under the bar
    await page.evaluate(() => { const a = document.getElementById('r2b'); document.getElementById('after-r1'); scrollTo(0, scrollY + a.getBoundingClientRect().top - 20); a.blur(); a.focus({ preventScroll: true }) })
    await key(SHIFT); see('Shift+Tab to a link under the bar', await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return `${document.activeElement.id} top=${Math.round(r.top)} bottom=${Math.round(r.bottom)}` }))
  }

  console.log(' -- inside a shell pane')
  const sections = specimen.slice(specimen.indexOf('<section>'), specimen.indexOf('<section role'))
  const shell = (css, head) => `<link rel="stylesheet" href="/dist/insufferable.css"><style>html,body{height:100%;margin:0}insufferable-shell{height:100%}${css}</style><insufferable-shell><main class="pane"><header style="${head}"><h1>Doc</h1></header>${sections}</main></insufferable-shell>`
  const sticky = 'position:sticky;top:0;height:60px;box-sizing:border-box;background:Canvas'
  for (const [label, css, head] of [['kit pane head as shipped', '', ''], ['app makes head sticky 60px', '', sticky], ['+ html{scroll-padding-top:60px}', 'html{scroll-padding-top:60px}', sticky], ['+ main.pane{scroll-padding-top:60px}', 'main.pane{scroll-padding-top:60px}', sticky]]) {
    await load(shell(css, head), '#s4')
    see(`${label}: cold #s4`, await page.evaluate(() => { const p = document.querySelector('main.pane'), h = p.querySelector('header').getBoundingClientRect(), t = s4.getBoundingClientRect(); return `heading ${Math.round(t.top)}-${Math.round(t.bottom)}, head ${Math.round(h.top)}-${Math.round(h.bottom)}, pane.scrollTop=${Math.round(p.scrollTop)}, window y=${scrollY}` }))
    await key(TAB); see('next Tab', await state())
  }
  console.log(' -- Back inside the pane')
  await load(shell('', ''), ''); await at('r2a'); const top = () => page.evaluate(() => Math.round(document.querySelector('main.pane').scrollTop))
  see('pane.scrollTop before', await top()); await key('Enter'); see('after Enter (mark to an endnote not in the pane: no-op)', await top())
  await page.evaluate(() => { const a = document.getElementById('r2a'); a.href = '#s6'; a.focus() }); await key('Enter'); see('after jump to #s6', await top())
  await page.goBack(); await wait(); see('after Back', `${await top()} ${await state('r2a')}`)

  console.log(' -- :target')
  await load(specimen, '#s4')
  const look = () => page.evaluate(() => { const g = (e) => { const s = getComputedStyle(e); return [s.color, s.backgroundColor, s.outlineStyle, s.borderStyle, s.boxShadow].join('|') }; return `target=${document.querySelector(':target')?.id ?? '-'} drawn-differently=${g(s4) !== g(s3)}` })
  see('cold', await look()); see('ring on the heading', await state())
  await page.evaluate(() => scrollTo(0, 0)); see('after scrolling away', await look())
  await at('last'); await key('Enter'); see('followed #s1', await look())
  await page.goBack(); await wait(); see('after Back', `${await look()} ${await state()}`)
  await load(specimen, '#s2'); await page.goBack().catch(() => {}); 
  await load(); await at('r1'); await key('Enter'); await page.goBack(); await wait(); see('Back to a URL with no fragment', await look())
}, { viewport: { width: 800, height: 600 } })
