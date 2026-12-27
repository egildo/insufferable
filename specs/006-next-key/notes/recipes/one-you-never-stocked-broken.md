# I may type one you have never stocked: trying to break it

## The answer

It breaks. The weightiest assumption is that her word is safe in whatever holds it. The recipe says to begin with a `textarea` and let the script put chips where it was, and the printed script throws the `textarea` away without reading it. A late script, or a page that comes back with the words in it, loses every one.

The single free field held.

## What I saw

All **observed** with [the probe](../../probes/recipe-one-you-never-stocked-break.mjs), which runs the code printed in the recipe, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said. Late arrival was made by adding the script after typing.

### Breaks that worked

| The change | What happened |
| --- | --- |
| The chips script arrives after she has typed two lines | Both are gone. The combobox in its place is empty |
| The server sends the page back with the words in the `textarea`: a refusal, or editing an existing batch | Gone at load. “Add the batch” then sends one empty `variety` |
| Two chips, Add, then Back | No words. The plain `textarea` page brings both back |
| Strict list on an edit form with a reset button: a wrong word, Undo, Save | The value is “Monti” again, but the refusal stands. Nothing is sent |
| Strict list: a grower kept in the list but marked `disabled` | Typed in full it is accepted in Chromium and WebKit. Firefox refuses it |
| The field made `type="search"`, in a dialog, Escape twice | Chromium and Firefox: the word is emptied and the dialog stays open, despite the listener. WebKit: as printed |

The first three are one fault and the serious one. On an edit page it loses saved data: the server's rule (drop the blanks) reads an empty batch. The [manual](../../../../manual.md) pattern is not at fault; the swap is the recipe's.

The strict list's reset fault has the shape of its own `pageshow` line: the value changed without `input`. A `reset` listener that judges after the event would cover it, and `!option.disabled` the disabled grower (**reasoned**, not run).

**A repair, tried.** Swap only when the `textarea` is empty and does not hold the focus. The late and sent-back cases then keep the words, in all three engines, at the price of no chips on an edit page. It does not mend Back (see the probe's last line). Making chips from the lines before the swap would serve the edit page (**reasoned**).

### Breaks that did not work

- Escape while the late list waits: the answer does not reopen it, and Enter sends her word.
- Deleting back to an empty field: no list is left.
- A much longer name, Enter in mid-search: sent whole.
- A refused search, then Down and Enter: her word is sent.

### Two links

| Said | Found (**read**) |
| --- | --- |
| WebKit corrected the order in April 2026 and withdrew it in June | Holds. [317127](https://bugs.webkit.org/show_bug.cgi?id=317127) landed on 15 June, turning off what [311717](https://bugs.webkit.org/show_bug.cgi?id=311717) turned on in April |
| “an October report” has 229 and `isComposing` false, and “the same report” says guarding `keydown` alone was not enough | Partly. [324380](https://bugs.webkit.org/show_bug.cgi?id=324380) is a **September** report, about Add to Dock web apps. Both details are from an **October comment** on it, passing on what one user of Messenger saw in Safari and the web app, and calling itself not proof. The recipe should say “an October comment” |

## What surprised me

The recipe says of the element that word and caret survive a late script. That is true of the element, and its own chips script, a few sections above, does the opposite. The [specimen](../../recipes/one-you-never-stocked.html) cannot show it: its script is inline and classic, so it is never late there.

## What I could not settle

- Back in installed browsers: a page restored whole from the back-forward cache would keep the chips. Playwright rebuilt the page.
- Installed browsers, screen readers and a real input method: not tried.
