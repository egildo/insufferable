# What people come to do

What a person says when they sit down to a tool, and what this kit should do about it. The rows are in four accounts: [reading](./map/reading.md), [answers](./map/answers.md), [working](./map/working.md) and [telling](./map/telling.md). This page says what they add up to. Nineteen [recipes](./recipes/README.md) have since been written from it, and the rows they disproved are corrected.

## What the map found

None of the 184 rows asks for a new element. In October the kit was measured [against two catalogues](../../decisions.md#the-missing-common-components-first-slice). That list is built. The faults are at the edges of things that exist: a window that narrows, a list refreshed under the fingers, a filter in front of the table, a form around the button. No catalogue lists those.

### Assumptions that met a counterexample

In tools the author uses:

- **Every pane can close when the window narrows.** Tabularius keeps its find field in one.
- **A field with suggestions can speak exactly as an input does.** Tabularius has to look behind the event to learn whether anything was chosen.
- **A menu at the pointer has no user.** Practical-pig has one, on a drawing where no button could stand.
- **Nobody edits cells.** Somebody does, in the BelType studio, on parts of its own.

In walks and probes:

- **The header's checkbox may speak for every enabled box.** With a second box in the row, or a filter over it, it took boxes nobody meant.
- **An outline survives forced colours.** It does, and it is painted at rest as well, so it no longer says where the focus is.
- **Undo can travel in a toast.** The toast can leave while the focus is on Undo.
- **Native is the safe choice.** Usually. A number field can send 1,5 as 15, and one arrow in a native list of several can discard the others.

Other refusals held. Nobody was found who needed a strict combobox, two thumbs, a range of dates or a wizard.

### Four decisions most rows share

1. **What does this act on, and what will it send?** A control should promise only what the person can check. “All” means the rows that show. Any larger set needs a number, in words the app writes.
2. **Who keeps my place when it disappears?** Whoever takes the place away names the next one. When the kit hides a pane, that is the kit. When a record is deleted, it is the app. Better still, do not take it away: a spent button can stay under the focus and refuse.
3. **Will the words be here when I need them?** The reason for a refusal, the way back after a removal, a folded passage on paper: each must last as long as its use. How grave the message feels does not settle it.
4. **Does the page show what the document says?** The current link, the refused group and the pressed button are marked correctly in the HTML, and in some condition none of them can be seen.

A fifth thing is not a decision. **The published example is part of the interface.** People copy it. Today's examples include buttons without a `type`, a “disabled” link that still works and a failed save in a toast.

### What to decline

A carousel, a feed, a router, a wizard, a treegrid, a bar of menus, a player for sound or video, a frame for an embedded document, rows drawn as one scrolls, F6, a toast element, a helper for requests. Also a drawn file field, whose words would stay the browser's; and the history of a document, the merging of two versions and the late reply, which only the app understands. For these the kit owes an honest example.

Every pattern and practice of the Authoring Practices [was held against the map](./notes/map/coverage-apg.md). Four things have no row, and no plan should assume that somebody looked: the landmarks of an ordinary page, beyond the names of two `nav`s; the counts of rows and columns in a table that shows only a part; the words a slider or splitter speaks in place of a bare number; and roles that hide what is inside them. Nobody has asked for any of them yet.

Most of the work falls on the shell, the toolbar, the combobox, the menu and the table, on states that vanish in forced colours, and on a good many paragraphs.

## How to read a row

A row holds what a person says, its evidence, the least that serves and its limit, what the kit gives today, and a disposition.

| Word | Means |
| --- | --- |
| *In use* | one of the author's tools does it. Its source was read, not run |
| *Specimen* | a page of the kit's, or a walk through one, does it. This shows that a fault exists, and not that anyone has met it |
| *Requested* | a ruling, a plan or a document of the author's asks for it |
| *Hypothetical* | nobody has asked yet |
| Native | the platform answers |
| Compose | parts that exist answer together; *as built* when the kit already does it well |
| Repair | something of ours is wrong: the code, unless the row says the document or the example |
| App | only the app can know |
| Defer | not until someone needs it |

What the browsers did was observed in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, in all three alike unless a row says otherwise. None is an installed browser. Nobody has listened to a screen reader. What is read or reasoned says so.

**The author's tools**, as they stood when they were read:

| Tool | What it is | Commit |
| --- | --- | --- |
| Tabularius | an inspector of a watched folder, built on the kit | `7aeba7b` |
| Practical-pig | an app that shows a flat's plan and model and edits its values, built on the kit; `app/pick.html` | `aa04623` |
| The BelType studio | an editor of documents, built on the kit in part; `studio-app` | `e744bef` |
| The testbench | BelType's comparison of print engines, with a page to run it | `801f941` |
| The three viewers | Lazeby's, for documents, PDFs and spreadsheets | `bd6969e`, `5344b0d`, `ae5ac73` |
| The FigCraft panel | Toghen's | `c9caa0f` |

*The studio benchmark* is something else: a page of ours, [`dev/studio.html`](../../dev/studio.html).

## The decisions, by priority

### First

These lose work, shut someone out, or send or say something false. The order is by reach: first what stands in tools the author uses. *None found* means that the markup of those tools was searched.

| The question | The answer proposed | Who meets it | Rows |
| --- | --- | --- | --- |
| Who names the next place? | Whoever removes the old one. The pane that holds the focus stays open, the toolbar keeps its stop on the button that has the focus, and the menu closes before its item acts | The pane: tabularius and practical-pig. Undo: practical-pig | [What is left when the place goes?](./map/working.md#what-is-left-when-the-place-goes), [Did it take?](./map/working.md#did-it-take-and-am-i-still-on-the-button), [Where am I when it is over?](./map/telling.md#where-am-i-when-it-is-over) |
| Can it be done without dragging? | Yes: Wider and Narrower beside the splitter, Move up and Move down beside a list | Splitters in tabularius and practical-pig; a list in practical-pig | [Panes](./map/working.md#what-is-left-when-the-place-goes), [lists](./map/working.md#am-i-reading-this-working-it-or-writing-in-it) |
| What does Enter send while the list is changing? | What the person was pointing at, or nothing. A key that belongs to an input method is left alone | Tabularius, whose list changes at every letter | [Would a word the list has never heard be an answer?](./map/answers.md#would-a-word-the-list-has-never-heard-be-an-answer) |
| Can I see the focus and the state in any colours? | Yes: by a shape or a border that is absent at rest. The ring first, by one rule, then the combobox's current option | Every tool built on the kit, for a person with a contrast theme. Whether there is one is unknown | [Does the meaning survive the way I work?](./map/telling.md#does-the-meaning-survive-the-way-i-work) |
| Can I open a file from the keyboard? | With a real button that opens a hidden file field | The three viewers cannot. The fault is theirs, the example is ours | [What can the browser answer for me?](./map/answers.md#what-can-the-browser-answer-for-me) |
| How does a person write one and a half? | As text with a pattern, where a decimal mark can occur. A number field is for counts | Practical-pig's tolerance is a number field | [Must the figure be exact?](./map/answers.md#must-the-figure-be-exact) |
| How long does the way back last? | Longer than the message that announces it. From the first value a script writes, the history is the app's | Practical-pig's refusals leave in six seconds | [Can it be taken back?](./map/telling.md#can-it-be-taken-back), [Who can take it back?](./map/working.md#who-can-take-it-back) |
| What happens to the answers I left alone? | They stay, or the page says that they went. Checkboxes and not a native list of several | Practical-pig rewrites two selects | [What happens to the answers I did not touch?](./map/answers.md#what-happens-to-the-answers-i-did-not-touch) |
| Is it saved, and did I send it twice? | The app ignores the second press, and says so when it does not know | Practical-pig ignores it already | [Is it still going?](./map/telling.md#is-it-still-going-and-what-can-i-do-if-it-is-not) |
| Which rows does “all” mean? | Those that show, and in each only the box that speaks for the row. A filter that narrows the choice also disables the boxes it hides | None found. It is here because of what it can destroy | [Which ones did I choose?](./map/working.md#which-ones-did-i-choose) |
| Will this button work inside a form? | Every button that carries a command has `type="button"`, in the examples and from the elements | None found | [Did it take?](./map/working.md#did-it-take-and-am-i-still-on-the-button) |

### Next

These leave a person without an answer they could have had, or publish an example that misleads.

| The question | The answer proposed | Rows |
| --- | --- | --- |
| Is this a place, an answer or a view? | A place has an address and a link, and the current link is drawn. Tabs are for views nobody links to | [Should someone else see this from the address?](./map/reading.md#should-someone-else-see-this-from-the-address), [Where am I among these?](./map/reading.md#where-am-i-among-these) |
| Does anyone need two of these passages, or the whole? | Then show them, or fold them apart. A fold is part of the document, so it opens on paper | [Does anyone need more than one of these?](./map/reading.md#does-anyone-need-more-than-one-of-these) |
| How else can I reach this command? | A visible button first. Then a menu, a key or a search, each a second road. An unavailable item can be found, and says why | [How else can I get at it?](./map/working.md#how-else-can-i-get-at-it) |
| Which rules belong in the base? | Those without which any page using the element loses words or meaning: long lines wrap, and `mark` keeps its ground on paper | [Does it survive a narrow screen and a sheet of paper?](./map/reading.md#does-it-survive-a-narrow-screen-and-a-sheet-of-paper) |
| Do the words of a refusal stay? | Yes, where several answers can fail, two must agree or a server can refuse. In two or three fields a complete hint is enough. A recipe now, a module if two tools copy it | [Who says no, and do the words stay?](./map/answers.md#who-says-no-and-do-the-words-stay) |
| Can I go on without these words? | If not, they are on the page in view. A tooltip only repeats a name | [Can I go on without these words?](./map/telling.md#can-i-go-on-without-these-words) |
| What do I lose if I never see this news? | The answer chooses its home: a passing echo, a message that stays, an interruption, a history | [What do I lose if I never see this?](./map/telling.md#what-do-i-lose-if-i-never-see-this) |
| Am I reading this table, working it, or writing in it? | Reading needs no keyboard of its own, working needs the arrows, and writing needs them back | [Am I reading this, working it, or writing in it?](./map/working.md#am-i-reading-this-working-it-or-writing-in-it) |
| Whose value is this, and may I change it? | Text if it is only read. A field that is held says why. In a property row, the mark and a few words on where it comes from | [Is this a question at all?](./map/answers.md#is-this-a-question-at-all), [Is it written here?](./map/working.md#is-it-written-here-or-does-it-come-from-elsewhere) |

### When the element is open anyway

| The question | The answer proposed | Rows |
| --- | --- | --- |
| Do I hold the date, or am I looking for it? | A date field, or a list of days with a word on each. The calendar stays, small, with its focus repaired when somebody uses it | [Dates](./map/answers.md#do-i-hold-the-date-or-am-i-looking-for-it) |
| Is there a second thing to do with each one? | Then only the title is the link. A card may be a list item | [Collections](./map/reading.md#is-there-a-second-thing-to-do-with-each-one) |
| Which nothing is this? | None yet, none that match, none you may see, none because it failed: four sentences | [Why is there nothing here?](./map/reading.md#why-is-there-nothing-here) |
| What must I be told, to write the page? | Mostly an example. The build also keeps its own marks | [What must I be told, to write the page?](./map/telling.md#what-must-i-be-told-to-write-the-page) |

Two groups need almost nothing: [comparing answers or reaching one](./map/answers.md#do-i-compare-the-answers-or-reach-one-i-know), where the kit is right and its documents are behind it, and [getting back](./map/reading.md#how-do-i-get-back), where links do the work.

## Where the readers disagree

### For the author

Each amends a ruling, or chooses between two defensible answers. The first six change what gets built. Phase 2 does not wait for them: it plans on the recommended answer and marks each plan that depends on one. Nothing is built before he rules.

| Question | One side | The other | Recommended, and what would change it |
| --- | --- | --- | --- |
| Does the [narrowing shell](./recipes/keep-this-beside-me.md#the-window-narrows-while-someone-types) close every pane? | Yes, as ruled on 30 October, so that no overlay covers the document unasked | Not the pane that holds the focus | The second. At 900 px it covers 322 of the document's 714, and one Escape uncovers it. If most people had left the pane to read, keep it open only for a field |
| Can the arrows reach [an item that is not available](./recipes/what-else.md#the-interaction)? | No: they pass over it, in the menu, the tabs and the toolbar | Yes, so that it can be found and can say why. So the Authoring Practices advise | One rule for the kit, which leaves the choice in the markup. `disabled` is passed over. `aria-disabled` is reached, keeps the focus and refuses. A menu so long that unavailable items are in the way |
| Does the [refusal of my own press](./recipes/README.md#where-two-recipes-still-differ), or “we could not tell”, interrupt? | Yes, `alert`: the next act rests on it | No, `status`: the words stay in view in any case | It interrupts. Hearing that a status is always spoken before the person moves on |
| What does [Select all](./map/working.md#the-definition) take? | Every enabled box, as `table.md` says | The enabled box in the first cell of each row without `hidden` | The second. A row that cannot be chosen has no box. A table with folded groups, where “all” should include the closed ones |
| Does [Escape in the combobox](./recipes/one-you-never-stocked.md#the-document) empty the field? | Yes, once the list is closed, as built in October | No: in a dialog, leaving must not destroy what was typed | No. It closes the list and nothing more. A tool where people clear a combobox that way all day |
| What is the oldest browser the kit supports? | Nothing says | Several repairs lean on recent parts of the platform | Name one. I would take what the kit's own markup already needs. An app that must run on something older |
| May the only [Undo](./recipes/let-me-have-it-back.md), or a failure, be in a toast? | The toast page shows both | The way back, and the reason, must outlast the message | Neither, and no buttons in a toast at all. A line beside the button is the ordinary echo |
| How are some [states](./map/telling.md#does-the-meaning-survive-the-way-i-work) shown in forced colours? | A border or a shape; the token rules name no system colour | Give up that rule for this one mode | The ring needs no ruling: one rule cures it. Sketch a shape for the others. Where none can be told, as perhaps on a busy button, the rule gives way, after a look at a real Windows theme |
| Does a closed fold [open on paper](./recipes/all-or-one-part.md#the-document)? | The page decides | The kit opens it | The kit, for folds, with the margin that keeps a linked passage's title in view. The page, for tab panels |
| Who draws [the current link](./map/reading.md#where-am-i-among-these)? | Each page | The kit's link, from `aria-current` | The kit, by a rule that any page's own beats |
| Does a [choice from the list](./recipes/one-you-never-stocked.md#several-words) deserve its own event? | No: the element speaks as an input does | Tabularius needs to know, and reads `isTrusted` | Not yet. The recipe has the lines. A second tool that needs it |
| Does a [long line of code](./map/reading.md#does-it-survive-a-narrow-screen-and-a-sheet-of-paper) wrap or scroll? | It scrolls, and columns stay aligned | It wraps, and nobody has to do anything | It wraps. An app made mostly of source code |

**Choices the recipes made.** They stand unless he objects.

- Tabs may remember themselves in the address, written by the app and with no step for Back. The element does not follow links into its panels.
- Changing a value declares it. Reset goes back to what was saved, and its mark with it. The words on where a value comes from are constant: “Unticked: 700 from `.name`”.
- A switch acts at once and stands outside the form. A checkbox waits for Save.
- A measure takes two decimals at most. A small count keeps its number field, with a `max`.
- A filter narrows the choice as well as the view, and the page says how many it set aside.
- Enter in a table of fields saves the table. Reordering is done with buttons beside the list. A table with one checkbox in each row needs no grid.
- One menu for each row, beside its button.
- After a removal that leaves no line and asked no question, the focus goes to the next remove button, and a held key is ignored.
- Whatever is removed on a server is kept for thirty days, and the page says so. A small form has no Reset.
- After **Take theirs** the focus goes to the notice. **Keep mine** does not name a figure.
- An addition that is hard to notice or undo always carries a key. After a lost answer and a correction, the server asks.
- In the tree, Space chooses as Enter does.
- The script for refusals, `onCommit`, and Wider and Narrower stay in the pages until a second tool copies them.

### Settled by looking

The menu should close before its item acts: a dialog then remembers the menu's button by itself, and no app has to return the focus. A link into a closed tab panel is a sign that the passage should not be in a panel, so the element does not follow the address. Two buttons that change the width are needed beside the splitter, because WCAG asks for [the same functionality](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) without dragging, and hiding the pane is another one. An inspector used together with its list is a pane and not a drawer, because at 390 px the drawer covers the list. Pantry is a place, so the demo should find something else for its tabs. The month does not wrap a date field, because a date typed there is lost when the element draws. The other cases are at the end of each account.

### Waiting for a person and a device

| What to try | What it decides |
| --- | --- |
| Type 1,5 and 2.000 in a number field, and a date by hand, in installed Safari | What the recipes on figures and dates may say about it. Installed Chrome in Italian reads 1,5 rightly and 2.000 as 2, so a measure stays a text field |
| Listen to a refused form and to a saved one, with VoiceOver and NVDA | Whether the lasting reason is needed by those who listen, and whether a refusal must interrupt |
| Follow a link, go Back and press Tab, in installed Safari and Firefox | Whether real pages keep the keyboard's place there, as Chromium and Firefox did in the test |
| Tick two rows, leave and go Back, in installed Chrome | Whether the header's box is wrong there too. The repair is worth making either way, since a reset does the same |
| Open the tabs, a toolbar and a combobox in a Windows contrast theme | Whether the emulation told the truth |
| Search a closed fold, and print from Safari and Firefox | Whether folds keep what the standard promises |
| Show “Liczba wyników: {n}” to a translator | Whether plurals need code |

## The recipes

Nineteen, one for each interaction whose obligations differ. [Their index](./recipes/README.md) begins from what a person says, holds the facts they share, and gives every row of the map its recipe or the reason it has none. *Short* means that the native answer is nearly the whole story.

| Recipe | What it decides |
| --- | --- |
| [A place, an answer or a view](./recipes/place-answer-or-view.md) | What the words name, and so what Back, reload, the form and a new tab must do. Holds the mark of the current place |
| [Show me all of it, or let me open the part I want](./recipes/all-or-one-part.md) | Whether anything may be folded, and what each fold costs |
| [It said no. Let me see why, and fix it](./recipes/refused-and-corrected.md) | Where the reason stands, and who takes it away |
| [Which of these?](./recipes/which-of-these.md) · *short* | One or several, compared or reached, now or on Save, and what becomes of the others |
| [I may type one you have never stocked](./recipes/one-you-never-stocked.md) | What Enter commits the person to: a word, one of ours, several, or a journey |
| [One and a half, the way I write it](./recipes/one-and-a-half.md) · *short* | A measure, a count or a rough amount |
| [The day I know, or the day I am looking for](./recipes/the-day.md) · *short* | A field, a list of days or a month |
| [Is this written here, and may I change it?](./recipes/whose-value.md) | Text, held, inherited, declared, empty, absent |
| [All of these, and only these](./recipes/all-of-these.md) | What a bulk choice takes, and what a bulk change leaves alone |
| [Read it, work down it, or write in it](./recipes/read-work-or-write.md) | Whether a table takes the arrows |
| [What else can I do with this?](./recipes/what-else.md) | Links, commands or a passage behind a button, and the second road to a command |
| [Let me look around before I choose](./recipes/look-before-choosing.md) · *short* | Whether arriving commits the person to anything |
| [Keep this beside me, then put it away](./recipes/keep-this-beside-me.md) | A pane or a drawer, and what happens when the room runs out |
| [Put me back where I was](./recipes/put-me-back.md) | Where the focus goes when its place is gone |
| [Take it away, and let me have it back](./recipes/let-me-have-it-back.md) | Undo, a question first, or neither; and who holds the old thing |
| [Explain this while I keep typing](./recipes/explain-while-i-type.md) · *short* | How long an explanation must stay in view |
| [Tell me what happened, for as long as it matters](./recipes/tell-me-what-happened.md) | Which of four homes a piece of news has |
| [I pressed it. Did it take?](./recipes/did-it-take.md) | Which button was pressed, once or twice, and what is known meanwhile |
| [Is this what I asked for?](./recipes/what-i-asked-for.md) · *short* | Whether the rows answer the newest question, and which nothing an empty place is |

**No recipe** for paper, for following a reference and returning, for finding one among forty, for filling in without typing, for what a contrast theme erases or for the author's own tools. Their rows already carry the whole answer. They go to the plans for the elements, or to a paragraph of the manual.

**Divided and joined.** The first recipes in [the plan](../../docs/next/1-recipes.md) grouped things by their shape, and several have been divided by what they owe. In the other direction, the removed record and the overwritten word are one recipe, because both ask who still holds the old thing. Entering a word and going to a file are one, because the same key must be traced through both. The tree and the grid stay apart: one asks whether arriving commits, the other who needs the arrows.

## The elements, one by one

Every document in [`src/components`](../../src/components/), read from the tasks. *Keep* means that nothing here argues against its code; its document may still owe a sentence. What the recipes found since, with the evidence, is in [what the recipes ask of each element](./map/elements.md).

| Element | What the tasks say |
| --- | --- |
| Avatar | Keep. No task was met, and nobody tried it |
| Breadcrumb | Keep. Its last link gets the page's own address |
| Button | Repair: words in a `span` keep the button's name while it is busy, and its stylesheet needs a selector that works in a shadow root in Firefox. The document says who ignores the second press, and that reset leaves marks behind |
| Calendar | Keep, small: a helper beside a date field. Four faults of focus and events wait for a first user. A marked day is deferred |
| Callout | Keep. It is the home of a failure. Its kinds are lost in forced colours |
| Card | Keep. `li` in the selector when the file is open; a paragraph on which part is the link |
| Chips | Repair the document: a typed remove button, a `textarea` that stays the answer, where the focus goes after the last |
| Choice | Repair the document: a switch acts at once, a checkbox waits for Save |
| Choices | Repair the document: rows of checkboxes are built. A row is named by its title |
| Combobox | Repair, the most of any: the refreshed list, composition, the list left open after Enter, the count, the current option in forced colours. Escape is for the author |
| Count | Keep. No task was met; an example with `bdi` beside a foreign name |
| Dialog | Repair the header at 400% zoom, and the document on refusing to close |
| Disclosure | Repair: it opens on paper, and a link leaves its title in view. The document says where the `id` goes |
| Divider | Keep. No task was met |
| Drawer | Keep, with a narrower job: look or change something, then leave |
| Empty | Keep. Four sentences instead of one in the document |
| Field | Keep. Sentences on a held field, a measure as text, and a button for a file. The error written into the demo and the starter, which nothing takes away, should go |
| Icon | Repair the build, which should keep its own marks and refuse a drawing off its grid |
| Kbd | Keep. The example says who listens |
| Link | Repair: it draws `aria-current` |
| Listbox | Repair the document: `multiple` can lose the set to one key |
| Log | Keep. A paragraph on following the end |
| Menu | Repair: it closes before the item acts, ignores a key already taken, and lets its words wrap. Unavailable items are for the author. A paragraph on opening it at the pointer |
| Meter | Repair in Firefox, where its colours are hidden |
| Pagination | Repair the example: the previous page loses its `href` |
| Popover | Keep. The example gets a typed button |
| Progress | Repair in Firefox, where busy looks finished, and under less motion |
| Properties | Repair: a place in the row for the words on where a value comes from. The examples: a value that is only read, a colour that is absent, words that can be put back |
| Segmented | Keep. Sentences: start with a choice, and keep the words short |
| Shell | Repair: the pane that holds the focus stays, and WebKit is kept from forgetting that the shell is narrow. Wider and Narrower in the example, and no skip link there |
| Skeleton | Keep, for a long wait with nothing older to show. The document covers failure |
| Slider | Keep, for a rough amount |
| Spinner | Keep, always with words beside it |
| Splitter | Repair: a click that moves nothing sends nothing. Wider and Narrower stand beside it, in the shell's example |
| Status | Keep. A sentence: on paper the word is the answer |
| Table | Repair the header's box, its count after Back and a reset, the grid that misses a person already inside, the type of the sort buttons, the spoken name of a sorted column, a date that takes over the sorting of the name above it, and a row's own header drawn like a column's. Sentences on filters, on order, on hidden columns and on `tfoot` |
| Tabs | Repair the type of the buttons, ids made from a position, and Alt or Command with an arrow, which belongs to the browser. The document says what does not belong in a panel |
| Tag | Keep. No task was met |
| Toast | Keep, for the echo of a press that is out of view or gone. The example should lose its Undo and its failure |
| Toolbar | Repair the type of the buttons, the stop under the focus, and the error on Escape in a narrow shell |
| Tooltip | Repair the fallback: one Escape for one layer, a pointer that can reach the hint, a tap that is ignored |
| Tree | Repair Space, ids made from a position, and the marks in spoken names |

Two things belong to no element. The base layer takes the long lines and the ground of `mark`. One layer takes the ring in forced colours. The kit's densities met no task, and neither did looking at a picture.

## One row owns each

Nine decisions came up in two accounts. One row holds each, and the others point to it. A plan for an element takes it from there.

| Decision | The row that holds it |
| --- | --- |
| `type="button"` on whatever carries a command, the chip's button too | [Working, “Bold does nothing.”](./map/working.md#did-it-take-and-am-i-still-on-the-button) |
| What reset restores, and what it leaves | [Answers, “Put it back as it was.”](./map/answers.md#who-says-no-and-do-the-words-stay) |
| Two fields and one check on the form, for weights and for dates | [Answers, “These two do not agree.”](./map/answers.md#who-says-no-and-do-the-words-stay) |
| The current link, page or step | [Reading, “Which of these am I in?”](./map/reading.md#where-am-i-among-these) |
| The splitter without dragging | [Working, “A little wider.”](./map/working.md#what-is-left-when-the-place-goes) |
| Words that a script replaced | [Working, “Take theirs.”](./map/working.md#who-can-take-it-back) |
| How far a task has got | [Answers, “How far has it got?”](./map/answers.md#is-this-a-question-at-all) |
| Escape in the combobox | [Answers, the combobox's faults](./map/answers.md#would-a-word-the-list-has-never-heard-be-an-answer) |
| What may be a tab | [Reading, “See the recipe.”](./map/reading.md#does-anyone-need-more-than-one-of-these) |
