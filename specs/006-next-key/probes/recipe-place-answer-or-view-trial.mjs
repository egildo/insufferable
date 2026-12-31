// The specimen "Pantry": a place, an answer and a view by keyboard and pointer, the tabs-in-a-form counterexample, and script off.
import { probe } from './browser.mjs'

const at = '/specs/006-next-key/recipes/place-answer-or-view.html'
const viewport = { width: 1000, height: 600 }
const helpers = (page, base, engine) => ({
  tab: engine === 'webkit' ? 'Alt+Tab' : 'Tab',
  url: () => page.url().replace(base, '').replace('/specs/006-next-key/recipes/', ''),
  focus: () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : e.labels?.[0]?.textContent.trim() || e.textContent.trim().slice(0, 30) || e.tagName }),
  ready: () => page.waitForFunction(() => document.querySelector('[role=tab]')),
  checked: () => page.$eval('input[name=part]:checked', (e) => e.value),
  selected: () => page.$eval('[role=tab][aria-selected=true]', (e) => e.textContent),
})

await probe('place, answer, view', async ({ page, base, engine, see, expect }) => {
  const { tab, url, focus, ready, checked, selected } = helpers(page, base, engine)
  const open = async (path = at) => { await page.goto(base + path); await ready() }

  console.log(' -- 1. a place')
  await open(); await page.keyboard.press(tab); expect('first Tab', await focus(), 'Recipes')
  await page.keyboard.press('Enter'); await page.waitForURL('**/recipes.html')
  expect('title', await page.title(), 'Recipes · Notebook of preserves'); expect('scroll', await page.evaluate(() => scrollY), 0); see('focus on arrival', await focus())
  await page.keyboard.press(tab); see('next Tab', await focus())
  await open(); await page.evaluate(() => { scrollTo(0, 400); document.querySelector('a').focus({ preventScroll: true }) })
  await page.keyboard.press('Enter'); await page.waitForURL('**/recipes.html'); expect('scroll on the other page', await page.evaluate(() => scrollY), 0)
  await page.goBack(); await ready(); await page.waitForTimeout(400)
  expect('Back: title', await page.title(), 'Pantry · Notebook of preserves'); expect('Back: scrollY (left at 400)', await page.evaluate(() => scrollY), 400)
  see('Back: focus', await focus()); await page.keyboard.press(tab); see('Back: next Tab', await focus())

  for (const [name, selector, want] of [['link', 'nav[aria-label=Notebook] a', 1], ['tab button', '[role=tab] >> nth=1', 0], ['radio', 'label:has(input[value=pantry])', 0]]) {
    await open()
    const opened = []; const on = (p) => opened.push(p); page.context().on('page', on)
    await page.click(selector, { modifiers: ['Meta'] }); await page.waitForTimeout(700)
    page.context().off('page', on)
    // Playwright's Firefox opens no tab for a modified click, on a bare page without the kit too, so there its count says nothing.
    if (engine === 'firefox') see(`modified click on the ${name}: new tabs`, opened.length)
    else expect(`modified click on the ${name}: new tabs`, opened.length, want)
    if (name !== 'link') see(`modified click on the ${name}: state`, [await selected(), await checked()])
    for (const p of opened) await p.close()
  }

  console.log(' -- 2. an answer')
  for (const plain of [false, true]) for (const how of ['Enter', 'button']) {
    await open(); if (plain) await page.$eval('fieldset', (f) => { f.className = '' })
    await page.focus('input[value=recipes]'); await page.keyboard.press('ArrowRight')
    expect('arrow chooses', await checked(), 'pantry')
    if (how === 'Enter') await page.keyboard.press('Enter'); else await page.click('form button:not([type])')
    await page.waitForURL('**?part=*')
    expect(`${plain ? 'without segmented' : 'segmented'}, ${how}: address`, url(), 'place-answer-or-view.html?part=pantry')
  }
  await ready(); expect('the answered page (no server) shows', await checked(), 'recipes')
  await page.goBack(); await ready(); await page.waitForTimeout(300); expect('Back after submitting: choice', await checked(), 'pantry')
  await open(); await page.check('input[value=pantry]'); await page.click('button[type=reset]'); expect('after reset', await checked(), 'recipes')
  await page.check('input[value=pantry]'); await page.reload(); await ready(); await page.waitForTimeout(300); expect('after reload, unsent choice', await checked(), engine === 'firefox' ? 'pantry' : 'recipes')
  await open(); await page.check('input[value=pantry]'); await page.click('nav[aria-label=Notebook] a'); await page.waitForURL('**/recipes.html'); await page.goBack(); await ready(); await page.waitForTimeout(300); see('unsent choice, after leaving by link and Back', await checked())

  console.log(' -- 3. a view')
  await open(); const length = await page.evaluate(() => history.length)
  await page.focus('[role=tab][aria-selected=true]')
  await page.keyboard.press('ArrowRight'); expect('arrow', await selected(), 'By date')
  await page.keyboard.press('Home'); expect('Home', await selected(), 'By variety')
  await page.click('[role=tab] >> nth=1'); expect('click', await selected(), 'By date')
  await page.click('[role=tab] >> nth=0')
  await page.fill('#shelf', 'top shelf is damp'); await page.click('[role=tab] >> nth=1'); await page.click('[role=tab] >> nth=0')
  expect('typed, switched away and back', await page.inputValue('#shelf'), 'top shelf is damp')
  expect('title, address, history untouched', [await page.title(), url(), await page.evaluate(() => history.length) - length], ['Pantry · Notebook of preserves', 'place-answer-or-view.html', 0])
  await page.click('[role=tab] >> nth=1'); await page.reload(); await ready(); await page.waitForTimeout(300)
  expect('after reload: selected tab', await selected(), 'By variety'); expect('after reload: typed text', await page.inputValue('#shelf'), engine === 'firefox' ? 'top shelf is damp' : '')
  await page.fill('#shelf', 'damp'); await page.click('[role=tab] >> nth=1'); await page.click('nav[aria-label=Notebook] a'); await page.waitForURL('**/recipes.html'); await page.goBack(); await ready(); await page.waitForTimeout(400)
  see('leave by link, Back: tab and text', [await selected(), await page.inputValue('#shelf')])
}, { viewport })

