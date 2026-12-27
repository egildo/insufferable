# Did it take: what the press sends

## The answer

One press becomes several posts when the connection closes before the answer's headers: the engines then send it again, unasked, and no script is told. A cancelled press still does its work once the request has left. A key the server recognises stops the second save, but does not settle every case.

## What I saw

"Observed" is [the wire probe](../../probes/recipe-did-it-take-wire.mjs): Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright, plain HTTP/1.1 on one machine. The server saved, then closed the connection without answering.

| Arrivals for one press | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| POST, connection used before | 2 | 10 | 1 |
| POST, fresh connection | 1 | 10 | 1 |
| GET, used or fresh | 2 or 1 | 10 | 4 |
| Status and headers sent, then closed | 1 | 1 | 1 |

- **Observed.** Form and `fetch` gave the same counts. So did a reset instead of a polite close, and a save one second before the close. Every arrival was saved again. The answered control arrived once.
- **Observed.** A 408 (request timeout) on a used connection was sent twice by Chromium only.
- **Read, Chromium.** It resends [only on a reused connection with no response headers](https://github.com/chromium/chromium/blob/main/net/http/http_network_transaction.cc) (`ShouldResendRequest`), whatever the method. "Reused" [includes an idle connection never used](https://github.com/chromium/chromium/blob/main/net/http/http_basic_state.cc), so a connection opened ahead should qualify.
- **Read, Firefox.** [`Restart`](https://github.com/mozilla-firefox/firefox/blob/main/netwerk/protocol/http/nsHttpTransaction.cpp) stops at `network.http.request.max-attempts`, [which is 10](https://github.com/mozilla-firefox/firefox/blob/main/modules/libpref/init/all.js).
- **Unknown, WebKit.** Its networking is Apple's closed CFNetwork.
- **Read, [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2).** A client *SHOULD NOT* automatically retry a non-idempotent request unless it knows the request is safe to repeat, or never applied. The guessing clients are only described ("a riskier approach"), with no requirement word. A client *SHOULD NOT* retry a failed retry; Firefox did, nine times.
- **Read, [Fetch](https://fetch.spec.whatwg.org/#concept-http-network-fetch).** I found no rule for resending on a reused connection.

**Cancel** (observed). `AbortController`, `AbortSignal.timeout` and a scripted stop of a plain form (not the button), at 500 ms: the server saw the connection close, saved anyway, and a second try saved twice. An abort in the same instant as the `fetch` still arrived in Chromium, not in Firefox; WebKit varied.

**The key** (observed). One save through every resend and retry, as hidden field or `Idempotency-Key` header. But:

- A repeat that arrives mid-save gets either a held answer or a 409. After a silent resend, someone who pressed once reads the 409.
- A corrected note under the same key was never saved. A replaying server says "saved"; a comparing one answers 422, so the loss shows.
- Save, Back, correct, save: Chromium and Firefox sent the **old key**. WebKit fetched a new one. `Cache-Control: no-store` on the form page cured it.

**The draft.** [`Idempotency-Key`](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) is still an Internet-Draft (version 09, November 2026), not an RFC. A server [*SHOULD* answer 409 mid-work and 422 for different content](https://www.ietf.org/archive/id/draft-ietf-httpapi-idempotency-key-header-09.txt); comparing contents is only *MAY*.

**Reload** (observed). After a post answered with a page, reload posted again; after a 303 redirect it did not. [HTML resends the body](https://html.spec.whatwg.org/multipage/browsing-the-web.html); [MDN expects a possible confirmation](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections).

## What surprised me

- The walk's claim holds, and fresh connections do not save Firefox. Its log shows nine restarts, not why they were allowed.
- WebKit, which never resent a POST, resent a GET four times. A GET that writes is unsafe there.

## What I could not settle

- Installed browsers, HTTP/2 and 3, proxies, a real tunnel.
- A connection opened ahead: Playwright's Chromium ignored `preconnect` ([follow-up](../../probes/recipe-did-it-take-wire-ahead.mjs)).
- A key when the server dies between saving and recording it. **Reasoned:** both must be one transaction.

For installed browsers:

1. In `probes`, run `SERVE=1 node recipe-did-it-take-wire.mjs`.
2. Open the printed address, press Save once.
3. Read "arrivals" in the terminal.

## The table

| What happened | The page can know | The server knows | Again without a key | With one |
| --- | --- | --- | --- | --- |
| Answered | the outcome | the outcome | repeats the work | safe |
| Closed before headers | only failure, after silent resends | every arrival | unsafe | safe, same content |
| Aborted or stopped | that it gave up | perhaps a closed connection | unsafe | safe, same content |
| Corrected, old key | "saved" or 422 | first content only | not applicable | correction not saved |
| Reload after a page | the browser may ask | a second post | unsafe | safe |
