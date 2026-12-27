// One fold among three, followed by a link: where the id goes, the same link twice, the next Tab, nesting, a named group.
import { probe } from './browser.mjs'

const lines = (n, word) => Array.from({ length: n }, (_, i) => `<p>${word} step ${i + 1}. Stir from the bottom of the pan.</p>`).join('')
const tail = '<div style="block-size:2000px">after</div>'
const lead = '<p><a id="go" href="#es">the Spanish way</a></p>' + '<p>Intro.</p>'.repeat(20)
const places = ['details', 'summary', 'heading', 'wrapper', 'paragraph']
const fold = (place, { title = 'Spain', css = '' } = {}) => {
  const at = (p) => (p === place ? ' id="es"' : '')
  const head = place === 'heading' ? `<h3${at('heading')}>${title}</h3>` : title
  return `${css}${lead}<details><summary>Portugal</summary><div>${lines(3, 'PT')}</div></details>
<details${at('details')}><summary${at('summary')}>${head}</summary><div${at('wrapper')}><p${at('paragraph')}>Dulce de membrillo.</p>${lines(12, 'ES')}</div></details>${tail}`
}
const state = (page) => page.evaluate(() => {
  const d = document.querySelectorAll('details')[1], top = Math.round(d.querySelector('summary').getBoundingClientRect().top)
  return { open: d.open, summaryTop: top, targetTop: Math.round(document.getElementById('es').getBoundingClientRect().top), y: Math.round(scrollY), titleInView: top >= 0 && top < innerHeight }
})
const wait = (page) => page.waitForTimeout(350)

