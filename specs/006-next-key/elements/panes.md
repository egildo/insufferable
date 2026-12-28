# Panes: shell, splitter, tree, properties

These four make a tool: a desk with panes, the line between two of them, a list to choose from, and the values of what was chosen. They work in the middle of a wide window, with a mouse, on an untouched page. They fail at the edges of that picture. The window becomes narrow while somebody types, the list is filtered or filled late, a row lacks one of its parts, the system takes the colours away.

| Element | Disposition | In a line |
| --- | --- | --- |
| [Shell](#shell) | change | Panes stay closed, sheets are whole, a low dock scrolls, and a page with two panes keeps room to read |
| [Shell, the pane that holds the focus](#shell-the-pane-that-holds-the-focus) | change, ruled 27 December | It lies over the document, and no letter is lost |
| [Splitter](#splitter) | change | It says it changed only when it did, and it can be seen in forced colours |
| [Tree](#tree) | change | Space chooses, rows keep their names, hidden rows are passed over |
| [Properties](#properties) | change | The words under a value, the row with no mark, the mark in forced colours |

## What the family shares

**The app moves things, and the element must not lose count.** An app puts a row first, hides one, or loads its scripts in another order. Three of the faults below come from reading a position or a state once and trusting it later. Each repair looks again, and adds no option to set.

**A key may belong to somebody else.** The splitter and the tree take an arrow that the app has already used, and arrows pressed with Alt, Control or Command, which are the browser's. Both ask one function, `notOurs`, and so do the tabs, the menu and the toolbar. It belongs in `src/keys.ts` and to the shared plan, which writes it in [`shared-keys.patch`](./shared-keys.patch). The patch here does not contain it, and does not compile without it.

**Forced colours** is the mode in which the system replaces a page's colours with a few of its own. It paints no ground and no gradient. The splitter's grip is a ground, and the mark of a property is a gradient. The repairs name no system colour, so they do not wait for the ruling on those.

**The edits are written out** against `cda1976`, in two patches:

1. [`panes-ready.patch`](./panes-ready.patch), everything marked *change*. It goes on top of `notOurs`.
2. [`panes-focus.patch`](./panes-focus.patch), on top of the first, only after its ruling.

Both were applied to a fresh copy of the kit. It builds, and its 109 tests pass (**observed**). The second was also tried together with the [toolbar's](./overlays-toolbar.patch) and the [menu's](./overlays-menu.patch) patches. The ready patch divides by file:

| Work | Taken with `git apply`, and these |
| --- | --- |
| Shell and splitter, one worker: they share `shell.css` | `--include='*shell*' --include='*splitter*' --include=dev/studio.html` |
| Tree | `--include='*tree*' --include='*keys*'` |
| Properties | `--include='*properties*' --include=dev/page.js` |

**One probe holds the proofs**, [`element-panes-lead.mjs`](../probes/element-panes-lead.mjs). It states what the built kit must do, so it fails today wherever this page says that something fails. After `pnpm build`, run it from the root with the names of the parts:

```sh
node specs/006-next-key/probes/element-panes-lead.mjs shell room splitter pages keys rows properties
```

`focus` is the part that waits. On the fresh copy every line held, in all three engines. Two others then tried the plans, on copies of their own ([shell and splitter](../notes/elements/panes-tried-1.md), [tree and properties](../notes/elements/panes-tried-2.md)). What they found is corrected here, and the corrections are tried in [`tried-panes.mjs`](../probes/tried-panes.mjs). “All three” below means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, not installed browsers. Forced colours are emulated, in the first two only. The scouts' probes describe 0.5.5, and once this is built some of their lines will fail. That is no reason to mend anything.

**Both tools hold copies** of the kit's built files. Practical-pig pins 0.5.1. So “who pays” is judged by **reading** their markup and their own rules, and neither tool was run.

## Shell

**Change.** Four faults at the edges of the layout, and a document that leaves out what the page must do. Ready.

### Case and evidence

| She does | Today | After |
| --- | --- | --- |
| Opens a page whose shell script runs before the toolbar's, narrows the window and widens it | A pane that the page had closed is open | It stays closed |
| Opens the right pane on a phone 390 px wide | A sheet from 64 to 297 px, with the page beside it | It is as wide as the screen |
| Looks for the tenth button of a dock, in a window 500 px high | It is below the edge, and the wheel does not reach it | The dock scrolls |
| Reads a document with a pane at each side, at 1013 px | The document is 130 px wide | 802 px or more, with the panes behind their buttons, or at least 322 px beside them |

The first three were **observed** in all three engines, the last in [`dev/shell.html`](../../../dev/shell.html). Practical-pig has ten buttons in a dock, in a page that does not scroll (**read**). In WebKit there is a fifth fault: after going narrow and wide again, the panes sometimes stayed closed (**observed**). The browser seems to forget the shell's own states when nothing holds on to them (**reasoned**). Holding them in a field cured it.

### Before and after

[See them](../sketches/shell.html), from a server. No markup changes.

- **The far sheet.** The rule that places the right pane weighs more than the rule that draws the sheet. In [`shell.css`](../../../src/components/shell.css) its selector becomes lighter, and its declarations stay:

  ```css
  insufferable-shell > :where(main.pane) ~ aside.pane:popover-open
  ```

- **The dock** gets `max-block-size: 100%; overflow: auto`. The focus ring of its buttons is not cut.
- **The closed pane.** In [`shell.ts`](../../../src/components/shell.ts) a pane counts as open only if it is not `hidden` and its dock's button does not say `aria-expanded="false"`. Only the dock's button is asked: a toolbar writes no other, so a second button in the document may say `false` of an open pane, and would close it for good.
- **The states** are kept in a field, `#states`.
- **Room for the document** needs no new code. The width at which the shell goes narrow is a custom property already. Its default, 987 px, is right for one side pane, where the document is never under 466 px. A page that shows two writes one line:

  ```css
  insufferable-shell { --ins-size-shell-narrow: 74rem; }
  ```

**Considered.** *A higher default* would put the pane over the document on ordinary laptops in every tool with one pane. *Side panes that shrink* would make the width that is drawn differ from the width the splitter reports. Tabularius does shrink them, and pays for it with some forty lines (**read**).

**Tried** by a second person: every case above and its control, in the three engines. The rule that asks only the dock's button is newer, and was tried with and without. Not tried: a finger, an installed browser.

**Who pays.** Nobody was found. Tabularius has its own rule for the far sheet, and can drop it. An app that counted on a dock's content showing outside the dock would see it cut.

**Left to the app.** Docks along the bottom edge of a phone. Tabularius has its own, no second tool asks for them, and the document goes on listing them as not built.

### Edits, in order

1. `src/components/shell.css` and `src/components/shell.ts`.
2. `dev/shell.html`: the line for two panes, and an `id` for the title that Styles names and does not have. `dev/studio.html`: Close Styles did nothing, and now closes the pane and hands the focus to its button.
3. `src/components/shell.md`: `type="button"` in the example, since a button without it sends a form; the three scripts; that every side pane needs a button in a dock; the line above; the low window; and what stays out of a side pane, a modal `dialog` and a `required` field that nobody can see.
4. By hand, in `CHANGELOG.md` under *Unreleased*: *A pane the page closed stays closed whatever the order of the scripts. On a phone the sheet of the far side is as wide as the screen. Where the shell has a height, a dock taller than it scrolls.*

Leave alone the tokens, the drawings, and `toolbar.ts`, which belongs to the [overlays](./overlays-toolbar.patch).

### Proof and exit

Run `shell`, `room` and `pages`. The controls: panes that were open come back, the near sheet stays as it was, a dock with room does not scroll, and without the line for two panes the document falls under 322 px. Stop when they hold and `pnpm test` passes. To back out, revert the files; nothing rests on them but the plan that follows.

## Shell, the pane that holds the focus

**Ruled 27 December:** the pane you are typing in stays open when the window narrows. It amends the ruling of [30 October](../../../decisions.md#the-narrow-shell), by which every open pane closes. The edits are ready.

### Case and evidence

“I am naming a chapter in the left pane, and I put another window beside this one.” The pane closes under her hands. She typed *two bruised* and the field holds *two bru*. The page was told that the half word was final, and the focus is nowhere (**observed**, all three). The ruling had a good reason, that a pane should not cover the document unasked. Whoever is typing in it has asked.

### Before and after

[The last pair](../sketches/shell.html) shows it.

| The focus is | Today | After |
| --- | --- | --- |
| In a field of a pane | Pane closed, letters lost, focus nowhere | The pane lies over the document, with the caret where it was. No `change` is sent. Its button says it is open |
| There, and Escape follows | — | The pane closes, and its dock button has the focus |
| There, and the window widens again | The pane is back, the focus nowhere | The pane is back, with the focus in the field |
| On the splitter of a pane | Pane closed, focus nowhere | Pane closed, as ruled, and its dock button has the focus |
| In the document | Every pane closes | The same |

All of it is in `shell.ts`, some forty lines. Before it makes a pane a popover, the shell looks whether the pane holds the focus. If so it opens the pane at once, with the dock button as its source, and puts the focus back. Two more things are needed, or Escape leaves the focus nowhere and the button saying open: the shell listens for `beforetoggle` to send the focus to the dock, and it writes `aria-expanded` even when the value is the same, so that the dock hears the pane close.

The first measurement is a case of its own. A page that loads narrow with `autofocus` in a side pane must not open that pane over the document before anybody has typed. But if the script comes late she may be typing there already, and would lose her letters as above. So at the first measurement the pane is held only if somebody has used the page, which the browser says in `navigator.userActivation.hasBeenActive`, and an `autofocus` field only if its value has changed: [`panes-late.patch`](./panes-late.patch), added in the second round. The first alone is not enough, since Chromium counts a press on a link as a use of the next page, within one site. Nor is a pane held that its dock has just hidden. The ruling stands as given; this is its reason followed one step further.

**Considered: close the pane and give the focus to its button.** This is shorter. But the letters still go astray, and the first space presses the button and opens the pane again.

**Who pays.** Someone who only left the caret in a side pane sees it lie over the document, and closes it with Escape or a click outside. Tabularius guards its panes' widths in its own script, and the guard should still work (**reasoned**, from its source).

### Edits, in order

1. The ready part of the shell, then `panes-focus.patch`: `shell.ts` and one paragraph of `shell.md`.
2. By hand, in `decisions.md` under *The narrow shell*, with the date of the ruling: *Amended. The pane that holds the focus does not close: it opens over the main pane, so that nothing typed is lost. The others close as before.*
3. By hand, in `CHANGELOG.md`: *When the window narrows, the pane you are typing in stays, over the main pane.*

### Proof and exit

Run `focus`, then `node specs/006-next-key/probes/before-phase-3.mjs shell`. Playwright's own `evaluate` counts as a use of the page, so the second probe lets the page load its scripts by itself. The controls are the focus in the document, where every pane closes, and a click outside, after which the dock does not take the focus. If the ruling is no, keep the ready part and drop this one. A sentence in `shell.md` then says that the app must save what is half typed.

**Tried** by a second person: the cases of the table, with a `contenteditable`, a long scrolled pane and a shadow root besides. The first measurement was mended after that, and tried with and without in the three engines.

**What remains.**

- If the app itself puts the focus in a side pane after a press, before the script comes, a narrow page opens that pane.
- In a pane where another field has `autofocus`, editable text that is not a field keeps its letters, but the caret goes to its start.
- A pane with no button in a dock closes as today.
- A modal dialog inside the pane stays usable. The first Escape closes the pane, and the second the dialog, so the document says to write dialogs outside.
- In Firefox and WebKit the open list of a combobox may end up under the pane. Enter still chooses.
- **Unknown:** what a screen reader says at that moment.

## Splitter

**Change.** It announces changes that did not happen, takes keys that are not its own, and has no visible grip in forced colours. Ready.

### Case and evidence

- **A press that moves nothing** sends `change`, and an app that saves the layout saves again. So does a drag that comes back to where it began.
- **Alt, Control or Command with an arrow** moves the pane, and the browser does not get its key.
- **In forced colours** the grip is not painted, and with the focus the splitter looks the same as without (Chromium).
- **Without a drag** a pointer cannot size a pane at all. WCAG asks for [another way with the pointer](https://www.w3.org/TR/WCAG22/#dragging-movements) (**read**), and keys do not count as one.

The first three are **observed**.

### Before and after

[See the grip and the two buttons](../sketches/splitter.html).

```css
/* in the splitter's rule, shell.css */
@media (forced-colors: active) {
  &::before { inline-size: 0; border-inline-start: t(insufferable.ins.splitter.grip.inlineSize) solid; }
}
```

In [`splitter.ts`](../../../src/components/splitter.ts) a drag remembers the value it began at, and sends `change` only if the value is another when the button is released. This is how a range input behaves. The first line of the key handler becomes `if (notOurs(event)) return;`.

The way without a drag is markup that the page writes, *Narrower* and *Wider*, in the pane. The document gives it whole, and [`dev/shell.html`](../../../dev/shell.html) shows it working. It needs nothing new, since `.value` can be written already. A part of the kit would have to choose where the buttons stand and what they are called, for a control that no tool has yet.

**Tried** by a second person: the three faults and their controls, in the three engines, forced colours in Chromium and Firefox. The buttons were pressed, and are held by the lead probe.

**Who pays.** An app that listens for `change` to learn that a press ended, moved or not. None was found.

### Edits, in order

One worker does this together with the shell. The module and the sheet, `dev/shell.html`, then `splitter.md`. The document also gains what must be there before the splitter: the stylesheet, a pane that is not drawn anew later, and widths given as lengths. No token or drawing changes. In `CHANGELOG.md`: *The splitter sends `change` only when its value changed, leaves chords to the browser, and shows its grip in forced colours.*

**One thing from outside.** The focus ring in forced colours is the [shared rule's](../notes/elements/forced-colours.md), and it must name `insufferable-splitter:focus-visible`, whose own outline is `none`. Until then the longer grip tells the focus.

### Proof and exit

Run `splitter` and `pages`. The controls: plain arrows move, and a true drag sends `change` once. To back out, revert `splitter.ts`, and its block in `shell.css`.

**Left open.** In the test's WebKit a drag also selects the text beside it. `user-select: none` did not stop it. Cancelling the press did, and then the splitter no longer takes the focus by itself. Try it in an installed Safari before mending anything. In Playwright's Firefox a drag that leaves the window never hears the release, before and after alike; it may be the test driver. Try that in an installed Firefox.

## Tree

**Change.** Space does nothing useful, rows added later take the wrong name, and a hidden row stops the arrows. Ready. There is nothing to look at, so there is no sketch.

### Case and evidence

| She does | Today | After |
| --- | --- | --- |
| Presses Space on a row | Nothing is chosen, and the page scrolls 660 px | The row is chosen, as by Enter |
| Types *quince p*, with Quince jelly before Quince paste | She stays at the jelly, and the page scrolls | She is at the paste, and nothing is chosen |
| Presses Down on the last row | The page scrolls | Nothing moves |
| Holds Enter | Six choices | One |
| Ticks a box in a row by a click, or by Space | The row is chosen, or its branch closes | The box is ticked, and nothing else happens |
| Opens a folder that the app fills at that moment | Ada, Dario, Dario and no name, for Ada, Bruno, Carla and Dario | Each has its own name |
| Filters the list with `hidden` | The arrows stop before the hidden row, and Tab may not enter the tree | The hidden rows are passed over |

**Observed** in all three engines. The names were read from the accessibility tree in Chromium, and as Playwright computes them in the other two. The names go wrong because a row's `id` is made from its position, and a row put before it takes the same one. The authoring practices give Space to a tree as [one of the ways to choose](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/) (**read**).

### Before and after

The markup stays the same. In [`tree.ts`](../../../src/components/tree.ts) and [`keys.ts`](../../../src/keys.ts):

- **Space** joins Enter in `treeAction`. A space within half a second of a letter continues the name being typed, and an arrow, Home or End ends the search. Half a second is the time the letters already had.
- **Arrows, Home and End** never scroll the page. A held Enter or Space chooses once.
- **`notOurs`** comes first in the key handler.
- **A control in a row** keeps its click: a checkbox, a button, a link or a `label`. The keys were already checked, by where the focus is.
- **Names.** `#freeId` counts from the row's place and passes over every `id` that the page has. A thousand rows put before three thousand took a third of a second (**observed**).
- **`hidden`** counts as out of reach, and the element watches for it.

In [`tree.css`](../../../src/components/tree.css) the chevron's glyph gets an empty text for those who listen, `content: '\ea61' / ''`, as in the breadcrumb.

**Considered.** *Space always chooses* is simpler, and a name of two words can then not be typed. *A sentence that forbids `hidden`* would contradict the table, whose rows the kit tells people to filter with it. *A counter that never repeats* fails on markup that was saved and put back.

**Tried** by a second person: every row of the table and the controls, in the three engines. Not tried: a screen reader, a real input method.

**Who pays.** A row whose words are a link or a `label` chose on a click before, and now sends nothing. So does an app that did something of its own on a click in a checkbox and also counted on the choice. Practical-pig stops those clicks itself (**read**). It also stops every single character before it reaches the tree, so Space will not choose there until it lets the space through. That is one condition in its own script.

### Edits, in order

`notOurs` first. Then `keys.ts` with `test/keys.test.ts`, `tree.ts`, `tree.css`, one word in `dev/tree.html`, and `tree.md`. The document gains the keys, the control in a row, the filter, and two duties of the app. Whoever hides, folds or removes the row with the focus says where the focus goes. An app that marks several rows writes `aria-multiselectable="true"`. In `CHANGELOG.md`: *In a tree, Space chooses as Enter does, and no key of the tree scrolls the page. A control in a row keeps its clicks. A row with `hidden` is passed over. Rows added later keep their own names.*

### Proof and exit

Run `keys` and `rows`. The controls: plain arrows, letters and Enter as before; a click on the row beside the box still chooses it; an `id` that the app wrote stays. To back out, revert the files; the tests in `keys.test.ts` go with them.

## Properties

**Change.** A value cannot say where it comes from, a row with no mark falls out of line, and in forced colours a ticked mark looks like a clear one. Ready.

### Case and evidence

- **“Whose value is this?”** The [recipe](../recipes/whose-value.md) needs a line of words under the value. In a row with no reset those words land beside the value. In the others they start under the mark, and widen its column.
- **A row with no mark** has its name 77 px and its value 70 px to the side of the others. Practical-pig mends this in its own sheet, for every row it has.
- **A long name** of one word, with no hyphen, pushes the row out of a pane of 254 px, by 91 to 185 px with the names tried. This one is mended by the document, not the kit.
- **Forced colours:** ticked and clear are the same picture.
- **Our own page** throws an error after *Take theirs*, and drops every description of the field instead of the notice's alone.

All **observed**, but practical-pig's rule, which was **read**.

### Before and after

[See the four](../sketches/properties.html). The words are a paragraph after the reset, and the control names it:

```html
<input id="size" inputmode="decimal" value="11" aria-describedby="size-source">
<select aria-label="Unit of font-size"><option>pt</option></select>
<button type="button" class="plain" aria-label="Reset font-size">…</button>
<p id="size-source"><small>unticked: 9 pt from <code>body</code></small></p>
```

```css
/* in fieldset.properties, properties.css */
& > div.property > label:first-child { grid-column: 2; }
& > div.property > p { grid-column: 3 / -1; margin: 0; }

/* in the mark's rule */
@media (forced-colors: active) {
  &, &:checked { appearance: auto; background-image: none; }
}
```

**Considered: every `small` on a line of its own,** as the recipe has it. Practical-pig writes the unit in a `small` beside the value, and it would drop to the next line. A `p` is free.

**Downgraded: breaking long names in the kit.** `overflow-wrap: anywhere` let the name's column shrink to a letter, so in a narrow pane short names broke while the unit took their room: at 200 px the column fell from 60 px to 36 (**observed**, all three). A ceiling of `16ch` spares the short names, but breaks long ones in a wide pane too, and still runs 6 px over. CSS property names break at their hyphens already, so the kit's rule goes. An app with longer names puts each on a line of its own, by two rules the document gives, the first with `overflow-wrap: anywhere`; the row then stays inside the pane.

**Tried** by a second person: the words, the row with no mark, the forced-colours mark and the page's *Take theirs*. The removal of the long-name rule, and the document's rules in its place, were tried after, with and without. Not tried: a screen reader, a real contrast theme.

**Who pays.** An app with a bare `p` in a row, outside a notice. None was found. The rules agree with those that practical-pig has written for itself.

### Edits, in order

`properties.css`, then `dev/properties.html` and `dev/page.js`, then `properties.md`. The document gains the row with no mark, the value only read as an `output`, the words under the value, and where the focus goes before the reset is disabled. In `CHANGELOG.md`: *A property row may say where its value comes from, in a paragraph under it. A row with no mark lines up with the others, and in forced colours the mark is the platform's checkbox.*

The mark must be built before the [shared rule](../notes/elements/forced-colours.md) that removes clear outlines in forced colours, or with it. Until the mark is mended, that outline is all there is to see of it. The mended mark needs that rule too: without it every mark wears a second ring at rest, and in Firefox a focused mark looks like a resting one (**observed**).

### Proof and exit

Run `properties` and `pages`. The controls: rows with a mark keep their places, a unit in a `small` stays beside its value, and no name moves, in both directions of reading. To back out, revert the files.

**Left open.** After *Take theirs* the page puts the focus on the field, which is what [the callout's document](./news.md#callout) now asks: to the subject, before the notice goes. The field's description is the whole notice, so it reads the names of its two buttons as well (**observed**, Chromium's tree). To name the sentence alone, the pointer and the page's script must change together, since the script finds the notice by it. **Unknown:** whether a screen reader reads the source and the conflict in a useful order.
