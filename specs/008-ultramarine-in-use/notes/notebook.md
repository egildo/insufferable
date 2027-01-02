# A notebook someone can cook from

Read on 1 January 2027, on [the study](../../005-quince-notebook/study.html), in Playwright's Chromium 153 at 900, 390 and 320 px, light and dark. Firefox 155 and WebKit 26.6 for two small measurements only. Nothing in the repository was changed but this report and its probes. Pictures are in `/private/tmp/claude-501/s/282306715132/scratchpad/p5/notebook/`.

The task could be done from start to end at every size, with no sideways scroll. I hesitated twice: looking for the way back under the recipe, and looking for what had happened after adding fruit on a small phone. The kit owes little here. Most faults are the page's own.

## Findings

### 1. The way back under the recipe does not look like a button

- **Task.** Go back because the wrong batch was chosen. “Choose fruit” reads as a stray line of text, set in from the column.
- **Evidence.** Recipe view, all three widths, both schemes. No edge, no underline, the same colour as the prose. Its words start 14 px to the right of the paragraph (180 against 166 at 900 px, 27 against 13 on the phones). On paper it is the same orphan line. `notebook-facts.mjs`, `notebook-plain.mjs`.
- **Whose.** The words for the button, `src/components/button.md` line 25, and the page's choice of `class="plain"`. A second app would meet it: “plain is for a quiet one” invites exactly this.
- **Change.** Say in `button.md` that `plain` is for a button that stands beside another action or in a bar, or holds only an icon; one that stands alone stays outlined. No CSS rule. Tried: the class taken off, in both schemes. It reads as a button at once and lines up with the text. It adds a border, and I found nothing to take away instead.
- **Could harm.** “Cancel” beside a solid button and the close cross are right as they are, and the sentence leaves them so.

### 2. On paper, a tab is boxed in the focus ring

- **Task.** Print the recipe after choosing fruit from the keyboard. The sheet shows a blue box round “Recipe”, where the focus was.
- **Evidence.** `page.pdf`, A4 and A5, with and without grounds, light and dark. The ring is drawn inside the tab and covers the selected line, so paper shows a box in place of the line. `notebook-paper.mjs`. A bare button with no kit also prints the browser's own ring, so the habit is the platform's.
- **Whose.** The kit's sheet: no print rule for the ring (`src/last.css` or `src/base.css`, beside the rule for `mark`).
- **Change.** `@media print { :focus-visible { outline-style: none } }`. Tried: the line under “Recipe” shows again and nothing else moves.
- **Could harm.** Somebody printing a page to show where the focus was. A tree's ring is on the row's `span`, not on the focused item, so this rule may miss it: not tried.

### 3. The sheet for the kitchen carries the app's controls

- **Task.** Take the recipe to the kitchen. The sheet has the tabs, a solid black “Add fruit” (the heaviest thing on it, with or without grounds) and “Choose fruit”. None can be pressed.
- **Evidence.** The same prints. The black slab stays without grounds because `src/components/button.css` asks for it, so its light words are not lost.
- **Whose.** The page's own CSS: it has no `@media print`. A second app would meet it. The kit cannot know which buttons are furniture.
- **Change.** In the page: `@media print { nav, #back, #selection button { display: none } }`. Not tried. In the kit, nothing, unless a sentence in `guide.md` says that what is left off paper is the app's to say.
- **Could harm.** Without the tabs the sheet has only the recipe's own heading, which is enough here.

### 4. Once the browser's bubble has gone, the refusal is said by colour

- **Task.** Correct a weight that will not fit. The hint is the refusal: the same words before and after, now red.
- **Evidence.** “Enter 0.1 to 8 kg in steps of 0.1 kg.” is `rgb(112, 110, 107)` at rest and `rgb(196, 39, 27)` when refused; the edge is 1 px in both. In a grey picture the two dialogs can hardly be told apart. `notebook-facts.mjs`, `notebook-cures.mjs`.
- **Whose.** The page's own: its hint (`#room`) and the rule that reddens it. A second app with a hint and no script meets the same edge. The recipe “errors under the field” already adds the words that cure it.
- **Change.** The page writes other words when it refuses (“9 kg will not fit. Up to 8 kg.”). Not tried. In the kit I tried a second pixel on the edge: visible, but faint, and I would not add it. Forced colours already draw a dashed edge (seen, emulated in Chromium), so there is nothing to mend there.
- **Could harm.** Words that change on each key can move what stands below.

### 5. On a small phone, the news of the new batch is below the window

- **Task.** Add fruit at 320 × 640. The dialog closes, the focus goes to “Pantry 5”, and nothing in sight says what was added except the count.
- **Evidence.** The report's box is 635 to 655 px in a window of 640. The new row is not marked. At 390 × 844 it is in sight but below the meter, three blocks from the row. `notebook-added.mjs`.
- **Whose.** The page's own: where it puts `#report`. A second app meets it only if it places its message the same way.
- **Change.** Put the report next to the table, above the capacity. Not tried.
- **Could harm.** The selection line and its button would move down when a message arrives.

### 6. One field in the dialog is narrower than the other three

- **Task.** Fill in the form. “Condition” is 91 px wide under three fields of 451 px, and looks like another kind of thing.
- **Evidence.** Dialog at 900, 390 and 320: 451, 451, 451, 91; 312 and 91; 242 and 91. `notebook-facts.mjs`.
- **Whose.** The page's own: it stretches `dialog input` and forgets `select`. A second app that stretches its inputs has to remember the select too; the kit leaves all fields at their own width, which is consistent.
- **Change.** `dialog :is(input, select) { inline-size: 100% }` in the page. Not tried. Or take the stretching away.
- **Could harm.** Nothing outside this page.

## Looked at and left alone

- **The “Weight” header sits 1 px above its neighbours** on the notebook, because the page centres its cells and the numeric sort button is reversed. The bare kit lines all four up in three engines (`notebook-head.mjs`). `align-items: baseline` with a centred mark mends it (`notebook-cures.mjs`); not worth a rule.
- **The two chevrons of an unsorted column sit a shade low.** Lifting them by an eighth of their size put them visibly high in all three engines (`notebook-mark.mjs`). Refused.
- **Said twice:** “12 of 20 kg in storage” and “8 kg free” beside a meter. The page's copy.
- **What calls for action.** “Add fruit” is the only solid button, while the next step in this task is “Scale recipe”, outlined. The page chose that, and it can choose otherwise with one class.

## Good, and not to be lost

- What is chosen is said three ways: the box, the bar and the tint. It survives printing without grounds.
- Ready and ripening have their own shapes and their words, on screen and on paper.
- On the phone the date sits under the variety and the amounts keep their column. Going to the recipe and back keeps the choice.
- The serif is on the two headings only, and the recipe reads well at A4 and A5. Printed from a dark screen it came out light.
- The refused field keeps its red edge inside the blue ring, so both are seen while one is typing.
- The dialog fits 320 px with its two buttons in view.

## Not checked

- A real printer or a browser's print dialogue. Printing from Firefox or WebKit.
- The walk itself in Firefox and WebKit. A screen reader. A phone or a finger, and the phone's own date picker.
- Another theme, right to left, enlarged text, real forced colours.
- Cancel and Escape from the dialog, a full pantry, sorting by weight.

## Probes

All are `probes/notebook-*.mjs`, run with `SLOTS=4` and a folder for pictures: `walk` (folder, width, scheme), `paper`, `facts`, `plain`, `cures`, `invalid`, `added`, `head`, `mark`. `walk` and `paper` take `CSS=<file>`.
