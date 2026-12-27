// Finding one recipe among many: markups, links, names, cut names, empty places.
//   node reading-scan-a-collection.mjs            all five runs, three engines
import { probe } from './browser.mjs'

const names = ['Quince paste', 'Quince paste', 'Fig jam', 'Lemon curd', 'Plum butter', 'Pear compote']
const authors = ['Paola', 'Giulio', 'Anna', 'Marco', 'Lia', 'Teo']
const link = (i) => `<a href="#r${i}">${names[i]}</a>`
const inner = (i) => `<h3>${link(i)}</h3><p>By ${authors[i]}</p>`
const list = (tag, attrs, item) => `<${tag} ${attrs}>${names.map((_, i) => item(i)).join('')}</${tag}>`
const variants = {
  'plain ul': list('ul', '', (i) => `<li>${link(i)} by ${authors[i]}</li>`),
  'div.cards>article.card': list('div', 'class="cards"', (i) => `<article class="card">${inner(i)}</article>`),
  'ul.cards>li.card': list('ul', 'class="cards"', (i) => `<li class="card">${inner(i)}</li>`),
  'ul.cards>li>article.card': list('ul', 'class="cards"', (i) => `<li><article class="card">${inner(i)}</article></li>`),
  'same, list-style:none': list('ul', 'class="cards" style="list-style:none;padding:0"', (i) => `<li><article class="card">${inner(i)}</article></li>`),
  'same, list-style:none, role=list': list('ul', 'role="list" style="list-style:none;padding:0"', (i) => `<li><article class="card">${inner(i)}</article></li>`),
  'ul in nav, list-style:none': `<nav aria-label="Recipes">${list('ul', 'style="list-style:none;padding:0"', (i) => `<li>${link(i)}</li>`)}</nav>`,
}

const chromeTree = async (page) => {
  const c = await page.context().newCDPSession(page)
  const { nodes } = await c.send('Accessibility.getFullAXTree')
  await c.detach()
  return nodes.filter((n) => !n.ignored).map((n) => ({ role: n.role?.value, name: n.name?.value ?? '', description: n.description?.value ?? '', props: (n.properties ?? []).map((p) => `${p.name}=${p.value.value}`) }))
}

await probe('1. four markups', async ({ page, blank, see, engine }) => {
  for (const [name, html] of Object.entries(variants)) {
    await blank(`<main>${html}</main>`)
    see(name, await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.card, main li')].filter((e) => e.matches('.card') || !e.querySelector('.card'))
      const s = (e) => getComputedStyle(e)
      const [a, b] = boxes
      return { drawn: boxes.filter((e) => s(e).borderTopStyle === 'solid').length, gapBetween: Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom), secondTopRadius: s(b).borderStartStartRadius, liDisplay: document.querySelector('li') ? s(document.querySelector('li')).display + '/' + s(document.querySelector('li')).listStyleType : '-', ulPad: document.querySelector('ul') ? s(document.querySelector('ul')).paddingLeft : '-' }
    }))
    if (engine === 'chromium') {
      const tree = await chromeTree(page)
      const count = (r) => tree.filter((n) => n.role === r).length
      see('  chromium tree', { list: count('list'), listitem: count('listitem'), article: count('article'), heading: count('heading'), listProps: tree.find((n) => n.role === 'list')?.props })
    }
  }
})

const img = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60"%3E%3Crect width="80" height="60" fill="orange"/%3E%3C/svg%3E'
const body = (title, alt = 'A tray of paste') => `${title}<img src='${img}' alt="${alt}"><p id="line">Hard and sour raw, rose-red cooked.</p><p><small class="tag">Preserve</small></p>`
const whole = (i, buttons = '') => `<li><a class="card" id="a${i}" href="#r${i}" style="display:block">${body('<h3>Quince paste</h3>')}${buttons}</a></li>`
const stretched = (i, raise = true) => `<li><article class="card stretch" style="position:relative"><h3><a id="a${i}" href="#r${i}">Quince paste</a></h3>${body('')}<p class="row"${raise ? ' style="position:relative;z-index:1;justify-self:start"' : ''}><button type="button" id="share${i}">Share</button> <button type="button">Put aside</button></p></article></li>`
const css = `<style>ul{list-style:none;padding:0;max-width:360px} .stretch h3 a::after{content:"";position:absolute;inset:0}</style><script>window.pressed=0;addEventListener('click',e=>{if(e.target.closest('button'))window.pressed++})</script>`