await probe('tabs inside a form, buttons with no type', async ({ page, base, engine, see, blank, expect }) => {
  const { url } = helpers(page, base, engine)
  const form = `<form action="/blank.html"><input type="hidden" name="note" value="jar"><insufferable-tabs aria-label="Include"><button aria-controls="r">Recipes</button><button aria-controls="p">Pantry</button></insufferable-tabs><button>Export</button></form><div id="r">r</div><div id="p">p</div>`
  const module = '<script type="module" src="/dist/components/tabs.js"></script>'
  let release
  await page.route('**/dist/components/tabs.js', async (route) => { await new Promise((done) => { release = done }); await route.continue() })
  await blank('')
  await page.goto(`${base}/blank.html`)
  // the held module: navigate without waiting for load
  const held = async () => {
    await page.evaluate((html) => { document.body.innerHTML = html; const s = document.createElement('script'); s.type = 'module'; s.src = '/dist/components/tabs.js'; document.head.append(s) }, form)
    await page.waitForTimeout(200)
  }
  await held(); await page.click('insufferable-tabs button >> nth=1'); await page.waitForTimeout(500)
  expect('module not yet arrived, press a tab: sent', url(), '/blank.html?note=jar')
  await page.unroute('**/dist/components/tabs.js')
  for (const how of ['click', 'Enter', 'arrow']) {
    await blank(form + module); await page.waitForFunction(() => document.querySelector('[role=tab]'))
    const tabs = page.locator('[role=tab]')
    if (how === 'click') await tabs.nth(1).click()
    else { await tabs.nth(0).focus(); await page.keyboard.press(how === 'arrow' ? 'ArrowRight' : 'Enter') }
    await page.waitForTimeout(500)
    expect(`after the module, ${how}: nothing sent`, url(), '/blank.html')
    see(`after the module, ${how}: address, selected`, [url(), await page.$eval('[aria-selected=true]', (e) => e.textContent).catch(() => 'reloaded')])
  }
  await blank(form + module); await page.waitForFunction(() => document.querySelector('[role=tab]')); await page.click('form > button'); await page.waitForTimeout(500)
  see('the submit button sends', url())
}, { viewport })

await probe('script off', async ({ page, base, engine, see, expect }) => {
  const { tab, url, focus } = helpers(page, base, engine)
  await page.goto(base + at)
  expect('both panels shown', [await page.isVisible('#variety'), await page.isVisible('#date')], [true, true])
  see('strip', await page.$$eval('insufferable-tabs button', (b) => b.map((e) => [e.textContent, e.getAttribute('role'), e.getAttribute('aria-selected')])))
  await page.click('insufferable-tabs button >> nth=1'); expect('tab button does nothing', [await page.isVisible('#variety'), url()], [true, 'place-answer-or-view.html'])
  see('previous icon drawn', await page.$eval('insufferable-icon', (e) => [e.getBoundingClientRect().width, getComputedStyle(e, '::before').content.length]))
  await page.check('input[value=pantry]'); await page.click('form button:not([type])'); await page.waitForURL('**?part=*'); expect('the form sends', url(), 'place-answer-or-view.html?part=pantry')
  await page.setViewportSize({ width: 390, height: 700 }); await page.goto(base + at)
  await page.click('[popovertarget]'); expect('menu opens without script', await page.isVisible('#site-menu'), true)
  await page.click('#site-menu a'); await page.waitForURL('**/recipes.html'); expect('menu link leaves; menu on arrival', await page.isVisible('#site-menu'), false)
}, { viewport, javaScriptEnabled: false })
