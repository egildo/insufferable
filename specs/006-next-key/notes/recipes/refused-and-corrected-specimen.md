# Refused and corrected: the specimen

This note describes the first draft of the page. The lead has since corrected the page and rewritten the run; [the recipe](../../recipes/refused-and-corrected.md) says what holds now.

## The answer

One script serves every kind on the page: text, number, email, dates, select, plain radio buttons and checkbox. Radio buttons need their group treated as one question (one message, every button marked and described), and the two pairs need two `data-` attributes in the markup. It does not take back a server's message, and it is 46 lines, not thirty.

[The page](../../recipes/refused-and-corrected.html), [the run](../../probes/recipe-refused-and-corrected-specimen.mjs), [the date trial](../../probes/recipe-refused-and-corrected-date.mjs).

## What I saw

Observed: Chromium 153, Firefox 155, WebKit 26.6 under Playwright, unless named.

**The refusal**
- observed: nine questions, nine messages, unique ids, focus on Name, the hint still described first.
- observed: the radio group fires three `invalid` events, one per button, and gets one message.
- observed: at the refusal's `focus` event the message is already in the description.
- observed, Chromium tree: the first radio button is described by the message and reads invalid. The fieldset does not.

**Repair**
- observed: every kind clears message, mark and reference together. Arrow Down does it for the radio buttons; typing `c` for the select.
- observed: repairing the first email or the first date clears the second's message, and the form goes.
- observed: wrong again after a repair, the reason returns while typing, with no second Add.
- observed: a field never refused, left wrong, turns red (`:user-invalid`) with no words until Add.
- observed: without the one line that clears on `input`, both pairs keep stale words and marks. The form still sends.

**Only the first email typed**
- observed: the empty second field is called empty. Nothing complains before Add.
- observed, unguarded variant (no `f.value &&`): the person reads "The two addresses differ." on a field they never touched. Nothing shows before Add here either.

**Reset**
- observed: no script message, mark or reference stays, and the next refusal repeats the first.

**The server's form**
- observed: the first edit changes nothing. The server's message and `aria-invalid` stay, although the value is new.
- observed: emptied, then Add: two messages at once, the server's and the browser's.
- observed: typed again: the script removes its own message and also the server's `aria-invalid`. The server's words stay, described, with no red edge. Clear does not restore the mark.

**The rest**
- observed: script off, empties are refused and a filled form is sent, also with both pairs disagreeing. The server must check the pairs.
- observed: two copies share no id and no message; the copy's hint needed its own id.
- observed: at 320 px, left to right and right to left, no sideways scroll, each message under its question.
- observed, screenshot: the message looks exactly like the hint (both `<small>`, same colour). Under Crates they read as two hints. The kit has no look for a reason.

**Past forty lines** (thirty before): one message for a radio group; `data-same` and `data-from` instead of names in the script; `min` written only on change, so a date can be retyped; listening on `document`, so two forms share it; keeping each removed message, so the reason returns; rechecking the pairs after reset.

## What surprised me

- observed, Chromium: writing `min` again, even unchanged, on each `input` empties a date being typed. Firefox does not.
- observed, Firefox: an empty required number field says "Please enter a number", not that it is empty.
- The script assumes that radio buttons sit in a `fieldset` (it throws otherwise), and that the last id in `aria-describedby` is the hint beside the field.
- Against the brief: "after the label" would put the message between a `label for` and its field. The script uses the field there (not tried).

## What I could not settle

- What VoiceOver and NVDA announce, the bubble and the radio group included.
- Typing a date in WebKit: keys left it empty even without the script, so the probe filled it. Installed Safari would settle it.
- Restored or autofilled values that fire no `input`. Not tried.
- A required group of checkboxes ("at least one") is not on the page. HTML has no such constraint.
