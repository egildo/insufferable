# Waiting and failing

## The answer

HTML's progress has a known amount done, or an unknown one. HTML has no element or attribute for stale, offline, timed out, refused, cancelled or answered too late. The kit adds a look to the waiting states and leaves the rest to words, which the app has to write and take off again.

## What I saw

Probe: [`telling-wait-and-fail.mjs`](../../probes/telling-wait-and-fail.mjs). "All three" means Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright.

| Moment | HTML gives | The kit gives |
| --- | --- | --- |
| Pending | `progress` without `value`; `aria-busy` | spinner, busy button, skeleton |
| Partly done | `progress` with `value` | progress bar; nothing for "three saved, two refused" |
| Stale | `time` and a sentence | nothing of its own |
| Offline | `navigator.onLine`, script only | nothing |
| Timed out | `AbortSignal.timeout`, script only | nothing |
| Refused | a new page, or the response status in script | callout, status: words and a mark |
| Cancelled | `AbortController`, script only | nothing |
| Retried | a link or a form sent again | the button or link in `empty` |
| Answered late | nothing | nothing |

The table is **reasoned**.

- **Read.** `progress` is [determinate or indeterminate](https://html.spec.whatwg.org/multipage/form-elements.html#the-progress-element), never stopped or failed; [`meter` is not for progress](https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element). With [`aria-busy`](https://www.w3.org/TR/wai-aria-1.2/#aria-busy), assistive technology *may* wait. [`onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) is unreliable. WCAG wants the [waiting state available without focus](https://www.w3.org/TR/WCAG22/#status-messages).
- **Observed, all three. The bare form** sent two requests for two clicks. After a 500, Back restored the text. In Firefox and WebKit the old page stood while the answer was held.
- **Observed. A dropped connection with no script** differs by engine. Chromium showed its error page, and Back restored the text. Firefox did so for offline and timeout. Otherwise Firefox and WebKit kept the page.
- **Observed, all three. The busy button.** With `aria-busy`, with or without `aria-disabled`, an app that does not check submits three times: first press, Space, Enter in the field. One that returns early while busy submits once. `disabled` also sends one, but focus falls to `body` and stays there after re-enabling.
- **Observed, Chromium's tree.** The busy button keeps the name "Save".
- **Observed, the counter case.** An immediate success left no waiting attribute behind.
- **Observed, Chromium's tree. Unknown is not zero:** the indeterminate bar has no value; the bar at zero has value 0; the full one 100.
- **Observed, all three. With reduced motion, the indeterminate progress bar still sweeps.** The spinner and busy ring stand still. A still ring looks the same whether work goes on or has stopped.
- **Observed. The skeleton.** With a failure written in and `aria-busy` forgotten, Chromium keeps the words but still marks the article busy. The app must remove the attribute by hand. Its `aria-labelledby` can point at a heading that is not there.
- **Observed. Script never arrives:** a page of skeletons shows no words. Chromium holds a busy, nameless article.
- **Observed, all three. Three empty places** differ only in words. Without script a `<button>` does nothing and an `<a class="button" href>` works.
- **Observed, all three. The late answer.** Without abort, the field says B and the list shows A. With `AbortController` the list shows B. While B is pending, A's list stands under B's question, unmarked.
- **Observed, all three. After cancel or timeout** the request had already left the page. Retrying may do the thing twice (**reasoned**: depends on the server).
- **Observed. WebKit reports a timeout as `AbortError`**; only `signal.reason.name` says `TimeoutError`. Chromium and Firefox say `TimeoutError` in both places.
- **Observed. Old figures.** `time` and a sentence say it. `aria-describedby` on the table gives Chromium the sentence as its description. The `time` node shows no date there, so write it in the words.

## What surprised me

- [`progress.md`](../../../../src/components/progress.md) says the light stands still with reduced motion. It does not. **Reasoned** cause: in [`progress.css`](../../../../src/components/progress.css), `progress:not(.spinner):indeterminate` outranks the media query's `progress:indeterminate`.
- The bare form is no safer against a double send.
- No kit element tells "still working" from "stopped" without motion or words.

## What I could not settle

- What the tab spinner and stop button show, and whether Chromium keeps the old page readable while held.
- Back restoring text in installed browsers, with their back-forward cache.
- What screen readers say for `aria-busy` and for a nameless busy article.
- A real tunnel. Offline and aborts only imitate it.
