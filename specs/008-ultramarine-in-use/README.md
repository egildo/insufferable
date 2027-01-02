# Ultramarine in use

[Phase 5](../../docs/next/5-ultramarine.md), begun on 1 January 2027 on the kit as [the four mends](../007-recipes/notes/four-mends.md) left it, revision `86111da`. The house style is tried in working tools, and every change to it is put to Egildo as a comparison.

## How it goes

1. **The views before.** [`views.mjs`](./probes/views.mjs) takes the same views the same way every time, at rest and halfway through a task with the focus in sight. [The ones before](./before/) are the kit as Phase 4 and the mends left it. [The ones after](./after/), under the same names, are the kit with all that follows.
2. **Readers at work.** [The brief](./brief.md). Six of them, each with one ground, and one is a stranger who has only the published documents. They report and change nothing.
3. **Comparisons.** [Ten matters of taste](./comparisons/README.md), nine of them with a picture. Each candidate is tried on the same content, with the case it could harm, in both schemes and under another theme.
4. **Egildo rules.** What is accepted is built, and what is refused is recorded with its picture.
5. **The second page** of the stranger, the views after, and a recommendation about the release. Publishing is his own decision.

## What was mended

Plain faults, found by the readers and mended without asking, since nobody would choose them. [`mends.mjs`](./probes/mends.mjs) holds each one, and each of its probes fails on the kit before its mend. Two Sonnet agents then tried to break the mends and looked for what they had changed by accident.

| What was wrong | What it does now |
|---|---|
| The notice in a property row covered the foot of the field's ring | It stands `space.1` clear |
| In a tree with the focus the chosen row's bar cut the ring at its start | The ring takes its place; in forced colours the bar stands inside the ring |
| The ring on a calendar's chosen day was the colour of its fill | It is light and lies inside the fill; today's ring moves further in |
| A closing drawer threw its title, fields and footer apart before it slid | It keeps its arrangement |
| A log's mark stood in the middle of a line that takes several rows | It stands by the first row |
| In forced colours a skeleton was not drawn | It has an outline |
| A theme with square corners turned the round status marks into squares, which is the mark for danger | They stay round |
| A heading or a region sent the focus wore the browser's ring | It wears the kit's |
| The focus ring was printed | It is not |
| A tab wider than its strip showed its middle | It shows its start |
| A combobox whose list was open and empty did not take up a new `empty` | It does, so “Looking…” can become “No matches” |

**One mend was withdrawn.** The kit had begun to put `space.3` above every inspector that follows something else. It doubled the space in dialogs, drawers and any column with a gap, and set two inspectors side by side at different heights. The space between two blocks is the page's, as it is between two fields, and the studio page now gives it.

## What was accepted

All ten, as recommended, on 1 January 2027. [The rulings](../../decisions.md#ultramarine-in-use-ten-rulings) say why, and [`accepted.mjs`](./probes/accepted.mjs) holds each one and fails on the kit before it. What differs from the rule that was tried:

| Accepted | How the built rule differs |
|---|---|
| The inspector's least width | The sum of what it holds, 307 px, and 302 where controls are 29 px, in place of 304 |
| The pane's head | What is under it no longer starts 13 px lower, as it did in the trial. In a low window it scrolls. A calendar's focused day no longer shows above it, nor above a dialog's |
| The stand-in font | Helvetica, and Arial only where there is none; only Latin letters and signs that both house fonts hold. A cut-down Arial in the Mac's own fonts folder had drawn Arabic, ₪ and some accented letters as nothing. Plain Arial and Georgia are not in the lists |
| The narrow tree | The name keeps every letter until the code has given all it can, and in a right-to-left page the code is still cut at its end |
| The plain fieldset | A fieldset in any note or alert is drawn too; the conflict in a property row keeps the inspector's own look |
| The select's arrow | It greys for `aria-disabled` as for `disabled` |

**Then four Sonnet checkers tried to break them,** each on one ground, and did: signs drawn as nothing, a field hidden under a head of two lines, an inner pane's head over the outer one's, a question crushed beside a paragraph, codes cut at the wrong end, a splitter that jumped. Two more attacked the mends, and broke three: a toast under the next pane, a splitter that ran backwards on an enlarged page, a question widened by its table. The last two found three things more: the toast again, in a pane inside another, a key that moved the splitter without an `input`, and an accent written apart that made its letter thin in a bold word. [`attacked.mjs`](./probes/attacked.mjs) holds every mend, and fails on the kit before it. The sentences that were not true were put right.

## The second page

[The stranger's second page](./notes/second-page.md) lists the requests for a village hall, under a wine red and with square corners. It needed eight rules of its own. Seven place things on the page; the eighth, for a long name in a row, is a gap in the kit. The theme took no rule at all.

## Dialogs on a phone

The first thing both pages asked for, mended on 2 January 2027, before the release. A dialog and a drawer have 21 px at the sides in place of 34, so on a phone of 390 the words of a dialog have 308 px where they had 282. They no longer scroll sideways at 200% text, nor under one long word or button, which happened at the ordinary size too: a long German answer at 390, an address at 320.

Two Sonnet checkers then broke the first form of it: a button of one long word lost its first letters, what was too wide in a footer went past the start, where nothing can scroll to it, two columns of an app's own changed their widths on a desktop, and a long word in a label still took everything along. A third found that the repairs reached too far: a segmented control in a table was crushed to a letter a line, and so was a switch's name beside its description. [`phone-dialogs.mjs`](./probes/phone-dialogs.mjs) holds the mend and the mends of it in the three engines, and 37 of its 62 lines fail in Chromium on the kit before. What stands: in a card, a toolbar or a row of an app's own, a word or a button too long still scrolls the dialog; so does a calendar at 160 px, a phone of 320 at 200%; a dialog that an app makes `min-content` wide is narrower than it was; and in WebKit so does a title with a word of forty letters between 240 and 260 px.

## Left for later

For Egildo to judge, since both pages or the second asked for them: the file button drawn as the others are; a long name in a row that breaks anywhere without crushing a wide table; a word when an element's own name is used under a prefix.

Seen by a reader and not built. Most are the page's own.

- A refusal is said by colour alone once the browser's bubble has gone.
- The list under “Extend with” stops short of the edge its neighbours reach.
- The colour field keeps the browser's grey frame, and the file button the browser's drawing.
- The button that closes a pane wraps under its tabs when the pane is at its narrowest.
- If the icon font is blocked, every icon is the same empty square.
- The tint of a warm accent and the tint of danger are nearly one colour. The guide now says how to make the plain note grey.
- In Firefox an accent written apart stands beside its letter and not over it, since the two come from two files of the same font. It did so before this phase.
- A log line with words larger than the log's own has its mark a little high.
- One line of Phase 4's check of dialogs, a day chosen with Enter in a window of 320 × 256, failed on 1 January with these mends and without them, and holds on 2 January in both. Its cause was not looked for.
- Two recipes are missing: reviewing changes before they are saved, and a bar that stays in view and keeps the focus clear of itself.
