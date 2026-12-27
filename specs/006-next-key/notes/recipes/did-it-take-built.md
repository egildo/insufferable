# A stranger builds “I pressed it. Did it take?”

From [the recipe](../../recipes/did-it-take.md) alone: [the page](./did-it-take-built.html), [its probe and imitation server](./did-it-take-built.mjs). Unopened: `src/`, `dev/`, the specimen, the recipe's probes, its linked pages.

## The answer

The printed code does what *What happens* says, in all three engines. But once a yes has arrived, a second equal batch sent from the unchanged form is silently dropped, while the other button with the same fields adds a duplicate. The server's “same contents” is not defined, and both readings go wrong.

## What I saw

All **observed** in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, unless a line says otherwise.

**Held:** empty field, presses while waiting, double click, typing Medlar, lost answer then press, the correction, 422, no batches, new key on reload, Enter without script. Control: a server that knows no key made two batches.

**Differed from the recipe, or from what a reader would expect**

- **A second equal batch is not added.** Add Quince 9, read “Added”, press again: two posts, one batch, “Added: Quince, 9 kg.” The fields are not cleared, which invites this. The recipe warns that a content key merges equal batches; its script does too. Without script the redirect brings a new key, so the two ways disagree (**reasoned**).
- **The other button after a yes adds again.** *Add it and print a label*, same fields: two batches. The button's name is part of what the script compares. *What breaks it* says a third submit button changes nothing.
- **Lost answer, then the label button, the button counts:** “Not added yet: Quince, 9 kg. This form has already added Quince, 9 kg.” One more press would add a duplicate.
- **The same, the button does not count:** “Added: Quince, 9 kg.” No label is printed, and nothing says so.
- **An empty list sent with a newline** reads “Bruno's batches, as of now.” over nothing. The script needs a truly empty body; the recipe does not say so.
- **An empty list, asked again and failing,** reads “These are from before.” with nothing below.
- **Back without script, WebKit:** two batches, with no `no-store` header. Chromium and Firefox made one, as the recipe says. In WebKit `goBack` was cancelled and the fields came back empty, so this may be the harness.

**Where I had to guess**

- **The list around the form.** Nothing says how a list of batches learns of an addition. With script mine stays stale, although one of the words says “Look in the list”.
- **One address, two answers for `/picked`.** The script wants bare rows; without script it must be a whole page. The script's `GET` sends no `Accept`, unlike its `POST`. I told them apart by `Sec-Fetch-Mode`.
- **The Stop button.** No markup, words, place or moment of appearing. “The button that sent” is in the specimen, which a builder of the recipe alone does not have. I took `event.submitter`, hid Stop except while waiting, and moved focus only if Stop held it.
- **Joining Stop to the ten seconds.** I used `AbortSignal.any`. In WebKit the time limit then failed to fire in two of three tries, leaving “Adding…”; `AbortSignal.timeout` alone fired (one try). The line is mine, not the recipe's.
- **Which key comes back with a no,** on the plain page after a 409: the old one or the new. I used the new.
- **Why is this grey.** Without a stylesheet the `aria-disabled` button looks exactly like a live one; with `dist/insufferable.css` it looks different. The recipe does not say what makes it look unavailable, or what later makes it available.
- **The kit.** *With the kit* does not say what to link or write. The page is plain.

**Two readings**, besides “the same contents”

- `key` in the reply is for the next batch after a yes, and for now after a 409. Only the code tells.

## What surprised me

One press with a dropped answer reached the server 2, 10 and 1 times (Chromium, Firefox, WebKit), matching the recipe's used-connection row. The key held.

## What I could not settle

- Whether installed Safari shows the timer failure or the Back result.
- Forced colours, the ring, screen readers: not tried.
