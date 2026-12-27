// Does writing `min` on a date field on every `input`, unchanged or not, spoil typing into it?
import { probe } from './browser.mjs'

await probe('a date retyped while a script writes its min', async ({ page, blank, engine, see, expect }) => {
  for (const [label, write] of [['no script', ''], ['written every time', 'f.elements.cook.min = f.elements.picked.value'], ['written when it changes', 'if (f.elements.cook.min !== f.elements.picked.value) f.elements.cook.min = f.elements.picked.value']]) {
    await blank(`<form id="f"><input type="date" name="picked" value="2026-10-03"><input type="date" name="cook"></form><script>const run = () => { ${write} }; run(); f.addEventListener('input', run)</script>`)
    await page.focus('[name=cook]')
    await page.keyboard.type('11142026')
    const got = await page.inputValue('[name=cook]')
    if (engine === 'webkit') see(label, got)
    else expect(label, got, label === 'written every time' && engine === 'chromium' ? '' : '2026-11-14')
  }
})
