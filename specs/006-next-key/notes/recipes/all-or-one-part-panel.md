# What a panel loses that a fold keeps

**The answer.** A few lines in the app win back the link, the keyboard and paper. Not Find, nor two passages together. The late script can be answered too, but the price is higher, so a passage that is long to read still should not be in a panel.

Probes: [panel](../../probes/recipe-all-or-one-part-panel.mjs), [late script](../../probes/recipe-all-or-one-part-late.mjs). Engines: Playwright Chromium 153, Firefox 155, WebKit 26.6. *Observed* means in all three unless said.

## What I saw

- *Observed.* One link to the third passage: the fold opens, scrolls, and the next Tab goes into the passage. The panel as shipped stays hidden, the page does not scroll, the address changes all the same, and Tab does not reach the passage.
- *Observed.* With the ten lines, the next Tab goes into the passage, after a click and on a fresh visit.
- *Observed.* The ten lines fail on the same link followed again. They also throw on `#%E0`, and after a fresh visit at such an address no later link works, because the listener was never added. `#nothing` and `#m=3d&x=1` are fine.
- *Observed.* Cure A, listening for the click, closes the hole in five more lines. It leaves a cancelled link and a Command-click alone, and Enter works. Control-click on Windows is untried.
- *Observed.* Cure B, removing the fragment when a tab is chosen, takes seven lines and closes the hole. It adds a history entry, so one Back changes nothing visible. It also strips the address when the app has refused the choice. Reload then shows the first tab, where the other versions show the linked passage although the reader had chosen another. I would not take B.
- *Observed.* An app that cancels `--select` keeps tab One selected and panel Three hidden. The link does nothing, silently. Only the address names a passage that is not shown.
- *Observed.* Print shows the first panel only; `@media print { [role=tabpanel][hidden] { display: block !important } }` brings all three.
- *Read.* The author's tools never link to a passage inside a panel. In `practical-pig/app/pick.html` the tabs switch views (350-353), the app cancels `--select` (888), writes the view into the address (1037) and reads it only at start (2504-2505). In `tabularius/src/inspect/app.js` the address chooses the tab (145-169, 1961-1965, 2006). Its `#tabula-L…` (1149) is only a flag.

## The late script

- *Observed.* As shipped, the third passage vanishes and focus falls to `body`. Marking the third tab in the markup only moves the loss to whoever is reading the first.
- *Observed.* [`blocking="render"`](https://html.spec.whatwg.org/multipage/urls-and-fetching.html#blocking-attributes) in the head: Chromium painted nothing until the script came, still nothing after 11 s. WebKit painted at 5 s with the script still held. Firefox 155 ignores it. With a 404 everything shows. [MDN's data](https://github.com/mdn/browser-compat-data/blob/main/html/elements/script.json) says Chrome 105, Safari 18.2, Firefox 162. The specification lets a browser [stop waiting](https://html.spec.whatwg.org/multipage/dom.html#render-blocking-mechanism).
- *Observed.* The lines below kept the passage, its place on screen and the focus, for the third and second passages.

## The lines

After `tabs.js`, in a module:

```js
const reveal = () => {
  let id
  try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }
  const target = document.getElementById(id)
  const panel = target?.closest('[role=tabpanel][hidden]')
  if (!panel) return
  document.querySelector('insufferable-tabs > [aria-controls="' + CSS.escape(panel.id) + '"]')?.click()
  target.scrollIntoView()
}
await customElements.whenDefined('insufferable-tabs')
reveal()
addEventListener('hashchange', reveal)
addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]')
  if (!link || link.target || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (link.href === location.href) reveal()
})
```

For the late script, a file imported **before** the element, in one module: `import './mark.js'; import './tabs.js'`. An inline script before the `import` will not do, since imports run first.

```js
for (const strip of document.querySelectorAll('insufferable-tabs')) {
  const tabs = [...strip.querySelectorAll(':scope > button[aria-controls]')]
  const panel = (tab) => document.getElementById(tab.getAttribute('aria-controls'))
  const middle = ({ top, bottom }) => top < innerHeight / 2 && bottom > innerHeight / 2
  const tab = tabs.find((t) => panel(t)?.contains(document.activeElement)) ?? tabs.find((t) => panel(t) && middle(panel(t).getBoundingClientRect()))
  if (!tab) continue
  const top = panel(tab).getBoundingClientRect().top
  for (const t of tabs) t.setAttribute('aria-selected', t === tab)
  customElements.whenDefined('insufferable-tabs').then(() => scrollBy(0, panel(tab).getBoundingClientRect().top - top))
}
```

**What they still do not do.** Find and two passages at once. A panel inside a panel. An app that refuses, or answers late: nothing is shown or scrolled for it. The address is not updated when the reader chooses a tab. `mark.js` overrides the author's mark, and on a short page may pick a panel nobody was reading. The two were not tried together: `reveal` may pull a reader back to the address's target (*reasoned*).

## What surprised me

The ten lines already place the keyboard rightly. In WebKit, a script held 1.5 s delayed the first paint even without the attribute, so a short delay there hid nothing anyone had seen.

## What I could not settle

How long installed Safari waits without the attribute. Firefox 162 itself. Scroll restored by reload or Back, which `scrollIntoView` may override. Screen readers and installed browsers.
