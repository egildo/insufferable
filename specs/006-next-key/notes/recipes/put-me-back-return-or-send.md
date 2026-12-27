# Put me back: return, send on, or leave alone

## The three guards by the three persons

Delete is confirmed, the dialog closes, the row goes 600 ms later. **observed** in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright with [the probe](../../probes/recipe-put-me-back-return-or-send.mjs).

| Guard | Waits | Types in Search | Clicked empty page, scrolled away |
| --- | --- | --- | --- |
| Always move | neighbour | **letters stolen** | **moved**, page jumps 1,860 px |
| If focus is on the body, asked after | neighbour; **abandoned** if the row is only hidden | left alone | **moved**, same jump |
| If focus was inside the row, asked before | neighbour | left alone | left alone |

## The near miss

In one *Add a batch* dialog, someone adding five batches should be back on the button and someone adding one in order to open it should be on the new row, and what decides is where their next act is, which the app may know from the task and the page cannot.

Counterexamples: "send on whenever something was made" costs 61 Shift+Tab presses back, every batch, with 30 rows (**observed**). "Return whenever the button survives" fails when the pantry is full: the `aria-disabled` button survives, with nothing to return for.

## The answer

First: is the focus, just before the change, inside what is going or becoming unavailable? If not, leave it. If so, return them, and send on only when the result is plainly their next subject and the answer is not late (**reasoned**). The [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/#keyboardinteraction) advise the same default: return, unless re-opening is very unlikely or the next step follows from the result (**read**).

## What I saw

**Four endings** (**observed**, three engines).

| Ending | Focus | New row in view | Tabs back to Add | Tabs to new row |
| --- | --- | --- | --- | --- |
| Button (platform alone) | button | no | 0 | 61 |
| New row | its link | yes | 61 | 0 |
| Heading | heading | no | 1 | 62 |
| Full, `disabled` | body | no | unavailable | 61; once not reached in WebKit |
| Full, `aria-disabled` | button | no | 0 | 61 |

Opening the new row is then one Enter. A dialog opened from a popover menu ends on the body, platform alone, because the menu closed when the dialog opened.

**A late refusal** (**observed**). The row comes back; the focus stays on the neighbour unless the app moves it. "Go back only if the focus is where I put it" steals nothing. I would still not go back (**reasoned**): it is a second unasked move, and a key already on its way lands on another button.

**A message that leaves** (**observed**). `dev/toast.html` as it stands loses the focus on Dismiss, and with the focus on Undo when the pointer leaves. On my own page, when the focus is inside:

| Rule | Cause stays | Cause was the deleted row's button |
| --- | --- | --- |
| Nothing written | body | body |
| Back to the cause | cause | body on Dismiss and time-out; Undo restores it and returns |
| Else the neighbouring row | cause | neighbour |
| Time-out waits while the focus is inside | message stays | message stays |

Combine the last two: a time-out that moves the focus acts on someone who did nothing (**reasoned**).

**When the body is told** (**observed**).

| The focused thing | At once, microtask, next frame | After that frame | `blur`, `focusout` |
| --- | --- | --- | --- |
| Parent `hidden` or `display: none`; `disabled` | still the element | body | all three |
| `fieldset disabled` | body in Chromium, element elsewhere | body | all three |
| Removed | body | body | Chromium only |

So a guard asked straight afterwards can be trusted only for removal, and `focusout` misses removal in Firefox and WebKit.

## In use (**read**; losses **reasoned**)

| Place | Promise and guard | Still lost |
| --- | --- | --- |
| practical-pig `app/pick.html:957`, menu `toggle` | Return to the row, if on body or in the menu | Row redrawn: `li.focus()` does nothing |
| `pick.html:2022`, chat ends | Return to composer, if on body | Pulls back someone who clicked empty page |
| `pick.html:1719`, `#undo.disabled` | No guard | Last undo by key drops to body |
| `pick.html:2425`, `#clashrun.disabled` | No guard | Run drops to body |
| `pick.html:1984`, `#chatnew.disabled` | No guard | I see no path with the focus on it |
| tabularius `src/inspect/app.js:1881`, `refresh` | To Refresh **before**, if inside `#stale` or `.danger` | Focus in other redrawn content |
| `app.js:1559-1561`, `drawPane` | Stay in pane; inside before **and** body after | Pulls back a click on empty page; fails if content is hidden, not removed |
| `app.js:750`, toast Close | Return to copy button | Button redrawn meanwhile |

## What surprised me

- All three engines keep `activeElement` on a just-disabled button until a frame has passed.
- "Inside, asked before" has holes. By mouse only, WebKit has the focus on the body when the late answer comes, so nobody is moved. And someone who leaves the focus on Delete and scrolls away counts as waiting; `focus()` would pull the page back (**reasoned**; `preventScroll` is the likely remedy).

## What I could not settle

- What a screen reader says when the focus falls to the body: run VoiceOver and NVDA.
- Installed Safari, and where Tab starts after a fall in real browsers.
