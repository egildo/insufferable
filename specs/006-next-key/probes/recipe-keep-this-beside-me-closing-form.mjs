// A field in a pane that is put away, inside a form: is it validated, is it sent, what is said. Then reload, Back and closing the tab.
import { probe } from './browser.mjs'

const shots = process.env.SHOTS

await probe('form: a required field in a pane that is put away', async ({ page, blank, see, expect, engine }) => {
  const said = []
  page.on('console', (m) => said.push(`${m.type()}: ${m.text()}`))
  const wraps = {
    'open (control)': (x) => `<aside id="w">${x}</aside>`,
    hidden: (x) => `<aside id="w" hidden>${x}</aside>`,
    'closed details': (x) => `<details id="w"><summary>More</summary>${x}</details>`,
    'closed popover': (x) => `<aside id="w" popover>${x}</aside>`,
  }
  const run = async (wrap, { listen = false, value = '' } = {}) => {
    said.length = 0
    await blank(`<form id="f"><input name="a" value="1">${wraps[wrap](`<label>Name <input name="name" id="n" required value="${value}"></label>`)}<button>Submit</button></form>`, { css: false })
    await page.evaluate((listen) => {
      window.log = { submit: 0, invalid: 0, sent: null }
      const f = document.getElementById('f'), w = document.getElementById('w')
      f.addEventListener('submit', (e) => { e.preventDefault(); log.submit++; log.sent = [...new FormData(f, e.submitter)] })
      f.addEventListener('invalid', () => log.invalid++, true)
      if (listen) f.addEventListener('invalid', () => { if (w.hasAttribute('popover')) w.showPopover(); else if (w.localName === 'details') w.open = true; else w.hidden = false; document.getElementById('n').getBoundingClientRect() /* WebKit needs the layout before it will focus into a just-opened details */ }, true)
    }, listen)
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.waitForTimeout(500)
    const got = await page.evaluate(() => ({ ...log, focus: document.activeElement.id || document.activeElement.localName, fieldDrawn: document.getElementById('n').checkVisibility() }))
    got.console = said.slice()
    if (shots) await page.screenshot({ path: `${shots}/${engine}-${wrap.replace(/\W/g, '')}-${listen}.png` })
    return got
  }
  for (const wrap of Object.keys(wraps)) {
    const got = await run(wrap)
    see(wrap, got)
    expect(`${wrap}: not sent`, got.submit, 0)
  }
  for (const wrap of ['hidden', 'closed details', 'closed popover']) {
    const got = await run(wrap, { listen: true })
    see(`${wrap}, with the listener`, got)
    expect(`${wrap}, listener: focus on the field`, got.focus, 'n')
  }
  for (const wrap of ['hidden', 'closed details', 'closed popover']) {
    const got = await run(wrap, { value: 'put away' })
    see(`${wrap}, valid`, got)
    expect(`${wrap}: a valid value is sent`, got.sent, [['a', '1'], ['name', 'put away']])
  }
  await blank(`<form id="f"><input name="a" value="1"><aside id="w"><input name="name" required></aside><button>Submit</button></form>`, { css: false })
  const sent = await page.evaluate(() => { document.getElementById('w').remove(); let out; const f = document.getElementById('f'); f.onsubmit = (e) => { e.preventDefault(); out = [...new FormData(f)] }; f.requestSubmit(); return out })
  see('removed, sent', sent)
  expect('removed: neither validated nor sent', sent, [['a', '1']])
})

await probe('leave: reload and Back with a word in a hidden pane', async ({ page, base, blank, see }) => {
  const html = `<aside id="p"><input id="n"></aside><a href="/dev/">away</a>`
  for (const hide of [false, true]) {
    for (const how of ['reload', 'away and Back']) {
      await blank(html, { css: false })
      await page.locator('#n').pressSequentially('word')
      if (hide) await page.evaluate(() => { document.getElementById('p').hidden = true })
      await page.evaluate(() => { addEventListener('pageshow', () => {}); window.same = true })
      if (how === 'reload') await page.reload()
      else { await page.goto(`${base}/dev/index.html`); await page.goBack() }
      await page.waitForTimeout(500)
      see(`${hide ? 'hidden' : 'shown'}, ${how}`, await page.evaluate(() => ({ word: document.getElementById('n').value, fromMemory: !!window.same })))
    }
  }
})

await probe('leave: closing the tab', async ({ page, blank, see, expect }) => {
  for (const interact of [false, true]) {
    const tab = await page.context().newPage()
    await tab.goto(`${page.url() === 'about:blank' ? '' : ''}${await (async () => { await blank(`<aside hidden><input></aside><p id="t">text</p><script>addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = 'x' })</script>`, { css: false }); return page.url() })()}`)
    if (interact) await tab.locator('#t').click()
    let dialog = null
    tab.on('dialog', async (d) => { dialog = d.type(); await d.dismiss() })
    await tab.close({ runBeforeUnload: true })
    await new Promise((done) => setTimeout(done, 1000))
    see(`interaction ${interact}`, { dialog, closed: tab.isClosed() })
    expect(`asked after interaction ${interact}`, dialog, interact ? 'beforeunload' : null)
    if (!tab.isClosed()) await tab.close()
    await page.goto('about:blank')
  }
})
