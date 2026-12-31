// The code printed in recipes/did-it-take.md, and in what-i-asked-for.md (block 4), run as printed, against a server that does its half.
// Blocks 2 and 6 press by keyboard: now and then the test's Firefox gives the page a mouseup without its mousedown, and the press is lost.
// ONLY=1,2 runs some blocks. Controls change the page or the server and must come out the other way.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps, options) => !only || only.includes(title.split(':')[0]) ? run(title, steps, options) : null
const recipe = ['did-it-take', 'what-i-asked-for'].map((name) => readFileSync(new URL(`../recipes/${name}.md`, import.meta.url), 'utf8')).join('\n')
const [press, list, grey] = ['<form id="batch"', '<form id="find"', 'id="send"'].map((mark) => [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]).find((code) => code.includes(mark)))
if (!press || !list || !grey) throw new Error('the recipe no longer holds its three pieces')

// The server's half. The batch carries its key, so writing one is writing the other.
// fail: 'lost' saves, then closes the connection without answering; 'dropped' closes it before saving; 'mute' never answers; 'broken' is a 500 with no words. times: how many arrivals fail.
async function serve({ page = press, work = 0, fail = '', times = Infinity, unique = true, cache = '', held = true } = {}) {
  const batches = [], arrivals = [], labels = []
  let keys = 1
  const s = { batches, arrivals, labels, fail, times, work }
  const server = createServer((request, response) => {
    let text = ''
    request.on('data', (chunk) => { text += chunk })
    request.on('end', async () => {
      const url = new URL(request.url, 'http://x'), sent = new URLSearchParams(text), json = request.headers.accept === 'application/json'
      const html = (status, { words = '', from = new URLSearchParams(), key = `k-${++keys}` } = {}) => {
        let body = page.replace('value="k-1"', `value="${key}"`).replace('role="status"></p>', `role="status">${words}</p>`)
        for (const name of ['fruit', 'kilos']) body = body.replace(`name="${name}"`, `name="${name}" value="${from.get(name) ?? ''}"`)
        response.writeHead(status, { 'content-type': 'text/html', ...(cache && { 'cache-control': cache }) }).end(`<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="data:,"><title>The harvest</title>${body}`)
      }
      if (url.pathname === '/picked/rows') return response.writeHead(302, { location: '/sign-in' }).end() // her session has ended
      if (url.pathname === '/sign-in') return response.writeHead(200, { 'content-type': 'text/html' }).end('<form><label>Password <input type="password"></label></form>')
      if (request.method === 'GET') return html(200, { words: url.searchParams.get('words') ?? '' })
      arrivals.push(sent.get('do'))
      const failing = s.fail && s.times-- > 0 ? s.fail : ''
      if (failing === 'mute') return
      if (failing === 'dropped') return request.socket.destroy()
      const what = `${sent.get('fruit')}, ${sent.get('kilos')} kg`
      const answer = (status, words, key) => {
        if (failing === 'lost') return request.socket.destroy()
        if (json) return response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify({ words, key }))
        if (status === 200) return response.writeHead(303, { location: `/?words=${encodeURIComponent(words)}` }).end()
        html(status, { words, from: sent, key: key ?? sent.get('key') })
      }
      if (failing === 'broken') return response.writeHead(500).end('<h1>Bad gateway</h1>')
      if (!(Number(sent.get('kilos')) > 0)) return answer(422, `Not added: ${what}. Write the kilos as a number.`)
      const fields = JSON.stringify([...sent].filter(([name]) => name !== 'key' && name !== 'do')) // the button is not one of them
      const label = (batch) => { if (sent.get('do') !== 'label' || labels.includes(batch)) return ''; labels.push(batch); return ' The label is printing.' }
      const known = unique && batches.find((batch) => batch.key === sent.get('key'))
      if (!known) {
        const batch = { key: sent.get('key'), what, fields }
        batches.push(batch)
        batch.done = new Promise((done) => setTimeout(done, s.work))
        await batch.done
        return answer(200, `Added: ${what}.${label(batch)}`, `k-${++keys}`)
      }
      if (known.fields !== fields) return answer(409, `Not added yet: ${what}. This form has already added ${known.what}. Press again to add this one too.`, `k-${++keys}`)
      if (held) await known.done
      answer(200, `Added once: ${what}.${label(known)} To add another like it, write it again.`, `k-${++keys}`)
    })
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  return Object.assign(s, { at: `http://127.0.0.1:${server.address().port}`, stop: () => { server.closeAllConnections(); server.close() } })
}

const active = (page) => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.value || document.activeElement.name || document.activeElement.id)
const words = (page) => page.textContent('#said')
const voice = (page) => page.evaluate(() => document.querySelector('#said').getAttribute('role'))
const fill = async (page, fruit = 'Quince', kilos = '9') => { await page.fill('[name=fruit]', fruit); await page.fill('[name=kilos]', kilos) }
const rested = (page) => page.waitForFunction(() => !document.querySelector('[aria-busy]') && document.querySelector('#said').textContent, null, { timeout: 15_000 })
  .catch(async () => { throw new Error(`no words after 15 s: ${JSON.stringify(await page.evaluate(() => [location.pathname, said.textContent, batch.fruit.value, batch.kilos.value, document.querySelectorAll('[aria-busy]').length]))}`) })
