# Did it take: what the page says

## The answer

On a button, `aria-busy` sets a flag in the tree and changes nothing else. I found no evidence that any screen reader says it on a button, and no test of one. Refused, not known, cancelled and not loaded exist only as sentences the app writes.

## What I saw

[Probe](../../probes/recipe-did-it-take-words.mjs). **observed**: Playwright Chromium 153.0.8010.12 (engine's tree), Firefox 155.0 and WebKit 26.6 (`ariaSnapshot`, Playwright's reading of the DOM).

- **observed** Chromium: busy differs from rest only by `busy`. Firefox and WebKit read no difference. `disabled` does differ. "Saving…" changes the name; a `role="status"` beside it leaves the button alone.
- **observed** A busy button with its words in a `span` has **no name** in all three, because the kit hides the span.
- **observed** "No recipes yet" and "We could not load your recipes", words removed: the same box and markup, apart from a button against a link.
- **observed** Skeletons alone give no words, only a nameless article.
- **observed** Reduced motion: a working button and an abandoned one have the same markup, picture and tree.
- **observed** Emulated forced colours. Chromium: bare words show under the ring, and the ring turns into a closed circle, so the arc is lost. Firefox: **no ring is painted and no words**, an empty button. WebKit changed no colours. Words in a `span` stay hidden.

**The specifications**

- **read** [`aria-busy`](https://www.w3.org/TR/wai-aria-1.2/#aria-busy): assistive technology *may* wait, *may* ignore changes inside. Authors *must* set it on a widget left without required children ([1.3 draft](https://w3c.github.io/aria/#aria-busy): *may*). Nothing forbids it on a button.
- **read** [`aria-disabled`](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled): perceivable, not operable; authors *should* change the look. [`aria-describedby`](https://www.w3.org/TR/wai-aria-1.2/#aria-describedby) demands nothing.
- **read** WCAG [status messages](https://www.w3.org/TR/WCAG22/#status-messages), waiting ones included, *must* be determinable without focus. [Understanding](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) adds that a vanishing "busy" message may need a replacement.
- **reasoned** A button's changed name has no status role, so it does not meet this by itself.
- **read** HTML [`progress`](https://html.spec.whatwg.org/multipage/form-elements.html#the-progress-element) is never stopped or failed; [`output`](https://html.spec.whatwg.org/multipage/form-elements.html#the-output-element) is for a result.

**Support**

- **read** [Cohen, December 2025](https://gerardkcohen.me/writing/2025/aria-busy-not-your-friend.html), no buttons: NVDA 2025.3, TalkBack and iOS VoiceOver give no real support. Only macOS VoiceOver announced "busy", for changed content.
- **read** [NVDA 20871](https://github.com/nvaccess/nvda/issues/20871), September 2026, closed: a live region updated while busy was never announced.

**Public practice**

- **read** [GOV.UK button](https://design-system.service.gov.uk/components/button/): avoid disabled buttons unless research supports them. Solve double presses on the server too, and tell people what is happening; the script's guard is opt-in. The evidence is one anecdote. Its [script](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/button/button.mjs) ignores a second click for **1 second**.
- **read** Primer argues for a loading button that stays focusable: [`aria-disabled` and a polite live region](https://primer.style/product/components/button/accessibility/), not `disabled`. Its [loading pattern](https://primer.style/product/ui-patterns/loading/): under 1 second show nothing.

**Thresholds and skeletons**

- **read** [Nielsen's 0.1, 1, 10 seconds](https://www.nngroup.com/articles/response-times-3-important-limits/) cites Miller 1968 and Card 1991 and reports no experiment: a rule of thumb. Miller unread. tabularius waits 150 ms, practical-pig 200 ms.
- Skeletons: [Mejtoft 2018](https://doi.org/10.1145/3232078.3232086) and [Viget 2017](https://www.viget.com/articles/a-bone-to-pick-with-skeleton-screens) exist. I read neither. Search summaries say they disagree.

**The second near miss**

- **read** Confirmed. practical-pig's `post()` turns any failure, including an unreadable reply, into "the server did not answer". `undo()` then says "Nothing put back", and both moves say "Not moved". The page does not know that.

**Saying "not known"**

- [Verifone](https://docs.verifone.com/support-uk/p630/errors/did-the-payment-go-through): you are not sure it was taken; check the last transaction before retrying.
- [Mastercard Send](https://developer.mastercard.com/mastercard-send-person-to-person/documentation/response-error-codes/status/): do not resubmit; it may have succeeded.
- [Stripe](https://docs.stripe.com/error-low-level): treat a 500 as indeterminate; reconcile before trying anew.

## What surprised me

Forced colours breaks the kit's busy ring in two emulations.

## What I could not settle

- What any screen reader says for a busy or renamed focused button. NVDA, JAWS and VoiceOver on the probe page would settle it.
- Forced colours in installed Firefox and Windows.
- a11ysupport.io refused the fetch, and I did not search WebKit's tracker.

| State | Markup alone says | Words the person needs |
| --- | --- | --- |
| Waiting | a flag, or an unnamed amount | "Saving the note…" |
| Still waiting | the same | "Still saving. You can stop waiting." |
| Refused | nothing on the button | "Not saved: the title is taken." |
| Not known | nothing | "We do not know whether it was saved. Check before trying again." |
| Cancelled | nothing | "Stopped waiting. It may still be saved." |
| Nothing there | a box | "No recipes yet" |
| Not loaded | the same box | "We could not load your recipes" |
| Old | `time`, a date only | "These are Tuesday's; we could not refresh" |
