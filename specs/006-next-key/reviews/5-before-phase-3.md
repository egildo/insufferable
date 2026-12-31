# Before Phase 3

28 December 2026, after `d0418f6`. Review notes for the integrator. The [fifteen rulings](../../../decisions.md#the-next-key-fifteen-rulings) stand. The findings below concern how to carry them out.

## What I would take forward

**Close the first two phases. Begin the theme work.** Keep the [slider and table pilots](../tasks.md#wave-1-the-pilots) and the order of the repairs. Give the workers below one more case apiece before accepting their patches.

The most useful result of the [map](../map.md) is that 184 requests produced no convincing case for another element. It would be easy to misread that as a verdict on completeness. Read [All of these](../recipes/all-of-these.md) beside [Read it, work down it, or write in it](../recipes/read-work-or-write.md). A filter changes which records a promise to delete “all” covers. Moving to a cell changes none of them. The same table requires two separate accounts of what the person has asked for. The value in the nineteen recipes lies in distinctions like that one. Keep those distinctions available to the person writing the app when the plans become history.

Phase 2 went further than the original brief. A worker now gets a proposed diff and a way to challenge it. This changes the job. Ask the worker to explain **what happens between two actions** before showing the patch. In the cases below, a suggestion list is replaced between Down and Enter, a module loads between keystrokes, and a different request finishes between a refusal and a success. The documents at either end look quite reasonable.

## Findings on the joined patches

### 1. Enter can choose a word that was never offered

**High priority for [3.4, combobox](../tasks.md#34-combobox).** Reach Apple with Down. Replace the whole `datalist` with another of the same id containing Plum and Pear. The highlighted word is still Apple. Enter puts **Plum** in the field. Remove the list outright and Enter still accepts Apple. Replace only the children of the original list and the [proposed repair](../elements/values.md#combobox) correctly drops the missing choice.

The two paths through [the patch](../elements/values.patch) disagree. The list observer reconciles a change to the options. Replacing the list wakes the outer observer, which reads the new choices while the open list and its active index still describe the old ones. When the source disappears, the old reference can survive.

Carry the identity of the reached choice across both paths. Invalidate the old source on removal. Test retained, reordered, gone and disabled choices by Enter and click, including a shorter replacement. A disappeared choice must neither commit a different value nor send the half-written word to the form. Keep a control where Enter with no prior choice still belongs to the form.

There is also a new contract violation here. The patch writes `item.dataset.value` and reads `was.dataset.value`. [The manual](../../../manual.md#3-states-and-variants) reserves those attributes for the app. The element already has the displayed choices. Keep the reached value and label from the old choices before replacing them. Check the generated option markup as well as the authored input.

### 2. A late tab strip can take the rest of a sentence

**High priority for [5.1, tabs](../tasks.md#51-tabs).** Put a textarea in the second panel. Type `ab`, import the module and type `cd`. The second panel disappeared and the field held only `ab`. The [earlier investigation](../notes/elements/upgrade.md) caught the loss of a passage. This is the editable case from the [first recipe trial](../../../docs/next/1-recipes.md#choose-a-place-an-answer-or-a-view).

The strip defaults to the first enabled tab without consulting the panel being edited. Apply the [ruling on late controls](../decisions.md#may-a-control-show-before-it-can-act) at first connection. With no explicit choice, try honouring the enabled tab whose panel contains focus in the same tree. Keep the caret and selection intact. Verify `abcd`, the panel, the selected tab and the entry stop. Repeat in the app's shadow root. Test an explicit conflicting choice separately and document who settles it. Ordinary later app writes must still work.

### 3. A free element id does not imply a free heading id

**For [4.7, calendar](../tasks.md#47-calendar) and [7.1, generated names](../tasks.md#71-names-an-element-makes).** Put `<h1 id="booking-title">Manage rooms</h1>` before a calendar with `id="booking"` showing December 2026. The calendar generates a second `booking-title`. The grid's accessibility snapshot says “Manage rooms”. The month heading is visible.

[The shared change](../elements/shared.md#names-an-element-makes) protects the calendar's own name. The heading still derives its id by concatenation. Allocate a free name in the owning tree for the heading too, and check the association again after changing month. Extend the same test to the combobox's derived option ids. That last case is a source reading.

### 4. A success inherits another request's alert

**For the [removal recipe](../recipes/put-me-back.md) in the current study.** Start removing windfall and ripe before either answers. Refuse windfall, then confirm ripe. The page correctly gives the refusal `role="alert"`, then writes “Removed ripe.” into the same alert. The recipe chooses `status` when a request starts and only changes it on failure when a request finishes. Different records can be in flight together.

Set the role from each result at the point of writing it. Repeat in both orders. Separately check how someone finds an unresolved refusal after another result replaces the message. The [current test](../probes/recipe-put-me-back-lead.mjs) and this review observe the role and words. Whether a change interrupts speech, or is spoken at all, needs a listener.

## Why I would keep theming first

The [study handoff](../README.md#how-phase-3-was-built) suggests the repairs could begin because they add few tokens. The [original order](../../../docs/next/3-theme.md) still makes sense. One reason is a use of **existing** tokens.

I repeated [the tag finding](../elements/marks.md#tag) on the joined build with the yellow from [the theme test](../../../test/theme.test.ts), prefix `quince`, brand hue 95 locked to `#ffe066`, neutral hue 80 and chroma 0.005. The CLI succeeded. In dark, on the selected row of [the tree example](../../../src/components/tree.md) with focus outside it, the tag and code computed to `#a3a19e` on `#463c10` in all three engines. [The kit's calculation](../../../src/color.ts) gives **4.26:1**. The text needs 4.5:1.

Two different questions now have reproductions. Which real pairs does the generator measure? At what point does it measure them? Adding this pair alone breaks an accepted brand. Measuring only at generation still misses [a later app override](../../../docs/next/3-theme.md#a-contrast-check-with-a-surprising-result). Decide what may move, what must fail by name and which guarantees end when the app writes its own CSS. Demonstrate the decisions on both cases and a known good theme. That is a useful first assignment for the integrator. Leave the aesthetic revision of Ultramarine to Phase 5.

## What I checked

- The [count](../probes/count.mjs) and [dispositions](../elements/README.md) account for all 42 names. There are 34 changes, six documentation plans and two keeps. The [wave check](../tasks.md#checking-the-waves) reported 101 pairs and no declared collision.
- The checkout at `d0418f6` built, typechecked and passed 108 tests. I replayed the patch commands in order on a separate archive of that revision. Only the two expected toast hunks in 8.1 were rejected. The joined result built, typechecked and passed 114 tests. This run checked the final join. It omitted the hand edits, FigCraft sync and full family probe suite.
- Run `pnpm build`, then `node specs/006-next-key/probes/review-before-phase-3.mjs` from the root of the copy under review. [The probe](../probes/review-before-phase-3.mjs) prints observations. It uses [the study's Playwright setup](../probes/browser.mjs). Both builds gave the four results above in Chromium 153, Firefox 155 and WebKit 26.6. The first three cases predate the patches. The fourth runs the actual example from the Markdown. The new use of `data-value` is specific to the proposed patch.
- These checks leave [the device work](../decisions.md#to-try-on-a-device) open. In particular, test the refusal and the following success with VoiceOver. For the shared ring, try an invalid, focused field next to an invalid, unfocused one in a real Windows contrast theme.