const names = (s) => s.batches.map((batch) => batch.what)
const swap = (code, from, to) => { if (!code.includes(from)) throw new Error(`no ${from}`); return code.replace(from, to) }
const onServer = async (page, options, steps) => { const s = await serve(options); try { await page.goto(`${s.at}/`); await steps(s) } finally { await page.goto('about:blank').catch(() => {}); s.stop() } }

await probe('1: one press, two presses', async ({ page, engine, see, expect }) => {
  const add = page.locator('[value=add]'), label = page.locator('[value=label]')
  await onServer(page, { work: 700 }, async (s) => {
    await add.click(); expect('an empty field is refused by the browser, and nothing is left busy', [s.arrivals.length, await page.locator('[aria-busy]').count(), await words(page)], [0, 0, ''])
    await fill(page); await page.click('#last')
    expect('the toggle shows, and sends nothing', [await page.isVisible('#year'), await page.getAttribute('#last', 'aria-pressed'), s.arrivals.length], [true, 'true', 0])
    await label.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect('while it waits: words, busy, focus', [await words(page), await label.getAttribute('aria-busy'), await active(page)], ['Adding Quince, 9 kg…', 'true', 'label'])
    await page.keyboard.press('Enter'); await add.click(); await rested(page)
    expect('the same button and the other one, pressed while it waited', [s.arrivals, names(s), await words(page), await active(page)], [['label'], ['Quince, 9 kg'], 'Added: Quince, 9 kg. The label is printing.', engine === 'webkit' ? 'body' : 'add'])
  })
  // The answer is quicker than the second click. The flag is down again: only the key is left.
  for (const [how, code, want] of [['as printed', press, 1], ['control: a new key at every yes', swap(press, 'if (answer.ok) next = reply.key', 'if (answer.ok) key.value = reply.key'), 2]]) {
    await onServer(page, { page: code }, async (s) => {
      await fill(page); await add.click(); await page.waitForTimeout(200); await add.click(); await page.waitForTimeout(300)
      expect(`second click after a quick yes, ${how}: arrivals, batches`, [s.arrivals.length, s.batches.length], [2, want])
      if (want === 1) {
        expect('its words', await words(page), 'Added once: Quince, 9 kg. To add another like it, write it again.')
        await page.keyboard.press('Tab'); await label.click(); await page.waitForTimeout(300)
        expect('then the label button, nothing written: batches, labels, words', [s.batches.length, s.labels.length, await words(page)], [1, 1, 'Added once: Quince, 9 kg. The label is printing. To add another like it, write it again.'])
        await fill(page); await add.click(); await page.waitForTimeout(300)
        expect('the same written again: a second equal batch', [names(s), await words(page)], [['Quince, 9 kg', 'Quince, 9 kg'], 'Added: Quince, 9 kg.'])
        await fill(page, 'Medlar', '2'); await add.click(); await page.waitForTimeout(300); expect('then another batch', names(s), ['Quince, 9 kg', 'Quince, 9 kg', 'Medlar, 2 kg'])
      }
    })
  }
  await onServer(page, { work: 500 }, async (s) => {
    await fill(page); await add.click(); await fill(page, 'Medlar', '2'); await rested(page)
    expect('typed on during the wait: the words name what was sent, the field keeps the letters', [await words(page), await page.inputValue('[name=fruit]')], ['Added: Quince, 9 kg.', 'Medlar'])
    await add.click(); await page.waitForTimeout(100); await rested(page)
    expect('then pressed', names(s), ['Quince, 9 kg', 'Medlar, 2 kg'])
  })
  await onServer(page, { work: 500, page: swap(press, 'if (waiting) return', '') }, async (s) => {
    await fill(page); await add.click(); await page.waitForTimeout(100); await label.click(); await page.waitForTimeout(1200)
    see('control: no flag, both buttons pressed', { arrivals: s.arrivals, batches: names(s), words: await words(page) })
  })
})

