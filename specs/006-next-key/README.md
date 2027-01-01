# What the next key means, looked into

> This is the study, kept as it was. The recipes to copy from are in [docs/recipes](../../docs/recipes/README.md).

A study of what people come to do with a tool made from this kit, and of how little HTML would serve them. It asks two things of every element: what may I do next, and what have I committed myself to? All at `cda1976`, version 0.5.5. Three phases are done. The first wrote [the map](./map.md) of 184 things a person says, and nineteen [recipes](./recipes/README.md). The second read [every element](./elements/README.md) against them and wrote the plans. The third built them, from 28 to 31 December, in [a common ground and eight waves](./tasks.md); [the last handover](./notes/wave-8-handover.md) says what was left. Then [whole tasks were tried on the finished kit](./notes/phase-4-evidence.md), and what broke was mended. None of it is released, and the FigCraft library is not synced.

**In ten minutes**, read this page. **In half an hour**, read [the decisions](./decisions.md). **In an afternoon**, open [the recipes](./recipes/README.md) at a sentence you recognise. Start with [All of these, and only these](./recipes/all-of-these.md), [Keep this beside me](./recipes/keep-this-beside-me.md) and [I pressed it. Did it take?](./recipes/did-it-take.md).

## What was learned

**There is nothing to add.** No task asked for a new element. The kit fails at its edges: when the window narrows, a list is refreshed, a filter stands over the table, or a form surrounds the button.

**But most of it wants a repair.** Of 42 element names, 34 have a change to code or a sheet, six want better words and examples, and two stay as they are, with a correction to their documents. The changes are written out as patches.

**A few faults are shared, and are cured once.** An arrow pressed with Alt is taken from the browser by five elements. `hidden` leaves 27 of 37 kinds of thing on the page. In forced colours, where the system replaces a page's colours with its own, every control looks focused. A command button with no `type` is dead inside a form. [The shared rules](./elements/README.md#rules-several-plans-share) are written once.

**Much of the work is prose.** A person copies the example, and ours carry buttons that are dead in a form, a “disabled” link that works, and an Undo that leaves with its message. The plans end with a test that reads what is copied.

**The place matters more than the ring.** The commonest harm is a focus that falls to nothing because what held it was hidden, disabled or removed. Whoever takes the place away should name the next one. For a pane that is the kit; for a record, the app.

**Some native answers are wrong answers.** A number field can send 1,5 as 15. The test's Chromium did in every language, and WebKit did in English. Your Italian Chrome reads it rightly. Everywhere we looked, 2.000 became 2. In Firefox and WebKit, a list of several loses the set to one arrow.

**What HTML cannot say, a sentence must.** Not known, out of date, set aside by the filter: no drawing tells these apart, and a few words do.

## What was ruled

[The decisions](./decisions.md) held fifteen questions, and [all were ruled](../../decisions.md#the-next-key-fifteen-rulings) on 27 December, as recommended. [Two more, about the theme](./decisions.md#two-about-the-theme), were ruled on the 28th. Two of the fifteen decide most of the rest.

1. **[Can the arrows reach a command that is not available?](./decisions.md#can-the-arrows-reach-what-is-not-available)** Yes, if the page writes `aria-disabled`; it then refuses and can say why. `disabled` is still passed over. Tabs, menu and toolbar turn on this.
2. **[May a lost state show as a dash, or a system grey?](./decisions.md#may-a-state-that-loses-its-colour-be-shown-with-a-dash-or-a-system-grey)** Yes to both: a dashed ring for a refused field, and the system's grey for one unavailable button. The second is the first exception to the token rules.

Three small ones, and [the choices that stand unless you object](./decisions.md#choices-that-stand-unless-you-object), are still yours to change.

Of the essay's five ideas, two are amended ([no control before it can act](./decisions.md#may-a-control-show-before-it-can-act), and panels as passages), one is declined, [the calendar that begins as a date field](./decisions.md#should-the-calendar-begin-as-a-date-field), and two are to be adopted, [the letter test and the two sentences of guidance](./decisions.md#three-small-ones-from-the-essay-and-the-map).

## How phase 3 was built

All of it is built. What follows is how it was to be done, and was; [the last handover](./notes/wave-8-handover.md) says what was left, and [Phase 4's evidence](./notes/phase-4-evidence.md) what was found since.

Read [the review after the rulings](./reviews/5-before-phase-3.md) alongside this handoff. It tests the joined patches, adds four cases to repeat and makes the case for keeping the theme work first. A second round has answered it, on 28 December: the four faults are repaired in the patches and the recipe, a few more of the same kind were found and repaired, and [the theme contract](./theme.md) is written, with its patch. [What the last reader found](./reviews/6-second-round.md).

[The order of work](./tasks.md) lists the tasks in waves. Each names its plan, files, patch, related rulings and what may run beside it.

1. Read [the three small questions](./decisions.md#three-small-ones-from-the-essay-and-the-map) and [the choices that stand unless you object](./decisions.md#choices-that-stand-unless-you-object). The rest is ruled.
2. The integrator lays the common ground: the shared key rule, the manual's corrections, the frame of our pages, and the colours an app ends with.
3. Build the two pilots, the slider and the table. See how much a worker had to guess, and size the rest by that.
4. Go wave by wave. No two tasks of a wave hold one file, or the two ends of one dependency. Run the build, the type check and the tests after each, and the plan's own probe.

With every ruling as recommended, the patches go in in that order and the kit's tests pass after each wave (observed on a fresh copy, without the edits that must be made by hand, and without the browser probes). The Phase 2 assessment was that the repairs could start independently, since they add little to the tokens. The [review of the yellow theme](./reviews/5-before-phase-3.md#why-i-would-keep-theming-first) explains why existing tokens matter to that decision.

## What nobody knows

No one has listened to a screen reader. That bears on whether a refusal should interrupt, on how a chosen row is read, and on whether a bulletless list is still a list in Safari. The engines were the test's own, not installed browsers: Safari's Back, its undo, its printing and its date field are open. No real Windows contrast theme was seen, so the dash and the grey are untried where they matter. No finger touched a screen, no input method composed a word, and nobody was watched working. A few things are reasoned and not tried; each plan names its own. Some figures of the records and waiting families were taken on [a shared copy](./notes/elements/a-shared-copy.md) and should be seen again when built.

An hour with your own Safari, and another with VoiceOver, would settle more than more probes. [What to try on a device](./decisions.md#to-try-on-a-device).

## The rest of the folder

[How the work is organised](./orchestration.md) governs both phases. `elements/` holds the plans and their patches, `sketches/` shows before and after, `reviews/` says what each reader found, `notes/` what was tried and read, and `probes/` repeats it: `node probes/<name>.mjs`. The recipes' probes state what happens now, so `FAILS` means that the kit, a recipe or a browser has changed since. The ones whose first line says “about the kit before phase 3”, and most that no recipe names, describe the kit as the study found it: they hold in a checkout of `ebcb8c5`, built. In those named `break`, `limit` marks a break that still works.
