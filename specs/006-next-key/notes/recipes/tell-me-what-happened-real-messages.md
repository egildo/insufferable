# Real messages against the four homes

## The answer

The question sorts finished outcomes, if one also asks whether the screen afterwards looks as if the answer had been the opposite. It does not place instructions for a mode just begun, which are not news. For many refusals six seconds is plainly enough, although they are marked as alerts.

## What I saw

All *read*, not *observed*; *reasoned* is marked. practical-pig has 65 places that fill its toast, 45 of them danger with `role="alert"`; tabularius has 3 `toast(` calls ([count probe](../../probes/recipe-tell-me-what-happened-count.mjs), which counts `msg(`, `need(` and `found(`). Numbers are lines of `pick.html`. "Stays" means a message beside its subject.

| Messages (sites) | Still findable | Lost if missed | Our home | Today |
| --- | --- | --- | --- | --- |
| mode instructions: "move … click where it goes", distance, walking, box (4) | `?` panel (683) | newcomer: how to go on | none | plain |
| "x-ray is 3D only" and kin (7) | disabled tool, tooltip (767) | nothing | echo | danger |
| "select something first", "nothing visible is …", "no match", bad number and kin (23) | field, search words, `#state` | little; the old selection can pass for a result | echo | danger |
| "…writing…" (3) | `#state` | nothing | wait recipe | plain |
| "copied", "pinned", "settled", "views agree", "not saved yet" and kin (10) | drawing, `#last`, `#pins`, card, `#bcfkept`, inspector | nothing | echo | plain |
| "Not moved", "Nothing put back", "Not opened" and kin (7) | unchanged screen, not the reason | why | stays | danger |
| folder unlisted (926), "No registers" (433), chat given no IDS (2053) | nowhere | folder looks empty; pane says "No register lists it" (1935); chat answers without the file (*reasoned*) | stays | danger |
| "views could not be written", IFC unreadable, "3D failed", "3D did not load" (4) | nowhere | they trust stale or missing things | stays or interrupts | danger |
| "not drawn here", plan shows only part of a view or clash (3) | at most the chat | they take the plan for the whole view | echo or stays: **two** | mixed |
| "IFC changed on disk … drawn again" (1) | drawing is current; no log of outside changes | that it changed under them | echo, or history if asked tomorrow: **two** | plain |
| tabularius "Copied." | icon, clipboard | nothing | echo | 1.5 s |
| tabularius clipboard refused | nowhere | the text | stays | stays, Close |
| tabularius "The shadow changed" | nowhere | they trust an old listing | interrupts | stays, polite, Refresh |

Toasts leave after six seconds unless said otherwise. The callouts with `role="alert"` and `#bcfsaid` already stay beside their subject. `#chatlog` is a history. tabularius's `aria-live` presence box stays; its change box is not news but the answer to a tick.

**The near miss.** "…written into the IFC; the views agree" (1713) and "…written into the IFC, but the views could not be written: …" (1712). The fact: whether the other files now agree with the IFC. For a reference line, the same failure goes in a callout (1768). A second pair: "Not moved: reason" and "Nothing put back: reason". After the second, if refused for good, the Undo button now puts back an *earlier* change (1701).

**What one toast wipes** (*reasoned* from call order). "3D failed: reason" (2487) is replaced at once by "the 3D did not load" (2366). A failed write can be replaced by the plain "drawn again" toast, which repeats only the success (2476), if the redraw ends later. "copied" can replace any refusal or instruction. A wait's replacement hides nothing. tabularius stacks toasts, so none is wiped.

## What surprised me

- The danger flag follows "no", not loss.
- Six seconds is ample for 30 wrong-view and nothing-to-act-on refusals, against "refusals stay".
- "Interrupt" overshoots for the shadow notice: a reader is well served by a polite message that stays.

## What I could not settle

- Whether people miss these toasts: watch someone work.
- What a screen reader says for a new alert inside a status region: needs real screen readers.
- Whether redraw or view-writing ends first: run practical-pig on a real flat.