await probe('2: refused, lost, broken, never answered', async ({ page, see, expect }) => {
  const add = page.locator('[value=add]'), press1 = async () => { await add.press('Enter'); await page.waitForTimeout(50); await rested(page) }
  await onServer(page, {}, async (s) => {
    await fill(page, 'Quince', 'nine'); await press1()
    expect('refused, and it interrupts', [await words(page), s.batches.length, await voice(page)], ['Not added: Quince, nine kg. Write the kilos as a number.', 0, 'alert'])
    await page.fill('[name=kilos]', '9'); await press1(); expect('corrected', names(s), ['Quince, 9 kg'])
  })
  for (const [how, unique] of [['the server knows the key', true], ['control: it does not', false]]) {
    await onServer(page, { fail: 'lost', unique }, async (s) => {
      await fill(page); await press1()
      see(`lost, ${how}: arrivals for one press, batches`, [s.arrivals.length, s.batches.length])
      expect('lost: the words, and they interrupt', [await words(page), await voice(page)], ['We could not tell whether Quince, 9 kg was added. Press again: it will not be added twice.', 'alert'])
      s.fail = ''; const before = s.batches.length; await press1()
      expect(`lost, then pressed again, ${how}: batches more`, s.batches.length - before, unique ? 0 : 1)
      if (unique) expect('one batch in all, and the words', [names(s), await words(page)], [['Quince, 9 kg'], 'Added once: Quince, 9 kg. To add another like it, write it again.'])
    })
  }
  await onServer(page, { fail: 'lost' }, async (s) => {
    await fill(page); await press1(); s.fail = ''; await page.locator('[value=label]').click(); await page.waitForTimeout(300)
    expect('lost, then the label button: one batch, one label', [names(s), s.labels.length], [['Quince, 9 kg'], 1])
  })
  await onServer(page, { fail: 'lost' }, async (s) => {
    await fill(page); await press1(); s.fail = ''
    await page.fill('[name=kilos]', '8'); await press1()
    expect('lost, corrected, pressed: nothing silent', [await words(page), names(s)], ['Not added yet: Quince, 8 kg. This form has already added Quince, 9 kg. Press again to add this one too.', ['Quince, 9 kg']])
    await press1(); expect('pressed again', names(s), ['Quince, 9 kg', 'Quince, 8 kg'])
  })
  // She types another batch while she waits, and the first never arrived.
  const lostAnswer = 'We could not tell whether Quince, 9 kg was added. '
  for (const [how, code, want] of [['as printed', press, 'The form now holds something else. Look in the list before you send that.'], ['control: one sentence for both', swap(press, '(typed\n', '(false\n'), 'Press again: it will not be added twice.']]) {
    await onServer(page, { fail: 'dropped', page: code }, async (s) => {
      await page.route('**/batches', async (route) => { await new Promise((done) => setTimeout(done, 400)); await route.continue() })
      await fill(page); await add.click(); await fill(page, 'Medlar', '2'); await page.waitForTimeout(50); await rested(page)
      expect(`dropped, typed on meanwhile, ${how}`, [await words(page), s.batches.length], [lostAnswer + want, 0])
      s.fail = ''; await press1(); expect('  pressing then sends the other batch: the quince is lost, and the yes waits its turn', [names(s), await words(page), await voice(page)], [['Medlar, 2 kg'], 'Added: Medlar, 2 kg.', 'status'])
      await page.unroute('**/batches')
    })
  }
  await onServer(page, { fail: 'broken' }, async () => { await fill(page); await press1(); expect('a 500 is not a refusal', (await words(page)).startsWith('We could not tell'), true) })
  // Stop waiting, as the recipe describes it: one controller, aborted by the button or by the clock.
  const stop = (signal) => swap(swap(swap(press, '<button type="button" id="last"', '<button type="button" id="stop" hidden>Stop waiting</button>\n  <button type="button" id="last"'),
    'let words, yes\n', `const giveUp = new AbortController(), stop = document.getElementById('stop')
    const late = setTimeout(() => giveUp.abort(), 10_000)
    stop.hidden = false
    stop.onclick = () => { button.focus(); giveUp.abort() }
    let words, yes\n`), 'signal: AbortSignal.timeout(10_000)', `signal: ${signal}`).replace("button?.removeAttribute('aria-busy')", "button?.removeAttribute('aria-busy'); clearTimeout(late); stop.hidden = true")
  await onServer(page, { fail: 'mute', page: stop('giveUp.signal') }, async () => {
    await fill(page); await add.click(); await page.focus('#stop'); await page.keyboard.press('Enter'); await rested(page); await page.waitForTimeout(100)
    expect('Stop: focus, hidden, words', [await active(page), await page.isVisible('#stop'), (await words(page)).startsWith('We could not tell')], ['add', false, true])
    const t = Date.now(); await press1(); expect('and the clock still ends the wait', [(await words(page)).startsWith('We could not tell'), Date.now() - t >= 9_900], [true, true])
  })
  await onServer(page, { fail: 'mute' }, async () => {
    await fill(page); const t = Date.now(); await press1()
    expect('no answer: the words, after ten seconds, and no longer busy', [(await words(page)).startsWith('We could not tell'), Date.now() - t >= 10_000, await page.locator('[aria-busy]').count()], [true, true, 0])
  })
})

