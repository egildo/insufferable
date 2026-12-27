// The one change of elements/waiting.md that no trial had seen: the skeleton's document says to let the script write the wait.
// Without it: the document's own example, on a page whose script never arrives. With it: an empty status and an empty card.
// Run: COPY=<a copy of the kit with waiting.patch applied> node tried-waiting.mjs
// The built sheet and the other changes: KIT=<that copy, built>/dist/insufferable.css node element-waiting-lead.mjs (PART=progress or PART=meter for one piece).
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const doc = readFileSync(`${process.env.COPY}/src/components/skeleton.md`, 'utf8')
if (!doc.includes('Let the script that reads write them') || !doc.includes('let the script add the rest')) throw new Error('the copy is not patched')
const example = doc.match(/```html\n([\s\S]*?)```/)[1]
const advised = '<p role="status" id="say"></p><article class="card" id="card" aria-label="Paola Esempio"></article>'

await probe('tried: the script writes the wait', async ({ page, blank, see, expect }) => {
  const state = () => page.evaluate(() => ({
    bars: document.querySelectorAll('.skeleton').length,
    pulsing: document.getAnimations().length,
    busy: !!document.querySelector('[aria-busy=true]'),
    said: document.querySelector('[role=status]').textContent,
  }))
  const open = (html) => blank(`<div style="inline-size:600px">${html}<p id="next">What follows.</p></div>`)
  const top = () => page.evaluate(() => document.getElementById('next').getBoundingClientRect().top)

  await open(example)
  expect('without the advice, no script: it waits for ever', await state(), { bars: 3, pulsing: 3, busy: true, said: 'Reading Paola\'s card…' })

  await open(advised)
  expect('with it, no script: nothing claims to wait', await state(), { bars: 0, pulsing: 0, busy: false, said: '' })
  const bare = await top()
  await page.evaluate((html) => {
    const d = new DOMParser().parseFromString(html, 'text/html'), card = document.getElementById('card')
    card.innerHTML = d.querySelector('article').innerHTML
    card.setAttribute('aria-busy', 'true')
    document.getElementById('say').textContent = d.querySelector('[role=status]').textContent
  }, example)
  expect('control, with it and the script: the same wait', await state(), { bars: 3, pulsing: 3, busy: true, said: 'Reading Paola\'s card…' })
  see('what follows moves once, as the script writes the wait, px', Math.round(await top() - bare))
})
