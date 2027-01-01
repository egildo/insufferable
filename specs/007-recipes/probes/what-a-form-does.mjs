// The page's blocks as printed, with nothing of the kit on the page. The server is stood in for by page.route, which notes what arrives.
import { printed, probe } from './lib.mjs'
const { under } = printed('what-a-form-does')
const [enter] = under('Enter presses the first button')
const [two, nested] = under('A form cannot hold a form')
const [silent] = under('What a script changes in silence')
const [reset] = under('Reset comes before the change')
const [back] = under('Back puts answers in late')
const accepts = new Function(`${under('The server checks everything again')[0]}; return accepts`)()

await probe('what a form does', async ({ page, base, blank, expect, engine }) => {
  let log = []
  await page.route((url) => /^\/(batches|labels)/.test(url.pathname), (route) => {
    const request = route.request()
    const url = new URL(request.url())
    log.push(`${url.pathname} ${request.postData() ?? url.search.slice(1)}`)
    route.fulfill({ contentType: 'text/html', body: 'ok' })
  })
  const sent = async (html, act) => { await blank(html, { css: false }); log = []; await act(); await page.waitForTimeout(250); return log.join(' | ') }
  const enterIn = (selector) => async () => { await page.focus(selector); await page.keyboard.press('Enter') }

  for (const where of ['[name=name]', '[name=ripe]']) expect(`Enter in ${where} saves`, await sent(enter, enterIn(where)), '/batches/quince name=Quince&act=save')
  expect('Enter on a radio button too', await sent(enter.replace('type="checkbox"', 'type="radio"'), enterIn('[name=ripe]')), '/batches/quince name=Quince&act=save')
  const swapped = enter.replace(/( *<button[^\n]*save[^\n]*\n)( *<button[^\n]*delete[^\n]*\n)/, '$2$1')
  expect('swapped, Enter deletes', await sent(swapped, enterIn('[name=name]')), '/batches/quince name=Quince&act=delete')
  expect('Enter in a textarea sends nothing', await sent('<form action="/batches"><textarea></textarea><button>Go</button></form>', enterIn('textarea')), '')
  expect('one field, no button: sent', await sent('<form action="/batches"><input name="a" value="1"></form>', enterIn('input')), '/batches a=1')
  expect('two fields, no button: not', await sent('<form action="/batches"><input name="a"><input name="b"></form>', enterIn('input')), '')

  expect('the first button disabled: nothing', await sent(enter.replace('value="save"', 'value="save" disabled'), enterIn('[name=name]')), '')

  const press = () => page.click('button')
  const open = () => page.evaluate(() => !!document.querySelector('#p')?.matches(':popover-open'))
  const pop = (attributes) => `<form action="/batches"><button ${attributes}>Help</button></form><div popover id="p">Help</div>`
  expect('no type: sends', await sent(pop(''), press), '/batches ')
  expect('popovertarget: sends', await sent(pop('popovertarget="p"'), press), '/batches ')
  await blank(pop('popovertarget="p"'), { css: false })
  await page.evaluate(() => document.querySelector('form').addEventListener('submit', (event) => event.preventDefault()))
  await press()
  expect('and opens no popover, even with the sending stopped', await open(), false)
  expect('command, no type: sends nothing', await sent(pop('commandfor="p" command="toggle-popover"'), press), '')
  expect('and opens nothing', await open(), false)
  expect('with type="button": sends nothing', await sent(pop('type="button" commandfor="p" command="toggle-popover"'), press), '')
  expect('and opens', await open(), true)

  expect('Save outside sends the batch', await sent(two, () => page.click('button:not([form])')), '/batches/quince name=Quince')
  expect('Add sends the label', await sent(two, async () => { await page.fill('[name=add]', 'jelly'); await page.click('button[form]') }), '/labels add=jelly')
  expect('Enter in the label adds', await sent(two, async () => { await page.fill('[name=add]', 'jelly'); await page.press('[name=add]', 'Enter') }), '/labels add=jelly')
  expect('nested: Add sends the outer form', await sent(nested, () => page.click('text=Add')), '/batches/quince name=&add=')
  expect('nested: Save sends nothing', await sent(nested, () => page.click('text=Save')), '')
  expect('and has no form', await page.evaluate(() => [...document.querySelectorAll('button')].at(-1).form), null)

  const states = '<form action="/batches"><input name="h" hidden value="1"><input name="ro" readonly value="2"><input name="d" disabled value="3"><input name="ad" aria-disabled="true" value="4"><select name="s" readonly><option>a<option>b</select><input type="checkbox" name="c" readonly><button>Go</button></form>'
  expect('what is sent', await sent(states, async () => { await page.selectOption('select', 'b'); await page.click('[name=c]'); await page.click('button') }), '/batches h=1&ro=2&ad=4&s=b&c=on')
  await blank(states, { css: false })
  await page.focus('[name=ro]'); await page.keyboard.press('Tab')
  expect('read-only is reached, Tab then passes the disabled one', await page.evaluate(() => document.activeElement.name), 'ad')

  await blank('<input aria-label="a" name="a"><input name="h" hidden><input name="b">', { css: false })
  await page.focus('[name=a]'); await page.keyboard.press('Tab')
  expect('Tab passes the hidden one', await page.evaluate(() => document.activeElement.name), 'b')
  expect('hidden, required, empty: not sent', await sent('<form action="/batches"><input name="a" value="1"><input name="h" required hidden><button>Go</button></form>', press), '')
  const radios = '<form action="/batches"><input type="radio" name="r" value="1" checked><input type="radio" name="r" value="2" disabled><input type="radio" name="r" value="3" aria-disabled="true"><button>Go</button></form>'
  expect('arrows pass the disabled radio and choose the other', await sent(radios, async () => { await page.focus('[value="1"]'); await page.keyboard.press('ArrowDown'); await page.click('button') }), '/batches r=3')

  await blank(silent, { css: false })
  const heard = () => page.evaluate(() => { window.heard = []; for (const type of ['input', 'change']) document.addEventListener(type, () => window.heard.push(type)) })
  await heard()
  await page.evaluate(() => { document.getElementById('jars').value = '123' })
  expect('a written value is silent, and too long is valid', await page.evaluate(() => [window.heard, document.getElementById('jars').validity.valid]), [[], true])
  await page.click('#dozen')
  expect('dispatched, it is heard', await page.evaluate(() => [window.heard, document.getElementById('jars').value]), [['input'], '12'])

  await blank(reset, { css: false })
  await page.fill('[name=fruit]', 'medlars')
  await page.evaluate(() => document.activeElement.blur()) // the person's own change is over before we listen
  await heard()
  await page.evaluate(() => { const form = document.querySelector('form'); form.addEventListener('reset', () => { window.during = form.elements.fruit.value }) })
  await page.click('[type=reset]'); await page.waitForTimeout(30)
  expect('during reset the old value, then the count of the new one, and no event', await page.evaluate(() => [window.during, document.querySelector('output').value, window.heard]), ['medlars', '6 letters', []])
  await blank('<form><input name="a"><input type="checkbox" name="m"><output>as written</output></form>', { css: false })
  expect('reset: output restored; message, aria-invalid and mixed left', await page.evaluate(() => {
    const form = document.querySelector('form'), { a, m } = form.elements, output = form.querySelector('output')
    a.setCustomValidity('no'); a.setAttribute('aria-invalid', 'true'); m.indeterminate = true; output.value = 'by script'
    form.reset()
    return [output.value, a.validationMessage, a.getAttribute('aria-invalid'), m.indeterminate]
  }), ['as written', 'no', 'true', true])

  const goAndBack = async (html) => {
    await page.route('**/batches/new', (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html>${html}<script>window.seen = document.getElementById('fruit').value</script>` }))
    await page.route('**/shelf', (route) => route.fulfill({ contentType: 'text/html', body: 'shelf' }))
    await page.goto(`${base}/batches/new`)
    await page.fill('#fruit', 'sloe'); await page.click('a'); await page.waitForURL('**/shelf'); await page.goBack(); await page.waitForTimeout(500)
    const got = await page.evaluate(() => [window.seen, document.getElementById('fruit').value, document.getElementById('letters').value])
    await page.unroute('**/batches/new')
    return got
  }
  expect('after Back: at the script, then in the end', await goAndBack(back), [engine === 'chromium' ? '' : 'sloe', 'sloe', '4 letters'])
  if (engine === 'chromium') expect('without pageshow the count is wrong', await goAndBack(back.replace("addEventListener('pageshow', draw)", '').replace("  \n", '')), ['', 'sloe', '0 letters'])
  expect('autocomplete="off" comes back empty', await goAndBack(back.replace('name="fruit"', 'name="fruit" autocomplete="off"')), ['', '', '0 letters'])

  expect('form.submit() skips the check and the event', await sent('<form action="/batches"><input name="j" required></form>', () => page.evaluate(() => {
    const form = document.querySelector('form')
    form.addEventListener('submit', (event) => event.preventDefault())
    form.submit()
  })), '/batches j=')
})
const ok = (fields) => accepts(new URLSearchParams(fields))
if (!ok('ripeness=ripe&jars=12') || ok('ripeness=rotten&jars=12') || ok('ripeness=ripe&jars=123') || ok('ripeness=ripe')) { process.exitCode = 1; console.log('  FAILS the server\'s check') } else console.log('\n  holds the server\'s check')
