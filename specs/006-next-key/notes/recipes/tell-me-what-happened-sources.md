# Tell me what happened: what the sources say

## The answer

No source gives a role a duration: WCAG ties time to whether the words or action can be had elsewhere, ARIA ties a role to announcement. The nearest bridge is `alert`: ARIA says not to require closing it, the Authoring Practices not to let it vanish. What screen readers do with an alert inside a status region, or with a burst, is unknown.

## What I saw

All **read** unless marked. N normative, I informative; *must* rows are N.

| Step | Source and force | What it says, and does not |
| --- | --- | --- |
| Time limit | [2.2.1](https://www.w3.org/TR/WCAG22/#timing-adjustable), *must* (A) | Turn off, adjust tenfold, or warn and extend. Says nothing of pointer or focus |
| Toast | [Understanding](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html#intent), I, *example* | A five-second new-mail toast sets no limit: the Inbox shows the mail. With no other means to the information or function, each message must meet 2.2.1. A toast button is covered by "function" (**reasoned**) |
| Alert | [APG](https://www.w3.org/WAI/ARIA/apg/patterns/alert/#about), I | Avoid vanishing alerts; leave focus alone; frequent ones hinder; those present at load are not announced. Names [2.2.3](https://www.w3.org/TR/WCAG22/#no-timing) and [2.2.4](https://www.w3.org/TR/WCAG22/#interruptions), both AAA. No exception for a copy kept elsewhere |
| Status message | [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html#intent), *must* (AA) | Results, waiting, progress, errors, without change of context. A result list is not one; its count is |
| Changed or removed | [changed](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html#modification-of-status-text), [removed](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html#removal-of-status-text), I | Mark the whole string, not the number. A removal can be news |
| Whole sentence | [`status`](https://www.w3.org/TR/wai-aria-1.2/#status), N; [ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22), I | Implied polite and atomic. ARIA22 advises `aria-atomic="true"` anyway: some environments ignore the default |
| Roles | [`alert`](https://www.w3.org/TR/wai-aria-1.2/#alert), [`log`](https://www.w3.org/TR/wai-aria-1.2/#log), [`note`](https://www.w3.org/TR/wai-aria-1.2/#note), N | `alert`: assertive, atomic, *should not* require closing. `log`: polite, added at the end, old may go. `note`: ancillary, no live behaviour. Nothing asks it of an unwatched history |
| Dropping | [`aria-live`](https://www.w3.org/TR/wai-aria-1.2/#aria-live), [`aria-atomic`](https://www.w3.org/TR/wai-aria-1.2/#aria-atomic), [`aria-relevant`](https://www.w3.org/TR/wai-aria-1.2/#aria-relevant), N, *may* | Assertive may clear the queue; atomic changes may be combined; removals are ignored by default |
| Empty first | [draft](https://w3c.github.io/aria/#aria-live) | *Should* render the region empty early; `alert` excepted. Not in 1.2 |
| Alert in status | ARIA, [Core-AAM](https://w3c.github.io/core-aam/#mapping_events), [Lauke](https://patrickhlauke.github.io/aria/tests/live-regions/) | **unknown**: no rule found, no nesting test. Nor whether a role's default atomic counts |
| Hidden, then shown | [Lauke, April 2024](https://patrickhlauke.github.io/aria/tests/live-regions/results.html) | Filled region un-hidden: only `alert` announced with NVDA 2024.1, JAWS 2024 (Chrome, Edge), macOS VoiceOver; all with iOS VoiceOver. [Core-AAM](https://w3c.github.io/core-aam/#mapping_events_visibility) fires an event for a subtree shown *inside* a region. Not tested: a hidden **empty** region shown, then filled |

**Burst.** Nobody has published a test with live regions, as far as I looked (web, NVDA tracker, Lauke; a11ysupport.io would not load as text). The nearest is [NVDA issue 21354](https://github.com/nvaccess/nvda/issues/21354), open, filed 23 December 2026, one reporter, NVDA 2026.3.3 and Chrome 159: of ten `ariaNotify()` calls sent at once, usually two were spoken, and the last was lost at 0 to 5 ms spacing but arrived at 20 ms.

**Design systems.** None cites research.

| System | Ruling and reason | Only Undo? Failure? |
| --- | --- | --- |
| [GitHub Primer](https://primer.style/accessibility/toasts/) | Not recommended: time, reading order, keyboard, magnification, memory | No, no |
| [GOV.UK](https://design-system.service.gov.uk/components/notification-banner/#reacting-to-something-the-user-has-done) | I found no toast. A success banner stays until the next page | No argument |
| Carbon (disagrees) | A toast [with an action persists](https://carbondesignsystem.com/components/notification/usage/#actionable); others may leave, and [should then be reachable elsewhere](https://carbondesignsystem.com/components/notification/usage/#toast). [No timer for critical messages](https://carbondesignsystem.com/patterns/notification-pattern/#accessibility) | Persisting Undo not excluded; error toasts listed |
| [Shopify Polaris](https://github.com/Shopify/polaris-react/blob/main/polaris.shopify.com/content/components/deprecated/toast.mdx) (disagrees) | Action only if available elsewhere, since a toast is hard to reach; at least 10 s with one | Only Undo: no. Failure: discouraged, allowed for non-critical ones "relevant in the moment", such as lost connection |

**The map's claims.** Now **read**: content available elsewhere sets no time limit. Still **reasoned**: pausing under pointer or focus is none of the offered ways, and a second toast may re-read the whole region.

## What surprised me

- No requirement stops a toast that repeats a record from leaving.
- GOV.UK's success banner takes `role="alert"` and focus. The APG says alerts should leave focus alone.

## What I could not settle

- Alert inside status: an empty `role="status"` box, append a `role="alert"` child, then a second. Listen in NVDA, JAWS and VoiceOver for double or repeated speech.
- Hidden empty region, shown and then filled: add that case to Lauke's page, with a delay of zero and of 150 ms.
- Burst: ten messages at 0 to 1500 ms spacing, speech logged.
