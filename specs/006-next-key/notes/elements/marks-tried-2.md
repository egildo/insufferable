# Tag and count, tried from the plans

**The answer.** Both plans work: each part of the patch applies, the build and all 108 tests pass, and the count lands after a foreign name in all three engines. One sentence the count plan puts into its document is false, and the new rule costs something the plan does not name: in a tab, a legend or a heading, a name that ends in a full stop is drawn rightly today because of its count, and wrongly with the planned rule.

**What I saw.** All three engines are Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. The probes are [the cases](../../probes/tried-marks-2.mjs) and [what they turned up](../../probes/tried-marks-2b.mjs). I also applied the two parts of [the patch](../../elements/marks.patch), with the plan's commands, to a copy.

*Count*

- **The case reproduces** (observed). After `سفرجل` in a left-to-right page, or `Champion` in a right-to-left one, the number is before the name in a tab, pill tab, legend and pane heading. A button, summary and label are already right.
- **The rule repairs it** (observed). A name in the page's own direction does not move, and a number in a sentence is left alone. `element-marks.mjs --built` passes its count section on the copy.
- **The neighbour is unharmed** (observed). On `dev/tree`, `choices`, `table`, `count`, `tabs` and `properties`, no `data` moves or changes. Only the header headings on `shell`, `studio` and `log` go from 500 to 400 weight.
- **The full stop** (observed). Take `Crate no.` in a right-to-left block, or `سفرجل.` in a left-to-right one.

| Tab, legend, heading | Stop |
| --- | --- |
| no count | wrong side |
| count, today | right side |
| count, planned rule | wrong side |
| planned, name in `bdi` | right side |

  So the planned sentence, "drawn at the wrong side, with a count or without", is false today for these three. It is true only in a button, and becomes true everywhere once the rule is in. The reason (reasoned): today the figures join the name's run and hold the stop inside it; isolated, they no longer do. The rule is still worth having. The plan should list this under *Who pays*, and the document should say that the rule makes `bdi` necessary for such a name, written by the page or not.
- **A tree row is right only once its script has run** (observed). With the script the row is a flex box, as the plan says. Without it the number is before a foreign name, and the planned rule repairs that too.
- **The added sentences.** Without a space a tab, a legend and a heading are named `Messages3` (observed, Chromium's tree only). An empty `data` takes 8 px in a button, summary and label, none in a tab, legend or heading; `hidden` takes none (observed).

*Tag*

- **"Spoken as written"** (observed). Chromium's tree holds `STRING`. A copy and paste gives `STRING` in WebKit only; Chromium's selection reads `STRING` but pastes `String`. The planned "may still speak and copy them as capitals" holds. After the patch the phrase is nowhere in `src` or `dev`.
- **Outline and long text** (observed). Both sentences as planned hold.
- **Contrast** (observed). Checked row 4.79 light, 6.43 dark. Plain or default button held: 3.86, 4.01. Solid 3.41 and 2.21, pressed 1.55 and 1.24.
- **Negative control and neighbour** (observed). A tag without `text-transform` reads `String`. The built sheet differs from today's only in the count rule, so the tree's tags are untouched. `element-tag.mjs` still passes.

**What I had to guess.**

- "A tag does not go in a solid button, nor in one that can be pressed." I read the last words as a toggle. A toggle not yet pressed gives 4.96, and any button held down gives less than 4.5. Write "nor in a toggle" if that is meant.
- A heading is not a control. The patch still leaves "after a control's name" and "inside a control" in `count.md`, `specs.md`, the token's description and `dev/count.html`'s anatomy. I took this as loose wording.

**What I could not settle.** What a screen reader says of the capitals or of a changing count. The accessible names in Firefox and WebKit. The tag's `hidden`, which waits on the shared rule.
