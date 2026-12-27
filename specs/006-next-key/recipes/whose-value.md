# Is this written here, and may I change it?

“It is bold, and I never said so.” She is looking at one line of a bill. Its weight comes from another rule. The page number beside it is the document's own business. The amount is hers, but three pages show it.

Each value answers three questions, in this order. **May she change it?** If not, it is text. **May she change it now?** If not, it is held, and a sentence says why. **Does the document have to say it at all?** If it need not, the row needs a mark for “say it here” and a few words for what holds when it does not.

| The value | Write | Sent with the form |
| --- | --- | --- |
| Only read | text, in a `dl` | no |
| Read, and taken elsewhere | `code` and a Copy button; for a long passage, a `textarea readonly` without a `name` | no |
| Hers, and held while a question is open | a typed field with `readonly`, and the question | yes |
| Hers, and not relevant now | the control, `disabled` | no |
| Hers to declare or leave out | a checkbox, the control, and where the value comes from | the checkbox decides |

There are two near misses. **Read-only against disabled:** both refuse her typing, but a read-only answer is sent and a disabled one is not ([the four attributes](./README.md#hidden-held-disabled)). **Empty against absent:** `alt=""` says the picture is a decoration, and no `alt` says that nobody has said. An empty field looks the same in both cases, so the field cannot be what tells them apart.

## The document

```html
<h2>The name on the bill</h2>
<dl>
  <dt>Element</dt> <dd><code>p.name</code></dd>
  <dt>Rule</dt> <dd><code>section.envelope &gt; p.name</code></dd>
  <dt>Page</dt> <dd>1 of 3</dd>
</dl>

<style>
  /* A colour input cannot be empty: unticked, it would claim black. */
  :has(> [name=declare]:not(:checked)) > [type=color] { display: none }
</style>

<form action="/rules/name" method="post">
  <fieldset>
    <legend>What this rule says</legend>
    <p data-otherwise="700">
      <input type="checkbox" name="declare" value="font-weight" aria-label="Declare font-weight">
      <label for="weight">font-weight</label>
      <select id="weight" name="font-weight" aria-describedby="weight-source">
        <option>400</option><option selected>700</option></select>
      <small id="weight-source">unticked: 700 from <code>.name</code></small></p>
    <p data-otherwise="#000000">
      <input type="checkbox" name="declare" value="color" aria-label="Declare color" aria-describedby="color-source">
      <label for="color">color</label>
      <input type="color" id="color" name="color" value="#000000" aria-describedby="color-source">
      <small id="color-source">unticked: black from <code>body</code></small></p>
  </fieldset>
  <fieldset>
    <legend>The seal beside it</legend>
    <p data-otherwise="">
      <input type="checkbox" name="declare" value="alt" aria-label="Declare alt">
      <label for="alt">alt</label>
      <input id="alt" name="alt" aria-describedby="alt-source">
      <small id="alt-source">ticked and empty: a decoration; unticked: nobody has said</small></p>
  </fieldset>
  <button>Save</button> <button type="reset">Reset</button>
</form>

<script>
// Touching a value ticks its mark. Clearing the mark puts the value in force back on show.
for (const row of document.querySelectorAll('[data-otherwise]')) {
  const mark = row.querySelector('[name=declare]'), { otherwise } = row.dataset
  const value = row.querySelector('select, textarea, input:not([name=declare])')
  let typed = false // the mark was ticked by typing, not by hand
  const touch = () => {
    if (!mark.checked) {
      if (value.value !== otherwise) mark.checked = typed = true
    } else if (typed && value.value === '' && otherwise === '') {
      mark.checked = typed = false // typed and taken back: still nobody has said
    }
  }
  const choose = () => {
    typed = false
    if (!mark.checked) value.value = otherwise
  }
  value.addEventListener('input', touch)
  mark.addEventListener('input', choose)
  mark.form?.addEventListener('reset', () => { typed = false })
  // Whatever she did before this script arrived.
  if (mark.checked === mark.defaultChecked) touch()
  else choose()
}
</script>
```

**The mark is a real checkbox,** so the form carries the difference by itself. A value already declared is served with its box `checked`. **The server must read `declare` first.** A value beside an empty box is sent all the same, and it is only what was on show. Without script she may also choose 400 and forget to tick. The server can see that it differs from what it served, and should ask.

**One name is one declaration.** Two seals in one form would both send `alt`, and only the order would tell them apart. Put the element in the name, `seal2.alt`, in the mark and in the field alike.

**The words are true whether the box is ticked or not.** “Unticked: 700 from `.name`” tells her at rest where the weight comes from, and later what she gets back by clearing. No script has to keep them up to date. An app that redraws its rows anyway can say less: “from `.name`”, then “instead of 700 from `.name`”.

**The words are tied to the control** with `aria-describedby`, not put in a `title`, which shows nothing until a pointer rests on it. The colour's mark carries them as well, because the colour input is not there until the box is ticked. Where a whole group has one source, its heading can say it once, as practical-pig's “From the type X” does (`fromType()` in its `app/pick.html`, read).

`data-otherwise` holds the value in force, for the script, spelled as the control returns it. In a `select` it must be one of the options: with an inherited 500 and no such option, clearing leaves the list blank. A row is one element, with the mark as its child and one control. A size with a unit beside it needs the longer script of [the specimen](./whose-value.html). Rows drawn later need the loop run on them. After Back, the script cannot tell a tick it made from one made by hand: a word typed in `alt`, saved, and deleted on returning leaves the box ticked, which declares a decoration ([observed](../probes/recipe-whose-value-lead.mjs)).

## Only read

`output` looks like the element for this, and practical-pig uses it (`fixed()`, in the same file). The specification keeps it for [the result of a calculation or of a user's action](https://html.spec.whatwg.org/multipage/form-elements.html#the-output-element), and the accessibility mapping makes it [a live status](https://www.w3.org/TR/html-aam-1.0/#el-output). A page number read from a file is neither. “Copied”, after a press, is.

A permanent `readonly` field is worse: it draws a box that invites typing and adds a Tab stop. Keep it for the long passage, where Select all takes its text alone. In a `pre`, Select all takes the whole page.

## Held while you ask me

She writes 131,04 € and the page has a question. The server can return the form like this, with no script:

```html
<form action="/bill/amount" method="post">
  <p><label for="amount">Amount</label>
    <input id="amount" name="amount" value="131,04 €" readonly aria-describedby="held"></p>
  <p id="held">Three pages show this amount. Write 131,04 € on all three?</p>
  <button name="answer" value="no">No</button>
  <button name="answer" value="yes">Go on</button>
</form>
```

The amount is a passage of the bill, kept as printed, so its € stays in the field; a measure would keep [its unit in the label](./one-and-a-half.md). The question names the value, so she agrees to a figure and not to whatever a field holds later. **No** stands first because [Enter in the field](./README.md#enter-in-a-form) presses the first submit button. With a script, `type="button"` on both is not enough: Enter still sends a form with a single text field, here without an answer. Stop Enter in the field with `preventDefault`, as the specimen does.

`readonly` [holds what is typed](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute): text, a number, a date. It does not apply to a `select`, a checkbox, a range or a colour, and `aria-readonly` only claims what is not so. Disabling the control loses the answer from the form and drops the focus. For those controls there are two honest ways:

- **The server returns a new page:** write the value as text, with an `<input type="hidden">` that carries it.
- **A script asks in place:** leave the control live, and let any change take the question away. The new value may then ask its own.

After **No**, either put the old figure back, as the specimen does, or keep hers and say “Nothing written”, as practical-pig does (`write()`, in the same file). Keeping hers in silence would show a figure the document does not have. For the same reason, where the amount shares a form with other values, their Save must ask about a figure typed and not yet agreed to.

## Clear, empty, reset

| She | The row shows | The document gets |
| --- | --- | --- |
| does nothing | 700, unticked | nothing |
| ticks the box | 700, ticked | `font-weight: 700`, the same but said here |
| chooses 400 | 400, ticked | `font-weight: 400` |
| clears the box | 700, unticked | nothing |
| ticks `alt` and leaves it empty | empty, ticked | `alt=""` |
| types in `alt`, then deletes it | empty, unticked | nothing |
| empties a font size, in the specimen | empty, ticked, and says that it is no size | Save is refused |

**Clearing takes the declaration off. Emptying a value that was declared does not.** What an empty field means depends on the kind of value. For `alt` it is an answer. For a font size it is a mistake, to be [refused with its reason](./refused-and-corrected.md); the specimen makes the field `required` while its box is ticked. The app must decide before it writes. The CSS call [`setProperty(name, '')`](https://drafts.csswg.org/cssom/#dom-cssstyledeclaration-setproperty) removes the declaration without a word, and a value it cannot read, such as `11 pt` with the space, changes nothing, also without a word.

**Touching ticks.** Both panes of the BelType studio make a value one's own when it is changed, with no separate mark to set: `touch()` in `src/amendments-pane.js`, and `#commit()` in `src/components/store-inspector.js` (read). A value that shows 400 and is not written would be the worse surprise. The price is that one stray key declares: `4` typed on the closed `select` chose 400. The tick is what shows it.

**Clearing loses what she typed.** If the typed value is worth keeping, see [Take it away, and let me have it back](./let-me-have-it-back.md).

**Reset goes back to what was saved, the mark included.** Take a size saved as 11 pt, over 9 pt from `body`, and change it to 12. Clearing gives 9 pt, unticked. Reset gives 11 pt, ticked. The form's own `type="reset"` does this for all rows at once, since the server served what was saved. A button for one row is the app's to write, as in the specimen. If the app saves at every change, the two are one act: leave the reset out. Any reset [takes undo with it](./let-me-have-it-back.md#undo-belongs-to-whoever-wrote-last), so where what she typed is worth keeping, keep it before the reset. Whichever button goes, [the focus needs a place](./put-me-back.md).

## In the kit

The same row. The stylesheet draws it, the sign on its reset included, and no script of the kit's is needed ([observed](../probes/recipe-whose-value-lead.mjs)). The reset is served `disabled`, because nothing differs yet from what was saved; the app enables it.

```html
<link rel="stylesheet" href="/node_modules/insufferable/dist/insufferable.css">

<fieldset class="properties">
  <legend>What this rule says</legend>
  <div class="property" data-otherwise="700">
    <input type="checkbox" name="declare" value="font-weight" aria-label="Declare font-weight">
    <label for="weight">font-weight</label>
    <select id="weight" name="font-weight" aria-describedby="weight-source"><option>400</option><option selected>700</option></select>
    <button type="button" class="plain" aria-label="Reset font-weight" disabled><insufferable-icon name="restore"></insufferable-icon></button>
    <small id="weight-source">unticked: 700 from <code>.name</code></small>
  </div>
</fieldset>
```

The kit has no place for the last line. Until it does, the page adds one rule:

```css
div.property > small { grid-column: 3 / -1 }
```

The rule moves every `small` in the row, a unit beside the value too. If you write units that way, put these words in a `<p>` and aim the rule at that, as [the plan for the kit](../elements/panes.md#properties) does.

Without the rule there is no good place for the words. Last in the row, they fall under the mark and widen that column for every row. Before the reset, they squeeze the value from 144 to 26 px in a 320 px window. With it they stand under the value, and nothing overflowed from 280 to 480 px. A long name squeezes the value with or without them: beside `text-decoration-thickness` it keeps [35 px of the 144](../probes/recipe-whose-value-break-kit.mjs).

A read value has no good row either: its name falls in the mark's column. Put the `dl` before the fieldset.

When the notice of a conflict joins the source, `aria-describedby` holds two ids, and a script must add and remove its own id only. The one in [`dev/properties.html`](../../../dev/properties.html) reads the attribute as a single id, and then *Take theirs* does nothing.

## The proof

[The specimen](./whose-value.html) has all of this on the kit's stylesheet, with the document it would write shown underneath. All runs are in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

| Checked | Result | Probe |
| --- | --- | --- |
| The markup, rules and script on this page, copied out of it; also with a second seal, a search form above, a late script, and a reset after typing | as said above; without script, 400 chosen beside an empty box is sent and not declared | [lead](../probes/recipe-whose-value-lead.mjs) |
| Specimen: change, clear, reset, save, load again, for four kinds of value | every distinction survives | [row](../probes/recipe-whose-value-row.mjs) |
| The same, on `dev/properties.html` | fails: 400 stays on show with the mark cleared | row |
| What `readonly`, `disabled` and the ARIA attributes hold, control by control | as said above; a colour picker was not tried | [held](../probes/recipe-whose-value-held.mjs) |

In Chromium the computed description of each value carries its source. The other two were not read. What the studio and practical-pig do was read in their code, not run. That either way of holding a `select` suits a person is reasoned; the returned page with its hidden input was not built.

Unknown: what a screen reader says for any of it, whether a redrawn `output` is spoken, and whether an installed browser changes a closed `select` on an arrow key, where these engines opened the list.

## The view

Use text for what is read, `readonly` for a moment, and a checkbox with one constant sentence for what may be left unsaid. The page's writer pays with a sentence for every row, the app with two dozen lines of script, and the reader with a line of height.

Three things would change my mind. If people often declare by accident, the control should wait for the tick, as the colour already does. If read values must stand between editable ones, a read row in the kit is worth having. If a screen reader makes the sentence tiresome at every field, the source should move to the group's heading.
