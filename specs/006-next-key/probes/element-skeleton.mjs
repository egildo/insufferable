// The skeleton against a plain sentence: what the page does while a card is on its way, when it fails, and when no script comes.
// Run all: node element-skeleton.mjs   One case: CASES=2 node element-skeleton.mjs   Pictures: SHOTS=<folder>
import { probe } from './browser.mjs'

const want = (process.env.CASES ?? '1,2,3,4,5,6').split(',')
const shots = process.env.SHOTS
const bar = (style = '', cls = '') => `<div class="skeleton${cls}" aria-hidden="true"${style && ` style="${style}"`}></div>`
const example = bar('', ' circle') + bar() + bar('inline-size: 70%')
const dev = bar('font: var(--ins-heading-h3-font); inline-size: 50%') + bar() + bar('inline-size: 70%')
const card = (inside, attrs = 'aria-busy="true"') => `<article class="card" id="region" ${attrs}>${inside}</article>`
const sentence = '<p>Reading Paola’s card…</p>'

await probe('element: skeleton', async ({ page, base, engine, see, expect, ax, blank }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const full = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes
  const native = async (selector) => {
    const { result } = await cdp.send('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(selector)})` })
    const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
    return { role: n.role?.value, name: n.name?.value ?? '', ignored: n.ignored, ...Object.fromEntries((n.properties ?? []).filter((p) => /busy|live|atomic/.test(p.name)).map((p) => [p.name, p.value.value])) }
  }
  const y = () => page.$eval('#after', (e) => e.getBoundingClientRect().top)
  const fill = (html) => page.$eval('#region', (e, html) => { e.innerHTML = html }, html)

  if (want.includes('1')) {
    see('--- 1 movement of the paragraph under the card, px', '')
    const words = (n) => (s) => Array(n).fill(s).join(' ')
    const contents = {
      dev: (w) => `<h3>${w('Paola Esempio')}</h3><p>${w('Keeps the notebook, and the quince paste.')}</p><p>${w('Last edited today, at noon.')}</p>`,
      'circle and two lines': (w) => `<span class="avatar" role="img" aria-label="Paola Esempio">PE</span><p>${w('Keeps the notebook, and the quince paste.')}</p><p>${w('Last edited today, at noon.')}</p>`,
    }
    const moves = {}
    for (const width of [600, 320]) {
      await page.setViewportSize({ width, height: 800 })
      for (const [set, real] of Object.entries(contents)) for (const n of [1, 2]) {
        const row = []
        for (const before of [set === 'dev' ? dev : example, sentence, '', sentence + (set === 'dev' ? dev : example)]) {
          await blank(card(before) + '<p id="after">Under the card.</p>')
          const was = await y()
          await fill(real(words(n)))
          row.push(Math.round((await y() - was) * 10) / 10)
        }
        moves[`${width} ${set} x${n}`] = row
        see(`${width} ${set}, words x${n} [skeletons, sentence, empty, sentence and skeletons]`, row)
      }
    }
    expect('dev words, one line each at 600: skeletons move nothing', Math.abs(moves['600 dev x1'][0]) < 0.5, true)
    expect('doubled words at 320: skeletons move the page', Math.abs(moves['320 dev x2'][0]) > 10, true)
    expect('a sentence beside the skeletons leaves with them: the page moves up', moves['600 dev x1'][3] < -10, true)
    await page.setViewportSize({ width: 600, height: 800 })
  }

  if (want.includes('2')) {
    see('--- 2 the answer fails', '')
    const failure = '<p>We could not load the card. <button type="button">Try again</button></p>'
    for (const busy of ['true', 'false', null]) {
      await blank(card(example))
      await fill(failure)
      await page.$eval('#region', (e, v) => v === null ? e.removeAttribute('aria-busy') : e.setAttribute('aria-busy', v), busy)
      see(`busy=${busy}: screen`, await page.$eval('#region', (e) => e.innerText))
      see(`busy=${busy}: playwright tree (reads the DOM)`, await ax('#region'))
      if (cdp) {
        const nodes = (await full()).filter((n) => !n.ignored)
        see(`busy=${busy}: chromium article`, await native('#region'))
        expect(`busy=${busy}: chromium keeps words and button`, [nodes.some((n) => /could not load/.test(n.name?.value ?? '')), nodes.some((n) => n.role.value === 'button' && n.name.value === 'Try again')], [true, true])
      }
    }
    await blank(card(example) + '<p role="status" id="else"></p>')
    await page.$eval('#else', (e) => { e.textContent = 'We could not load the card.' })
    await page.waitForTimeout(2000)
    expect('failure written elsewhere: the bars still pulse', await page.$$eval('.skeleton', (all) => all.map((e) => e.getAnimations().map((a) => a.playState).join())), ['running', 'running', 'running'])
  }

  if (want.includes('3') && cdp) {
    see('--- 3 where the sentence stands (chromium tree)', '')
    for (const [where, html] of [
      ['inside', card(`<p role="status" id="s"></p>${example}`, 'aria-busy="true"')],
      ['outside', `<p role="status" id="s"></p>${card(example)}`],
    ]) {
      await blank(html)
      await page.$eval('#s', (e) => { e.textContent = 'Reading Paola’s card…' })
      await page.waitForTimeout(300)
      const text = (await full()).find((n) => !n.ignored && n.role.value === 'StaticText' && /Reading/.test(n.name.value))
      see(`${where}: status`, await native('#s'))
      see(`${where}: its text node`, Object.fromEntries((text?.properties ?? []).map((p) => [p.name, p.value.value])))
      see(`${where}: article`, await native('#region'))
    }
    await page.route('**/dev/page.js', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }))
    await page.goto(`${base}/dev/skeleton.html`)
    expect('dev page, loading: the region has no name', (await native('#region')).name, '')
    await page.click('#toggle')
    expect('dev page, loaded: the region is named', (await native('#region')).name, 'Paola Esempio')
  }

  if (want.includes('4')) {
    see('--- 4 the script never comes', '')
    for (const [what, html] of [['skeletons in the HTML', card(example)], ['script would have drawn them', card('', '')], ['control: a sentence in the HTML', card(sentence)]]) {
      await blank(html)
      see(`${what}: words`, await page.evaluate(() => document.body.innerText.trim()))
      see(`${what}: card height`, await page.$eval('#region', (e) => e.getBoundingClientRect().height))
    }
    await blank(card(example))
    expect('skeletons, no script: no words', await page.evaluate(() => document.body.innerText.trim()), '')
  }

  if (want.includes('5')) {
    see('--- 5 other conditions', '')
    // The same layout with the bars shown and hidden: an equal picture means they cannot be seen.
    const seen = async (name) => {
      const shot = () => page.locator('#region').screenshot({ animations: 'disabled' })
      const withBars = await shot()
      if (shots) await page.locator('#region').screenshot({ animations: 'disabled', path: `${shots}/skeleton-${engine}-${name}.png` })
      const style = await page.addStyleTag({ content: '.skeleton{visibility:hidden}' })
      const without = await shot()
      await style.evaluate((e) => e.remove())
      return !withBars.equals(without)
    }
    const measure = () => page.$$eval('.skeleton', (all) => all.map((e) => { const s = getComputedStyle(e), h = e.getBoundingClientRect().height; return [h, h - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth)] }))
    for (const forced of engine === 'webkit' ? ['none'] : ['none', 'active']) {
      await page.emulateMedia({ forcedColors: forced })
      await blank(card(example))
      see(`forced=${forced}: media query matches`, await page.evaluate(() => matchMedia('(forced-colors: active)').matches))
      expect(`forced=${forced}: skeletons can be seen`, await seen(`forced-${forced}`), forced === 'none')
      see(`forced=${forced}: [box, painted] heights`, await measure())
      await page.addStyleTag({ content: ':is(div, span).skeleton { border: 1px solid transparent }' })
      expect(`forced=${forced}, trial transparent border: seen`, await seen(`cure-${forced}`), true)
      see(`forced=${forced}, trial: [box, painted] heights`, await measure())
    }
    await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'reduce' })
    await blank(card(example))
    expect('less motion: nothing runs', await page.evaluate(() => document.getAnimations().length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await blank(card(example))
    expect('control, with motion: three run', await page.evaluate(() => document.getAnimations().length), 3)
    expect('nothing in a skeleton can take focus', await page.$$eval('.skeleton', (all) => all.map((e) => { e.focus(); return document.activeElement === e || e.childElementCount > 0 })), [false, false, false])
    await blank('<button>Before</button>' + card('<button id="go">Show</button>', '') + '<button>After</button>')
    await page.focus('#go')
    await fill(example)
    await page.waitForTimeout(200)
    expect('the asking button replaced: focus', await page.evaluate(() => document.activeElement.tagName), 'BODY')
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
    see('next Tab lands on', await page.evaluate(() => document.activeElement.textContent.slice(0, 20) || document.activeElement.tagName))
  }

  if (want.includes('6')) {
    see('--- 6 where it can be put', '')
    const s = (tag) => `<${tag} class="skeleton" aria-hidden="true"></${tag}>`
    const places = {
      'p div': `<p id="x">${s('div')}</p>`,
      'p span': `<p id="x">${s('span')}</p>`,
      'li span': `<ul id="x"><li>${s('span')}</li></ul>`,
      'li div': `<ul id="x"><li>${s('div')}</li></ul>`,
      'h3 span': `<h3 id="x">${s('span')}</h3>`,
      'td div, table of skeletons': `<table id="x"><tr><td>${s('div')}</td><td>${s('div')}</td></tr></table>`,
      'td span, beside a heading': `<table id="x"><tr><th>Picker</th><th>Kilos of quince</th></tr><tr><td>${s('span')}</td><td>${s('span')}</td></tr></table>`,
      'p as the skeleton': `<div id="x">${s('p')}</div>`,
      'flex row': `<div id="x" style="display:flex;gap:8px">${s('span')}<div>Paola</div></div>`,
    }
    for (const [name, html] of Object.entries(places)) {
      await blank(`<div style="inline-size:320px">${html}</div>`)
      const got = await page.evaluate(() => ({
        bars: [...document.querySelectorAll('.skeleton')].map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)} in ${e.parentElement.localName}` }),
        ...(document.querySelector('p') && { paragraphs: document.querySelectorAll('p').length }),
      }))
      see(name, got)
      if (name === 'p div') expect('a div skeleton closes the paragraph', got.paragraphs, 2)
      if (name === 'td div, table of skeletons') expect('a table of nothing but skeletons: bars have no width', got.bars.map((b) => b.split('x')[0]), ['0', '0'])
      if (shots) await page.locator('body > div').screenshot({ animations: 'disabled', path: `${shots}/skeleton-${engine}-${name.replace(/\W+/g, '-')}.png` }).catch(() => {})
    }
  }
})
