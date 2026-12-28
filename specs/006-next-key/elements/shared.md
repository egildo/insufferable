# Shared: what several elements have in common

Nobody asks for these things by name. The person says “I pressed Tab, where am I?”, “that was meant to be hidden”, “I printed it and the end is missing”. Each lives in a file that belongs to no element, so each family found it and left it for here.

| Matter | Disposition | In a line |
| --- | --- | --- |
| [Keys that are not ours](#keys-that-are-not-ours) | change, first of all | An arrow with Alt goes back to the browser |
| [`hidden`](#hidden) | change | What is marked hidden disappears |
| [The focus ring in forced colours](#the-focus-ring-in-forced-colours) | change | One ring on the page, where the keyboard is |
| [A refused control in that mode](#a-refused-control-in-that-mode) | change, ruled 27 December | A dashed ring, so that the focus can still be seen |
| [Paper](#paper) | change | Long code folds, and a mark stays marked |
| [Long code on the screen](#long-code-on-the-screen) | change, ruled 27 December | The same fold, everywhere |
| [Names an element makes](#names-an-element-makes) | change, after the elements | A name is taken only if it is free |
| [Commands](#commands) | keep | Eight words are enough |
| [Words and dates](#words-and-dates) | keep the code, correct the manual | It promises warnings that do not exist |
| [When the script arrives](#when-the-script-arrives) | keep, with one sentence | Read what the person has done before writing |
| [The frame of our pages](#the-frame-of-our-pages) | change | It shows the markup as written |
| [The starter](#the-starter) | change | Nothing dead on the first page |
| [The standard and its tests](#the-standard-and-its-tests) | change, last | A seventh check: what is copied works |
| [Small jobs with no element](#small-jobs-with-no-element) | compose, in the manual | Copy, clear, one more, show the password |
| [What stays unbuilt](#what-stays-unbuilt) | defer | Each with the event that would reopen it |

## What the family shares

**A rule for all belongs in one place.** Two of the changes hold for every element at once. Today they would have to be repeated in some twenty stylesheets. They get a small sheet of their own, `last.css`, in a cascade layer that comes after the components. A cascade layer is a rank among rules: a later one wins without a heavier selector. An app's own rules stand outside all layers, so they still win over ours.

**The edits are written out.** Eight patches. The first six are against `cda1976`, in this order. The last two go on top of the other families' *ready* patches.

| Patch | Holds | When |
| --- | --- | --- |
| [`shared-keys.patch`](./shared-keys.patch) | `notOurs`, its test, the manual's sample | First. Tabs, toolbar, menu, splitter and tree do not compile without it |
| [`shared-last.patch`](./shared-last.patch) | `src/last.css`, the fourth layer, its test | With or after the [slider](./values.md) and the [property's mark](./panes.md#properties), before the [tabs](./places.md) |
| [`shared-paper.patch`](./shared-paper.patch) | two rules in `base.css` | After the last layer: they touch neighbouring lines of the manual |
| [`shared-frame.patch`](./shared-frame.patch) | `dev/page.js` | Any time |
| [`shared-starter.patch`](./shared-starter.patch) | `scripts/init.mjs` and its test | Any time |
| [`shared-manual.patch`](./shared-manual.patch) | the manual; `package.json` | After the keys |
| [`shared-names.patch`](./shared-names.patch) | `freeId`, in seven modules | After every element |
| [`shared-standard.patch`](./shared-standard.patch) | the seventh check, and the last buttons it finds | Last of all |

**They fit together.** On a fresh copy I put these, and every *ready* patch of the other families, in that order. It builds, the types check, and all 114 tests pass: today's 108 and six new ones (**observed**). Three places do not go in by plain `git apply`. The [marks](./marks.md) and the [news](./news.md) both rewrite one paragraph of `guide.md`, and whoever comes second merges the sentence by hand. The [popover's patch](./overlays-popover.patch) changes the paragraph of `manual.md` next to one that `shared-manual.patch` rewrites, and goes in with `git apply -C1`, which asks for one line of context instead of three. `shared-names.patch` and `shared-standard.patch` need `-C1` too, because their neighbours have moved. If a patch no longer applies, the section below says what it must do.

**One proof.** [`element-shared-lead.mjs`](../probes/element-shared-lead.mjs) runs from the root of the repository. Alone, it shows each fault as it is today and tries the proposal for the sheet over it. With `--built` it judges the kit as built, and today it fails. Parts can be named: `ring`, `hidden`, `paper`, `keys`, `names`, `type`, `small`, `frame`. All of it holds on the composed copy, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Forced colours are emulated, in the first two only. Paper is Chromium's. No screen reader, installed browser or real Windows theme was used. A second probe, [`tried-shared.mjs`](../probes/tried-shared.mjs), was run on a new copy with the patches applied, in the three engines: the changes are in the files the browser loads, the manual's new samples work as written, and the starter page `init` writes works. On `cda1976` it fails.

**Ownership.** [The order of work](../tasks.md) gives each patch its task and its hand. It takes the manual and the frame straight after the keys, and the last layer and the paper later; they go in that way too (**observed**). No patch touches `dist/` or `CHANGELOG.md`, and the FigCraft library is synced once, at the end, for all families. No token changes here.

## Keys that are not ours

**Change.** Five elements take keys that belong to the browser or to the app. Ready, and needed first.

**Case and evidence.** Someone reads a page of tabs and presses Alt and the left arrow, to go back. The tab changes instead, and the page stays.

| Pressed on a tab, a toolbar button, a tree row, the splitter, a menu item | Today | After |
| --- | --- | --- |
| The arrow alone, or with Shift | moves | moves |
| With Alt, Control or Command | moves, in all five | nothing: the browser has it |
| An arrow the app has already used | moves as well | nothing |

All **observed**, in the three engines. The [map](../map/elements.md) says that the toolbar and the menu were only read under Alt. They have now been run.

**Before and after.** One function in [`src/keys.ts`](../../../src/keys.ts):

```ts
export const notOurs = (event: Pick<KeyboardEvent, 'defaultPrevented' | 'isComposing' | 'keyCode' | 'altKey' | 'ctrlKey' | 'metaKey'>) =>
  event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey;
```

An element asks it first: `if (notOurs(event)) return;`. The second and third words are for an input method, the system by which Chinese or Japanese is typed: while a word is being composed, the arrows choose its characters. `keyCode` 229 is the older mark of the same thing.

- **Shift is left out.** It makes a capital when one searches a tree by typing, and a year in the calendar.
- **Exceptions stay beside their key.** Tab closes a menu whatever is held with it, so its line stands above the question. The table's grid keeps Control with Home and End, which [its pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) names. The [combobox](./values.md) keeps Alt with Down, writes its own three lines, and need not import this.

**What it costs.** Alt and Down on a menu's button no longer open the menu. The [pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) asks for Down alone.

**Edit order.** `src/keys.ts` and its head comment, `test/keys.test.ts`, then the sample listbox in section 6 of `manual.md`, which had the same fault. The calls in the five modules are in their own families' patches. For the changelog: *An arrow pressed with Alt, Control or Command, or already used by the app, is left alone by the tabs, the toolbar, the menu, the tree and the splitter.*

**Proof and exit.** `pnpm test`, then `keys --built` when the five modules are in. The control is the first row of the table, which must still move. Stop there. To back out, remove the calls and then the function.

**Tried:** all five, in the three engines, failing before and passing after, with the plain and Shift arrows as control. **Not tried:** an input method composing; the test holds those two words only as a function.

## Hidden

**Change.** The attribute says “do not show this”, and most of the kit shows it. Ready.

**Case and evidence.** A page has a card for each result, and hides those a filter has set aside. They stay. The kit gives them a `display`, and any author's `display` outranks the browser's own rule for [`hidden`](https://html.spec.whatwg.org/multipage/interaction.html#the-hidden-attribute). Of 37 kinds of element tried, 27 stay on the page (**observed**, all three): cards, tags, callouts, progress, toolbars, tables, chips, folds. Practical-pig already carries a rule of its own against it ([read](../notes/elements/callout.md)).

**After**, in `src/last.css`. See [the sketch](../sketches/hidden.html).

```css
[hidden]:not([hidden='until-found' i]) {
  display: none;
}
```

`until-found` is the other value, for passages that Find in page may open. The browser hides their words by itself and needs the box.

**Considered.** The [actions](./actions.md) proposed the same rule in the base layer with `!important`. In a layer, `!important` turns the ranks round, and an app's ordinary rule could no longer win. That breaks what [the specification](../../../specs.md#theming-an-app) promises. A line in each sheet is the third way: the button, the menu and the shell have it already, and it was forgotten everywhere else.

**What it costs.** An app that relied on a hidden thing staying visible will lose it. An app that writes a `display` of its own, outside any layer, still has to write `:not([hidden])` beside it, as our example does.

**Edit order.** In `shared-last.patch`: `src/last.css`, then the two lines of `src/index.css` that rank it and import it, then the places that said “three layers”. Afterwards the lines for `[hidden]` in `button.css` and `menu.css` have no more work, and whoever next edits those sheets can delete them. For the changelog: *`hidden` hides every element. The stylesheet has a fourth layer, `ins.last`: declare a layer of your own after it.*

**Proof and exit.** `hidden --built`: nothing of the 37 shows. Two controls: a passage marked `until-found` keeps its box, and an app's own `display: flex` still wins. To back out, delete the rule.

**Tried:** the 37 kinds in the three engines, and both controls. **Not tried:** the two sheets' lines that become idle.

## The focus ring in forced colours

**Change.** In that mode every control looks focused. Ready, once the slider and the property's mark are in.

**Case and evidence.** Forced colours is the mode in which the system replaces a page's colours with a few of its own, as Windows does with its contrast themes. It paints every outline, even a clear one. The kit keeps a clear outline on every control, so that the focus ring can fade in. So every control has a ring, and in Firefox moving the focus changes no pixel on buttons, links, fields and folds alike (**observed**). “Where am I?” has no answer.

**After**, in `src/last.css`. See [the sketch](../sketches/ring.html), which imitates the mode and also has real controls to try.

```css
@media (forced-colors: active) {
  :not(:focus-visible, :has(:focus-visible), [role='treeitem']:focus-visible > span, :user-invalid, [aria-invalid='true']) {
    outline-style: none;
  }

  insufferable-splitter:focus-visible {
    outline-style: solid;
  }

  button[aria-busy='true']:focus-visible {
    color: initial;
  }
}
```

The first rule takes the ring from whatever has no focus. Without the rest, three controls would show none at all (**observed**):

- A tree draws its ring on the row's words, not on the row.
- The splitter has no outline of its own, and relied on the browser's.
- A busy button has clear words, and Firefox draws its ring in the colour of the words. With their colour back, words written bare show under the turning ring while the button has the focus. Words in a `span` do not. Chromium shows bare words there already.

No system colour is named, so this does not wait for [that ruling](../map.md#for-the-author).

**What it asks of others.** A mark that is an outline disappears with this rule. A state must be a border, a shape or a line of text. The slider and the property's mark were outlines or grounds, and their patches cure them first.

**Considered.** Leaving out `:has(:focus-visible)`: the segments and the rows of choices draw the ring for the input they hold, and would lose it. A system colour on the ring: it adds nothing that the shape does not say.

**What it costs.** An app that draws its own outline in an ordinary rule keeps it. One that does so in a layer declared before ours loses it at rest in this mode only.

**Edit order.** In `shared-last.patch`. For the changelog: *In forced colours only the control with the focus has a ring.*

**Proof and exit.** `ring --built` goes through every kind of control on our own pages, some 250. None is outlined at rest. Focus changes at least 60 pixels on every one, except refused controls in Firefox, which are the next section. The control is today's kit, where the same count fails. To back out, delete the block. A real Windows theme would settle what emulation cannot.

**Tried:** every control of our pages in Chromium and Firefox, today's kit and after, and the general rule without its exceptions. The only controls left without a visible focus are refused ones, in Firefox. **Not tried:** a real Windows theme, the bare words under a busy button, an app's own layer declared before ours.

## A refused control in that mode

**Ruled 27 December: a dashed ring.** In Firefox, focus on a refused field changes no pixel, today and with the rule above: refusal and focus are the same solid ring (**observed**). The [answers](./answers.md#what-the-four-share) proposed a dash for the refusal. So the first rule loses `, :user-invalid, [aria-invalid='true']`, and one rule follows it:

```css
  :is(input, select, textarea):is(:user-invalid, [aria-invalid='true'], [role='radiogroup'][aria-invalid='true'] [type='radio']):not(:focus-visible) {
    outline-style: dashed;
  }
```

Tried over today's kit, a refused field then shows its focus in both engines, and at rest still differs from a sound one (**observed**). Until he looks, nothing gets worse than it is. What would change my mind: a real Windows theme in which the dash cannot be told from the solid line.

**Tried:** the dashed rule over today's sheet, in both engines, on a refused field here and on a checkbox, a radio button and a switch by [the answers' probe](../probes/element-answers.mjs). **Not tried:** a real theme.

## Paper

**Change.** A sheet of paper cannot be scrolled. Ready.

**Case and evidence.** “I printed the instructions and the command stops half way.” A long line of code runs off the sheet, and Chromium shrinks the page to make room: 14 points of height for a line that should have 21, and the end still missing. A passage in `mark` prints like the words around it, since browsers drop grounds on paper, and the ground is all a mark is (**observed**).

**After**, in `src/base.css`. See [the sketch](../sketches/base.html), or print it.

```css
@media print {
  pre {
    white-space: pre-wrap;
    overflow-wrap: break-word;
  }

  mark {
    print-color-adjust: exact;
  }
}
```

The second line of `pre` is for an address longer than the sheet, which without it is lost.

**Considered: breaking long words everywhere.** An address of 200 characters in a paragraph, or in a table's cell, already prints whole: the browser breaks it at its hyphens. So the rule for the whole page is not written. On a narrow screen it would cure a paragraph only, not a card, a cell or a row ([the scout](../notes/elements/base.md)).

**What it costs.** Columns aligned with spaces lose their alignment on paper when they are wider than the sheet. Today they lose their right side.

**Edit order.** In `shared-paper.patch`: the sheet, and a sentence in the manual. For the changelog: *On paper a long line of code folds, and a mark keeps its ground.*

**Proof and exit.** `paper --built`: the last word of the command is on the sheet, at full size, and the mark has coloured pixels. Safari and Firefox have to be printed by hand. To back out, delete the block.

**Tried:** printed to a file in Chromium, before and after. **Not tried:** Safari, Firefox, a sheet from a printer.

## Long code on the screen

**Ruled 27 December: a [long line of code](../map.md#for-the-author) folds.** In a window of 320 px one command makes the whole page scroll sideways; folded, it does not. The price is in [the sketch](../sketches/base.html): columns drawn with spaces fall apart. A page made mostly of source code would write `white-space: pre` once for itself.

The two declarations for `pre` move out of the print block to a rule of their own, and `dev/page.css` gets `white-space: pre` in its rule for `pre`, because our own samples of markup are aligned. The probe's `paper` must still hold.

**Not tried:** nothing is built.

## Names an element makes

**Change, after the elements.** A generated name may already be taken. Small.

**Case and evidence.** An app saves a piece of a page and puts it back beside a new one. Both strips of tabs are then called `ins-tabs-1`, and the saved one answers no press (**observed**, all three). Each of seven modules counts from one by itself.

**After**, one function in [`src/elements.ts`](../../../src/elements.ts), where the elements' names already are:

```ts
let count = 0;

export function freeId(element: Element, stem: string) {
  const root = element.getRootNode() as Document | ShadowRoot;
  let id: string;
  do id = `${stem}-${++count}`; while (root.getElementById(id));
  return id;
}
```

It replaces seven counters, and the three loops that the tabs, the tree and the menu get from their own plans. The seven modules end eight lines shorter than before, the function included. The number is never used twice, so a strip that is taken out and put back keeps its own. The names keep `ins-`, [as ruled](../../../decisions.md).

**Two names were still guessed, not asked for:** the calendar's heading, `booking-title` in a calendar whose id is `booking`, and each option of an open combobox, by its place in the list. With a heading of the page's own called `booking-title`, the grid of December was announced as “Manage rooms” ([review](../reviews/5-before-phase-3.md#3-a-free-element-id-does-not-imply-a-free-heading-id)). [`shared-names-made.patch`](./shared-names-made.patch) gives both to `freeId`. The calendar keeps its heading's name from month to month, and asks for another when it is taken out and put back.

**Declined: mending a copy.** Clone a strip that is already awake, and the copy's buttons still name the first. To cure that, the element would have to overrule a `commandfor` that looks generated, and could overrule one the app meant. The rule for a page is to copy the markup before it wakes. An app that must clone a living strip would reopen this.

**Edit order.** In `shared-names.patch`, on the composed tree: `elements.ts`, the seven modules, a line each in `tabs.md`, `menu.md` and `specs.md`. By hand, the rule is: no module keeps a `count`, and no module looks for a free name by itself. For the changelog: *A generated name is never one the page already has.*

**Proof and exit.** `names --built`, `before-phase-3.mjs names`, then the families' own probes for tabs, tree and menu. The control is a strip taken out and put back while another is made: both must answer. To back out, revert the patch. The elements' own loops return with it.

**Tried:** the saved strip and the strip put back, in the three engines, on the composed copy; the patch goes in there with `git apply -C1`. The `tabs.md` part of the patch was remade against the places' text. **Not tried:** a copy of a strip already awake, which is declined, and the families' own probes over the new names.

## Commands

**Keep.** The eight in [`src/commands.ts`](../../../src/commands.ts) cover every job in the map. Nothing there asks for a ninth.

One thing beside them is repaired in other plans. Inside a form, a button with a command and no `type` [does nothing](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) (read). So Bold, a tab and a sorted column are dead in a form (**observed**, all three). The tabs, the toolbar and the table write the command, and so they write `type="button"` too, unless the page has written a type. I ran the three together in one form: all act, and a plain Save in the same toolbar still sends (`type --built`). No shared function is needed for one line. In examples the type is written, and [the seventh check](#the-standard-and-its-tests) holds them to it.

**What would break it:** a command that carries a value. The splitter and the combobox speak as an input does for that reason.

**Tried:** Bold, a tab and a sorted column in one form, dead today and alive on the composed copy, with a plain Save still sending. **Not tried:** that eight words cover every job, which is a reading of the map.

## Words and dates

**Keep the code, correct the manual.** Ready, in `shared-manual.patch`.

The manual says twice that an element with a missing word warns in the console. Only the calendar does (**observed**, all eleven). The sentence becomes: an element given no word mostly says nothing, so read your names in the browser's accessibility panel. New warnings would be code in ten modules for a fault that shows in one look.

**“What day is tomorrow?”** is `addDays` from `dates.js`. The trap is today. `toISOString()` gives the day in UTC, and half an hour after midnight in Rome that is yesterday (**observed**). The manual now says how to write it, the month and the day in two digits. `Temporal`, the platform's new dates, does it better, and needs a Safari released on 14 December 2026 ([read](https://github.com/mdn/browser-compat-data/blob/main/javascript/builtins/Temporal.json)). It can wait for the ruling on [the oldest browser](../map.md#for-the-author).

**Left for later:** a misspelt `min` or `max` leaves the calendar without that bound, and nobody hears of it. The browser's own date field is as silent. The first tool that uses the calendar with bounds reopens this.

**Tried:** tomorrow at half past midnight in Rome, in the three engines; a search of the modules, where only the calendar warns of a missing word. **Not tried:** a misspelt bound.

## When the script arrives

**Keep.** No rule of the kit hides an element that is not yet awake.

A page shows before its scripts arrive, and somebody may already be reading, typing or pressing. The [scout](../notes/elements/upgrade.md) held back each of the eleven modules and looked. The losses that the kit can cure are in the elements' plans: the late grid, the pane with the focus, the early press in a form.

**Considered: hiding what cannot act yet,** `:not(:defined) { visibility: hidden }`. For a strip of tabs it leaves no dead button and no jump, but an empty band; and the words of the strip, which already say what the passages are, go too. If the script never comes they never appear. A page that prefers the band can write that line for itself. On a sorted column it would take away the title.

**One sentence joins the manual's section on writing an element:** it reads what is open, focused or ticked before it writes anything. It explains most of the losses found.

**Four more were cured in a second round,** after [the review of the joined patches](../reviews/5-before-phase-3.md#2-a-late-tab-strip-can-take-the-rest-of-a-sentence) found the first. All are one fault: the element's first pass writes before it has looked where she is.

| She is, when the script comes | Without the repair | After | Patch, task |
| --- | --- | --- | --- |
| Writing in the second panel of a strip that marks no tab | That panel is hidden and *cd* is lost from *abcd* | Its tab is the selected one | [`places-held`](./places-held.patch), 5.1 |
| Writing in a side pane of a narrow page | The pane closes and the letters go | It stays, over the document | [`panes-late`](./panes-late.patch), 3.1 |
| On the second button of a toolbar | Tab comes back to the first | It comes back to hers | the same |
| On the second tab of such a strip | The first is selected, and she stands where Tab does not come back | Hers is selected | `places-held` |

`node specs/006-next-key/probes/before-phase-3.mjs tabs shell` holds them. It fails on today's kit and passes on the joined one, in the three engines (**observed**).

**One is the page's to prevent.** A button that says `aria-expanded="false"` over a panel written without `hidden`: the panel shows until the toolbar's script comes, then goes, and the next letters with it. In a narrow shell it depends on which script arrives first. The attribute is the app's word, so the element obeys it. `shell.md` now says to write `hidden` there.

**Left as they are,** each with what would reopen it:

| What is lost | What would reopen it |
| --- | --- |
| A menu opened early does not take the arrows until it is opened again | A tool whose menus are pressed before the script, seen in use |
| A hint does not come for a pointer already resting there | The same |
| “Select all” ticked early is unticked | A table long enough to load slowly |
| Moving a combobox with `moveBefore` closes its list | An app that moves one while it is open. An empty `connectedMoveCallback` should be enough (**reasoned**) |

**What would break the keep:** a new element that hides content when it wakes, where the page had shown it.

**Not tried** again: nothing is built, and this rests on the scout's run.

## The frame of our pages

**Change.** The “Markup” under each sample is what people copy, and it is not what we wrote. Ready.

**Case and evidence.** The frame prints the element as it stands, after its script. On five of today's pages that includes names, roles and commands that belong to that one element (**observed**). Pasted into a page twice, the second copy [commands the first](../notes/elements/copied.md).

**After.** [`dev/page.js`](../../../dev/page.js) reads the page's own file once and shows each sample from there. The observer that redrew it goes. The specification's two sentences on the frame change with it.

**What it costs.** The block no longer follows what one does to the sample. That is what the browser's inspector is for, and each document lists what its element writes. A sample that a script adds, takes out or moves shifts the blocks of those after it. No page has one.

**Proof and exit.** `frame --built`: no block holds a generated name, out of 82 on the composed copy. The control is today's kit, where ten of 79 do. To back out, revert the file. There is no changelog line, since the frame does not ship.

**Tried:** in Chromium, before and after. **Not tried:** Firefox and WebKit.

## The starter

**Change.** The first page an app sees has a button that does nothing. Ready.

`insufferable init` writes a page with a solid button that has no work, a script for an icon that is not there, no `main`, and tabs that would be dead in a form. After, in [`scripts/init.mjs`](../../../scripts/init.mjs):

- The content is in a `main`, so a screen reader can go to it.
- The button opens a small `dialog`, with no script. It stays because it is where the brand's colour shows most.
- Every button has its type, each panel a heading and a sentence, and the icon's script is gone.

**The example and its twin.** `examples/app/index.html` and `dev/demo.html` have no `main` either, and call a row of commands a `nav`, which announces links to other places. They get a `main` and a plain `div`. Four other families edit the same two files, so this is in `shared-standard.patch`, at the end.

**Proof and exit.** `test/init.test.ts` now holds three things: a `main`, a type on every button, and that every name points at something. Remove one type and it fails. For the changelog: *The starter page has a main region and no dead button.*

**Tried:** the page `init` writes, built and opened in the three engines: a `main`, a button that opens the dialog, tabs that still open inside a form, nothing missing. Today's page fails three of these. The test fails when one `type` is taken out. **Not tried:** the landmarks of the example and the demonstration under a screen reader.

## The standard and its tests

**Change, last.** What a reader copies from us should work, and a test can read that.

**Case and evidence.** The [scout](../notes/elements/standard.md) sorted the study's 68 faults by who could have caught them. A browser: 50. Reading a file: 4. A function: 3. Nobody, being a matter of judgement: 11. The four came back many times: at `cda1976`, 132 of our 570 example buttons have a written command and no type, and three examples of a link that is off still have an address (**read**, by count).

**After.** A seventh check in [`test/standard.test.ts`](../../../test/standard.test.ts), beside the six. It reads every page in `dev/`, the example, and the HTML in every document.

| It refuses | Except |
| --- | --- |
| A button with a written `command` or `commandfor` and no `type` | |
| A link with `aria-disabled="true"` and an `href` | |
| A name that points at nothing, by any of eight attributes | in a document, whose samples are parts of a page |

It runs first on samples made to break it, as the others do. After the families' patches it finds 16 things, and the same patch mends them. By hand, the paragraph of the kit's `specs.md` that begins “Six tests hold the standard” becomes seven, and names this one; no patch has it.

**Not a browser in `pnpm test`.** Fifty of 68 is the argument for one. Playwright's browsers weigh over a gigabyte, and today's run takes three seconds. The study's probes do that work and stay runnable. The manual's sentence, that a test which mounts an element proves little, is untrue after this study. It becomes advice on what to try by hand. What would reopen this: a fault that a probe had already caught, shipped again.

**Declined.** Holding the six checks to the elements that are not basic. Their documents are shorter on purpose.

**Proof and exit.** `pnpm test`. Take one `type` out of `dev/index.html`: the test names the file and the line. To back out, delete the seventh test.

**Tried:** on the composed copy the new check passes; without the patch's mends it names 16 places; with one `type` taken out of `dev/index.html` it names that line.

## Small jobs with no element

**Compose, in the manual.** Nine rows of the map had an answer and no address. Each is a few lines of an app's. An element would only wrap them. They go in section 5 of [`manual.md`](../../../manual.md), and `manual.md` and `guide.md` join the published package: the kit's own documents link to the manual, and whoever installs it does not have it.

| The person says | The answer, and what goes wrong without it |
| --- | --- |
| “Copy that.” | The browser may refuse, and has no clipboard outside HTTPS. Then the text is selected, and the page says so |
| “Clear that.” | The script must tell the app. Beside a combobox it must not tell the whole page, or the list opens again |
| “One more.” | `stepUp()`, which keeps to the limits. The button is not disabled at the limit, or the focus is lost |
| “Did I type it right?” | The field changes its type and changes back before it is sent |
| “All of them.” Or none | Only the boxes that show and can be ticked |
| “What day is tomorrow?” | [Above](#words-and-dates) |
| “Let me past the menu.” | A link to `main` |
| “The menu, on a phone.” | Links in a row that wraps. Nothing is hidden behind a button |
| “Three weights are wrong.” | Fields in a table. It has [a recipe](../recipes/read-work-or-write.md) and needs a sample in `table.md`, with the [records](./records.md) |

The first five were **observed** in the three engines, each with a case that must fail ([one probe](../probes/element-gaps.mjs), and `small` in this family's). The clipboard was a stand-in. That a password left visible may be remembered by the browser is **reasoned**, from how fields are remembered.

**Only Copy is written by both tools today.** A third that writes it again would be the moment for a function in the kit.

**A quiet grey line** for “no quinces yet” in a pane was [left here](./records.md) as a possible class. Declined: it is a `<p>`, and a page that wants it grey has the colour as `var(--ins-color-text-2)`.

**Tried:** Copy as the manual writes it (taken, refused, no clipboard), the quiet event beside a combobox, `stepUp` at the limit, tomorrow, all-and-none and the password, in the engines named by the two probes; the published package lists `manual.md` and `guide.md`. **Not tried:** the skip link, the menu on a phone, the real clipboard.

## What stays unbuilt

**Defer.** The map said *defer* to these without saying what would change that. Each has a lesser answer that works.

| The person says | What serves today | Whose | What would reopen it |
| --- | --- | --- | --- |
| “Which line did the link mean?” | The heading, brought into view | the page | A page of numbered paragraphs cited one by one |
| “Have I read this one?” | A word beside it, from the app | link | A tool that lists what is still to be read |
| “Two hundred to four hundred.” | Two number fields | slider | A tool where people drag both ends and look at the result |
| “From the 3rd to the 9th.” | Two date fields | calendar | A tool that books stays, in use |
| “Open this file”, drawn like the rest | The browser's own field, or a button in front of it | field | A form where the plain one is misread |
| “One cell has two buttons.” | Tab goes through both | table | A grid of more than some fifty rows with two controls in a cell |
| “Keep the names in sight”, in a grid | `position: sticky`, in a plain table | table | A grid wider than its window, in use |
| “Open Orchard, then its crates.” | Headings, each with its table | table | A real list that must be compared across its groups |
| “Five thousand of these.” | Search, or pages | the app | A list that must be scrolled whole, and is measured slow |
| “Two letters open at once.” | Two tabs of the browser | the app | An app that lives in one window |
| “What did she change?” | A sentence, `ins` and `del` | the app | Two tools that show changes in a text |

No probe was run for these. The answers are **reasoned**, or **read** in [the map](../map.md).

## Four matters nobody had looked at

The first study asked who had checked landmarks, the count of rows in a long table, numbers read as words, and roles that hide what is inside them. The [scout's note](../notes/elements/unlooked.md) has the evidence.

- **Landmarks:** repaired in the starter, the example and our own demonstration. A `header` inside a card made with `div` counts as the page's own, so a card is a `section` or an `article`, as its document has it.
- **Counts:** if an app writes `aria-rowindex` because only a part of the rows is on the page, our sorting puts the numbers out of order. The app must cancel `--sort` and sort for itself. One sentence for `table.md`, with the records.
- **Numbers as words:** an app that writes the splitter's `aria-valuetext`, “320 pixels”, must rewrite it at each `input`. The splitter sends that event before it has resized the pane, so the app measures the old width. One line for the [panes](./panes.md#splitter): in `#move`, call `this.#sync()` before sending `input`. **Reasoned** from the source, not built.
- **Hiding roles:** nothing to do.

**Not tried:** none of the four was run again. The first is held by the starter's test above, the second and third are sentences and a line that are not built here.
