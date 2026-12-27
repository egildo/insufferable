# What the next key means, looked into

A study of what people come to do with a tool made from this kit, and of how little HTML would serve them. It asks two things of every element: what may I do next, and what have I committed myself to? It was read and run at `cda1976`, version 0.5.5. The first phase is done: [the map](./map.md) of 184 things a person says, and nineteen [recipes](./recipes/README.md). Nothing in the kit has been changed.

**In ten minutes**, read this page and [the questions for you](./map.md#for-the-author). **In an afternoon**, open [the recipes](./recipes/README.md) at a sentence you recognise. Begin with [All of these, and only these](./recipes/all-of-these.md), [Keep this beside me](./recipes/keep-this-beside-me.md) and [I pressed it. Did it take?](./recipes/did-it-take.md), and press the keys in the specimens beside them.

## What it changes

**There is nothing to add.** No task asked for a new element. The kit fails at its edges: when the window narrows, a list is refreshed, a filter stands over the table, or a form surrounds the button.

**Much of the work is prose.** A person copies the example, and ours carry buttons that are dead in a form, a “disabled” link that works, and an Undo that leaves with its message. An example is as much a part of the kit as its code.

**The place matters more than the ring.** The commonest harm is a focus that falls to nothing because what held it was hidden, disabled or removed. Whoever takes the place away should name the next one. For a pane or a menu that is the kit; for a record it is the app.

**Some native answers are wrong answers.** A number field can send 1,5 as 15. The test's Chromium did in every language, and WebKit did in English. Your Chrome, in Italian, reads it rightly. Everywhere we looked, 2.000 became 2. In Firefox and WebKit, a list of several loses the set to one arrow.

**What HTML cannot say, a sentence must.** Not known, out of date, set aside by the filter: no drawing tells these apart, and a few words do.

## What waits for you

The full list, with both sides, is [on the map](./map.md#for-the-author). These decide the most.

1. **May the pane you are typing in stay open when the window narrows?** Yes. It covers part of the document until one Escape. This amends your ruling of 30 October.
2. **Can the arrows reach a command that is unavailable?** Yes, if the page writes `aria-disabled`; it then refuses and says why. `disabled` is still passed over.
3. **Does the refusal of your own press interrupt?** Yes. Two recipes still differ, and will follow your answer.
4. **What does Select all take?** One box in each row that is not hidden. A filter that narrows the choice also disables the boxes it hides.
5. **Does Escape empty the combobox?** No. It closes the list.
6. **Which is the oldest browser we support?** Name one. Several repairs depend on it.

Smaller ones: no Undo and no failure in a toast; folds open on paper; the link draws the current page; long code wraps.

## What the second phase takes up

[The findings by element](./map/elements.md) carry their evidence. It need not wait for you: a plan takes the recommended answer and says so. I would follow the map's order, which begins with what already stands in your tools.

- **Shell, toolbar and menu** name the next place: the pane that holds the focus, the stop under a spent button, a menu that closes before its item acts.
- **Splitter**: Wider and Narrower beside it, because WCAG asks for a way without dragging.
- **Combobox**: a refreshed list must not turn a chosen word into a half-typed one. It also takes keys meant for Japanese, and covers the button after Enter.
- **Forced colours**: one rule for the ring everywhere, then a sketch for each state.
- **Table**: which box speaks for the row, a count that stays true after Back and a reset, and a date that takes over the sorting of the name above it.
- **Tabs, link, disclosure, properties**: little each.

The **examples** of button, chips, dialog, field, pagination and toast can go beside any of these. They cost least and are copied most. Before all of it, plan what several elements share: `type="button"`, modified keys, and a command already cancelled.

## What nobody knows

No one has listened to a screen reader. That bears most on the third question, and on whether the lasting reason under a field is needed by those who listen. The engines were the test's own, not installed browsers: Safari's Back, its undo and its date field are open. No real Windows contrast theme was seen, no finger touched a screen, and nobody was watched working.

An hour with your own Safari, and another with VoiceOver, would settle more than a further round of probes. [What to try](./map.md#waiting-for-a-person-and-a-device).

## The rest of the folder

[How the work is organised](./orchestration.md) governs both phases. `reviews/` says what each reader found and what was done, `notes/` what was tried and read, and `probes/` repeats it: `node probes/<name>.mjs`. Those of the recipes state what happens now, so `FAILS` means that the kit, a recipe or a browser has changed since. In those named `break`, `limit` marks a break that still works.
