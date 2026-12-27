# The last sweep of phase 2

27 December 2026. Read as the author will: the front page, the decisions, the tasks, the elements, then the plans. The handovers were read for what they hold and the plans do not.

## Verdict

**The phase can be ruled on and built.** Two patches had to change. In both cases a fault showed only with every patch in, or in a case that a plan had named and nobody had tried. No decision changed. Six choices that the leads had left to the author stood only in plans and handovers; he now meets them in the decisions.

## What was run

- **The whole order of work**, on a fresh copy of `cda1976`: build, type check and tests after each wave. All pass, 109 tests at first and 114 at the end. Task 8.1 refuses two hunks, as it says.
- **The three riskiest patches together**, on another fresh copy: the table's membership, which changes what Select all takes; the last layer, which reaches every sheet; the pane's focus, which amends a ruling. With the two they stand on, they apply, build and pass 110 tests.
- **Eleven browser probes on the kit with every patch in**, which nobody had done. Nine held at once. One needed its expected name corrected, and one found the listbox below. After the repairs these two hold, and so do the answers' and the places' again; the other seven were not run a second time, since the two repairs touch only the listbox and the tabs. The hand edits that the tasks name were not made.
- **Links** and **the check for tasks that collide**, after the last edit: none broken, none that collide.

## Must

**1. Safari cut a chosen option for good.** The listbox's plan had refused `min-inline-size: 0` for this reason, and the field's plan gave it to every `select`. The two plans said that they agreed. *Where:* `values.patch`, [the listbox](../elements/values.md#listbox), [the field](../elements/answers.md#field). *Done:* the list takes the declaration back, both plans say why, and [a probe](../probes/sweep-listbox.mjs) holds it.

**2. The tabs could freeze the page.** The patch makes them watch `hidden`, and they wrote it on every panel at each pass. With a panel inside the strip that never ends, in the three engines. It was written down as a fear and left to the builder. *Where:* `places-ready.patch`. *Done:* the element writes `hidden` only when it changes. [The probe](../probes/sweep-tabs.mjs) shows both.

## Should

**3. Choices the author would not have met.** The ring on each radio button; a number in a heading drawn as a count; the space in the tree; the menu that closes before its item acts; the divider in a row; the fourth layer. *Done:* a row each, with its price, in [the choices that stand unless he objects](../decisions.md#choices-that-stand-unless-you-object).

**4. A conclusion stated too firmly.** That the shell prints about one window, and that opened lists push practical-pig's results away, was reasoned from its source. *Done:* the decision says so.

**5. The front page named too few rulings.** The first waves also wait on a control before it can act, on the letter test and on the current link. *Done.*

**6. Facts that stood only in handovers.** A held Enter in a grid, a tree before its script and in a form, a field described by a whole notice, the second grey under a yellow brand, places drawn as tabs in the demo, stale lines of the manual, and three repairs for the two tools. *Done:* in [the gaps](../elements/README.md#gaps-and-their-owners), each with an owner; the tasks name the sentences to add by hand.

**7. Pieces that disagreed.** The shared plan's order of work against the tasks; a trial called missing that had been made; a paragraph of the drawer under the tooltip; a question about focus left to a plan that had since answered it; a question's Arabic holding back work that does not need it. *Done.*

## Could

**8. Two recipes and a line of the map.** *Refused and corrected* now warns about `aria-invalid` on a `fieldset` of checkboxes, and about its words in a segmented control. *Whose value?* warns that its rule also moves a unit. The map allows `hidden` by hand on a panel that a script fills. *Done:* sentences only; the printed code is as it was.

**9. A stray probe**, linked from nowhere: `names-tmp.mjs`. *Done:* removed. Another probe covers it.

## Sound

- The corrections made after the leads mostly narrowed what was claimed. I found none that made a claim stronger.
- Breaking changes and amended rulings each have a decision with its price: the grid, Select all, the pane's focus, the grey in forced colours, the calendar.
- [Row 2 of the plan](../../../docs/next/README.md) and [its page](../../../docs/next/2-elements.md) are met: a disposition for every element and gap, sketches, the decisions that cross elements, and an order with what can go in parallel.

## Open

- **For the author:** the decisions, and an hour each with [Safari and VoiceOver](../decisions.md#to-try-on-a-device).
- **Between tasks 2.2 and 3.5**, Safari has the listbox's fault. Do not release in between.
- **The hand edits** in the tasks are untried until someone makes them.
- **`empty` and `breadcrumb`** use `overflow-wrap: anywhere`, never tried beside a long text.
- **Outside the study:** `node_modules/node_modules` is a link to its own folder, made on 27 December at 10:59, before this sweep. It looks like a slip of a script that linked the folder twice. It makes the values' probe fail in a copy that borrows the folder. It was left for the author to remove.
