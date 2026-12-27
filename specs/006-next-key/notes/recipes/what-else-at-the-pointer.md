# What else, at the pointer: which event opens the menu

## The answer

Listen to `contextmenu`; if a pointer is down, open after it lifts, otherwise at once. Candidate two passed every case run except Control with a click in Playwright's Firefox, which sent no `contextmenu`. Candidate one, waiting for `pointerup` and the right button, gives a long press nothing while still cancelling the browser's menu (simulated).

Try both on [the page](./what-else-at-the-pointer.html). The [probe](../../probes/recipe-what-else-at-the-pointer.mjs) runs on that same page.

```js
// table: the rows' container. menu: an <insufferable-menu popover> outside it.
let held = false, selected = false
addEventListener('pointerdown', (event) => { const s = getSelection(); held = true; selected = !s.isCollapsed && s.containsNode(event.target, true) }, true)
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { held = false }, true)
addEventListener('keydown', () => { held = selected = false }, true)

function place(row, x, y) {
  menu.setAttribute('aria-label', `Actions for ${row.dataset.name}`)
  menu.showPopover({ source: row })
  menu.style.left = `${Math.max(8, Math.min(x, innerWidth - menu.offsetWidth - 8))}px`
  menu.style.top = `${Math.max(8, Math.min(y, innerHeight - menu.offsetHeight - 8))}px`
}

table.addEventListener('contextmenu', (event) => {
  const row = event.target.closest('tbody tr')
  if (!row || selected || event.target.closest('a[href]')) return // the browser's menu
  event.preventDefault()
  const open = () => place(row, event.clientX, event.clientY)
  if (!held) return open()
  const release = new AbortController()
  for (const type of ['pointerup', 'pointercancel'])
    addEventListener(type, () => { release.abort(); setTimeout(open) }, { capture: true, signal: release.signal })
})
table.addEventListener('keydown', (event) => {
  const row = event.target.closest('tbody tr')
  if (!row || !(event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey))) return
  event.preventDefault()
  const r = row.cells[0].getBoundingClientRect()
  place(row, r.left + 16, r.bottom)
})
menu.addEventListener('contextmenu', (event) => event.preventDefault())
```

```css
#menu { position: fixed; inset: auto; margin: 0; position-area: none; position-try-fallbacks: none; }
```

## What I saw

**Observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, on this Mac.

| Case | Candidate one | Candidate two |
| --- | --- | --- |
| Right click held 300 ms, on all three rows | stays open; pointer moved off the table: nothing opens | stays open, moved or not |
| Control with a click | opens | opens; not in Firefox |
| Shift+F10, ContextMenu key | once, at the first cell's lower left | the same |
| Link, or text already selected | browser's menu lost | kept |
| `contextmenu` after release (**simulation**) | opens | opens |
| Touch `contextmenu`, finger up or down (**simulation**) | nothing, browser's menu cancelled | opens |

- **Control, opening directly on `contextmenu`:** all three kept the menu only when it lay under a still pointer. The map saw Firefox close it even then; I did not.
- **Focus:** Escape and choosing return it to the row in all three, with no app code. A row that cannot take focus leaves it on the page's body. The app's own return changed one thing: WebKit, after a click on another button.
- **Name:** unnamed without help. `aria-label` works. The row gets no `aria-expanded`.
- **A shared menu with a `commandfor` button on each row** is named after the *first* row's button, and `aria-label` does not win. This is a fault to report against `menu.ts`. So the page's "More" buttons open by `click`.
- **Outer popover:** with `source: row` it stays open; without, it closes. Practical-pig's comment holds.
- **Corner:** with `position-area` written off, the menu stays inside. Left to `menu.css`, Chromium and WebKit put it off the window, and Firefox away from the pointer. Practical-pig writes it off.
- **Without the "More" button**, keys reach the two focusable rows only. The third row is lost to the keyboard.

## Which system does what

| System | Right click or long press | Evidence |
| --- | --- | --- |
| Any | `contextmenu` follows the press; before or after release depends on platform | **read**, [UI Events](https://w3c.github.io/uievents/#event-type-contextmenu), a *must* |
| Keyboard, voice | `pointerType` empty, `pointerId` -1 | **read**, [Pointer Events](https://www.w3.org/TR/pointerevents3/#the-click-auxclick-and-contextmenu-events), a *must* |
| Windows | after release | **read**, [MDN on Firefox's menu setting](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/browserSettings/contextMenuShowEvent), about the browser's menu, not the event |
| macOS, Linux | on press | the same source; macOS observed, except Control-click in Firefox |
| Safari on iOS | no event | **read**, [MDN compatibility data](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event#browser_compatibility), [WebKit bug 213953](https://bugs.webkit.org/show_bug.cgi?id=213953) |
| Chrome on Android | event during a long press | **read**, weakly: another project's [emulator run](https://github.com/meta/astryx/pull/14374). Its compatibility entry only mirrors desktop |
| Firefox on Android | unknown | nothing read that I would rely on |
| Firefox anywhere, Shift with right click | browser's menu, no event | **read**, MDN, same page |

## What surprised me

- Focus returns by itself.
- WebKit selects the word under a right click before `contextmenu`. Asking about selection then would hand every click on text to the browser. Hence the question at `pointerdown`.
- `setTimeout` was not needed: opening inside `pointerup` stayed open in all three. I kept it, because I did not check the specification's order.

## What I could not settle

- A real long press: the event's `pointerType` and `buttons`, and whether `pointerup` or `pointercancel` follows. The page writes all of it.
- On iOS, the "More" button is then the only road (**reasoned**). Android's text selection by long press gives way to our menu on rows (**reasoned**).
- Control with a click in installed Firefox on a Mac.
- Shift+F10 on real Windows and Linux, where a `contextmenu` may follow. The script cancels one that lands in the menu (**simulated** only).
- Screen readers and dictation: not run.
