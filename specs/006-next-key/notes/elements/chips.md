# Chips

## The answer

The kit's chips are at fault in one declaration and in what we publish about them. A value with no place to break runs out of its chip and widens the page; `overflow-wrap: anywhere` on the `li` cures it, and the rest of the studio's repair is not needed. The dead button in a form, the lost focus and the unsupported sentence about the list are faults of the document and of our pages.

## What I saw

[Probe](../../probes/element-chips.mjs), judged with `expect`, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The [next-place](../../probes/recipe-put-me-back-next-place.mjs) and [printed-recipe](../../probes/recipe-one-you-never-stocked-printed.mjs) probes were rerun and passed.

**Long values.** Observed: boxes of 280 and 200 px in a 320 px window, four values (CSS, URL, German, Arabic), as `code` and as text.

| Style added | Cases out of the chip, at 100% / 200% root | Page scrolls sideways |
| --- | --- | --- |
| none | 15 of 16 / 16 of 16 | yes |
| `overflow-wrap: anywhere` on the `li`, alone or with any of the others | 0 / 0 | no |
| `min-inline-size`, `max-inline-size`, `flex: none`, in any mix without it | still out (they are not enough) | |
| `code { overflow-wrap: anywhere }` in the base | plain-text values still out: 7 / 8 | yes |
| `break-word` on `code` or on `body` | 15 / 16 | yes |

The button was never squeezed: 21 by 21 px at 100%, 42 by 42 at 200%, as shipped. On `dev/chips.html` at 1280 px short chips do not move by a pixel (observed).

The exact repair, inside `& > li` in `src/components/chips.css` (measured as an added style, not built):

```css
overflow-wrap: anywhere;
```

Its price (observed): in a squeezed table cell, "Quince" breaks over two lines, three in WebKit, where today it holds one and the neighbouring column is narrower.

**In a form** (observed, all three). Untyped: click, Enter and Space do nothing. With `type="button"`: each sends the command. Enter in a text field presses Save either way, Firefox included. Reasoned: a browser without `command` would submit from an untyped button.

**The place that goes.** Observed with a button reached by script and pressed with Enter.

| Case | `dev/chips.html`'s handler | The handler below |
| --- | --- | --- |
| Middle, last | next, previous | the same |
| The only one | nothing has focus | the field |
| Enter held | all go, nothing has focus | one goes |
| App refuses | focus moves to the next anyway | stays |
| List drawn again | nothing has focus | the next, or the one before |

The refusal row is the page's handler put before an app that refuses. `dev/card.html`, `dev/demo.html` and `examples/app/index.html` move no focus at all (observed).

```js
addEventListener('keydown', (event) => {
  if (event.repeat && event.key === 'Enter' && event.target.closest('.chips button')) event.preventDefault()
}, true)

document.addEventListener('command', ({ command, source }) => {
  if (command !== '--remove') return
  const list = source.closest('.chips')
  const place = [...list.querySelectorAll('button')].indexOf(source)
  remove(source.value) // the app's: it may refuse, and says why in a role="status" already on the page
  if (source.isConnected) return
  const left = document.getElementById(list.id).querySelectorAll('button')
  ;(left[place] ?? left[place - 1] ?? field).focus()
}, true)
```

`field` is the field beside the list, else its heading with `tabindex="-1"`. An app that draws again keeps the list's `id`. If it draws later, the last three lines run after the drawing, and leave the focus alone if the person has moved on (reasoned).

**The list.** Observed: Chromium's tree keeps one list of two items, with or without `role="list"`. Read: WebKit's [`determineListRoleWithCleanChildren`](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/accessibility/AccessibilityNodeObject.cpp), on `main` today, makes a `ul` a group when it has no visible marker, no `role` and no `nav` around it ([bug 170179](https://bugs.webkit.org/show_bug.cgi?id=170179), closed as duplicate). Reasoned: our `li` is `inline-flex`, so restoring `list-style` alone would not bring a marker back.

So "announced with its count, and each value with its place" is unsupported for Safari and unheard everywhere. VoiceOver with Safari on `dev/chips.html`, with and without the role, would settle it. No harm seen from `role="list"`; a validator may call it redundant (reasoned).

**`commandfor`.** Observed: without it no command is sent; aimed at another element, it is heard at the root. So the document must promise `command="--remove"`, a `value`, a `commandfor` that names some element of the same tree, `type="button"` and the `aria-label`. Aiming at the list is our habit. The studio's own command and `data-*` are its business.

**The manual.** Observed again: adding at every `change` loses the click on the submit button. Replacement for the line:

> **A tag input** is `ul.chips` beside an `insufferable-combobox`. A suggestion taken, or Enter, adds a chip; leaving the field does not, so not every `change` counts ([the recipe](../../recipes/one-you-never-stocked.md#several-words)). The chip's `--remove` takes it away. The app owns the list.

**The corrected example.**

```html
<ul class="chips" id="declarations" role="list" aria-label="Declarations">
  <li><code>hyphens: none</code>
    <button type="button" commandfor="declarations" command="--remove" value="hyphens"
            aria-label="Remove hyphens: none"><insufferable-icon name="x"></insufferable-icon></button></li>
</ul>
```

**Where the untyped button is repeated** (read, `git grep`, outside `specs/`): `src/components/chips.md` (1), `dev/chips.html` (17), `dev/card.html` (5), `dev/demo.html` (2), `dev/index.html` (2), `dev/studio.html` (2), `dev/shell.html` (1), `examples/app/index.html` (2). The same lists lack `role="list"`.

**The consumer** (read) is as you described.

## What surprised me

The button does not give way; the whole chip does. The map's "long code wraps" would not cure a chip whose value is plain text, which is how the studio writes them.

The brief's condition for a script in the kit is met by the letter: our pages get the handler wrong more than twice. I would still correct the pages, at about a dozen lines each. Three of the four listeners never tried to place the focus, and a script cannot know of a refusal or a late drawing unless it becomes an element with a default.

## What I could not settle

- What a screen reader says. WebKit's and Firefox's trees were not observed.
- Whether Arabic broken inside a word, which loses its joining, reads acceptably.
- A wrap without the table-cell price. Only `break-word` was tried.
- Installed browsers, touch, and a shadow root, where the key guard would need `composedPath()`.
