// Return, send on, or leave alone: who names the next place when the thing holding the focus goes away.
//   1 a dialog's four endings. 2 a late answer and three guards. 3 a late refusal. 4 a message that leaves.
//   5 when the engine says the focus is on the body. The controls: platform alone, and dev/toast.html as it stands.
import { probe } from './browser.mjs'

const who = () => { const e = document.activeElement; return !e || e === document.body ? 'body' : e.id || e.getAttribute('aria-label') || e.textContent.trim() || e.tagName }
const rows = (n) => Array.from({ length: n }, (_, i) => `<li id="r${i}"><a href="#q${i}" id="open${i}">Batch ${i}</a> <button type="button" id="del${i}">Delete ${i}</button></li>`).join('')

await probe('put me back', async ({ page, base, engine, see, expect, blank }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const focus = () => page.evaluate(who)
  const press = (k) => page.keyboard.press(k)
  const wait = (ms) => page.waitForTimeout(ms)
  const enterOn = async (sel) => { await page.focus(sel); await press('Enter') }
  // Presses from where the focus is to `id`, in the one direction the document order gives, so that a wrap round the page's end does not count.
  // From the body only Tab is counted, from wherever the engine says it starts. Ends with the focus on `id`.
  const presses = async (id) => {
    const back = await page.evaluate((i) => document.activeElement !== document.body && Boolean(document.activeElement.compareDocumentPosition(document.getElementById(i)) & Node.DOCUMENT_POSITION_PRECEDING), id)
    for (let n = 0; n <= 80; n++) {
      if (await page.evaluate((i) => document.activeElement.id === i, id)) return n
      await press(back ? `Shift+${tab}` : tab)
    }
    return 'not reached'
  }

  // 1. Add a batch, four endings.
  const batch = (how, attr, when) => `<style>li{height:40px}</style>
    <h2 id="heading" tabindex="-1">Pantry</h2>
    <button id="add" commandfor="d" command="show-modal">Add a batch</button>
    <ul id="list">${rows(30)}</ul>
    <dialog id="d" aria-label="Add a batch"><form method="dialog"><input id="name" autofocus><button id="ok" value="ok">Add</button></form></dialog>
    <script>
      const full = () => ${attr === 'aria' ? "add.setAttribute('aria-disabled','true')" : 'add.disabled = true'};
      d.querySelector('form').addEventListener('submit', () => {
        list.insertAdjacentHTML('beforeend', '<li id="new"><a href="#new" id="newlink">New batch</a></li>');
        if ('${how}' === 'full' && '${when}' === 'submit') full();
      });
      d.addEventListener('close', () => {
        if ('${how}' === 'row') newlink.focus();
        if ('${how}' === 'heading') heading.focus();
        if ('${how}' === 'full' && '${when}' === 'close') full();
      });
    </script>`
  for (const [how, attr, when] of [['button', 'disabled'], ['row', 'disabled'], ['heading', 'disabled'], ['full', 'disabled', 'submit'], ['full', 'disabled', 'close'], ['full', 'aria', 'submit'], ['full', 'aria', 'close']]) {
    await blank(batch(how, attr, when), { css: false })
    await enterOn('#add')
    await page.keyboard.type('x')
    await press('Enter')
    await wait(150)
    const landed = await focus()
    const seen = await page.evaluate(() => { const r = document.getElementById('new').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })
    // Two runs, so that one count does not move the start of the other.
    const again = async () => { await blank(batch(how, attr, when), { css: false }); await enterOn('#add'); await page.keyboard.type('x'); await press('Enter'); await wait(150) }
    const toNew = await presses('newlink')
    await again()
    const toAdd = how === 'full' && attr === 'disabled' ? 'unavailable' : await presses('add')
    see(`1 ending=${how} ${how === 'full' ? `${attr}, set at ${when}` : ''}`, { focus: landed, newRowInView: seen, tabsToAdd: toAdd, tabsToNew: toNew })
  }

  // The same dialog from a menu, platform alone.
  await blank(`<button id="more" popovertarget="m">More</button><div id="m" popover><button id="item" commandfor="d" command="show-modal">Add a batch</button></div>
    <dialog id="d"><form method="dialog"><button id="ok" autofocus>Add</button></form></dialog>`, { css: false })
  await enterOn('#more'); await enterOn('#item')
  const menuOpen = await page.evaluate(() => m.matches(':popover-open'))
  await press('Enter'); await wait(100)
  see('1 dialog from a popover menu, platform alone', { menuStillOpenUnderDialog: menuOpen, focusAfter: await focus() })

  // 2. The answer comes late. Delete 20 is confirmed, the dialog closes, the row goes 600 ms later.
  const late = (guard, gone) => `<style>li{height:40px} body{min-height:3000px}</style><input id="search" aria-label="Search">
    <ul>${rows(40)}</ul><dialog id="d"><form method="dialog"><button id="yes" value="yes" autofocus>Delete</button></form></dialog>
    <script>
      let row;
      document.querySelectorAll('[id^=del]').forEach(b => b.onclick = () => { row = b.parentElement; d.showModal(); });
      d.onclose = () => setTimeout(() => {
        const next = row.nextElementSibling.querySelector('button');
        const inside = row.contains(document.activeElement);
        window.was = document.activeElement.id || document.activeElement.tagName;
        ${gone === 'hidden' ? 'row.hidden = true' : 'row.remove()'};
        if ({always: true, body: document.activeElement === document.body, inside}['${guard}']) next.focus();
        window.done = true;
      }, 600);
    </script>`
  for (const gone of ['removed', 'hidden']) for (const guard of ['always', 'body', 'inside']) for (const person of ['waits', 'types', 'clicks away']) {
    await blank(late(guard, gone), { css: false })
    await enterOn('#del20')
    await press('Enter') // confirm
    if (person === 'types') { await page.focus('#search'); await page.keyboard.type('quince', { delay: 180 }) }
    if (person === 'clicks away') { await page.evaluate(() => scrollTo(0, 2500)); await page.mouse.click(700, 400) }
    const before = await page.evaluate(() => scrollY)
    await page.waitForFunction(() => window.done)
    await wait(100)
    const got = await page.evaluate((b) => ({ focus: !document.activeElement || document.activeElement === document.body ? 'body' : document.activeElement.id, typed: search.value, scrolled: Math.round(scrollY - b) }), before)
    const name = `2 row ${gone}, guard=${guard}, person ${person}`
    see(name, got)
    if (guard === 'inside') expect(name, got.focus, { waits: 'del21', types: 'search', 'clicks away': 'body' }[person])
    if (guard === 'always' && person === 'types') expect(`${name}: control, the letters are stolen`, got.focus, 'del21')
    if (guard === 'body' && person === 'clicks away') expect(`${name}: control, moved against their will`, got.focus, 'del21')
    if (guard === 'body' && person === 'waits' && gone === 'hidden') expect(`${name}: asked too soon`, got.focus, 'body')
  }

  // By mouse all the way: where is the focus when the late answer comes?
  await blank(late('inside', 'removed'), { css: false })
  await page.click('#del2'); await page.click('#yes')
  await page.waitForFunction(() => window.done)
  see('2 by mouse only, guard=inside', { whenTheAnswerCame: await page.evaluate(() => window.was), after: await focus() })

  // 3. Refusal: the row went at once and the person was sent to the neighbour; 600 ms later it comes back.
  for (const person of ['waits', 'types', 'moves to another row']) for (const rule of ['platform', 'back if still where put']) {
    await blank(`<input id="search" aria-label="Search"><ul>${rows(6)}</ul><script>
      del2.onclick = () => {
        const row = r2, next = r3, put = del3;
        row.remove(); put.focus();
        setTimeout(() => { next.before(row); if ('${rule}' !== 'platform' && document.activeElement === put) del2.focus(); window.done = true; }, 600);
      };</script>`, { css: false })
    await enterOn('#del2')
    if (person === 'types') { await page.focus('#search'); await page.keyboard.type('quince', { delay: 180 }) }
    if (person === 'moves to another row') await page.focus('#del5')
    await page.waitForFunction(() => window.done)
    see(`3 refusal, ${rule}, person ${person}`, { focus: await focus(), typed: await page.inputValue('#search') })
  }

  // 4. A message that leaves. Control first: dev/toast.html as it stands.
  await page.goto(`${base}/dev/toast.html`)
  await page.waitForFunction(() => typeof saved.onclick === 'function')
  await enterOn('#saved')
  await page.focus('.toast [aria-label=Dismiss]'); await press('Enter'); await wait(100)
  expect('4 control: toast.html, Dismiss by key loses the focus', await focus(), 'body')
  await enterOn('#saved')
  await page.hover('.toast'); await page.focus('.toast button'); await page.mouse.move(1, 700); await wait(3400)
  see('4 control: toast.html, pointer leaves while focus is on Undo', { toasts: await page.locator('.toast').count(), focus: await focus() })

  const message = (rule, causeGoes) => `<h2 id="heading" tabindex="-1">Pantry</h2><ul id="list">${rows(3)}</ul><button id="save" type="button">Save</button><div id="region" role="status"></div><script>
    const cause = ${causeGoes} ? del1 : save;
    cause.onclick = () => {
      const row = r1, next = r2;
      if (${causeGoes}) row.remove();
      region.innerHTML = '<div id="t">Done <button id="undo">Undo</button> <button id="x">Dismiss</button></div>';
      const item = t;
      const leave = (to) => { const within = item.contains(document.activeElement); item.remove();
        if (!within || '${rule}' === 'nothing') return;
        // ponytail: the fallback is the heading; a real list names the neighbour
        (to ?? (cause.isConnected ? cause : ${causeGoes} && '${rule}' === 'neighbour' ? r2.querySelector('button') : cause)).focus(); };
      x.onclick = () => leave();
      undo.onclick = () => { if (${causeGoes}) next.before(row); leave(${causeGoes} ? del1 : null); };
      const timeout = () => { if ('${rule}' === 'stay' && item.contains(document.activeElement)) return void item.addEventListener('focusout', () => setTimeout(timeout, 300), { once: true }); leave(); };
      setTimeout(timeout, 500);
    };</script>`
  for (const causeGoes of [false, true]) for (const rule of ['nothing', 'cause', 'neighbour', 'stay']) {
    const cause = causeGoes ? '#del1' : '#save'
    const got = {}
    for (const how of ['Dismiss', 'Undo', 'time-out']) {
      await blank(message(rule, causeGoes), { css: false })
      await enterOn(cause)
      await page.focus(how === 'Dismiss' ? '#x' : '#undo')
      if (how === 'time-out') { await wait(700); got[how] = `${await focus()}${await page.locator('#t').count() ? ' (message still there)' : ''}` }
      else { await press('Enter'); await wait(50); got[how] = await focus() }
    }
    see(`4 cause ${causeGoes ? 'gone' : 'stays'}, rule=${rule}`, got)
  }

  // 5. When does the engine say the focus is on the body?
  for (const way of ['parent hidden', 'class display:none', 'removed', 'disabled', 'fieldset disabled']) {
    await blank(`<style>.off{display:none}</style><fieldset id="f"><div id="p"><button id="b">b</button></div></fieldset>`, { css: false })
    await page.focus('#b')
    const got = await page.evaluate(async (way) => {
      const events = []
      for (const t of ['blur', 'focusout']) b.addEventListener(t, () => events.push(t))
      const at = () => document.activeElement === document.body ? 'body' : document.activeElement?.id ?? 'null'
      const frame = () => new Promise((r) => requestAnimationFrame(r))
      ;({ 'parent hidden': () => p.hidden = true, 'class display:none': () => p.classList.add('off'), removed: () => b.remove(), disabled: () => b.disabled = true, 'fieldset disabled': () => f.disabled = true })[way]()
      const s = { atOnce: at() }
      await null; s.microtask = at()
      await frame(); s.inFrame = at()
      await frame(); await new Promise((r) => setTimeout(r)); s.afterFrame = at()
      await new Promise((r) => setTimeout(r, 100)); s.after100 = at()
      return { ...s, events }
    }, way)
    see(`5 ${way}`, got)
    if (way === 'removed') expect('5 removal is told at once', got.atOnce, 'body')
  }
}, { viewport: { width: 800, height: 600 } })
