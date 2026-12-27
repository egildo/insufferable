# Built from the recipe by a stranger: whose value

**The answer.** The recipe's plain markup, CSS and script do what its table says when the rule form is the first form on the page and holds nothing but its rows. Two things fail as printed: the kit row has no `data-otherwise`, so the script crashes on it, and after a reset an emptied `alt` can lose a declaration that was saved.

[Page](./whose-value-built.html), [probe](./whose-value-built.mjs), which plays the server and exits 1 on the failing cases. Engines: Playwright Chromium 153, Firefox 155, WebKit 26.6.

## What I saw

**Observed** in all three unless marked.

**Differs from the recipe**

- The row under *In the kit*, printed as it is, with the printed script: choosing 400 does not tick, and the script throws on `row.dataset`. "The same row" drops `data-otherwise`.
- Saved `alt="Seal"`. Untick, type a letter, press Reset, delete everything: the box unticks. The table says emptying a declared value keeps it declared. The script's `row.typed` survives the reset.
- A search form placed above the rule form: nothing ticks, silently. `document.querySelector('form')` takes the first form.
- A plain field in the same form (a rule's name): every keystroke throws. The script assumes that every control sits in a row.
- Kit, 320 px form: the value is 28 px wide without the added rule, 152 px with it and the sentence ahead of the button. The recipe says "before the reset" gives 26 px; that looks like the no-rule case (**reasoned**; I set the form's width, not the window's).

**As the recipe says**

- Choose, clear, both `alt` cases, an emptied size, reset to a saved 11 pt, a `disabled` field left unsent, and key 4 declaring 400.
- Enter in the held amount sends **No**; with `type="button"` on both, the buttons do not answer. The form still submits, without an `answer`, because it now has one text field and no submit button. "Enter answers nothing" is true; "nothing happens" would not be.
- Select all in the `textarea` takes its text alone. With the added rule, the kit sentence sits under the value at 280, 320 and 480 px.
- **Read**: [`setProperty`](https://drafts.csswg.org/cssom/#dom-cssstyledeclaration-setproperty) removes on an empty string. It also does nothing, without a word, when the value does not parse. `11 pt`, with the space the recipe shows, would not parse as CSS (**reasoned**).
- **Read**: [only text controls](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute) can be read-only.
- **Read**: the [`output` section](https://html.spec.whatwg.org/multipage/form-elements.html#the-output-element) says calculation or user action, not "live status"; the recipe's one link seems to carry both.

## Where I guessed

| Gap | My guess |
| --- | --- |
| No `font-size` row, though the table and the reset paragraph use one | a text input, `data-otherwise="9 pt"` |
| What a saved declaration looks like when served | `checked` on the box, `value` on the control |
| No reset button in the document; the kit row has one per row, `disabled`, never explained | one native `type="reset"` for the form |
| "Says that it is no size", "Save is refused": no words, no markup | left to the server; the served sentence stays "unticked: 9 pt from body" |
| The amount before it is held | a field and a Save button |
| The script that "asks in place" for a select | a hidden block, shown on `change` |
| How a page loads the kit and its `restore` icon | `dist/insufferable.css` and `dist/components/icon.js`; both worked |
| Copy and its "Copied" | a button and an `output` |

## Two readings

- **Reset** is the form's native reset in *Clear, empty, reset*, and a per-row button named "Reset font-weight" in the kit, which looks like what the text calls *clear*.
- **"`readonly` holds text only"**: text fields, or also number and date? The specification's list includes both; a read-only number ignored the arrow key.
- **"Save must ask about a figure typed and not yet agreed to"**: the held form printed has no Save. It may mean the first Save, or a second button that stays.

## What surprised me

The recipe's table held on the first run. The faults are at the edges: the page around the rows, the kit's markup, a reset after typing.

## What I could not settle

- ArrowUp on the closed select changed nothing in any engine here. It may have opened the list. An installed browser would settle it.
- I did not build the held `select` as a returned page with a hidden input, or check the page without script.
- Screen readers and touch: not tried.
