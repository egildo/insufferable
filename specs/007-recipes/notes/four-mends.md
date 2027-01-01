# Four mends: how it went

1 January 2027. The recipes showed [four places where the kit left its own advice](./close-handover.md#where-the-kit-left-its-own-advice). Egildo had them mended before Phase 5. What was decided is in [the root's decisions](../../../decisions.md#where-the-kit-left-its-own-advice-four-mends).

| Where | Before | Now |
| --- | --- | --- |
| The menu's button | said nothing of a menu | `aria-haspopup="menu"`, written by the element |
| A conflict in a property row | an alert, **Take theirs** and **Keep mine** | a note, two radio buttons, “Yours” and “Theirs” |
| A value that is only read | `<output>` | `<dl class="property">` |
| The stack of avatars | `<ul class="avatars">` | with `role="list"` |

One fault came up on the way and was mended with the menu: an item that names its own menu in `commandfor` gave the menu its name, over the app's.

## What the checkers found

Opus built; five Sonnet agents checked in two rounds, 0.8 million tokens. The menu, the avatars and the read-only values stood, but for small things. The conflict did not, and was written twice.

- **“Yours” threw away what the person had typed** after the notice came. It now follows the field.
- **A keystroke counted as an answer.** News that came in the middle of a word was answered by its next letter. Typing is no longer an answer.
- **The warning's colour was kept by script,** and fell out of step after a reset, a reload and Back. Nothing keeps it now: the notice is there or it is not.
- **An app that writes each change at once could not be built from the page,** and the page said nothing of the unit, of a second change or of a reset. It does now.

**What it teaches.** A control that fills another has two owners of one value. Ask of it: what if the person goes back to the first? What if they were typing? What if the app writes?

## What stands

- **The check** is [`kit-four-mends.mjs`](../probes/kit-four-mends.mjs), in three engines. It fails on the kit as it was.
- **Old markup is drawn as before:** rows with an `output`, and an alert with two buttons, in 72 cases, to the pixel.
- **Eleven older checks** of the study pressed the two buttons, or expected a silent menu button. They say what holds now. What they failed on before and is not about these mends, they still fail on.
- **After “Theirs”, a change to the field becomes “Yours”,** and what “Yours” said before is gone. A third answer would be needed to keep it.
- **A menu's button that is then given other work** keeps the attribute. The page says so.
- **Not checked.** A screen reader, an installed Safari or Firefox, touch, and a real framework that uses a button again for something else.
