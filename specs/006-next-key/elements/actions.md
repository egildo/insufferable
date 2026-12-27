# Actions: link, button, icon, kbd

A link goes somewhere and a button does something. An icon and a key only name what they do. All four are native or nearly so, and nobody needs a new one. What fails is what the words cannot say: where the reader already is, that the work has begun, that a toggle is on.

| Element | Disposition | In a line |
| --- | --- | --- |
| [Link](#link) | change, ready | The link to where the reader already is gets drawn |
| [Button](#button) | change, ready | It keeps its name while it waits, its states in forced colours, its shape beside a long title and its look in a shadow root |
| [Button, one that is unavailable](#button-one-that-is-unavailable) | waiting on the author: may a stylesheet name a system colour? | Forced colours do not show `aria-disabled`. The rule is written and tried |
| [Icon](#icon) | change, ready | An app's list of icons no longer removes ours |
| [Kbd](#kbd) | keep; a paragraph in the document | It names a shortcut, and the app listens |

## What the family shares

**The edits are written out,** one patch for each element, against `cda1976`: [`link.patch`](../notes/elements/link.patch), [`button.patch`](../notes/elements/button.patch), [`icon.patch`](../notes/elements/icon.patch) and [`kbd.patch`](../notes/elements/kbd.patch). A fifth, [`button-unavailable.patch`](../notes/elements/button-unavailable.patch), goes on top of the button's if the author says yes. Each holds the code, the tests, the document and the page. `patch -p1 < file`, from the root of the kit, applies it. Each was tried alone and all together, in two orders, on copies of its own: the build passes, and so do all the tests, 108 of them, or 111 with the icon's three new ones (**observed**, Node's own runner). If a hunk no longer applies, the section says what it must achieve. Two strangers built them from this page ([one](../notes/elements/actions-tried-1.md), [the other](../notes/elements/actions-tried-2.md)), and what they found is mended here. The mendings, and the key's patch, were then tried on a fresh copy of all five patches ([`tried-actions.mjs`](../probes/tried-actions.mjs)): 111 tests pass.

**One probe holds the proofs,** [`element-actions-lead.mjs`](../probes/element-actions-lead.mjs). It applies the first three patches to a copy of its own, builds it, and compares that stylesheet with the one shipped. Its arguments choose the parts: `link`, `button`, `unavailable`, `squeeze`, `icon`, `pages`. “All three” below means Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, not installed browsers. Forced colours, the mode in which the system replaces a page's colours with a few of its own, are emulated, in the first two only. After the kit is built the probe can no longer show the fault, since the shipped sheet is then the new one: a worker keeps the old `dist/insufferable.css` for the comparison.

**On our own pages almost nothing moves.** Every element of 44 pages of `dev/`, 16,996 of them, with each dialog opened, was compared at 1280 and at 390 px. Only the two Close buttons that were being squeezed change, with the titles beside them (**observed**, all three). Two more pages live in a shadow root, `dev/shadow.html` and `dev/studio.html`. There Firefox now draws the buttons it used to leave plain, and the other two engines change nothing (**observed**, [a stranger's probe](../probes/tried-actions-neighbours.mjs)).

**What is not here.**

- **`hidden`.** An icon and a key ignore it, as most of the kit does. [One rule for every element](./shared.md#hidden) mends them, and belongs to what is shared.
- **The focus ring in forced colours,** which stands round every button at rest. Its [rule](./shared.md#the-focus-ring-in-forced-colours) is shared too, and does not depend on these edits.
- **Close pushed out of a dialog** by a title of one unbroken word. The [dialog's plan](./overlays.md#dialog) lets the title break.

## Link

**Change.** In a site's menu nobody can see which page they are on, because the link does not draw `aria-current`. Ready.

### Case and evidence

“Which of these am I in?” The page marks the link for those who listen, and nothing is drawn for those who look. The [map](../map/reading.md#where-am-i-among-these) asks for it, and the recipe for [a place](../recipes/place-answer-or-view.md) has to write its own rule.

```html
<nav aria-label="Site"><a href="/pantry">Pantry</a> <a href="/harvest" aria-current="page">Harvest</a></nav>
```

As shipped, the two links have the same colour, weight, line and ground (**observed**, all three).

### Before and after

The markup stays the same. The current link takes the text colour, the medium weight and the thicker line. [The sketch](../sketches/link.html) shows it in a menu, in running text and in forced colours.

```css
a:any-link:where([aria-current]:not([aria-current='false'], [aria-current=''])) {
  @apply --ins-link-here;
}
```

It reads a new token group, `ins.link.here`:

| Token | Value |
| --- | --- |
| `color` | `{ins.color.text.1}` |
| `fontWeight` | `{ins.font.weight.medium}` |
| `textDecorationThickness` | `{ins.border.2}` |

- **The group is `here`, not `current`.** `current` is a word of the vocabulary, and Toghen would write its rule for `page` alone and with a weight of its own.
- **The attribute sits in a `:where()`,** so it weighs nothing. The breadcrumb, the pagination and a page's own `nav a` go on winning. The same rule with weight does change the pagination (**observed**, the control).

**Considered: no line,** which the map recommended. In a menu it looks well. In running text it reads as bold words and no longer as a link. In forced colours only the weight is left. The [ruling of 29 October](../../../decisions.md#links) also says that a link is always underlined. A page that wants no line in its menu takes the lines away there, and the colour and the weight remain.

**What it costs.** The word grows by about 1.25 px, so the links after it shift by that much from page to page ([scout](../notes/elements/link.md), observed). The current link no longer changes under the pointer. A page whose menu already carries the attribute will look different after the update: the changelog must say so.

### Edit order and ownership

Tokens, sheet, document, page: [`link.tokens.json`](../../../tokens/link.tokens.json), [`link.css`](../../../src/components/link.css), [`link.md`](../../../src/components/link.md), [`dev/link.html`](../../../dev/link.html). One worker. The pagination's and the breadcrumb's files stay alone, and so does `link.component.kdl`, which cannot draw the thickness of a line. The library gains three variables at its next sync (**reasoned**: a dry run on the copy passed, and does not list them by name).

For the changelog: *A link with `aria-current` is drawn: in the text colour, heavier, on a thicker line. New: `--ins-link-here-color`, `-font-weight` and `-text-decoration-thickness`.*

### Proof and exit

1. Before the edit, the current link and its neighbour compute the same.
2. After `pnpm build`, they differ, `false` and an empty value stay plain, and the pagination and the breadcrumb are as they were.
3. `pnpm test` passes.

Stop there. To back out, revert the four files. **Would undo it:** a ruling that the current place carries no line. Then the token goes, and the sheet gains `text-decoration-line: none`.

**Tried:** the patch, its cases and its control, by a stranger in all three engines. **Not tried:** a real Windows contrast theme, a font with no medium face.

## Button

**Change.** Five faults, all in one stylesheet, and none asks an app to change its markup. Ready.

### Case and evidence

| What happens | Evidence |
| --- | --- |
| “It's working. Which button was that?” While `aria-busy` is on, a button whose word stands in a `span` loses its name. If it has a `title`, that becomes the name | **Observed**, all three |
| In forced colours the busy ring is not drawn in Firefox. In Chromium it is a closed circle, and nobody can see it turn | **Observed**, emulated |
| In forced colours a toggle that is on looks like one that is off, in all nine variants: outlined, solid and plain, each as an icon, a word and both. The same holds while it is busy or unavailable, except that in Firefox a busy plain toggle with a word can already be told | **Observed**, emulated |
| A long title squeezes the Close button of a dialog below its 34 px | **Observed**, all three |
| In a shadow root, Firefox draws every button as the browser's own | **Observed**; Mozilla's [bug 2023867](https://bugzilla.mozilla.org/show_bug.cgi?id=2023867) |

The smallest cases:

```html
<button type="button" title="What is running" aria-busy="true"><span>Status</span></button>
<button type="button" aria-pressed="true">Bold</button>
```

### Before and after

[The sketch](../sketches/button.html) shows all five. In [`button.css`](../../../src/components/button.css):

| Fault | Before | After |
| --- | --- | --- |
| Name | `& > * { visibility: hidden }` | `& > * { opacity: 0 }` |
| Ring | nothing | `color: initial` on the ring; in forced colours, `border-block-end-style: none` |
| Toggle that is on | nothing | in forced colours, a second edge inside the first, with `color: initial` while the button is busy |
| Close | nothing | `flex: none` on the icon button |
| Shadow root | `@scope (:root, :host) to (…) { button { … } }` | one rule, below |

```css
button:where(:not(:is(insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td) *)) {
  /* everything that was in the scope, nested with & */
}
```

Firefox accepts a scope that starts at a host, and accepts a limit, but matches nothing when a scope has both. The selector was [already prepared](../../../decisions.md) on 18 December. It weighs what `button` weighs.

`color: initial` names no colour and passes the token rules. Without it Firefox draws the ring as clear as the hidden words, and the second edge of a busy toggle too.

**Considered**

- **An underline for the toggle that is on.** It does not reach a button that holds only an icon (**reasoned**: a line decorates text, and the icon is a box of its own).
- **Letting every label wrap,** which the [scout](../notes/elements/button-long-words.md) proposed. With his rule, “Take theirs” beside a column of prose falls from one line to two, in a table at 1280 px and in a row at 800 (**observed**, all three). Short labels are the common case and long ones the exception. So the label stays on one line, and the document gives the page two declarations for the one long button: `white-space: normal; max-inline-size: 100%`.

**What it costs.** A scoped rule wins a tie over one that is not scoped. An app that writes its own rule for `button` inside `ins.components`, with the same weight and after ours, used to lose and now wins. No page of ours does this. Rules outside the layers win, as before.

### The document

The patch rewrites these passages of [`button.md`](../../../src/components/button.md):

- **Busy no longer advises `aria-disabled`.** It stops no click, and it fades the ring on a solid button to 1.06:1 ([observed](../recipes/did-it-take.md)). The app's handler returns at once if the work has begun.
- **`type="button"`** on every sample to copy, with the reason: in a form, a button without it submits.
- **A form's `reset()`** leaves `aria-pressed`, `aria-busy` and `aria-disabled` as they are.
- **A long label,** as above.

### Edit order and ownership

Sheet, test, document, pages: `button.css`, [`test/build.test.ts`](../../../test/build.test.ts), `button.md`, [`dev/button.html`](../../../dev/button.html), and three phrases of [`dev/shadow.html`](../../../dev/shadow.html) that speak of a scope. The test that asked for the scope now refuses any scope with a host and a limit. `manual.md` and `README.md` lose the word `@scope` from their lists of what the kit leans on, since nothing else uses it. One worker. The tokens, `button.component.kdl`, and the sheets of the tabs, the menu, the table and the calendar stay alone.

Once it is built, one line of the recipe [I pressed it. Did it take?](../recipes/did-it-take.md) is out of date: “Write a busy button's words bare.” A `span` is then the better way, because Chromium shows bare words under the ring in forced colours.

For the changelog: *A busy button keeps its name. In forced colours its ring is seen to turn, and a toggle that is on has a second edge. An icon button keeps its width in a crowded row. Buttons are drawn in a shadow root in Firefox. The button's rules are no longer in a `@scope`.*

### Proof and exit

1. Before, `button` and `squeeze` show each fault on the shipped sheet.
2. After, every busy name and every size is what it was at rest, with a count and a key among the cases. All nine toggles can be told apart, at rest, busy, `disabled` and `aria-disabled`. The ring changes when it turns. The icon button is 34 px wide. In a shadow root a button is drawn and a tab is not.
3. `pages` finds nothing moved but the two Close buttons. In Firefox `dev/shadow.html` goes from 3 failed checks to 1, the tooltip's ([observed](../probes/tried-actions-shadow-page.mjs)).
4. `pnpm test` passes.

Stop there. To back out, revert the sheet and its test together.

**Tried:** the cases by two strangers; the edge of a busy toggle, afterwards, in Chromium and Firefox, and seen to fail in Firefox without its `color: initial`; `dev/shadow.html`, in the same two. **Not tried:** what a screen reader says of a busy button, a real Windows theme, installed Firefox, `dev/shadow.html` in WebKit, which cannot load its sheet that way, patched or not.

**Left open.** The clear outline at rest still puts a second ring round every button in forced colours, until the shared rule is built.

## Button, one that is unavailable

**Waiting.** In forced colours a button with `aria-disabled="true"` looks ready to press, and only a ruling can say how to show it. A button with `disabled` is greyed by the browser.

**The decision.** May a stylesheet name a system colour in this one mode? The [contract of the tokens](../../002-token-refinement/contracts/rules.md) says no: no colour but `currentColor`. [The archive](../../../decisions.md) kept to it for the selection, and adds that a role for system colours is the way, if one is wanted. The [map](../map.md#for-the-author) recommends a shape first, and the colour only where no shape can be told.

**I recommend the colour, `GrayText`, and for this alone.** The scout tried a [dashed edge](../notes/elements/button.md), which shows but may be taken for a place to drop something (**reasoned**). `GrayText` is the system's own way to say “not now”, and a button with `disabled` already has it from the browser. It goes in the sheet and not in a token: a token holds a colour of ours, and this one is the reader's (**reasoned**).

```css
/* in button.css, inside its forced-colors block, before the rule for aria-pressed */
&[aria-disabled='true']:not([aria-busy='true']) {
  color: GrayText;
  border-color: GrayText;
}
```

| What | Result in Chromium and Firefox (**observed**, emulated) |
| --- | --- |
| As shipped, or with `button.patch` alone | All nine variants look as if they could be pressed, whether on or off |
| With the rule | All nine can be told, on and off |
| Busy as well | Only the ring, as without the rule. Drop the `:not()` and the words come through in grey |
| A menu item, a sort button | Not reached, since the button's selector leaves them out |
| A pagination button, a pagination link | The button is greyed, the link is not (its own page, [probe](../probes/tried-actions.mjs)). The `:not()` gives the rule the weight to win over the pagination's own colour |

So the document names what the rule does not grey. How a menu item, a tab or a calendar's day says it is unavailable belongs to their own plans, and the same ruling would serve them.

**The edit** is [`button-unavailable.patch`](../notes/elements/button-unavailable.patch). It needs `button.patch` first, which makes the forced-colours block. It changes the contract before it uses the exception: the rule, its line in [`specs.md`](../../../specs.md), and [`test/rules.test.ts`](../../../test/rules.test.ts), which then allows `GrayText` inside such a block, and refuses it elsewhere and every other system colour everywhere. With the sheet alone that test fails; with the whole patch all pass (**observed**).

**Exit.** The probe's `unavailable` part, and `pnpm test`. To back out, revert this patch by itself. **If the answer is no,** the button stays as it is, and the document says to write the reason beside it.

For the changelog: *In forced colours a button with `aria-disabled` is grey, as one with `disabled` is.*

**Tried:** the rule by two strangers; the `:not()`, afterwards, seen to fail in Firefox without it, and the rules test without its allowance. **Not tried:** a real Windows theme, so whether the grey reads as “not now” or only as fainter is unknown.

## Icon

**Change.** An app that lists its own icons loses five of ours, and nothing tells it so. The mending is in the build. Ready.

### Case and evidence

“I named the two icons I use, and the table can no longer be sorted.” It can: the arrows are gone.

```json
{ "icons": ["check", "quince-mark"], "out": "site" }
```

| What happens | Evidence |
| --- | --- |
| The marks for sorting, the chevrons of the tree and the breadcrumb and the calendar's arrows are blank. Only the calendar's cause a warning. The BelType studio's list lacks four of the five, and Tabularius's lacks one | **Observed** in a build ([scout](../notes/elements/icon-build.md)); the lists were **read** |
| With `out` set, the app's own `icons/` folder is not found, and the build stops. If the name is also Tabler's, Tabler's drawing is used in silence | **Observed**, the same scout |
| A drawing on another grid is cut far outside its box, without a word | **Observed**, the same scout |
| Before the script runs, or without it, a button's name begins with a private character: `U+EAE5 Messages` | **Observed**, all three |

### Before and after

- **Our five are always added:** `arrow-down`, `arrow-up`, `chevron-left`, `chevron-right`, `selector`. They are one list, `MARKS`, in [`build.mjs`](../../../scripts/build.mjs). They cost an app about 460 bytes of font. An app's own `arrow-up.svg` still wins.
- **The icons are read beside the config,** wherever `out` points.
- **A drawing off the grid stops the build,** which names the icon and the file. The SVG must say `viewBox="0 0 24 24"`. The build compares numbers, so `0.0 0.0 24.0 24.0` passes, and draws the same glyph (**observed**).
- **The character has no spoken text:** `content: "\eae5" / ""`. Not one pixel differs (**observed**, all three).
- **The warning** in the console says where an app's list is.

**Considered**

- **Finding the marks by reading the sheets.** It misses `chevron-left`, which only the calendar's script names. The short list is held by a test instead, which reads the sheets and the calendar and fails if either names a sixth.
- **Scaling a drawing to the grid,** which the scout preferred, so that a filled logo would just work. The guide already promises strokes on 24 px, and scaling would also thin or thicken the strokes against ours (**reasoned**). **What would change my mind:** an app of the author's with a logo on another grid. Among the configs read there is none.

**What it costs.** An app whose drawing is off the grid builds today, with a broken icon, and stops tomorrow. `icons.js` lists five names the app may not have written.

### The document

The patch adds to [`icon.md`](../../../src/components/icon.md) the five marks, the grid, and one piece of advice: label the icon or write the word, not both. Together they make a button called “Search Search”. [`guide.md`](../../../guide.md), [`specs.md`](../../../specs.md) and the description in [`config.schema.json`](../../../contracts/config.schema.json) say the same of the list and the grid.

### Edit order and ownership

`scripts/icons.mjs`, `scripts/build.mjs`, `scripts/config.mjs`, `src/components/icon.ts`, the three tests, then the documents. One worker, since the three scripts pass one folder along. `icon.css`, the tokens, `src/icons.ts` and the drawing in the library stay alone. The table's and the tree's own marks also lack an empty spoken text: that belongs to their plans.

For the changelog: *An app's list of icons is added to the five our elements draw. Its own drawings are found when `out` is set, and must be on the 24px grid.*

### Proof and exit

1. Four new checks fail when their own repair is taken out, each by itself, and pass with it (**observed**): the list is the app's and the five, no sixth mark, the folder beside the config, the grid.
2. The probe's `icon` part finds the name “Messages” with no script, and the same picture as before.
3. `pnpm test` passes, and `node scripts/cli.mjs build examples/app/insufferable.config.json` still builds the example (**observed**).

Stop there. To back out, revert the scripts and their tests together.

**Tried:** the case by a stranger in all three engines; the reading of `viewBox` as numbers, afterwards, by the tests, which fail with the check taken out. **Not tried:** an installed browser, a screen reader.

**Left open.** A drawing that says 24 and runs past its box is not caught. A stroked drawing without `fill="none"` still becomes a solid shape.

## Kbd

**Keep.** The keycap is right as it is, in running text, in a button, in a tooltip and at the end of a menu's item. The document owes one paragraph.

**The paragraph,** in [`kbd.patch`](../notes/elements/kbd.patch), for [`kbd.md`](../../../src/components/kbd.md) and a line of [`dev/kbd.html`](../../../dev/kbd.html). The key only names a shortcut, and the app listens for it. The app leaves the key alone when `event.defaultPrevented` says that an element has used it. A shortcut of one letter must be possible [to switch off or to change](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), or work only where its own part has the focus (**read**, level A).

**Left as it is.** A chord that is copied pastes on five lines ([scout](../notes/elements/kbd.md), observed). The mend needs two more rules, shows any space typed round the plus, and loses the room between two lines of a long chord. Nobody is known to copy one.

**Tried:** the patch applies, the tests pass and the words are in place. There is no behaviour to try.

**What would break it.** An app where people do copy chords, such as a page of instructions to paste elsewhere. A `kbd` used for words the reader types, which the document already refuses.

## A shared rule for `hidden`

It now stands with [what is shared](./shared.md#hidden), in a layer after the components. The form first proposed here, `!important` in the base, is withdrawn: an app's own `display` could no longer win over it.
