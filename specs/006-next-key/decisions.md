# Decisions for the author

Fifteen questions, in the order to take them, and three small ones in a table. **The fifteen were ruled on 27 December 2026, each as recommended.** The three small ones, and [the choices at the end](#choices-that-stand-unless-you-object), stand unless you object. [Two more, about the theme](#two-about-the-theme), came from the second round and were ruled on 28 December, as recommended. Each plan in [`elements/`](./elements/README.md) already builds on these answers, and all of it was [built](./tasks.md) from 28 to 31 December. Every question is weighed from three sides: the **source**, someone who reads a page's markup and must understand it; the **apps**, someone who keeps a dense editor and a small notebook on this kit and upgrades both the day it ships; the **person**, at the keyboard, with a screen reader, at 400% zoom, in German or Arabic, on a phone. “Observed” means seen in Playwright's Chromium, Firefox and WebKit, not in installed browsers. No screen reader, real contrast theme or finger was used anywhere.

**Two answers decide most of the rest.** The first is whether the keyboard can reach [what is not available](#can-the-arrows-reach-what-is-not-available): it settles the tabs, the menu, the toolbar, two choices in the table's grid and what a refused press does. The second is [how a state shows when the system takes the colours away](#may-a-state-that-loses-its-colour-be-shown-with-a-dash-or-a-system-grey): it settles the last open shapes in the button, the fields and the shared ring, and whether the token rules get their first exception. A third, [the oldest browser](#which-is-the-oldest-browser-the-kit-supports), blocks no plan but takes a minute and says how much each repair owes to an older machine.

## Two about the theme

They come from [the theme contract](./theme.md), written on 28 December in the second round. Both settle [task 0.4](./tasks.md#04-the-colours-an-app-ends-with), and nothing else turns on them.

### What happens when an app's own colour breaks a pair?

> **Ruled 28 December 2026: the build stops, as recommended.** [The ruling](../../decisions.md#the-colours-an-app-ends-with-two-rulings).

**Why now.** Today it builds and says nothing, even with words the colour of the page.

| Option | Price |
| --- | --- |
| The build stops, and names the scheme, the pair and the file | An app that builds today may stop at its next upgrade |
| The build says so, and goes on | A line in a terminal is easy to miss, and the page ships |
| As today; the guide says that nobody measured | The fault is found by the reader with the least sight to spare |

**Recommended: the first.** A wrong token path already stops the build, and so does a brand that cannot hold. Your three apps pass as they are, so nobody we know of would be stopped. The build never changes a colour the app wrote.

**What would change it.** An app that must keep a colour below the ratio, a client's for instance. It could still set it in its own CSS, where nobody measures. The second option is one word of code away.

### May a pale brand's tint go one step darker?

> **Ruled 28 December 2026: yes, as recommended.** [The ruling](../../decisions.md#the-colours-an-app-ends-with-two-rulings).

**Why now.** The tint is the faint ground of a chosen row, made from the brand's colour. With our test's yellow, the quieter words on it reach 4.26 to 1 in dark. They need 4.5. Once that pair is measured, the yellow is refused unless something moves.

| Option | Price |
| --- | --- |
| The tint goes from step 900 to 950, for such a brand only | Its selected row is as faint as every other brand's: 1.08 to 1 against the page, where the yellow had 1.58 |
| The brand is refused | An app whose brand is pinned very pale cannot be built, whatever its hue: yellow, lime, pink, sky |
| The quieter words turn into the first text colour on a tint | Every element and every app must know the rule, and the two voices of the row become one |

**Recommended: the first.** The words then reach 7.30, the accent still marks the row, and the build says what moved. No other brand changes.

## Can the arrows reach what is not available?

> **Ruled 27 December 2026: the second, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** The tabs, menu and toolbar plans each hold a patch that waits on it, and building one without the others makes the three differ.

| Option | Price |
| --- | --- |
| They pass over it, as today | On the keyboard the item cannot be found, and its reason is never met. A faint reason reads at 2.56 to 1 |
| `disabled` is passed over; `aria-disabled` is reached, says why and refuses | One press more on the way past. An app with its own click listener must ask `event.defaultPrevented` |

**Recommended: the second.** The element refuses, and the press is still heard, so an app can still answer “She has no address yet.” This holds where the element owns the command: a tab, a menu item, a toolbar button. A button in a table cell is the page's own and the app refuses it, as for any button outside a toolbar.

**Three sides.** Source: one word in the markup says which behaviour is meant. Apps: the upgrade changes what an already `aria-disabled` item does, and a listener on the document in the capture phase must ask for the attribute. Person: the gain is all theirs, and the one extra press is its only price.

**What would change it.** A menu so long that unavailable items are in the way; its page then leaves them out or writes `disabled`.

**Unblocks.** [Tabs](./elements/places.md#tabs-one-that-is-unavailable), [menu and toolbar](./elements/overlays.md#menu-and-toolbar-what-is-unavailable), and the [grid's](./elements/records.md#the-choices-that-wait-for-the-author) unavailable control. The recipe [What else can I do?](./recipes/what-else.md) then drops its `stopPropagation`.

## May a state that loses its colour be shown with a dash or a system grey?

> **Ruled 27 December 2026: yes to both, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

In forced colours the system replaces a page's colours with its own. Most states have been cured with a shape or the platform's own mark and need no ruling. Two have not.

**Why now.** The shared ring rule is among the first things to land, and the second half changes the token contract.

| State | Today | Proposed | Price |
| --- | --- | --- | --- |
| A refused field or choice | In Firefox, focus on it changes no pixel | A dashed ring until it has the focus | A new shape for the reader to learn |
| A button with `aria-disabled` | Looks ready to press | `GrayText`, a system colour, for this alone | The rule “no system colour” gets an exception, held by the rules test. A pagination link, a menu item, a tab and a calendar day stay as they are |

**Recommended: yes to both.** The dash means *refused* and nothing else; a dashed edge for *unavailable* would give one shape two meanings. `GrayText` is what the browser already paints on a `disabled` button.

**Three sides.** Source: two short blocks under `@media (forced-colors: active)`, each readable on its own. Apps: nothing to do; an app's own outline in an ordinary rule still wins. Person: without them a refused field hides the focus, and an unavailable button invites a press. These pull against the rule that a token holds every colour; the reader's need should win, narrowly.

**What would change it.** A real Windows theme in which the dash cannot be told from the solid line, or the grey reads only as faint. Neither was tried. If no to the grey, the document asks for the reason in words beside the button.

**Unblocks.** The [dashed rule](./elements/shared.md#a-refused-control-in-that-mode) and the [unavailable button](./elements/actions.md#button-one-that-is-unavailable).

## Which is the oldest browser the kit supports?

> **Ruled 27 December 2026: the second, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** Nothing says, so each plan decides for itself what an old browser loses.

**Options.** Say nothing, and every repair is argued again. Name what the kit's own markup already needs, the `command` and `commandfor` attributes. Or name something older, and carry fallbacks for each.

**Recommended: the second**, written as one sentence in `specs.md`. Newer refinements may be used where an older browser only loses the refinement: a fold that prints shut, a mark without its empty spoken text.

**Three sides.** Source: no fallback code to read past. Apps: both are your own and run on your machines. Person: a phone that cannot update gets the page without its commands. What an older browser does with a command button that has no `type` is unknown.

**What would change it.** An app that must run on something older. **Unblocks.** `Temporal` for dates, when its turn comes.

## May the pane you are typing in stay open when the window narrows?

> **Ruled 27 December 2026: the second, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** Tabularius keeps its find field in a pane, and letters are lost today. It amends your ruling of 30 October.

| Option | Price |
| --- | --- |
| Every pane closes, as ruled | Typing goes nowhere; no document is ever covered unasked |
| The pane that holds the focus opens over the document | At 900 px it covers 322 of the document's 714; one Escape uncovers it |

**Recommended: the second.** A page that loads narrow with `autofocus` in a pane is left alone.

**Three sides.** Source: the markup does not change. Apps: the notebook is unaffected; the editor keeps the word being typed. Person: at 400% zoom the window *is* narrow, so zooming while typing covers the document. That is the same trade, and keeping the letters wins because Escape undoes it.

**What would change it.** Most people leaving the pane to read. Then keep it open only for a text field. **Unblocks.** [The held pane](./elements/panes.md#shell-the-pane-that-holds-the-focus), after the ready part of the shell.

## What does Select all take?

> **Ruled 27 December 2026: the second, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** Today it also ticks *Paid*, the hidden rows and the rows of an outer table.

**Options.** Every enabled box, as `table.md` says. Or the enabled box in the first cell of each row that is not `hidden`, with the header's box in the header's first cell.

**Recommended: the second.** The tint already follows this rule. A page whose choosing box is not first gets a header box that does nothing; none is known.

**Three sides.** Source: “the first cell” is a rule one can see in the markup. Apps: tabularius's tables behave as before. Person: what is ticked is what shows, which is all they can check.

**What would change it.** A folded group whose closed rows “all” should include: then the two `:not([hidden])` go. **Unblocks.** [Which box selects the row](./elements/records.md#which-box-selects-the-row).

## Do you confirm the table's grid as built?

> **Ruled 27 December 2026: all seven confirmed, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** It was built on 26 December with its questions [open](../../decisions.md#a-table-that-is-worked), and its repair goes into the same code.

| Choice, as built | The other side costs |
| --- | --- |
| A cell with several controls takes the focus, and its controls stay Tab stops | Enter to go in and Escape to come out: some twenty lines, and Escape no longer clears a search field |
| An `aria-disabled` control in a cell is reached and still sends its press | The kit would have to refuse for the app |
| The checkbox alone says a row is chosen | `aria-selected` rewritten at each tick, perhaps heard twice |
| The header is the grid's first row, all its cells | Down from a shorter header lands in the wrong column |
| The script writes `role="grid"` | Written by the page, it promises keys that are not there yet |
| A lost focus is brought back only if the grid had it | None |
| `aria-readonly` is not written | One attribute, untrue where a cell holds a field |

**Recommended: confirm all seven.** The second is the first question above, answered the same way.

**Three sides.** Source: one attribute, `grid`. Apps: ten orders with two buttons in a cell are 21 Tab stops. Person: the authoring guidance says a cell of several controls should have a way in, so this is where the keyboard user pays. Give each control its own column.

**What would change it.** A tool that cannot split the cell reopens the first. Hearing a chosen row both ways reopens the third. **Unblocks.** Nothing waits; the [grid's repair](./elements/records.md#the-grid) builds either way.

## Should a row's own name look like the cells beside it?

> **Ruled 27 December 2026: yes, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** A `th scope="row"` is drawn like a column's heading: the name of the thing is the faintest word in its row.

**Options.** Leave it, and every app mends its own, as tabularius does. Or the header look stops reaching row headers.

**Recommended: change it**, after you have seen [the sketch](./sketches/table.html).

**Three sides.** Source: no markup changes. Apps: row headers change on upgrade with no edit, and a theme's `ins.table.header` no longer reaches them; a list of keys that liked the quiet label writes one rule. Person: 16 px in black is easier at any zoom; at 320 px a long name takes more room.

**What would change it.** More of your tables being key-and-value lists than records. **Unblocks.** [Headings](./elements/records.md#headings).

## Does Escape empty the combobox?

> **Ruled 27 December 2026: no, it closes the list only, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** A second Escape, meant for the dialog around it, destroys what was typed.

**Options.** As built in October: the second press empties the field. Or Escape closes the list and nothing more.

**Recommended: close the list only.** A `type="search"` field still clears itself in Chromium and Firefox.

**Three sides.** Source: nothing to read either way. Apps: two exported types lose `clear` and `hasText`; someone used to two presses selects the text instead. Person: leaving a dialog no longer costs them their words.

**What would change it.** A tool where people clear a combobox that way all day. **Unblocks.** [`values-escape.patch`](./elements/values.md#escape-for-the-author); leave it out if you refuse, and the rest holds.

## May an Undo or a failure be in a toast?

> **Ruled 27 December 2026: neither, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** Our example puts Undo in a toast. The toast leaves, and the focus on Undo falls to nothing.

**Options.** Both may, with buttons. Or neither, and no buttons at all: the way back and the reason stand beside their subject.

**Recommended: neither.** The examples show one plain message at a time. `warn` and `danger` stay in the sheet until both apps have moved.

**Three sides.** Source: a button where its thing is needs no explaining. Apps: this is real work. Practical-pig has about 14 of 65 messages that want a callout; tabularius moves two toasts with buttons. Nothing breaks on upgrade day. Person: a toast is always in view and never moves the text, while a callout can move it by 100 to 200 px; at 390 px a toast with a button covered 63% and more of what was in use. Here the apps' convenience and the person pull apart.

**What would change it.** Seeing a reader lose their place because a callout pushed the text. **Unblocks.** [`news-toast.patch`](./elements/news.md#toast-with-nothing-to-press).

## Does the refusal of your own press interrupt?

> **Ruled 27 December 2026: yes, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** Two recipes differed, and each app should choose once. They now agree.

**Options.** `role="alert"`: spoken at once, over whatever is being read. `role="status"`: waits its turn, and may be missed by someone who moves on.

**Recommended: it interrupts**, and so does “we could not tell”: the next act rests on it.

**Three sides.** Source: the role says which. Apps: choose once for the whole app; in a property row, a refusal that waits needs a change of layout. Person: only they can tell, and nobody has listened.

**What would change it.** Hearing, with VoiceOver and NVDA, that a status is always spoken before the person moves on. **Unblocks.** The [recipes](./recipes/README.md#the-voice-of-a-refusal); no element plan waits.

## Does a closed fold open on paper?

> **Ruled 27 December 2026: yes, by the kit, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** A cook prints three methods, two closed, and finds out in the kitchen.

**Options.** The page decides. Or the kit opens folds in print, with an exception a page can write. Tab panels stay the page's either way.

**Recommended: the kit opens them.** What is missing from a print is invisible; what is too much shows in the preview.

**Three sides.** Source: one rule, one documented way out. Apps: six short folds and a long log went from one page to fourteen; your two tools were only read: their shell should print about one window, and in practical-pig the opened lists would push the results off it (reasoned). Person: paper cannot be opened. Documents and tools pull apart here.

**What would change it.** Your tools being printed more often than documents: then the rule belongs to the page. **Unblocks.** [Disclosure on paper](./elements/places.md#disclosure-on-paper).

## Does a long line of code fold or scroll on the screen?

> **Ruled 27 December 2026: it folds, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** At 320 px one command makes the whole page scroll sideways. On paper it folds in either case.

**Options.** Fold: nobody does anything, and columns drawn with spaces fall apart. Scroll: columns stay, and each `pre` needs its own `overflow-x`.

**Recommended: fold.** A page made mostly of source writes `white-space: pre` once.

**Three sides.** Source: our own samples need that one line. Apps: an app of code or aligned output opts out. Person: at 400% zoom folding spares them scrolling in two directions.

**What would change it.** One of your apps being mostly source code. **Unblocks.** [Long code](./elements/shared.md#long-code-on-the-screen).

## May a control show before it can act?

> **Ruled 27 December 2026: yes, and it does no harm, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

This is the essay's first idea, [No control before it can act](../../docs/essays/the-page-that-is-already-finished.md), and its second, panels written as passages.

**Why now.** It would add a sentence to principle 4 and change what the tabs and the table ask of a page.

**Options.** Hide the tab strip until the script writes `role`, and have the table make its own sort buttons. Or keep the page as written, and see that nothing in it does harm while dead.

**Recommended: amend the first, amend the second.**

- **Do not hide.** The words on the tabs say what the passages are, and if the script never comes they never appear. A page that prefers the band writes `insufferable-tabs:not(:defined) { visibility: hidden }` itself. Adopt instead: a command button carries `type="button"`, so a dead one sends no form, and an element reads what the person has done before it writes.
- **Do not make sort buttons from an attribute.** That changes the contract to cure what `type` cures.
- **Panels:** adopt headings and sentences in the starter, as its plan does. Say that a panel is for a view nobody links to, searches or prints. **Decline** `hidden="until-found"` for now: a passage someone must find should not be in a panel.

**Three sides.** Source: the essay's reader is best served by a page whose markup is all there; so is this answer. Apps: nothing changes on upgrade. Person: before the script, a tab does nothing when pressed. That is the cost, and it lasts as long as the script takes.

**What would change it.** A person seen searching a page and not finding a word that is in a closed panel reopens `until-found`. **Unblocks.** One sentence each in `manual.md` and `tabs.md`, already in the shared and places patches.

## Should the calendar begin as a date field?

> **Ruled 27 December 2026: no, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

The essay's third idea.

**Why now.** Principle 4 says an element wraps native markup that works without script. The calendar draws its own and shows nothing without it.

**Options.** Wrap `<input type="date">` and draw the month in its place. Or keep the element, put the month *beside* a date field when a date is entered, and name the exception in principle 4.

**Recommended: decline the wrap, name the exception.** A date typed into a wrapped field is lost when the element draws.

**Three sides.** Source: a field and a month side by side read as two things that they are. Apps: no tool uses the calendar, so nothing moves. Person: the date field keeps the phone's picker and typing, which a wrapper would take away.

**What would change it.** A tool that needs the month as the only way in. **Unblocks.** A sentence in `specs.md`; the [calendar's repair](./elements/values.md#calendar) does not wait.

## Does the kit draw the current link?

> **Ruled 27 December 2026: yes, as recommended.** [The ruling](../../decisions.md#the-next-key-fifteen-rulings).

**Why now.** A page marks where the reader is for those who listen, and nothing shows for those who look.

**Options.** Each page draws it. Or the kit's link does, from `aria-current`: text colour, medium weight, thicker underline.

**Recommended: the kit, by a rule that weighs nothing**, so any page's own wins. The underline stays, because of your ruling of 29 October that a link is always underlined; if you prefer no line here, one declaration changes.

**Three sides.** Source: the attribute is the meaning and the look. Apps: menus that already draw it keep their own. Person: weight and line carry it without colour.

**What would change it.** You wanting no line. **Unblocks.** [Link](./elements/actions.md#link).

## Three small ones from the essay and the map

| Question | Recommended | What would change it |
| --- | --- | --- |
| The essay's letter test: turn off the stylesheet, read the page aloud, print it | **Adopt**, as one line where `manual.md` says how work is checked. Not in `specs.md`, which a test holds. No patch has the line yet | Its proving useful moves it into the document standard |
| The essay's two sentences: heading level belongs to the page; switch or checkbox | **Adopt.** `empty` and `choice` have theirs in their patches; `card.md` and `dialog.md` still owe the heading sentence | Nothing |
| Does a choice from the combobox's list deserve its own event? | **Not yet.** The element speaks as an input does; tabularius reads `isTrusted` | A second tool that needs it |

## Choices that stand unless you object

| Choice | Price | Where |
| --- | --- | --- |
| An app icon drawn off the 24px grid stops the build | An app with a logo on another grid cannot list it | [Icon](./elements/actions.md#icon) |
| A button's label stays on one line | A page wraps its one long button with two declarations | [Button](./elements/actions.md#button) |
| A property name that is one long word runs past a narrow pane | The app puts names on their own line | [Properties](./elements/panes.md#properties) |
| A tree row whose words are a link or a label no longer chooses on a click | | [Tree](./elements/panes.md#tree) |
| A segmented control takes a second row in a narrow pane | A ragged second row | [Segmented](./elements/answers.md#segmented) |
| A list in Safari's engine still widens the page with a long option | Holding it would cut the chosen words | [Listbox](./elements/values.md#listbox) |
| “Discard the draft?” becomes “Delete the Quince notebook?” | The new Arabic needs an Arabic reader | [Dialog](./elements/overlays.md#dialog) |
| A dialog's title scrolls only below 30rem of height | A very long title still covers fields a little above it | [Dialog](./elements/overlays.md#dialog) |
| The spinner is hidden from a screen reader, and the words carry the wait | No progress bar is announced | [Spinner](./elements/waiting.md) |
| No class for a quiet grey line in an empty pane | A page writes a `<p>` and its colour | [Small jobs](./elements/shared.md#small-jobs-with-no-element) |
| A refused question rings each radio button, as the browser's own refusal does | Three red rings may read as three errors. The scout preferred one edge round the question; it would have to replace the rings in both cases | [Choice](./elements/answers.md#choice) |
| A number in the heading of any `header` is drawn as a count | Practical-pig's two pane headings change, and a year in a heading is lighter too | [Count](./elements/marks.md#count) |
| In the tree a space within half a second of a letter continues the name being typed; any other space chooses | A slow typist chooses a row in the middle of a name | [Tree](./elements/panes.md#tree) |
| The menu closes before its item acts | An app that looks at the open menu from an item's listener finds it closed. None was found | [Menu](./elements/overlays.md#menu) |
| A bare `hr` in a row no longer pushes what follows to the far end, and a short one starts at the start | Two custom properties go, `--ins-divider-adjoined-…`. No tool of yours sets them | [Divider](./elements/marks.md#divider) |
| The kit gets a fourth layer, `ins.last` | An app with a layer of its own declares it after that one | [Hidden](./elements/shared.md#hidden) |

## To try on a device

An hour with VoiceOver: whether a note put into a `role="status"` is spoken; whether a bulletless list is announced as a list (chips, log, avatars, cards); how a chosen grid row and `aria-sort="none"` are read; whether a menu's button should say `aria-haspopup`; whether a short tag, such as IFC, is spelled letter by letter. With less motion switched on, in any browser: whether the still light in the middle of a waiting progress bar reads as “half done”. An installed Safari: dragging a splitter, and printing a fold. An installed Firefox: a drag that leaves the window. A Windows contrast theme: the slider, the ring, the grey button. The [map's list](./map.md#waiting-for-a-person-and-a-device) has the rest.
