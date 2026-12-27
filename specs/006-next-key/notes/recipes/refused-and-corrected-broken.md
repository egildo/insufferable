# Refused and corrected: broken

## The answer

The recipe is false in its own central case: an app that sends by `fetch` and calls `refuse(field, words)` after she has typed on pins the server's reason on a name the server never judged, and drops it from the name it did judge. Radio buttons that share a `fieldset` with a text field before them, or with a second group, are refused with no mark and no words. "Reorder the questions, rename the fields" and "serves every form in it" also fail.

## What I saw

[The probe](../../probes/recipe-refused-and-corrected-break.mjs) runs the script printed in the recipe. All observed: Playwright's Chromium 153, Firefox 155, WebKit 26.6, same result in the three. Keyboard for the typing and for Add. Server replies and inserted markup are simulated in the page.

**Breaks that worked**

| Change | What happens | Control that holds |
| --- | --- | --- |
| Server answers 600 ms late; she has changed "Orchard row 3" to "Orchard row 4" | Reason appears beside "row 4". Typing "row 3" again removes it | Nothing typed while waiting |
| A text field, "For whom", placed before the radio buttons in their `fieldset` | Not sent, no `aria-invalid`, no words | One group alone |
| Two radio groups in one `fieldset`, the second unanswered | The same silence | One group alone |
| The hint moved inside its `label` | The reason lands inside the label too; the field's name becomes "Crates From 1 to 8. Value must be…" | Hint after the label |
| One hint at the top, described by two fields | The reason is written under the shared hint, above its field | Hint after the label |
| Two rows share `name="tree"`; the server refused the second; she edits the first | The second's reason vanishes | Rows named apart |
| Server-refused field outside the `form`, tied by `form="f"` | The words never leave | Field inside |
| Server's form put in by a script after this one ran | The words never leave | Same markup in the HTML |

Why, by reading the script (reasoned):

- `refuse` reads the answer when it is called, not when it was sent. The third argument takes a form, and the recipe never tells the app to pass a copy of what it sent.
- `fieldOf` takes the fieldset's first `input`, whatever its type.
- `answerTo` joins every field of one name.
- `noteOf` puts the words after the last described element, wherever the author keeps it.
- Server reasons are looked for once, when the script runs, inside `form` tags.

**Smallest repairs** (reasoned, not run)

- Late reply: the app hands `refuse` the answer it sent, and the script stores that.
- `fieldOf`: `querySelector('input[type=radio]')`. For two groups, say "one group to a fieldset".
- The rest can be sentences under "What breaks it": hint outside the label and beside its field; names unique except radios; server markup present when the script runs.

**Breaks that did not work**

- The script included twice: one reason, and it leaves on repair.
- A long name and a long reason, right to left, at 320 px: one reason, no sideways scroll.

**Two links, read with `curl`**

- [ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#radio), read: `aria-invalid` is marked deprecated on `radio` and on `group`, and supported on `radiogroup`. The recipe is right.
- [Understanding Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html#user-agent-native-html-form-validation), read: the four faults are there. Two are hedged, "may not be permanent" and, for zoom, "Depending on the user agent". The recipe says flatly that the message "does not grow with zoom". Write "may not". The rest matches.

## What surprised me

The late reply needs no unusual author, only a slow server, and the recipe's table rests on exactly this: the reason holds "while the answer differs from the refused one". No probe of the specimen waits for a reply.

## What I could not settle

- What a screen reader says of the doubled name. Hearing it in VoiceOver or NVDA would settle it.
- Whether the repairs hold; none was run.
