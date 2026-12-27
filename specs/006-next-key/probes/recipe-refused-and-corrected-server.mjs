// A reason only the server can give: how long it stays, as written HTML and as a fetch answer held with setCustomValidity.
// BROKEN=1 takes the mark off and forgets the reference; the two "control" expects must then FAIL.
import { probe } from './browser.mjs'

const broken = !!process.env.BROKEN
const reason = 'That name is already in the notebook.'
const refused = `<form action="/blank.html">
  <label for="n">Name</label>
  <input id="n" name="name" value="Vranja" required aria-invalid="true" aria-describedby="hint why" autofocus>
  <small id="hint">As on the label.</small>
  <small id="why">${reason}</small>
  <button>Save</button>
</form><p tabindex="0">elsewhere</p>`
const plain = `<form action="/blank.html"><label for="n">Name</label><input id="n" name="name" required aria-describedby="hint"><small id="hint">As on the label.</small><button>Save</button></form>`

await probe('server reason', async ({ page, engine, blank, see, expect }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const described = async () => {
    if (!cdp) return '-'
    const { root } = await cdp.send('DOM.getDocument')
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#n' })
    const { nodes: [node] } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
    return node.description?.value ?? ''
  }
  const state = () => page.evaluate(() => {
    const n = document.getElementById('n'), why = document.getElementById('why')
    return `"${n.value}" | words ${why && !why.hidden && why.textContent ? 'yes' : 'no'} | mark ${n.getAttribute('aria-invalid') ?? 'none'} | custom ${n.validity.customError}`
  })
  const lifetimes = {
    'first key': `n.addEventListener('input', () => show(false), { once: true })`,
    'left with another value (change)': `n.addEventListener('change', () => show(false), { once: true })`,
    'next submission (no script)': ``,
    'while the value is the refused one': `n.addEventListener('input', () => show(n.value === refusedValue))`,
  }
  for (const [label, script] of Object.entries(lifetimes)) {
    console.log(` -- ${label}`)
    await blank(`${refused}<script>
      const n = document.getElementById('n'), why = document.getElementById('why'), refusedValue = n.value
      const show = (on) => {
        why.hidden = !on
        on ? n.setAttribute('aria-invalid', 'true') : n.removeAttribute('aria-invalid')
        ${broken ? '' : "n.setAttribute('aria-describedby', on ? 'hint why' : 'hint')"}
      }
      ${script}
    </script>`)
    const log = async (when) => see(when, `${await state()}${cdp ? ` | described "${await described()}"` : ''}`)
    await log('arrives')
    await page.click('#n'); await page.keyboard.press('End')
    await page.keyboard.type(' '); await log('typed a space')
    await page.keyboard.type('2'); await log('typed 2, still inside')
    await page.keyboard.press('Tab'); await log('left')
    if (label === 'first key' && cdp) expect('control: after the mark goes, only the hint is described', await described(), 'As on the label.')
    await page.click('#n'); await page.keyboard.press('End'); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace')
    await log('refused name typed again')
    await page.keyboard.press('Tab'); await log('and left')
  }

  console.log(' -- change, after typing away and back before leaving')
  await blank(`${refused}<script>const n = document.getElementById('n'); window.changes = 0; n.addEventListener('change', () => changes++)</script>`)
  await page.click('#n'); await page.keyboard.press('End'); await page.keyboard.type('x'); await page.keyboard.press('Backspace'); await page.keyboard.press('Tab')
  see('change events', await page.evaluate(() => changes))

  for (const clears of ['nobody', 'on input, always', 'on input, unless the refused name']) {
    console.log(` -- fetch answer held with setCustomValidity, cleared by ${clears}`)
    await blank(plain)
    await page.evaluate(([clears, reason]) => {
      const form = document.forms[0], n = form.elements.name
      window.posts = []; window.submits = 0; window.taken = new Set(['Vranja'])
      let refusedValue
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); submits++; posts.push(n.value)
        await null // the fetch
        if (taken.has(n.value)) { refusedValue = n.value; n.setCustomValidity(reason); form.reportValidity() }
      })
      if (clears !== 'nobody') n.addEventListener('input', () => n.setCustomValidity(clears.includes('unless') && n.value === refusedValue ? reason : ''))
    }, [clears, reason])
    const sent = () => page.evaluate(() => posts.join(' / '))
    const save = async () => { await page.click('button'); await page.waitForTimeout(100) }
    await page.fill('#n', 'Vranja'); await save()
    see('refused', `${await state()} | user-invalid ${await page.$eval('#n', (e) => e.matches(':user-invalid'))} | sent ${await sent()}`)
    await page.fill('#n', 'Vranja 2'); see('corrected', await state()); await save()
    expect('sent after correcting', await sent(), clears === 'nobody' ? 'Vranja' : 'Vranja / Vranja 2')
    await page.fill('#n', 'Vranja'); see('refused name again', await state())
    await page.evaluate(() => taken.clear()) // somebody else frees the name
    await save()
    see('name since freed, Save pressed', `sent ${await sent()} | ${await state()}`)
  }
})
