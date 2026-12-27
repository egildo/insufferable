# Built from the recipe: I may type one you have never stocked

## The answer

The page works from the recipe's code, pasted nearly as printed, in all three engines. One thing fails where it matters most: in the late-list field, she types “Medlar”, clicks the button, and nothing is sent. The line “Not in our list” lies over the button, the very trap the recipe describes for `empty` and avoids only in the short field.

Built: [the page](./one-you-never-stocked-built.html), [the probe](./one-you-never-stocked-built.mjs). Every line under *What I saw* is **observed** with that probe in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, unless it says otherwise. I opened no source, specimen or recipe probe; the page runs the built `dist/`.

## What happened differently

- **Late field, “Medlar”, click the button: nothing is sent**, on the first click and the second. The dialog stays open and the word stays. With the `empty` line suppressed, one click sends. It happens inside and outside a dialog.
- The same line covers the button after “The search did not answer. Your word is kept.”
- With “ch”, which has matches, the button was free. The trap bites the unknown word.
- The proof table says “Type ‘Medlar’, click the button: Sent”. That holds for the short field with the hint, not for the late one.

## Where I had to guess

- **How the snippets live on one page.** The first field and the chips both declare `<datalist id="stock">`. I renamed the second `stock-several`. The strict lines, the chips' `onCommit` and the late script are separate blocks with no word on combining them.
- **`search(text)`.** “Yours.” I wrote a delayed filter.
- **The strict hint.** The recipe asks for one and prints none. I wrote a `small` with `aria-describedby`.
- **“On the bare `datalist` or the kit's”.** I used the kit's. A suggestion taken by key or pointer leaves the field valid.
- **The search as a second road.** “Use `onCommit`, empty the field, then go” gives no markup, no way from a name to its address, and no word that `onCommit` needs a `form` or `dialog` around the field. Without one it throws (observed on a detached case: `closest` gives null). I built only the links.

## Where two readings were possible

- **“Compose ‘mo’, Down, Enter, accept ‘もも’”.** The list printed in the recipe holds nothing with “mo”, so the row cannot fail on it. My first run typed “Mo” and then composed, and got “Moもも”. With a “Momo” option added, composing “mo” gives “もも”, and “Momoもも” without the listener, as the table says (Chromium, input method emulated). Firefox and WebKit, made-up key: “mo” kept, “Momo” without the listener.
- **“Lies over what follows the field until she presses Enter, Tab or Escape.”** It reads as a passing price of blinking. It also means a pointer cannot reach the button under the line.
- **“Keep the listener above, and give the form this field.”** Replace the first field, or add a second form. I added a second, in a dialog.

## What held

Short field: Tab keeps “Medlar” and a click sends it. “pesca” finds “Pèsca”. Escape twice closes the dialog and “ch” is there on reopening. Down, then the late answer to “c”, then Enter gives “Champion” and sends nothing. Enter while “Still looking” sends the word. An answer landing after Escape or Tab does not reopen the list. Chips: one chip for Enter three times; “Quin” with one click is sent with the rest; Down, Enter and a pointer each make a chip. Strict refuses “Quince” and “monti”. Without script the `textarea` is sent.

## What surprised me

- `results="{n} results"` says “1 results”.
- After removing a chip the status line still reads “Pèsca added.”, the last thing said. The recipe's code says nothing on removal; focus moves to the next cross.

## What I could not settle

- In WebKit only, with “monti” or “Monti” typed, the open list covered the strict form's Save button. The other two showed it free. I did not find why.

- Installed browsers, a real input method and a screen reader: untried.