await probe('3: before the script', async ({ page, engine, see, expect }) => {
  const add = page.locator('[value=add]'), label = page.locator('[value=label]')
  await onServer(page, {}, async (s) => {
    await fill(page); await page.click('#last'); expect('the toggle sends nothing', s.arrivals.length, 0)
    await label.click(); await page.waitForURL(/words=/)
    expect('which button, and the words', [s.arrivals, await words(page)], [['label'], 'Added: Quince, 9 kg. The label is printing.'])
    await page.reload(); expect('reload adds nothing', s.batches.length, 1)
  })
  await onServer(page, { work: 500 }, async (s) => {
    await fill(page); await add.dblclick({ noWaitAfter: true }); await page.waitForTimeout(1500)
    expect('double click: one batch', s.batches.length, 1); see('double click: arrivals', s.arrivals.length)
  })
  // Lost, then Back, then pressed again. no-store gives the page a new key on the way back. WebKit stays on the form, so it has no Back to try.
  for (const cache of ['', 'private, no-cache', 'no-store']) {
    await onServer(page, { fail: 'lost', cache }, async (s) => {
      await fill(page); await add.click({ noWaitAfter: true }); await page.waitForTimeout(1500)
      const stayed = await page.locator('#batch').count().catch(() => 0)
      if (!stayed) { await page.goBack().catch(() => {}); await page.waitForTimeout(500) }
      const field = await page.inputValue('[name=fruit]')
      s.fail = ''; if (!field) await fill(page)
      await add.click(); await page.waitForTimeout(700)
      see(`lost, ${stayed ? 'the page stayed' : 'Back'}, pressed again (${cache || 'no cache header'}): text kept, batches, words`, [field, names(s), await words(page).catch(() => 'no page')])
      if (cache !== 'no-store') expect(`${cache || 'no cache header'}: one batch`, s.batches.length, 1)
      else if (engine !== 'webkit') expect('control: no-store: two batches', s.batches.length, 2)
    })
  }
  await onServer(page, {}, async (s) => {
    await fill(page); await add.click(); await page.waitForURL(/words=/); await page.goBack(); await page.waitForTimeout(400)
    await fill(page, 'Quince', '8'); await add.click(); await page.waitForTimeout(600)
    see('saved, Back, corrected, pressed', [names(s), await words(page), await page.inputValue('[name=kilos]')])
    if (s.batches.length === 1) { await add.click(); await page.waitForTimeout(600); expect('pressed again', names(s), ['Quince, 9 kg', 'Quince, 8 kg']) }
  })
}, { javaScriptEnabled: false })

