# Phase 5 · Ultramarine in use

The house style should be particular enough that someone can recognise the same hand in a notebook and a dense editor. It should also be good enough to ship by linking the stylesheet. The severest judge is a third page written by someone who never saw either composition.

Start from the author's [Ultramarine rulings](../../decisions.md#ultramarine), [the 24-draft plan](../../specs/004-ultramarine/plan.md), [house type](../../specs.md#the-house-fonts) and [the notebook study](../../specs/005-quince-notebook/plan.md). The earlier attempts at trimming a baseline, squeezing a path and fitting a long segment are time well spent if we can say what failed and avoid repeating it. Preserve the [light](../../specs/005-quince-notebook/light.png) and [dark](../../specs/005-quince-notebook/dark.png) references as historical evidence. Capture the integrated Phase 4 result separately.

## Choose a few demanding compositions

- **A notebook someone can cook from.** Keep the serif title, ingredients, capacity, picking dates and weights in view. Can I tell what I have, what I chose and how much I need without reading every label twice? On a phone, find the date without sacrificing the column of amounts. On paper, take the recipe into the kitchen.
- **An editor someone can work in all afternoon.** Use [the studio](../../dev/studio.html). Keep the selected paragraph legible while the inspector owns focus. Follow names, paths, units, resets, a conflict and a long log line across the panes. Put the quietest text on the most difficult ground where it really occurs.
- **A third tool without a designer in attendance.** Give another reader a plain task such as finding a record, correcting its quantity and reviewing the change. Use the published recipes and the base stylesheet. Ask for the app CSS back. Identify every rule they needed simply to align ordinary controls, fit real words, reveal focus or convey state.
- **An app with other tastes.** Repeat the critical views with [terracotta](../../dev/page.css), the [generated consumer](../../examples/app/insufferable.config.json), and [ordinary and compact settings](../../dev/density.html). The same tasks should be possible. It should still be possible to disagree with the house.

For each view keep content, state, fonts, viewport and scheme fixed between comparisons. Save a resting image and one taken halfway through an operation, with keyboard focus visible. Record the sequence needed to get there. Look at transitions in motion as well. A finished page spends a surprising amount of time waiting for something.

## In the order a reader encounters it

1. **Hierarchy.** Begin at reading distance. Warm paper, ink for the principal action, ultramarine for links, choice, focus and pressed controls. What calls for action, what is already chosen, what can wait? Try removing a border or a colour before adding emphasis. Verify the decision in dark as well.
2. **Type and rhythm.** Read [the type page](../../dev/type.html) and then real passages. Compare IBM Plex Serif headings, Archivo labels and prose, Geist Mono paths and code. Check accents, italics, long translations, bidirectional runs, missing faces, baselines, line length, tabular figures and the space between related and unrelated things. Trace a correction to the type role or scale that owns it.
3. **Density and geometry.** Compare 34/16 and 29/13 control and text sizes at the reference root size. Increase the reader's font size. Check target spacing, alignment of a row of different controls, joined rules, narrow panes, a tall form, sticky edges, local overflow and the last item in a scrolling strip. Preserve the app's choice of density.
4. **State and craft.** Inspect the ink under a pointer, a checked box in a selected row, the same tree selection with and without focus, a day that is today, chosen and focused, an invalid field beside a hint, a busy button and a disabled command. Check glyph weight, optical centring, outline clearance, corners and every foreground against the ground it actually touches. Inspect at normal size again after magnification.
5. **Time and resilience.** Watch a popover appear near an edge, an overlay close, results arrive, text wrap, a loading surface turn into content and an error clear. Look for lost place, a jump in width, competing movement or a cue that disappears with reduced motion, forced colours or a missing font. Return behavioural failures to [Phase 4](4-consolidation.md).

## Make a design decision reviewable

For each candidate keep a small comparison with the task, what was hard to see or do, the change in one sentence, the source token or structural rule, measurements where meaningful, and a second case where the change might do harm. Have the author judge coherent alternatives on the same content. Record refusals too.

For example, try giving a focused table the tree's full selection colour. Look at the accent checkbox inside it, the ring and the adjacent amounts. Repeat under the app theme. The [existing decision](../../decisions.md#ultramarine) predicts a loss of information. A comparison which confirms that prediction has earned the decision to leave the tint and bar alone.

Change shared roles or scales for shared reasons, element aliases for local reasons, layout in the sheet that owns it. Leave the fruit, breakpoints particular to its copy, editorial illustration and application policy with the notebook. Recheck every affected page and drawing, the three repository commands, contrast pairs, alternate theme, prefix, shadow root and the [integration tasks](4-consolidation.md). Update evidence and documents with the accepted changes.

## When the base is ready

Ask the independent reader to build a second page after reading the examples. They should be able to explain the HTML, operate it from the keyboard, recognise choice and focus in either scheme, and make it their own through the documented theme routes. Review every workaround they still need. A genuine app composition is welcome. Repeated repairs to the kit go back to their owner.

Leave before and after views, the accepted and rejected refinements, the small consumer example, what was measured and what remains unverified. Make the release recommendation against those results. Publication is a separate decision.
