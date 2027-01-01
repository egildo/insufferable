// What a field beside a callout is left with: the description Chromium computes in dev/properties.html,
// what is left once it is answered, and what a short alert beside a field looks like.
import { probe } from './browser.mjs'

const described = async (page, id) => {
  const cdp = await page.context().newCDPSession(page)
  const { root } = await cdp.send('DOM.getDocument')
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#${id}` })
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
  return nodes[0].description?.value ?? ''
}

await probe('the field of dev/properties.html', async ({ page, base, see, expect }) => {
  const open = () => page.goto(`${base}/dev/properties.html`)
  const toLegend = () => page.evaluate(() => { document.querySelector('#amount-conflict legend').id = 'why'; document.getElementById('amount').setAttribute('aria-describedby', 'why') })
  const left = () => page.evaluate(() => ({ describedby: document.getElementById('amount').getAttribute('aria-describedby'), notice: Boolean(document.getElementById('amount-conflict')) }))

  await open()
  const whole = await described(page, 'amount')
  see('pointing at the notice', whole)
  expect('the description says what happened, not the answers', whole, 'unticked: 128,10 € from .total importo was changed elsewhere')
  await page.locator('#amount-conflict').getByRole('radio', { name: /^Yours/ }).check()
  see('after Yours', await left())
  expect('the description stays as it was', await described(page, 'amount'), whole)

  await open()
  await toLegend()
  const sentence = await described(page, 'amount')
  see('pointing at the <legend>', sentence)
  expect('the description is the sentence', sentence, 'importo was changed elsewhere')
  await page.locator('#amount-conflict').getByRole('radio', { name: /^Theirs/ }).check()
  see('after Theirs, with the page\'s script as it is', await left())
  expect('the script no longer finds the field, which keeps its value', await page.inputValue('#amount'), '130,72 €')
}, { engines: ['chromium'] })

await probe('a short alert beside a field', async ({ page, blank, see, expect }) => {
  await blank(`<div style="padding:8px"><p id="bare"><label for="a">Title</label> <input id="a"> <span>Required</span></p>
    <p id="spanline"><label for="b">Title</label> <input id="b"> <span id="span" role="alert" class="danger">Required</span></p>
    <label for="c">Title</label> <input id="c"><p id="para" role="alert" class="danger">Required</p></div>`)
  const got = await page.evaluate(() => Object.fromEntries(['span', 'para', 'bare', 'spanline'].map((id) => {
    const e = document.getElementById(id), s = getComputedStyle(e), r = e.getBoundingClientRect()
    return [id, `${s.display} ${Math.round(r.width)}x${Math.round(r.height)} pad ${s.paddingTop} bar ${s.borderLeftWidth} bg ${s.backgroundColor}`]
  })))
  see('drawn', got)
  expect('the span is a block of its own', got.span.split(' ')[0], 'block')
  expect('the bare line is shorter than the one with the alert', parseInt(got.bare.split('x')[1]) < parseInt(got.spanline.split('x')[1]), true)
}, { viewport: { width: 390, height: 700 } })