// The next key lives in the script, the used one in the page. What does the browser bring back?
await probe('6: a used key comes back', async ({ page, engine, see, expect }) => {
  const press1 = async () => { await page.locator('[value=add]').press('Enter'); await page.waitForTimeout(50); await rested(page) }
  const plain = swap(press, ' autocomplete="off"', '')
  for (const [how, code] of [['as printed', press], ['control: no autocomplete', plain]]) for (const by of ['reload', 'Back']) {
    await onServer(page, { page: code, cache: 'private, no-cache' }, async (s) => {
      await fill(page); await press1(); await fill(page, 'Medlar', '2'); await press1()
      if (by === 'reload') await page.reload()
      else { await page.goto(`${s.at}/sign-in`); await page.goBack() }
      await page.waitForTimeout(300)
      const key = await page.inputValue('[name=key]'), used = s.batches.some((batch) => batch.key === key)
      see(`${by}, ${how}: key, used before`, [key, used])
      if (by === 'reload') expect('  used', used, code === plain && engine === 'firefox')
      await fill(page, '', ''); await fill(page, 'Sorb', '3'); await press1()
      expect('  a new batch', [s.batches.length, (await words(page)).slice(0, 9)], used ? [2, 'Not added'] : [3, 'Added: So'])
      if (used) { await press1(); expect('  pressed again, as the words say', names(s), ['Quince, 9 kg', 'Medlar, 2 kg', 'Sorb, 3 kg']) }
      if (by === 'reload') return
      // Back once more, and now a batch equal to the one that used the key
      await page.goto(`${s.at}/sign-in`); await page.goBack(); await page.waitForTimeout(300)
      const again = await page.inputValue('[name=key]'), same = s.batches.find((batch) => batch.key === again)
      if (!same) return see('  Back again: an unused key', again)
      const write = async () => { await fill(page, '', ''); await fill(page, ...same.what.replace(' kg', '').split(', ')); await press1() }
      const count = s.batches.length
      await write(); expect('  Back again, an equal batch', [s.batches.length - count, (await words(page)).slice(0, 10)], [0, 'Added once'])
      await write(); expect('  written again, as the words say', s.batches.length - count, 1)
    })
  }
})

