# The list that changes while it is in use

**The answer.** With one answer per keystroke, an app can secure all of it today: empty the list on each keystroke, so an answer only lands where no option is active. A list rewritten without a keystroke can only be held back, and then Enter may take a word the app has withdrawn. That needs the kit's repair.

Probes: [active option](../../probes/recipe-one-you-never-stocked-late-active.mjs), [waiting](../../probes/recipe-one-you-never-stocked-late-waiting.mjs) (runs the code from this note). **observed** means Playwright's Chromium 153, Firefox 155, WebKit 26.6, alike unless said.

## What I saw

**observed**: "ch", Down, the list is rewritten, Enter. Control: unrewritten, all take "Champion".

| Rewrite | A, as shipped | B, app holds it | C, app skips the same | D, kept by value | E, kept, no swallow |
| --- | --- | --- | --- | --- | --- |
| Appended above and below | sends "ch" | takes Champion | sends "ch" | takes Champion | takes Champion |
| Same options again | sends "ch" | takes Champion | takes Champion | takes Champion | takes Champion |
| Active one removed | sends "ch" | **takes the removed Champion** | sends "ch" | closes, sends nothing | sends "ch" |
| List emptied | sends "ch" | **takes the removed Champion** | sends "ch" | closes, sends nothing | sends "ch" |

- **observed**: a second Enter always sends the form. `aria-activedescendant` and `aria-selected` agree while the list is open; a closed list keeps a stale `aria-selected`.
- B (code below) applies the held answer when `aria-activedescendant` goes: the person types, presses Escape, leaves or chooses. It ignores the pointer.
- **observed**, typing after Down. A letter that filters the option out ("chi"): A and E send "chi"; D swallows the first Enter. A letter that keeps it ("cha"): A sends "cha"; D and E take Champion. **read**: in the [pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), a printable character "returns the focus to the combobox without closing the popup". **reasoned**: keeping the option active after a letter departs from that.
- **observed**: two options with one value, the second active: D and E move to the first.

**observed**, three ways of saying "Still looking", answer after 600 ms:

| | Waiting | One hit | No hits | Refused |
| --- | --- | --- | --- | --- |
| Disabled option, Chromium and WebKit | drawn, says "1 results" | replaces it | "No matches" | drawn, "1 results" |
| Disabled option, Firefox | **"No matches"** | hit | "No matches" | **"No matches"** |
| `empty` attribute | drawn, silent | replaces it | **stays "Still looking"** | **stays "Still looking"** |
| App's own `role="status"` | said, list shut | **list stays shut** | said | said |

Down never lands on a waiting line; Enter there is the form's.

## The code

**observed**: wait, hit, none, refused, late answers, a choice, Escape. Control: without the `data-turn` line, "Still looking" never leaves.

<!-- app -->
```html
<insufferable-combobox filter="none" results="{n} results">
  <label>Variety <input id="variety" name="variety" list="varieties"></label>
  <datalist id="varieties"></datalist>
</insufferable-combobox>
<p id="said" role="status" class="unseen"></p>
<style>.unseen { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%) }</style>
```

```js
const field = document.getElementById('variety')
const list = document.getElementById('varieties')
const said = document.getElementById('said')
let turn = 0
function show(words, found = []) {
  field.closest('insufferable-combobox').setAttribute('empty', words)
  said.textContent = found.length ? '' : words
  list.replaceChildren(...found.map((value) => new Option(value)))
  list.dataset.turn = turn // without this an empty list that stays empty is not redrawn
}
field.addEventListener('input', async (event) => {
  const mine = ++turn
  if (!event.isTrusted) return // the element's own input (a choice, a clearing): ask nothing, leave the list alone
  const text = field.value.trim()
  show(text && 'Still looking')
  if (!text) return
  try {
    const found = await search(text) // the app's: resolves to strings, rejects when refused
    if (mine === turn) show('No matches', found)
  } catch {
    if (mine === turn) show('The search did not answer')
  }
})
```

Price: old suggestions vanish at each keystroke, and after a choice Down shows the earlier list. **reasoned**: it stops protecting the active option if one request answers twice (a cache, then the server).

B, the holding app:

```js
let held
const flush = () => { if (held && !field.hasAttribute('aria-activedescendant')) { list.replaceChildren(...held); held = null } }
new MutationObserver(flush).observe(field, { attributeFilter: ['aria-activedescendant'] })
field.addEventListener('input', () => { held = null })
const fill = (options) => { held = options; flush() }
```

## The patch for D and E

Exact replacements head the active-option probe.

```js
// in #render, before the list is replaced
const was = this.#active < 0 ? undefined : options()[this.#active]?.dataset.value
// ...each li gets item.dataset.value = choice.value; after the list is built:
this.#active = this.#shown.findIndex((i) => this.#choices[i].value === was && !this.#choices[i].disabled)
if (was !== undefined) this.#gone = this.#active < 0 // #close and the arrows clear it
// D only, first in #onKeydown
if (event.key === 'Enter' && this.#gone && this.#isOpen) { event.preventDefault(); this.#close(); return }
```

## What surprised me

- **observed**, a new fault: if the datalist shrinks while the list is closed, the next key other than Down or Up throws, because the element still points at the old options. The second Escape then leaves "ch" in the field. B walks into it, since it applies the held list at the moment of closing. Clearing what is shown when the list is closed would (**reasoned**).
- E was never safer than D. Where the person's own letter removed the option, E is kinder: it sends what they typed.
- The element announces neither waiting nor "No matches", hence the app's own status line in the code.

## What I could not settle

- What a screen reader says, and whether "Still looking" at every keystroke chatters.
- Installed browsers.
- Whether autofill or dictation send an untrusted `input`, which the code would ignore.
- Whether the code is the shortest possible.
