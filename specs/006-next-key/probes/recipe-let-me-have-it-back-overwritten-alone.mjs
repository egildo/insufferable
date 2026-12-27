// One field only, so that no other field's history hides what redo does to it; and a reset after words deleted and typed.
import { probe } from './browser.mjs'

await probe('overwritten: one field', async ({ page, blank, engine, see, expect }) => {
  const k = page.keyboard
  const run = async (tag, way) => {
    await blank(tag === 'input' ? '<input id="a" value="note">' : '<textarea id="a">note</textarea>')
    await page.click('#a'); await k.press('Meta+a'); await k.press('Backspace'); await k.type('my words')
    await page.evaluate((way) => {
      const f = document.getElementById('a')
      if (way === 'replace') { const n = f.cloneNode(true); n.value = 'THEIRS'; f.replaceWith(n) } else f.value = way === 'reset' ? f.defaultValue : 'THEIRS'
      if (way === 'cancel') f.addEventListener('beforeinput', (e) => { if (/^history/.test(e.inputType)) e.preventDefault() })
    }, way)
    await page.focus('#a')
    const got = [await page.inputValue('#a')]
    for (const key of ['Meta+z', 'Meta+z', 'Meta+z', 'Meta+Shift+z', 'Meta+Shift+z', 'Meta+Shift+z']) { await k.press(key); got.push(await page.inputValue('#a')) }
    see(`${tag}, ${way}: written, 3 undo, 3 redo`, got.join(' > '))
    // A script's write under the browser's own undo makes words nobody wrote, but for Firefox. A field put in its place does not.
    const allowed = ['note', 'my words', 'THEIRS', '']
    expect('  only words somebody wrote', got.every((v) => allowed.includes(v)), engine === 'firefox' || !['leave', 'reset'].includes(way))
    expect('  her words never come back', got.includes('my words'), false)
  }
  for (const tag of ['input', 'textarea']) for (const way of ['leave', 'cancel', 'replace', 'reset']) await run(tag, way)
})
