# Segmented and choices, tried a second time

**The answer.** Both plans work as written, in all three engines. Their edit commands apply to a fresh copy, the kit builds, and its 108 tests pass. One price is not named: in a crowded row, a choice row's selector is now cut in the middle of a word where it used to break at its hyphens.

## What I saw

The patch's hunks, applied by the plans' own `git apply` lines to a fresh copy, served in place of the shipped sheet and pages. **Observed**, Chromium 153, Firefox 155, WebKit 26.6: [`tried-answers-2.mjs`](../../probes/tried-answers-2.mjs), [`tried-answers-2b.mjs`](../../probes/tried-answers-2b.mjs), [copy](../../probes/tried-answers-2-copy.mjs).

| Case | Shipped | Proposed |
| --- | --- | --- |
| Five formats in 207 px | “Refs” cut by 23 px, “Ids” by 67; a pointer cannot choose “Ids”, the arrows can | two rows, nothing cut, the pointer chooses it |
| Three German words in 296 px | last cut by 37 px | two rows, nothing cut |
| Control: state table of `dev/segmented.html`, 320 and 1100 px | one row in each of four groups | the same |
| Forced colours (emulated, two engines) | chosen segment not marked | marked by the radio button; each segment 24 px wider, 8 px between button and word |
| Neighbour: a lone radio button and checkbox, forced colours ([choice](../../elements/dependencies.md)) | native | unchanged |
| Long class name in 240 px | group 459 px | 240 px |
| Disabled choice row | description and code a different grey | one grey |
| Control: ordinary checkbox rows, and their [counts](./count.md) | 240 by 166 px (165 outside Chromium) | the same |

The plan's own price also shows: two long segments stack in 200 px.

## What surprised me

**The selector breaks mid-word where nothing was wrong before.** Choice rows beside a paragraph, in a flex row or a table, 360 px wide. The shipped sheet breaks `#riepilogo-s1-p2` after a hyphen. With the change it reads `#riepilog` / `o-s1-p2`. The reason is that `overflow-wrap: anywhere` lowers the narrowest width the group will bear, from 163 to 117 px, and the row takes some of that from it. Beside prose the group came out at 150 to 155 px. With the long class name in 480 px it came out at 154 px (Chromium, Firefox), and the name ran to six lines.

I tried one other spelling, `break-word` with the group's floors at zero ([probe](../../probes/tried-answers-2c.mjs)). It is worse: the floor drops to 56 px. I would keep the plan's rule and write this price beside it, as the field's plan does for its own.

**The cell rule covers cells only, and that seems enough.** “List | Grid” in a grid of `auto 1fr` or a wrapping flex row is unchanged. In a flex row that does not wrap, beside long prose, it now stacks. There it was cut off before, so this is no loss. In a table cell, even inside a `div`, it is still cut off as today.

**Smaller things.** In forced colours a disabled group greys its buttons and not its words (Chromium, by eye). The plan says “a disabled group is grey”. And “chosen differs” needs a threshold: on the shipped sheet, choosing already shifts a few faint pixels, so comparing two pictures byte for byte passes without the change.

## What I had to guess

- **“Stop when `--built` passes.”** A worker handed only these two parts cannot get there: [`element-answers.mjs`](../../probes/element-answers.mjs) holds all four. On my copy every segmented and choices line held, and the field and choice lines failed, as they must. I read the exit as “my two parts' lines hold”. The plan should say so.
- **The line for `CHANGELOG.md`.** The preamble asks for one for each element and gives no words.
- **207 px** as the pane at its smallest. I took the plan's figure.

## What I could not settle

Whether any app puts choice rows beside something that squeezes them; in a side pane, their usual place, nothing changes but the long name. No real contrast theme, installed browser or screen reader was tried.
