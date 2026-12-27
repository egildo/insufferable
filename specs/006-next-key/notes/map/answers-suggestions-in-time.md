# Suggestions that change under someone typing

**The answer.** The combobox keeps one field and one caret, but not one answer or a predictable next key. Any change to the datalist drops the active option, so Enter sends the half-typed text. Enter during composition can take an option.

Probes: [in time](../../probes/answers-suggestions-in-time.mjs), [values](../../probes/answers-suggestions-in-time-values.mjs), [chips](../../probes/answers-suggestions-in-time-chips.mjs). "All": Playwright's Chromium 153, Firefox 155, WebKit 26.6.

## What I saw

Failures that send or keep a wrong answer:

- **observed**, all: type "ch", Down, the app changes the datalist (appends, rewrites the same options, or sets one attribute), Enter. The active option is gone and the form sends "ch". With no change, Enter takes "Champion".
- **observed**, Chromium, composition driven by its debugging protocol: composing "mo" with an option active, Enter takes "Momo"; the composed text then lands after it, "Momoもも". **read**: the keydown handler never looks at `isComposing`, which [UI Events](https://w3c.github.io/uievents/#events-composition-key-events) requires on keys during composition. **observed**, synthetic only: Firefox and WebKit accept it too. **reasoned**: arrows and Escape are also taken from the input method.
- **observed**, Chromium and Firefox: "ch", Down, Enter, Tab sends `change` twice with one value. WebKit once. An app that adds a chip on `change` adds it twice; emptying the field there avoids it.
- **observed**, all: after a choice, Escape empties the field with `input` but no `change`, so a `change` listener keeps the old answer.
- **observed**, all: two options reading "Champion", valued "q-1" and "q-2", look identical; choosing writes the code into the field.

Waiting and late replies, with `filter="none"`:

- **observed**, all: with `empty` set, the list says "No matches" while the reply is still coming. Without `empty`, the list never opens when the reply arrives; only the next key shows it.
- **observed**, all: a list emptied by a reply, with no `empty`, stays open and blank.
- **observed**, all: a late answer to "c" replaces that to "ch"; a click held across a rewrite is lost. Only the app knows which text a reply answers. The least guard: `const asked = input.value; const found = await ask(asked); if (asked === input.value) fill(found)`.

Strict list, using `setCustomValidity`:

- **observed**, all: checked on `input`, it blocks unlisted, edited and case-different values. Checked on `change` only, a refused value emptied by Escape stays invalid.

Several values:

- **observed**, all: a chip's remove button written as the kit writes it, with no `type`, does nothing inside a form: no command, no removal. With `type="button"` it works. **read**: [HTML](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) returns early there.
- **observed**: after a removal, [dev/chips.html](../../../../dev/chips.html) focuses the next chip, else the previous, else body; [dev/demo.html](../../../../dev/demo.html) always body.

Arrival, removal, clearing, accents:

- **observed**, all: typing before the module, then continuing mid-word, keeps one field, the caret and one submitted value.
- **observed**, all: removing or unwrapping the element restores `list` but leaves `role=combobox`, `aria-controls` naming a removed list, and `autocomplete=off`.
- **observed**: in a dialog, Escape on the combobox closes the list, then empties, then closes the dialog, in all. Bare `type=search`: Chromium and Firefox empty then close; WebKit closes at once, keeping the text.
- **observed**: on `type=search`, Chromium and WebKit draw a clear button that Tab does not reach; Firefox draws none.
- **observed**: the element finds "Pèsca" from "pesca" or a decomposed accent. It misses "Straße" from "strasse", "Diyarbakır" from "diyarbakir", "Søt" from "sot".
- **observed**, bare datalist, WebKit only: "pe" takes nothing, "Pè" takes "Pèsca", "cotogna" takes "Mela cotogna".

## What surprised me

- No engine kept the active option. Escape did not close the dialog over a filled combobox.
- WebKit's bare datalist fares better with a late reply: the first Enter does nothing, the second sends "ch".

## What I could not settle

- What a real input method reports on Enter, above all in Safari; needs a Japanese keyboard.
- The bare datalist's popup in Chromium and Firefox: headless keys do not drive it. WebKit's "pè" takes nothing, unexplained.
- What a screen reader says; whether the leftover `autocomplete=off` suppresses native suggestions.
- Engine movement on an editable combobox. **read**: the [Open UI explainer](https://open-ui.org/components/combobox.explainer/) (August 2026) proposes `appearance: base`; Chromium has an [intent to prototype](https://groups.google.com/a/chromium.org/g/blink-dev/c/lRZgUn9evQo), October 2025. **unknown**: later movement; two searches showed none.
