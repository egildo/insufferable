// Playwright's WebKit forgets a custom state. Is it the state that goes, or the set that `internals.states` hands out?
// Three elements of nobody's: one asks for the set each time, as the shell does; one keeps the set in a field; one keeps the answer in a field.
import { probe } from './browser.mjs'

await probe('custom states, without the kit', async ({ page, blank, see, expect, engine }) => {
  const lost = { asked: 0, 'asked, by :state()': 0, held: 0, 'held, by :state()': 0, 'a plain field': 0 }
  for (let i = 0; i < 60; i++) {
    await blank(`<i>${i}</i><x-asked>a</x-asked><x-held>b</x-held><script>
      customElements.define('x-asked', class extends HTMLElement { i = this.attachInternals(); connectedCallback() { this.i.states.add('narrow'); this.was = true } })
      customElements.define('x-held', class extends HTMLElement { i = this.attachInternals(); s = this.i.states; connectedCallback() { this.s.add('narrow') } })
    </script>`, { css: false })
    await page.waitForTimeout(200)
    const now = await page.evaluate(() => {
      const [a, b] = [document.querySelector('x-asked'), document.querySelector('x-held')]
      const css = [a.matches(':state(narrow)'), b.matches(':state(narrow)')]
      return [a.i.states.has('narrow'), css[0], b.s.has('narrow'), css[1], a.was]
    })
    Object.keys(lost).forEach((key, n) => { if (!now[n]) lost[key]++ })
  }
  see('lost, of 60', lost)
  if (engine !== 'webkit') expect('control engine: nothing lost', Object.values(lost), [0, 0, 0, 0, 0])
  else expect('webkit: the set that is held, and the plain field, lose nothing', [lost.held, lost['held, by :state()'], lost['a plain field']], [0, 0, 0])
}, { engines: (process.env.ENGINES ?? 'webkit,chromium,firefox').split(',') })
