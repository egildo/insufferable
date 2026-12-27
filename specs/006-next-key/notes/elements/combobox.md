# Combobox: what each key commits her to

**The answer.** Yes, with two conditions. All eight points were faults and are repaired, and no word sent before is held back, except by the Enter that point 1 swallows. But Tabularius sees one change (Enter while its record loads), and the Escape part needs one more line for search fields.

**The patch**, against `src/`, in three layers:

| File | What it does | Lines added / removed |
| --- | --- | --- |
| [`combobox-keys.patch`](./combobox-keys.patch) | points 1–4 and 6–8 | module 36/4, `keys.ts` 2/1, tests 1/1 |
| [`combobox-keys-escape.patch`](./combobox-keys-escape.patch) | point 5, can be left out | module 5/8, `keys.ts` 5/9, tests 3/4 |
| [`combobox-keys-autoopen.patch`](./combobox-keys-autoopen.patch) | the measurement only | module 13/1 |

Tests in `test/keys.test.ts` to change: “Enter chooses the active option, and is the form's when there is none” (core), and “Escape closes the list, then empties the field” with the `hasText` fixture (Escape part). Patched, 25 of 25 pass and each layer type-checks.

## What I saw

**Observed** in [`element-combobox-keys.mjs`](../../probes/element-combobox-keys.mjs), Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6.

- Each of the eight points fails on the shipped file and holds patched. Without the Escape part, every other case reads as it does with it.
- Every case that must stay as it was reads the same.
- **Points 1 and 8 collide, mildly.** A reply that removes everything now closes the list. The patch must remember past the closing that the reached option went, or the next Enter sends the form. The price: one Enter does nothing, with nothing on screen.
- Points 3 and 7 break neither printed script, with the capturing listener or without. Without the Escape part, the late list still needs the listener, or Escape empties the word.
- **Point 5 alone opened the list.** On a filtered `type="search"` field, Chromium and Firefox empty it on the untouched Escape and send `input`, and the element opened every option. The Escape patch now stops an empty search field from opening a shut list.
- **Composition** was driven for real (debugging protocol) in Chromium only. Firefox and WebKit had made-up keys.

**Tabularius's shape** (a copy of `runFind` and the `change` listener), patched:

| She does | Shipped | Patched |
| --- | --- | --- |
| Down, Enter; Tab; one Escape | | unchanged |
| Enter with nothing reached | list stays | list closes |
| Enter while “Reading the record…” | results then appear | **results do not appear until she types** |
| Two Escapes, Chromium and Firefox | field emptied | unchanged: the browser empties it |
| Two Escapes, WebKit, pane lying over the page | field emptied, pane stays | word kept, pane closes |

**Read**, [Authoring Practices, keyboard interaction](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/#keyboardinteraction) (guidance, not a requirement):

- **Down**: expected, moves into the list. Up is marked optional.
- **Enter**: accepts a selected suggestion. It says nothing about Enter with none selected.
- **Escape**: dismisses a visible list. Clearing the field once it is hidden is optional.
- **Alt+Down, Alt+Up**: both optional.
- It also says to leave the platform's text-editing keys alone, which supports point 6.

## The list that opens by itself

13 lines added, 1 changed. It stays shut after Escape, Enter, Tab, Alt+Up, a choice, leaving the field, a disabled field, and with nothing typed (**observed**, three engines).

It opens where it should not when the reply comes after:

- the app made the field read-only;
- a script sent the form and the focus stayed;
- a script reset the form, or cleared the value;
- she erased her word;
- a later refresh of the same data, however long after.

A reply after an empty one also opens it, rightly.

## What surprised me

- The late-list script's made-up `input` counts as typing, so a second answer to the same question still drops the reached option. Point 1 does not help a script that sends it. As shipped.
- In Firefox a reply holding only a disabled line did not open the list. Cause unchecked; the other brief's ground.

## What I could not settle

- What installed Safari, or any real input method in Firefox, reports on the committing Enter, and whether the browser then sends the form.
- Shift with an arrow is still taken by the element. The brief did not ask.
- Whether Tabularius minds the Enter while loading. Nothing is sent either way.
