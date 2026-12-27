# All or one part, built by a stranger

## The answer

The folds, the table and the paper rules can be built from the recipe alone, and they did what it says, with one exception: in Playwright's Chromium a reload did not open the part named in the address. The panel cannot be built from the recipe alone: it gives the script and never the markup the script works on.

The page is [all-or-one-part-built.html](./all-or-one-part-built.html), an article with a form inside the Spanish fold, a quiz and a second section in tabs. The probe is [all-or-one-part-built.mjs](./all-or-one-part-built.mjs). It fails on the reload.

## What I saw

Observed means by the probe, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

### Where what happened differed

- **Observed.** After a reload, Chromium left every fold closed, including Spain, named in the address. The recipe says it opens. The recipe's own HTML block did the same, as printed and padded to scroll. Firefox and WebKit opened it.

### Where I had to guess

- **The tab markup.** The recipe names no element and shows no tabs, panels or attributes. Its one pointer leads into the kit's source. I took `insufferable-tabs` from the head of `probes/browser.mjs`, which a builder would not have, and took `role="tab"`, `role="tabpanel"` and `aria-controls` from the selectors in the script. It worked.
- **`hidden` on the panels.** I wrote it on the two panels not in front. Observed: with it, a slow script leaves only the first panel showing, against "every panel shows", and no script would leave the others out of reach. Without it, the element hid them itself, and with the script blocked all three showed and the link reached the third. The recipe's claims hold only for the second markup, and it does not say which to write.
- **`--select`.** "An app that cancels `--select`" uses a name the recipe never introduces. I could not tell what it is or how to cancel it.
- **The stylesheet and the quiz.** Neither is shown. No kit stylesheet and `class="answers"` on a `details` both worked.

### Where two readings were possible

- **"The smallest page."** Is "When it must be a panel" part of the recipe or an exception to it? I included it.
- **"`3rem` failed when the title wrapped."** The recipe's titles are one word and do not wrap at 320 px. The failure was seen with a longer title that is not given.

### What held

Observed in all three unless said.

- The link opens Spain only, the title stays in view, and the next Tab reaches the field in the passage. Arriving with `#spain` does the same.
- Closed and followed again, it opens again. Portugal stays open beside it. After Back, Spain is still open.
- Print media shows the three methods, not the quiz answer, and all three panels.
- With the `id` on the `details` or on the `summary`, nothing opens.
- At 320 px, with no margin the title is off the top. `3rem` holds a one-line title and fails a two-line one. `8rem` held up to three lines.
- The panel's lines reach the third tab, again on a second press, and again after a reload. A broken address does no harm. `replaceState` keeping the fragment brings the linked panel back.

## What surprised me

"The proof" says the recipe's claims were seen in three engines. **Reasoned:** Chromium seems to restore the scroll position on reload and so never goes to the fragment, which is what opens a fold. The recipe allows for this with panels and not with folds. So a reader in Chromium who reloads gets a closed Spain under an address that names it, until she follows the link again.

## What I could not settle

- **Installed Chrome.** Only Playwright's Chromium and its own reload were run. Following the link and pressing the reload button in Chrome would settle it.
- **Not tried:** Find, a PDF, the look of the arrows on paper, the distances, folds sharing a `name`, `hashchange` as the failing version of the panel script, and `blocking="render"`.
- **Read.** MDN's versions and GOV.UK's cautions on tabs are as the recipe puts them.