await probe('4: the old answer', async ({ page, blank, expect }) => {
  const rows = { Ada: '<ul><li>Quince</li></ul>', Bruno: '<ul><li>Medlar</li></ul>' }
  let how = 'ok'
  const answering = async (route) => {
    const picker = new URL(route.request().url()).searchParams.get('picker'), now = how
    await new Promise((done) => setTimeout(done, picker === 'Ada' ? 900 : 200))
    if (now === 'fail') return route.fulfill({ status: 500, body: '<h1>Oops</h1>' }).catch(() => {})
    if (now === 'lost') return route.abort().catch(() => {})
    route.fulfill({ contentType: 'text/html', body: now === 'none' ? '\n' : rows[picker] }).catch(() => {})
  }
  await page.route('**/picked/rows?*', answering)
  const show = async (picker) => { await page.selectOption('[name=picker]', picker); await page.locator('#find button').focus(); await page.keyboard.press('Enter') }
  const seen = () => page.evaluate(() => [document.querySelector('#state').textContent, document.querySelector('#rows').textContent])
  for (const [name, code, want] of [['as printed', list, ["Bruno's batches, as of now.", 'Medlar']], ['control: no comparison', swap(list, 'if (mine !== latest) return', ''), ["Ada's batches, as of now.", 'Quince']]]) {
    await blank(code); await show('Ada'); await show('Bruno'); await page.waitForTimeout(1300)
    expect(`Ada asked, then Bruno, ${name}`, [await page.inputValue('[name=picker]'), ...await seen()], ['Bruno', ...want])
  }
  await page.unroute('**/picked/rows?*')
  for (const [name, code, want] of [['as printed', list, ["We could not load Ada's batches. There may be some. Press Show to try again.", 0]], ['control: no question about a redirect', swap(list, ' && !answer.redirected', ''), ["Ada's batches, as of now.", 1]]]) {
    await onServer(page, { page: code }, async () => {
      await show('Ada'); await page.waitForTimeout(400)
      expect(`the session has ended, ${name}: words, password fields`, [await page.textContent('#state'), await page.locator('#rows [type=password]').count()], want)
    })
  }
  await page.route('**/picked/rows?*', answering)
  await blank(list); await show('Ada'); await page.waitForTimeout(1100)
  how = 'fail'; await show('Ada'); await page.waitForTimeout(100); expect('asked again: the old rows stay', await seen(), ["Reading Ada's batches…", 'Quince'])
  await page.waitForTimeout(1000); expect('and failed', await seen(), ["We could not read Ada's batches again. These are from before.", 'Quince'])
  await show('Bruno'); await page.waitForTimeout(50); expect('another question: the old rows go', (await seen())[1], '')
  await page.waitForTimeout(400); expect('failed', await seen(), ["We could not load Bruno's batches. There may be some. Press Show to try again.", ''])
  how = 'lost'; await show('Bruno'); await page.waitForTimeout(400); expect('lost', (await seen())[0].startsWith('We could not load'), true)
  how = 'none'; await show('Bruno'); await page.waitForTimeout(400); expect('none, and the focus still on Show', [...await seen(), await page.evaluate(() => document.activeElement.textContent)], ['Bruno has no batches yet.', '', 'Show'])
  how = 'fail'; await show('Bruno'); await page.waitForTimeout(400); expect('none, asked again, failed: nothing is said to be from before', (await seen())[0], "We could not load Bruno's batches. There may be some. Press Show to try again.")
})

await probe('5: unavailable, and the kit', async ({ page, blank, engine, see, expect }) => {
  await blank(grey.replace('// send it', 'window.gone = true'))
  await page.focus('#send'); await page.keyboard.press('Enter'); await page.keyboard.press('Space')
  expect('unavailable: pressed, nothing sent, focus stays', [await page.evaluate(() => window.gone ?? false), await active(page)], [false, 'send'])
  await page.evaluate(() => document.querySelector('#send').setAttribute('aria-disabled', 'false')); await page.keyboard.press('Enter')
  expect('control: available, sent', await page.evaluate(() => window.gone ?? false), true)

  // A busy button keeps its name however its words are written. In forced colours only words in a span stay unseen.
  await blank('<button type="button" aria-busy="true"><span>Send</span></button> <button type="button" aria-busy="true">Save</button>')
  expect('the kit: words in a span, bare words, found by name', [await page.getByRole('button', { name: 'Send' }).count(), await page.getByRole('button', { name: 'Save' }).count()], [1, 1])
  // Two words in a button of one width: the pictures differ only if the words are drawn.
  const picture = async (words, focus) => {
    await blank(`<p style="padding:8px">${words}</p>`)
    if (focus) await page.focus('button')
    return (await page.locator('p').screenshot()).toString('base64')
  }
  const button = (words, busy = ' aria-busy="true"') => `<button type="button"${busy} style="inline-size:10em">${words}</button>`
  const drawn = async (write, focus) => await picture(write('MMMM'), focus) !== await picture(write('IIII'), focus)
  for (const forced of ['none', 'active']) {
    await page.emulateMedia({ forcedColors: forced, reducedMotion: 'reduce' })
    for (const focus of [false, true]) {
      const bare = forced === 'active' && (focus || engine === 'chromium')
      expect(`forced colours ${forced}, focus ${focus}: busy words drawn, bare and in a span`, [await drawn((w) => button(w), focus), await drawn((w) => button(`<span>${w}</span>`), focus)], [bare, false])
    }
  }
  expect('control: the words of a button that is not busy are drawn', await drawn((w) => button(w, ''), false), true)
})
