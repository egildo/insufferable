# Wave 2, the handover

Ten tasks, built by three Sonnet agents in three copies, joined, attacked by four more, sifted by one, repaired by one and checked again by one, on 28 December 2026. Each builder has its own: [button, link, kbd](./wave-2-actions-handover.md); [field, choices, segmented, avatar, divider, meter, skeleton](./wave-2-answers-handover.md); [tree, tooltip, the starter page](./wave-2-scripts-handover.md). This one is the join, and what the wave teaches.

## The join

**Laid by the integrator.** The shared lines of tasks 2.1, 2.2, 2.7 and 2.8, thirteen lines in `CHANGELOG.md`, and the words that the wave made stale: four recipes, three rows of gaps in [the elements](../elements/README.md) that are now closed, the skeleton on `dev/index.html` and its line in `manual.md`.

**Two probes had stopped.** `element-actions-lead.mjs` and `tried-actions-2-copy.mjs` read an `icon.patch` that wave 0 had made again. They now take the older one from the history, at `b8c6e38`. They describe the kit before this wave, so on the built kit their “as shipped” lines fail.

**A line of `manual.md` moved a later patch.** `news.patch` and `news-toast.patch` find their place by the skeleton's line, and carry the new one.

## What the checkers found

Twelve findings; one was wrong, eleven were taken up. None stopped anybody. The repairs are told in the three handovers.

**The last check undid part of the repairs.** Three of them cost more than they cured:

- `flex-shrink: 0` on the segmented control kept List beside Grid next to a long heading, and pushed six segments out of a narrow row. It is out again, and the document says what a header may do for itself.
- A counter for the tree's row names was quicker, and stood in the way of `shared-names.patch`, which brings the same counter to every element. It is out again.
- The tree gave the focus to a clicked button even when the button's own handler had sent it to a field. It now looks first where the focus is.

## Left as it is

- **A press on its control closes a tooltip** in Firefox and WebKit, as the platform closes any hint. The document says so.
- **Safari cuts a list box's long chosen option** until the list box itself is done, task 3.5. So no release between this wave and that task. Done in [wave 3](./wave-3-handover.md).
- **The comment in `meter.css`** points to reasons that `progress.css` gets with task 3.6.
- **A prefix changed after `insufferable init`:** the starter page keeps the old names, and the build says nothing. It was so before. A sentence in `guide.md` would do.
- **Two hidden rules in a row:** `<hr><hr hidden><hr>` with nothing between shows two lines.
- **Two specimen pages** of *place, answer or view* keep a rule of their own for the current link.

**For task 4.1:** the dashed rule for a refused control in forced colours is in no patch and is written by hand. `element-answers.mjs --ring` fails until it is there.

**Checked on the joined kit.** Build, types and 111 tests. With waves 3 to 8 applied on top, one patch is refused, as expected (8.1), and 116 tests pass. The probes of this wave and of the two before hold in three engines. Three real apps build, and their stylesheets differ only in what the wave changes. Every dev page was compared before and after, light and dark. Each new line was taken out in a copy, and its case failed; where nothing holds a line, the handovers say so.

**Not tried.** A screen reader, installed browsers, a phone, a real contrast theme, the three apps opened in a browser, `pnpm figcraft` with the new descriptions.

## What the wave teaches

- **A repair needs its own checker.** The builders' patches had small faults; the repairs had larger ones, since each was tried only where the fault had been.
- **Ask of a repair: who had room before, and who has less now?** Of a focus moved: who had moved it already?
- **Replay the later waves after every repair, and not only after the join.** One repair of a dozen lines shut out two patches.