await probe('2. whole link and stretched link', async ({ page, blank, see, expect, ax, engine }) => {
  const versions = { 'whole link': (i) => whole(i), 'whole link, button inside (invalid)': (i) => whole(i, '<p><button type="button" id="share' + i + '">Share</button></p>'), 'stretched, buttons raised': (i) => stretched(i), 'stretched, buttons not raised': (i) => stretched(i, false) }
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const [name, make] of Object.entries(versions)) {
    const html = `${css}<ul id="u">${Array.from({ length: 40 }, (_, i) => make(i)).join('')}</ul><button id="end">end</button>`
    await blank(html)
    see(`--- ${name}`, '')
    see('name of first link', (await ax('#a0')).split('\n')[0])
    if (engine === 'chromium') {
      const t = (await chromeTree(page)).filter((n) => ['link', 'heading', 'button'].includes(n.role)).slice(0, 4)
      see('chromium', t.map((n) => `${n.role} "${n.name}"`))
    }
    let stops = 0
    for (; stops < 200; stops++) { await page.keyboard.press(tab); if (await page.evaluate(() => document.activeElement.id === 'end')) break }
    see('tab stops for 40 items', stops)
    await page.focus('#a0')
    see('focused link box, height', await page.$eval('#a0', (e) => Math.round(e.getBoundingClientRect().height)))

    // select a word of the line by dragging, and by double click
    for (const how of ['drag', 'double click']) {
      await blank(html)
      const r = await page.$eval('#line', (p) => { const g = document.createRange(); g.setStart(p.firstChild, 0); g.setEnd(p.firstChild, 4); const b = g.getBoundingClientRect(); return { x: b.x, y: b.y + b.height / 2, w: b.width } })
      if (how === 'drag') { await page.mouse.move(r.x + 1, r.y); await page.mouse.down(); await page.mouse.move(r.x + r.w, r.y, { steps: 8 }); await page.mouse.up() } else await page.mouse.dblclick(r.x + r.w / 2, r.y)
      see(`${how} on a word`, await page.evaluate(() => ({ selected: getSelection().toString(), url: location.hash })))
    }
    // open in a new tab: a modified click on the picture
    await blank(html)
    const opened = page.context().waitForEvent('page', { timeout: 3000 }).then(async (p) => { await p.close(); return true }, () => false)
    await page.locator('li img').first().click({ modifiers: [process.platform === 'darwin' ? 'Meta' : 'Control'], force: true })
    see('modified click on the picture opens a new tab', await opened)
    see('  and this page', await page.evaluate(() => location.hash))
    if (await page.$('#share0')) {
      await blank(html)
      const b = await page.$eval('#share0', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
      await page.mouse.click(b.x, b.y)
      see('mouse press on Share', await page.evaluate(() => ({ buttonPressed: window.pressed, url: location.hash })))
      await blank(html)
      await page.focus('#share0'); await page.keyboard.press('Enter')
      see('Enter on Share', await page.evaluate(() => ({ buttonPressed: window.pressed, url: location.hash })))
    }
  }
})

await probe('3. two with one name', async ({ page, blank, see, ax, engine }) => {
  const item = (n, who, share, title = 'Quince paste') => `<li><article aria-labelledby="t${n} w${n}"><h3 id="t${n}"><a id="l${n}" href="#r${n}">${title}</a></h3><p id="w${n}">by ${who}</p>${share(n)}</article></li>`
  const ways = {
    'bare Share': (n) => `<button>Share</button>`,
    'describedby title and author': (n) => `<button aria-describedby="t${n} w${n}">Share</button>`,
    'labelledby self + title': (n) => `<button id="s${n}" aria-labelledby="s${n} t${n}">Share</button>`,
    'labelledby self + title + author': (n) => `<button id="s${n}" aria-labelledby="s${n} t${n} w${n}">Share</button>`,
  }
  for (const [name, share] of Object.entries(ways)) {
    await blank(`<ul>${item(1, 'Paola', share)}${item(2, 'Giulio', share)}</ul>`)
    see(name, [await ax('li:nth-child(1) button'), await ax('li:nth-child(2) button')])
    if (engine === 'chromium') see('  chromium', (await chromeTree(page)).filter((n) => n.role === 'button').map((n) => `${n.name} | ${n.description}`))
  }
  see('links, untouched', [await ax('#l1'), await ax('#l2')])
  see('article names', (await ax('ul')).split('\n').filter((l) => l.includes('article')))
})

const long = 'Quince paste the way my grandmother made it, slowly, with lemon peel and no pectin at all'
await probe('4. ninety characters at 320px', async ({ page, blank, see, expect, ax }) => {
  see('length', long.length)
  const ways = { wrapped: '', 'ellipsis, a only': 'h3 a{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}', 'ellipsis, a + min-inline-size:0': '.card>h3{min-inline-size:0}h3 a{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' }
  for (const [name, css] of Object.entries(ways)) for (const size of [100, 200]) {
    await blank(`<meta name="viewport" content="width=device-width"><style>html{font-size:${size}%}${css}</style><article class="card"><h3><a href="#x" title="${long}">${long}</a></h3><p>by Paola</p></article>`)
    see(`${name}, root font ${size}%`, await page.$eval('h3 a', (a) => ({ fontSize: getComputedStyle(a).fontSize, pageScrollWidth: document.documentElement.scrollWidth, cut: a.scrollWidth > a.clientWidth && getComputedStyle(a).textOverflow === 'ellipsis', shownShare: a.clientWidth ? Math.round(100 * Math.min(1, a.clientWidth / a.scrollWidth)) : 'inline', lines: Math.round(a.getClientRects().length) })))
  }
  see('name of the cut link', await ax('h3 a'))
}, { viewport: { width: 320, height: 640 } })