await probe('fold', async ({ page, base, blank, see, expect }) => {
  const make = async (html, hash) => {
    await page.goto('about:blank'); await blank(html)
    if (hash) { await page.goto('about:blank'); await page.goto(`${base}/blank.html${hash}`) }
    await wait(page)
  }
  const follow = async () => { await page.click('#go'); await wait(page) }

  console.log(' -- 1. where the id goes')
  for (const place of places) for (const how of ['in page', 'afresh']) {
    await make(fold(place), how === 'afresh' ? '#es' : '')
    if (how === 'in page') await follow()
    const s = await state(page)
    see(`${place} · ${how}`, s)
    expect(`${place} · ${how} opens`, s.open, place === 'wrapper' || place === 'paragraph')
  }

  console.log(' -- 1b. scroll-margin-block-start on the target')
  const long = 'Spain, where the paste is cooked longest and set in a shallow tin lined with paper'
  for (const [width, title] of [[800, 'Spain'], [320, long]]) {
    await page.setViewportSize({ width, height: 700 })
    for (const place of ['wrapper', 'paragraph']) {
      await make(fold(place, { title }))
      await follow()
      const s = await state(page), need = s.targetTop - s.summaryTop
      see(`${width} px, ${place}: distance from the fold's summary to the target`, need)
      for (const [value, want] of [['3rem', need <= 48], ['8rem', need <= 128]]) {
        await make(fold(place, { title, css: `<style>#es { scroll-margin-block-start: ${value} }</style>` }))
        await follow()
        const after = await state(page)
        see(`${width} px, ${place}, ${value}`, after)
        expect(`${width} px, ${place}, ${value} shows the title`, after.titleInView, want)
      }
    }
  }
  await page.setViewportSize({ width: 800, height: 700 })

  console.log(' -- 2. the same link twice')
  for (const place of ['wrapper', 'paragraph']) {
    await make(fold(place))
    await follow()
    await page.locator('summary').nth(1).click(); await wait(page)
    expect(`${place} · closed by hand`, (await state(page)).open, false)
    await page.evaluate(() => scrollTo(0, 0)); await follow()
    const s = await state(page); see(`${place} · same link again`, s)
    expect(`${place} · same link opens again`, s.open, true)
  }

  console.log(' -- 3. Tab after the link')
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'nothing (body)' : document.activeElement.id || document.activeElement.textContent.trim().slice(0, 20) || document.activeElement.tagName)
  for (const index of ['', ' tabindex="0"']) {
    const page3 = (place) => fold(place).replace('<p>ES step 6.', `<p><a href="#in" id="in"${index}>inside</a></p><p>ES step 6.`).replace(tail, `<p><a href="#out" id="out"${index}>after the group</a></p>${tail}`).replace('<a id="go" href="#es">', `<a id="go" href="#es"${index}>`)
    for (const place of ['details', 'summary', 'wrapper', 'paragraph']) for (const how of ['in page', 'afresh']) {
      await make(page3(place), how === 'afresh' ? '#es' : '')
      if (how === 'in page') await follow()
      await page.keyboard.press('Tab')
      see(`${index ? 'links with tabindex' : 'plain links'} · id on ${place} · ${how} · Tab goes to`, await focus())
    }
  }

  console.log(' -- 4. nesting')
  for (const name of ['', ' name="n"']) {
    const nest = `${lead}<details${name}><summary>Spain</summary><p>Outer.</p><details${name}><summary>Galicia</summary><p id="es">Dulce de membrillo.</p></details></details>${tail}`
    for (const how of ['in page', 'afresh']) {
      await make(nest, how === 'afresh' ? '#es' : '')
      if (how === 'in page') await follow()
      const s = await page.evaluate(() => ({ open: [...document.querySelectorAll('details')].map((d) => d.open), shown: es.checkVisibility(), top: Math.round(es.getBoundingClientRect().top), y: Math.round(scrollY) }))
      see(`nested${name} · ${how}`, s)
      expect(`nested${name} · ${how} shows the passage`, s.shown, !name)
    }
  }

  console.log(' -- 5. a named group')
  const group = (a, c = 'ES') => `<p>Intro.</p>`.repeat(20) + `<details name="c" open><summary>Portugal</summary><div>${a}</div></details>
<details name="c"><summary>Italy</summary><div>${lines(3, 'IT')}</div></details>
<details name="c"><summary>Spain</summary><div id="es"><p>Dulce de membrillo.</p>${lines(12, c)}</div></details>${tail}`
  for (const css of ['', '<style>#es { scroll-margin-block-start: 3rem }</style>']) {
    await make(css + group(lines(10, 'PT') + '<p><a id="mid" href="#es">see Spain</a></p>' + lines(10, 'PT')))
    await page.locator('#mid').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.click('#mid'); await wait(page)
    const s = await page.evaluate(() => ({ open: [...document.querySelectorAll('details')].map((d) => d.open), targetTop: Math.round(es.getBoundingClientRect().top), summaryTop: Math.round(document.querySelectorAll('summary')[2].getBoundingClientRect().top), y: Math.round(scrollY) }))
    see(`link from the middle of the first${css ? ', with 3rem' : ''}`, s)
    expect('first closed, third open', s.open, [false, false, true])
    expect('the target is in the window', s.targetTop >= 0 && s.targetTop < 700, true)
  }
  // The reader is at the end of the first passage and presses the next summary, which is at `at` in the window.
  const press = async (body, at) => {
    await make(group(body))
    const next = page.locator('summary').nth(1)
    await next.evaluate((el, at) => scrollBy(0, el.getBoundingClientRect().top - at), at); await wait(page)
    const gone = await page.$eval('details', (d) => Math.round(d.getBoundingClientRect().height - d.querySelector('summary').getBoundingClientRect().height))
    const box = await next.boundingBox()
    await page.mouse.click(box.x + 20, box.y + box.height / 2); await wait(page)
    return { pressedAt: Math.round(box.y), passage: gone, nowAt: Math.round((await next.boundingBox()).y) }
  }
  for (const at of [100, 350, 650]) for (const [label, body] of [['3 lines', lines(3, 'PT')], ['1200 px', '<div style="block-size:1200px">long</div>']]) {
    const s = await press(body, at); see(`${label}, pressed at ${at}`, s)
    expect(`${label}: really pressed at ${at}`, Math.abs(s.pressedAt - at) <= 2, true)
    expect(`${label}, pressed at ${at}: stays in the window`, s.nowAt >= 0, label === '3 lines' && at > 100)
  }
  // The edge: a passage a little shorter and a little taller than the summary's distance from the top.
  for (const [h, stays] of [[250, true], [400, false]]) {
    const s = await press(`<div style="block-size:${h}px">x</div>`, 350); see(`block of ${h}, pressed at 350`, s)
    expect(`block of ${h} stays`, s.nowAt >= 0, stays)
  }
}, { viewport: { width: 800, height: 700 } })
