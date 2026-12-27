// Two surprises checked: is Firefox's lost undo the hiding or only the blur, and why WebKit ignores a details opened in an invalid listener.
import { probe } from './browser.mjs'

await probe('followup: undo after blur, and after hiding', async ({ page, blank, see, expect, engine }) => {
  const got = {}
  for (const way of ['blur only', 'hidden', 'display none by class']) {
    await blank(`<style>.off{display:none}</style><button>b</button><aside id="p"><textarea></textarea></aside>`, { css: false })
    await page.locator('textarea').pressSequentially('word')
    await page.locator('button').focus()
    await page.evaluate((way) => { const p = document.getElementById('p'); if (way === 'hidden') p.hidden = true; if (way.startsWith('display')) p.className = 'off'; document.body.offsetHeight; p.hidden = false; p.className = '' }, way)
    await page.locator('textarea').focus()
    await page.keyboard.press('ControlOrMeta+z')
    got[way] = (await page.locator('textarea').inputValue()) !== 'word'
    see(`${way}: undo took something back`, got[way])
  }
  expect('control: blur alone keeps undo', got['blur only'], true)
  expect('hiding keeps undo, except in Firefox', got.hidden, engine !== 'firefox')
})

await probe('followup: a closed details and the invalid listener', async ({ page, blank, see, expect, engine }) => {
  for (const extra of ['open only', 'open, then force layout', 'open, then focus next task']) {
    await blank(`<form><details><summary>More</summary><input required id="n"></details><button>Submit</button></form>`, { css: false })
    await page.evaluate((extra) => {
      document.querySelector('form').addEventListener('invalid', (e) => {
        document.querySelector('details').open = true
        if (extra.includes('layout')) e.target.getBoundingClientRect()
        if (extra.includes('next task')) setTimeout(() => e.target.reportValidity())
      }, { capture: true, once: true })
    }, extra)
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.waitForTimeout(500)
    const first = await page.evaluate(() => document.activeElement.id || document.activeElement.localName)
    expect(`${extra}, first press`, first, engine === 'webkit' && extra === 'open only' ? 'body' : 'n')
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.waitForTimeout(300)
    see(`${extra}, second press`, await page.evaluate(() => document.activeElement.id || document.activeElement.localName))
  }
}, { engines: ['webkit', 'chromium'] })
