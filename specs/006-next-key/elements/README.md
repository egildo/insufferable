# The elements

The 42 element names of [the count](./count.md), each with what its plan proposes. The questions were [ruled on 27 December](../decisions.md), as recommended. Nothing is built.

*Change* alters code or a sheet. *Document* is a change to words and example pages only. *Keep* leaves the element as it is, and corrects its document where it misled. *Waits* names a part that needs a ruling.

| Element | Disposition | In a line | Waits | Plan |
| --- | --- | --- | --- | --- |
| avatar | document | Examples name each person once | | [marks](./marks.md#avatar) |
| breadcrumb | document | The last link gets its own address | | [places](./places.md#breadcrumb) |
| button | change | Keeps its name while busy, its states in forced colours, its look in a shadow root | grey for `aria-disabled` | [actions](./actions.md#button) |
| calendar | change | A second Enter on a month button chooses no date | | [values](./values.md#calendar) |
| callout | document | How it arrives, stays and leaves | | [news](./news.md#callout) |
| card | document | Which element to write, and which part is the link | | [records](./records.md#card) |
| chips | change | A long value keeps its remove button in reach | | [records](./records.md#chips) |
| choice | change | A refused group shows; a switch tells on from off | | [answers](./answers.md#choice) |
| choices | change | A long selector stays in its pane | | [answers](./answers.md#choices) |
| combobox | change | Keys meant for the list stay with it | Escape | [values](./values.md#combobox) |
| count | change | The number stays after a name in either direction | | [marks](./marks.md#count) |
| dialog | change | Title and actions scroll in a low window | | [overlays](./overlays.md#dialog) |
| disclosure | change | A linked passage keeps its title in view | open on paper | [places](./places.md#disclosure-a-link-into-it) |
| divider | change | Drawn in a grid and a column | | [marks](./marks.md#divider) |
| drawer | keep | For looking and leaving; its document and page say so | | [overlays](./overlays.md#drawer) |
| empty | change | Four kinds of nothing, and `h5`, `h6` | | [records](./records.md#empty) |
| field | change | A long option no longer widens a phone's page | dashed ring when refused | [answers](./answers.md#field) |
| icon | change | An app's list keeps our own marks | | [actions](./actions.md#icon) |
| kbd | keep | It names a shortcut; one paragraph says the app listens | | [actions](./actions.md#kbd) |
| link | change | Draws the current page | | [actions](./actions.md#link) |
| listbox | change | Fits in Firefox; several choices go to checkboxes | | [values](./values.md#listbox) |
| log | change | Words keep their column, and a path wraps | | [news](./news.md#log) |
| menu | change | Closes before its item acts | the arrows | [overlays](./overlays.md#menu) |
| meter | change | Its colours show in Firefox and in forced colours | | [waiting](./waiting.md) |
| pagination | change | The current page reads under the pointer | | [places](./places.md#pagination) |
| popover | change | Stays inside a small window | | [overlays](./overlays.md#popover) |
| progress | change | Waiting no longer looks finished | | [waiting](./waiting.md) |
| properties | change | Words under a value, and the mark in forced colours | | [panes](./panes.md#properties) |
| segmented | change | No choice is cut away or unmarked | | [answers](./answers.md#segmented) |
| shell | change | Panes stay closed, sheets are whole, a dock scrolls | the pane that holds the focus | [panes](./panes.md#shell) |
| skeleton | document | Covers failure, and lets the script write the bars | | [waiting](./waiting.md) |
| slider | change | Its value shows in forced colours | | [values](./values.md#slider) |
| spinner | change | Not squeezed, and seen to turn | | [waiting](./waiting.md) |
| splitter | change | Says `change` only for a change; its grip shows | | [panes](./panes.md#splitter) |
| status | change | One word; the mark keeps its shape | | [news](./news.md#status) |
| table | change | Which box selects, sorting in a form, the grid, row headers | the grid's choices; the row header's look | [records](./records.md#table) |
| tabs | change | Chords, forms, names | the arrows | [places](./places.md#tabs-keys-forms-and-names) |
| tag | document | Three sentences made true | | [marks](./marks.md#tag) |
| toast | change | Does not print | buttons in a toast | [news](./news.md#toast-on-paper) |
| toolbar | change | Keeps the Tab stop when a button spends itself | the arrows | [overlays](./overlays.md#toolbar) |
| tooltip | change | One Escape for one layer | | [overlays](./overlays.md#tooltip) |
| tree | change | Space chooses; rows keep their names | | [panes](./panes.md#tree) |

## Rules several plans share

Each is written here once. Where a section of the [shared plan](./shared.md) holds the code, it is linked.

**Keys that are not ours.** An element asks [`notOurs(event)`](./shared.md#keys-that-are-not-ours) before it takes a key. It goes in first: tabs, toolbar, menu, splitter and tree do not compile without it.

**`hidden` hides.** One rule in [`src/last.css`](./shared.md#hidden), in a layer `ins.last` after the components. No element writes its own. An app that sets a `display` of its own still writes `:not([hidden])`.

**A state survives lost colours.** In forced colours only the focused control keeps an [outline](./shared.md#the-focus-ring-in-forced-colours), so a state is never an outline on an element, and never a ground alone. It is a line under the chosen one, a border, the platform's own mark, or words. The slider's inward outlines sit on parts the ring rule does not select, and land before or with it, as does the property's mark. No system colour is named unless the author allows it. A bar or a meter, which is nothing but a ground, steps out of the mode and is drawn in the [text's own colour](./waiting.md#forced-colours-without-naming-a-colour).

**A command button says `type="button"`.** Inside a form an untyped one does nothing. The tabs, toolbar and table write it where the page has not, each in its own patch. Examples write it.

**What is unavailable.** `disabled` is passed over. `aria-disabled` is reached, says why and refuses ([ruled](../decisions.md#can-the-arrows-reach-what-is-not-available)).

**Who keeps the place.** Whoever takes the focused thing away names the next one: the kit for a pane it hides, the app for a record it deletes. Better still, the button stays and refuses.

**Late scripts.** An element reads what is open, focused or ticked before it writes anything. Nothing is hidden while it waits.

**Names.** A generated name is never one the page already has. [`freeId`](./shared.md#names-an-element-makes) replaces every module's counter, after all the element patches.

**What is copied must work.** Buttons typed, names that point at something, no `href` on a link that is off. A [seventh check](./shared.md#the-standard-and-its-tests) holds it, and lands last.

**Long words.** `overflow-wrap: anywhere` also squeezes a short word beside a long text. Use `break-word` where a short neighbour shares the row. The sheets of `empty` and `breadcrumb` have had `anywhere` all along, and nobody has tried them beside a long text. The existing tests read any class in a basic element's sheet as its variant, and any bare figure in its document as needing a token.

**Landing.** Patches are made against `cda1976`. Every patch leaves `CHANGELOG.md` to be written by hand, or says what its line names; the FigCraft library is synced once, at the end. These files are edited by several families and are taken one at a time: `manual.md`, `guide.md`, `specs.md`, `dev/index.html`, `dev/demo.html`, `dev/page.css`, `examples/app/index.html`. Probes run Playwright's Chromium 153, Firefox 155 and WebKit 26.6; forced colours are emulated in the first two only.

## Gaps and their owners

A gap is something a person asks for, or a fault found, that no element plan closes.

| Gap | Owner | What closes it |
| --- | --- | --- |
| Copy, clear, one more, show the password, all or none, tomorrow, skip link, the menu on a phone | the manual | [Samples](./shared.md#small-jobs-with-no-element); in `shared-manual.patch` |
| A cited line, unread links, a range, grouped rows, a very long list, what changed | nobody yet | [Deferred](./shared.md#what-stays-unbuilt), each with what would reopen it |
| An app that writes `aria-rowindex` and lets us sort | records | One sentence for `table.md`; in no patch yet |
| The splitter sends `input` before it resizes, so an app's value text lags | panes | Call `#sync()` before sending; in no patch yet (reasoned) |
| Heading level in `card.md` and `dialog.md`; the letter test in the manual | integrator | [Small ones](../decisions.md#three-small-ones-from-the-essay-and-the-map) |
| A held Enter on a button that finishes its row, in a grid, goes through the whole list, because the focus moves to the next row's button ([observed](../recipes/read-work-or-write.md)) | records | One sentence for `table.md`: the app ignores `event.repeat` and offers a way back; in no patch yet |
| Before its script a tree is an open list in which nobody can choose, and in a form it sends nothing. A tag inside a wrapper is taken for part of the row's name when one types | panes | Two sentences for `tree.md`; in no patch yet |
| The field in a property row is described by the whole notice, the names of its buttons included | panes | [Pointer and script change together](./panes.md#properties) |
| The second grey on a selected row falls to 4.26 to 1 under a yellow brand, in dark, and the contrast gate does not hold that pair | [the theme](../../../docs/next/3-theme.md) | [The generator must be able to move the grey or the tint](./marks.md#tag) |
| The demo and the example app use tabs for Recipes, Pantry and Notes, which are places | integrator | Links, or a word on why they stay tabs |
| Principle 4 and the calendar | the author, then `specs.md` | [Decision](../decisions.md#should-the-calendar-begin-as-a-date-field) |
| Bulletless lists may be plain groups in WebKit (read, not heard) | the author, with VoiceOver | One answer for chips, log, avatars and cards |
| A `showPopover` page error when a narrow pane closes on Escape | toolbar | Planned with the shell's repair |
| Recipes that the repairs make stale: *Did it take?*, *All of these*, *Whose value?*, *What else?*, *I may type one you have never stocked*, *Read it, work down it* (a column hidden in a grid) and *Tell me what happened* (toasts on paper, following the end) | integrator, after building | Named in the family reports and plans |
| The manual: a calendar in a popover, where [the recipe](../recipes/the-day.md) puts it beside the field; `{n} results`, now `Results: {n}`; `change`, which a combobox also sends when a typed word is left; “checked in Chrome” | integrator, after building | Four sentences, in no patch |
| Practical-pig and BelType: a bar without a name, a repeated spinner label, typed space stopped before the tree, a list output inside a label. Practical-pig alone: a hint on a disabled Undo that nobody can reach, and “Not moved” said when the outcome is unknown. Tabularius: an empty `aria-current`, which means *not current* | the apps | Their own repairs |
| A result *records* or *waiting* measured in a [shared scratch copy](../notes/elements/a-shared-copy.md) | whoever builds them | See the case fail and pass on a fresh copy |