await probe('4b. cut name, touch and focus', async ({ page, blank, see, engine }) => {
  await blank(`<style>h3{min-inline-size:0}h3 a{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}</style><article class="card"><h3><a href="#x" title="${long}">${long}</a></h3></article>`)
  const state = () => page.$eval('h3 a', (a) => ({ cut: a.scrollWidth > a.clientWidth, height: Math.round(a.getBoundingClientRect().height), url: location.hash }))
  await page.focus('h3 a'); see('focused', await state())
  await page.locator('h3 a').tap(); see('after a tap', await state())
}, { viewport: { width: 320, height: 640 }, hasTouch: true })

await probe('5. the empty place', async ({ page, blank, see, ax }) => {
  const four = [['nothing', 'No recipes yet', 'Write down the first one.', '<button class="solid">New recipe</button>'], ['no match', 'Nothing matches “marmalade”', 'Try another word.', '<button>Clear the search</button>'], ['not allowed', 'You cannot see these recipes', 'Ask Paola for access.', '<a href="#ask">Ask for access</a>'], ['failed', 'The recipes did not load', 'Check the connection.', '<button>Try again</button>']]
  await blank(four.map(([id, h, p, a]) => `<section class="empty" aria-labelledby="${id[0]}${id.length}"><h3 id="${id[0]}${id.length}">${h}</h3><p>${p}</p><p>${a}</p></section>`).join('') + four.map(([, h, p]) => `<p class="bare">${h}. ${p}</p>`).join(''))
  see('tree', await ax('body'))
  for (const level of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) {
    await blank(`<section class="empty"><${level}>No recipes yet</${level}><p>Words.</p></section>`)
    see(level, await page.$eval('.empty > :first-child', (h) => { const s = getComputedStyle(h); return `${s.fontSize} ${s.fontWeight} ${s.color}` }))
  }
  see('the paragraph, for comparison', await page.$eval('.empty > p', (h) => { const s = getComputedStyle(h); return `${s.fontSize} ${s.fontWeight} ${s.color}` }))
})

// Controls for run 2: the same gestures where no link covers the words, and with the words raised over the stretched link.
await probe('2b. selection and new tab, controls', async ({ page, blank, see }) => {
  const stretch = '<style>.s h3 a::after{content:"";position:absolute;inset:0}</style>'
  const cases = {
    'no link over the words (title link only)': '<article class="card"><h3><a href="#r0">Quince paste</a></h3><p id="line">Hard and sour raw.</p></article>',
    'stretched link, the line raised over it': stretch + '<article class="card s" style="position:relative"><h3><a href="#r0">Quince paste</a></h3><p id="line" style="position:relative;z-index:1">Hard and sour raw.</p></article>',
  }
  for (const [name, html] of Object.entries(cases)) for (const how of ['drag', 'double click', 'modified click']) {
    await blank(html)
    const r = await page.$eval('#line', (p) => { const g = document.createRange(); g.setStart(p.firstChild, 0); g.setEnd(p.firstChild, 4); const b = g.getBoundingClientRect(); return { x: b.x, y: b.y + b.height / 2, w: b.width } })
    const opened = how === 'modified click' && page.context().waitForEvent('page', { timeout: 3000 }).then(async (p) => { await p.close(); return true }, () => false)
    if (how === 'drag') { await page.mouse.move(r.x + 1, r.y); await page.mouse.down(); await page.mouse.move(r.x + r.w, r.y, { steps: 8 }); await page.mouse.up() }
    else if (how === 'double click') await page.mouse.dblclick(r.x + r.w / 2, r.y)
    else await page.locator('#line').click({ modifiers: [process.platform === 'darwin' ? 'Meta' : 'Control'] })
    see(`${name}: ${how}`, await page.evaluate(() => ({ selected: getSelection().toString(), url: location.hash })))
    if (opened) see('  new tab', await opened)
  }
})

// The one markup found that joins and is counted with the kit as it stands: ARIA list roles on divs. Against it, the same without roles.
await probe('1b. joined and counted', async ({ page, blank, see, engine }) => {
  for (const roles of [true, false]) {
    await blank(`<div class="cards"${roles ? ' role="list" aria-label="Recipes"' : ''}>${[0, 1, 2].map((i) => `<div class="card"${roles ? ' role="listitem"' : ''}>${inner(i)}</div>`).join('')}</div>`)
    see(roles ? 'with roles' : 'without roles', await page.$$eval('.card', (c) => ({ drawn: c.filter((e) => getComputedStyle(e).borderTopStyle === 'solid').length, gap: Math.round(c[1].getBoundingClientRect().top - c[0].getBoundingClientRect().bottom) })))
    if (engine === 'chromium') { const t = await chromeTree(page); see('  chromium tree', { list: t.filter((n) => n.role === 'list').length, listitem: t.filter((n) => n.role === 'listitem').length }) }
  }
})
