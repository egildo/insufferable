# Telling

What a tool owes a person at a moment they did not choose: a word they do not understand, a question that halts them, news that arrives while they are doing something else, a wait, a failure, a screen that is not the one the designer had. The last group turns to the author of the page, who has to supply the words, the direction and the marks.

The rows are grouped by the question that decides them. Element names come after the question, and several elements turn out to be good at a job smaller than the one their specimen suggests.

**How to read the rows.** The words in italics, the dispositions, the browsers and the author's tools are explained once, on [the map](../map.md#how-to-read-a-row). Nothing here says what a screen reader speaks.

My own trials are in [one probe file](../probes/telling-lead.mjs), and the repairs in [another](../probes/map-repairs.mjs). The notes behind the rows: [beside the work](../notes/map/telling-beside-the-work.md), [stop and ask](../notes/map/telling-stop-and-ask.md), [heard and kept](../notes/map/telling-heard-and-kept.md), [wait and fail](../notes/map/telling-wait-and-fail.md), [other conditions](../notes/map/telling-other-conditions.md) with its [measures](../notes/map/telling-other-conditions-measures.md), [the maker's tools](../notes/map/telling-makers-tools.md).

## What comes first

These lose work, shut out a way of operating, or tell the person something false. Everything else in this file is less urgent.

| Failure | What goes wrong | Where |
| --- | --- | --- |
| Loses work | The toast that offers Undo is removed while the focus is on Undo | [News](#what-do-i-lose-if-i-never-see-this) |
| Loses work | A second press of a waiting button sends the save again, whatever ARIA it carries | [Waiting](#is-it-still-going-and-what-can-i-do-if-it-is-not) |
| Loses the place | A dialog opened from a menu leaves the focus on nothing when it closes. A popover opened from a menu does not stay open at all | [Return](#where-am-i-when-it-is-over) |
| Shuts out | In forced colours the keyboard focus cannot be seen, in Firefox at all, in Chromium barely; nor can the option that Enter would choose in a combobox | [Conditions](#does-the-meaning-survive-the-way-i-work) |
| Shuts out | At 320 by 256 a long dialog title covers everything the dialog says | [Conditions](#does-the-meaning-survive-the-way-i-work) |
| Misstates | A tab added before the others gives a panel another tab's name | [Conditions](#does-the-meaning-survive-the-way-i-work) |
| Misstates | In forced colours, and in a shadow root in Firefox, a pressed toggle looks unpressed | [Conditions](#does-the-meaning-survive-the-way-i-work) |
| Misstates | The answer to the last question stands under the present one, unmarked | [Waiting](#is-it-still-going-and-what-can-i-do-if-it-is-not) |

## Can I go on without these words?

An explanation can be essential or it can be a kindness, and the author of the page is the only one who knows which. If the person cannot answer without it, it belongs on the page, in view. Everything that hides it costs somebody something: a key, a tap, the letters they had half typed, or the whole explanation when the script did not come. The kit's rule that a tooltip never holds what a person needs is right, and it should reach further. Essential words do not go in a closed disclosure or a popover either.

After that, the question is how long the words must stay. A disclosure stays open when the finger goes back to the field. A popover closes. A tooltip has gone, or never came.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “How many kilos may I still put in?” | *Specimen*: the notebook's weight field | A sentence beside the field, named by `aria-describedby`. The only placement read by keyboard, by tap and without script with no key pressed and nothing lost | [Field](../../../src/components/field.md) leaves the sentence to the page, and its document does not show one. The app writes it and keeps it true | Native; an example |
| “What do you mean by a batch? Let me finish typing first.” | *Hypothetical* | `details` after the field. It is still open when the person returns. Do not point the field's description into a closed one: a paragraph inside gave Chromium an empty description, and the `details` itself only its summary | [Disclosure](../../../src/components/disclosure.md) | Compose |
| “What was that word again?” A glance, then gone | *Hypothetical* | A `popover` opened by a button. It closes at a click or a tap in the field, and stays open for a person who returns by key, until Escape: right for a definition, wrong for instructions to follow. Without the kit it needs [one rule](../recipes/explain-while-i-type.md#the-page), or it opens in the middle of the window | [Popover](../../../src/components/popover.md), no script | Compose |
| “Which button is this?” | *In use*: a dozen such hints in practical-pig | The button's own name. A tooltip repeats it for a pointer or the keyboard; a tap showed it only in Firefox | [Tooltip](../../../src/components/tooltip.md). Three faults, below | Repair |
| “Let me see this one while I go on filtering the list.” | *In use*: the inspectors of tabularius and practical-pig, both panes beside the work | An `aside` beside the list, or under it when narrow. At 1200 and 390 px the list could still be clicked and typed in. It has no closed state of its own | [Shell](../../../src/components/shell.md) panes, [properties](../../../src/components/properties.md). [Drawer](../../../src/components/drawer.md) by `show()` works at 1200 px and covers the records at 390 | Compose |

**The near miss.** An inspector and a drawer can be drawn alike. The fact that separates them is whether the person needs the list *while* reading the panel. If they do, nothing may lie over it, and a panel in the flow is the lesser and better answer. If they look, change something and leave, a modal drawer is honest: it takes the page away and gives it back.

**The tooltip's three faults.** In Firefox and WebKit, where the kit's own script stands in for the platform, the hint vanishes when the pointer moves onto it; WCAG asks that the pointer be able to [reach what hovering revealed](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus). In Firefox a tap shows it, though the document says a touch is ignored. And in all three engines one Escape closes both the hint and the dialog under it.

I looked for the cause of the last one, and there are two. In Firefox and WebKit the kit makes the hint a *manual* popover, which the platform does not count as a layer. One word cures it: `hint` for `manual`. In an altered copy the dialog then stayed open, and the next Escape closed it. A browser that does not know the word falls back to `manual`, which is today's behaviour, so nothing is lost. In Chromium the same thing happens with the platform's own `interestfor` and no kit script on the page. That half is the browser's.

**What would change my mind.** An app whose field needs two paragraphs of essential explanation. I would first ask whether the question can be made simpler.

**Read next:** [Explain this while I keep typing](../recipes/explain-while-i-type.md), and for the inspector [Keep this beside me, then put it away](../recipes/keep-this-beside-me.md).

## Can it be taken back?

The scouts disagreed here, usefully. One would stop the person only before something uncommon and irreversible, and otherwise act and offer undo. The other found that the kit's one example of undo sits in a message that disappears. Both are right, and together they give the rule. **Undo may replace a question only if the way back outlasts the message that announces it.** An Undo that lives for six seconds in a corner is a confirmation asked too late, in a place the person may not be able to reach. In the kit's example it is three presses of Tab away.

So the deciding fact is not how serious the action feels. It is whether the app will still hold the removed thing when the person notices. The price is the app's: it keeps the batch, says for how long, and can put it back. If it cannot, or if the person wants the thing truly gone, ask first.

WCAG [accepts either way](https://www.w3.org/TR/WCAG22/#error-prevention-legal-financial-data) for data a person controls: reversible, or checked, or confirmed. The preference for undo rests on advice from Apple, Nielsen Norman and Raskin (read). None of the passages cites a study. The nearest evidence points the other way: in [a trial with 4,028 clinicians](https://pmc.ncbi.nlm.nih.gov/articles/PMC3638184/) a question before an order cut the wrong ones by 16%, and typing the patient's details again by 40% (read). So where the act starts something outside the page at once, ask, even if it can be reversed.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Take this batch off the list. Oh, not that one.” | *In use*: practical-pig undoes the last change from a record its server keeps. *Specimen*: Undo in [the toast page](../../../dev/toast.html), which has no handler; Done in the ledger, which has no undo | Remove it, and leave a way back in a place with an address: a line where the row was, or a list of removed batches with one Restore form each. The scout's list still posted Restore after a reload with scripts off. The server must hold the batch | Nothing to add. The app owns the removed things and the time they are kept | App, with a recipe |
| “Delete the notebook, for all of us.” | *Requested*: the kit's `alertdialog` | A modal `dialog` with `role="alertdialog"`, whose title names the thing and whose button names the act. Say nothing about focus and it lands on Cancel, the first button. A second or a held Enter then cancels: that is the safe outcome, and `autofocus` on Delete destroys it | [Dialog](../../../src/components/dialog.md), native, no script | Compose |
| “I leant on the key.” | *Specimen*: a held Enter on Done removed three orders in [the ledger](../notes/walks/ledger.md) | A way back for each removal, since there may be three. One slot of undo restores the last | The app | App |
| “I typed a paragraph and pressed Escape.” | *Requested*: `dialog.md` says the app may cancel `cancel` | Let it close and **keep the words**. Reopened, the dialog still holds them. This needs no question and no code, as long as the app does not reset the form on `close`. Leaving the page still loses them, unless the browser's storage holds the draft | Native, but for the [combobox, which empties itself](./answers.md#would-a-word-the-list-has-never-heard-be-an-answer) on the way out. The app decides when a draft is finished | Native |
| “Do not let me lose this by accident.” Closing really would lose it | *In use*: practical-pig asks with the browser's `confirm` before it opens a file over unsaved changes | `closedby="none"`, with a visible Close that sends `request-close`. Refusing `cancel` alone does not hold: the browser grants [a limited allowance](../recipes/let-me-have-it-back.md#when-closing-itself-must-ask) of refusals, and then Escape closes the dialog | `dialog.md` does not know the limit, and its header button sends `close`, which asks nobody | Repair the document |
| “Take me through it a step at a time.” | *Requested*: the manual describes a wizard and declines to build one | One long page, if the steps fit. It is the only one of the three that shows an error in step one beside the rest. Three pages if Back must work. A dialog whose body swaps has no Back, and Enter in its first field presses the first submit button, which was Save | Kept refused. The manual's sentence should name the price of the dialog | App |

**The near miss.** “Discard this draft?” resembles “Delete the notebook?” and wants the opposite treatment. The draft can simply be kept. Most questions about unsaved work are asked because the tool was about to destroy something it could have held.

The standard's limit on refusing Escape is [deliberate](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers) (read): a page must not be able to trap someone. Do not work around it.

**What would change my mind.** An app that cannot hold a removed thing, for reasons of law or cost. Then it asks, every time, and accepts that people will learn to answer without reading.

**Read next:** [Take it away, and let me have it back](../recipes/let-me-have-it-back.md).

## Where am I when it is over?

The platform remembers which control had the focus when a dialog opened, and returns there. It is good service, and it covers one case: the control is still there, still visible, and really had the focus. When the memory is stale the focus falls to the page body, and a person working from the keyboard is nowhere.

There are three ways to be nowhere: the control has gone, it is hidden, or it never had the focus. The second surprises people. The button that asked may be on the screen, in plain sight, and the focus is lost all the same, because what the dialog remembers is the menu item, which was hidden when the menu closed.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “I deleted the row I was standing on.” | *Specimen*: the ledger, chips, the prefixed app | The app names the next place before it removes the old one: the next row, or the list. Left alone, focus reads as the body. Tab then goes on to the next row, in WebKit too by key, if the row went when the dialog closed, and to the top of the list if it went before | The worked table does this by itself for its own rows. Elsewhere, the app | App, with a recipe |
| “I chose Delete in a menu, thought better of it, and pressed Escape.” | *Requested*: the plan's “action into a dialog” | The menu closes **before** its item acts. The dialog then remembers the menu's button and returns there, in all three engines, by Enter, Space and click, and inside another dialog too. An item that sends the person elsewhere still does | [Menu](../../../src/components/menu.md) closes after the item has acted. So a dialog remembers an item that is about to vanish, and a popover opened by an item is closed with the menu | Repair, in the menu: it closes first. The app writes nothing |
| “I clicked the button, then pressed Escape.” | *Specimen*: the notebook | Chromium and Firefox return. In WebKit a click does not focus a button, so there is nothing to return to | The same line in the app repairs it | App |
| “The message I was in went away.” | *Specimen*: after Dismiss the focus is on the body. *In use*: tabularius's toast gives the focus back to the button that caused it | Do not put a control a person needs in something that leaves by itself | See the next group | App |
| “Close this one. Not that one too.” | *Specimen*: dialogs, menus and popovers in layers | The platform closes one layer for each Escape, and returns the focus into the layer below. The hint is the exception, above | Native but for the tooltip | Native |

**The near miss.** After saving a new batch the notebook takes the person to the Pantry tab, whatever opened the dialog. That is a decision about the work: go and see the result. It also hides the gap. Take the study's handler away and fill the pantry, and the focus falls to the body in all three engines, because **Add fruit** has been disabled. Returning a person and sending them on are two different promises. An app should know which one it makes.

What someone hears when the focus falls to the body is unknown.

**Read next:** [Put me back where I was](../recipes/put-me-back.md). The same fall happens to [a disabled button](./working.md#did-it-take-and-am-i-still-on-the-button), [a closed pane](./working.md#what-is-left-when-the-place-goes) and [a calendar's day](./answers.md#do-i-hold-the-date-or-am-i-looking-for-it).

## What do I lose if I never see this?

Assume the person was looking elsewhere. If nothing is lost, the news may pass. If they will need it for the next step, it stays, beside the thing it is about. If they are about to act on something that is no longer true, it interrupts. If they may ask tomorrow, somebody keeps it. Four answers, four homes, and the kit has a drawing for each of them. What it lacks is this question.

Politeness is a second, separate choice. `status` and `alert` settle when a message is spoken. Neither says how long it stays, and it is easy to choose *alert* when one means *do not lose this*. The Authoring Practices [advise against](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) alerts that disappear by themselves (read). The kit's example gives a failed save twelve seconds.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “Did it save?” | *In use*: the short messages of tabularius and practical-pig. *Specimen*: the settings walk, where a plain save says nothing | The change itself, visible, plus a short sentence in a `role="status"` that was already on the page. On a page that reloads, the server writes it, in the title as well | [Toast](../../../src/components/toast.md), or a line of text. The app writes the words and clears them | Compose |
| “It says it could not save. What do I do?” | *In use*: practical-pig puts its refusals in a toast that leaves after six seconds. *Specimen*: “Fail to save” on the toast page | A message that stays until the trouble is over, beside what failed, with the way to try again. A toast is the wrong home | [Callout](../../../src/components/callout.md), `role="alert"`, danger. The toast page should stop showing a failure as a toast | Repair the example. Report it to practical-pig |
| “Someone changed the amount while I was quoting it.” | *Specimen*: the conflict in the studio benchmark | A callout in the row with their value and two labelled buttons. The field shows the person's own, which may change while the notice stands. After an exchange it names what was replaced: **Take theirs** replaced it, and native undo did not bring it back | Callout and properties. The app owns both versions | Compose. The loss itself is [in working](./working.md#who-can-take-it-back) |
| “Tell me, though I have a dialog open.” | *Requested*: `toast.md` | A region inside the dialog. Outside it nothing can be clicked or focused. Making the region a popover changes only the picture: shown again after the dialog, it is drawn bright above the shade, and it is still dead | As `toast.md` says. The always-open popover, not considered in October, fails too | Compose, as documented |
| “Twelve files, one after the other.” | *Hypothetical* | One sentence that changes: “9 of 12 saved”. I found no documented rate at which messages are spoken, and ARIA lets some be dropped | The app | App |
| “What went on this morning?” | *Requested*: [the log](../../../src/components/log.md) | An ordered list with times. It survives paper and a missing script. Not live, and not a pile of old toasts | Log draws it. The app keeps it | Compose |
| “Let me read the old line while new ones arrive.” | *In use*: practical-pig's conversation follows its end unless the person has scrolled up | A plain scrolling box holds the reader's place when lines come below. Following the end takes three lines of script, or `column-reverse` and none. `role="log"` goes on the box: on the `ol` it wiped out the list in Chromium | `log.md` leaves this to the app. One use is not evidence for an element | App; a paragraph in `log.md`, from that example. One tool is not evidence for an element |

**The toast itself.** The document promises that the time-out stops while the pointer *or* the focus is on it. The page's script breaks the promise. With the focus on Undo, move the pointer away and the toast goes within four seconds, and the focus falls to the body. I ran this again and got the same in all three engines; with the focus alone and no pointer it stays. There is a second fault in the same lines: one timer overwrites another, so a toast can vanish under the pointer. Apps will copy this script, so the fault travels further than the page.

I would repair it by taking away its burden rather than by improving the timer. A toast repeats what is recorded elsewhere, and carries nothing that is needed. Then its time-out threatens nobody. Tabularius reached the same place from the other side: its toast leaves by itself only when it holds nothing to do. WCAG's [timing rule](https://www.w3.org/TR/WCAG22/#timing-adjustable) offers turning a limit off, adjusting it or extending it, and pausing under the pointer is none of the three (reasoned). Its [explanation](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html#intent) lets a message leave when its words can be found elsewhere (read).

**The near miss.** “Quince paste saved” and “Quince paste removed” have the same length, the same corner and the same manners. After the first the person has everything. After the second they may need something back, and the sentence should say where it is.

**Read next:** [Tell me what happened, for as long as it matters](../recipes/tell-me-what-happened.md).

## Is it still going, and what can I do if it is not?

HTML can say that a task is going on, and how much of it is done. There its vocabulary ends. Stale, offline, refused, timed out, cancelled, answered too late: none has an element or an attribute. This is not a gap for the kit to fill with drawings. Each is a sentence that only the app can write, because only the app knows what it asked and whether asking twice does harm.

What the kit owes is narrower. Its waiting states should not go on claiming that work continues after it has stopped. At present every one of them does until the app takes an attribute off.

| A person says | Evidence | The least that serves, and its limit | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “I pressed Save. Did it take?” And they press again | *Specimen*: the settings walk, three presses, three posts. *In use*: practical-pig returns early while it is busy, as it should, and disables its Run button, which drops the focus | The app returns early while it waits. `aria-busy` stops nothing, and nor does `aria-disabled`. `disabled` does stop it, and drops the focus on the body. Without script the server must recognise the second request | [Button](../../../src/components/button.md) draws the ring and keeps its name and width. Its document says, under Keyboard, that the app must ignore the press; the paragraph on Busy leaves that out, and that is the one a person copies from | Repair the document |
| “How long will this take?” | *Requested* | `progress` with a value if the amount is known, without one if not. Unknown is not zero: Chromium gives the first no value and the second 0 | [Progress](../../../src/components/progress.md) | Native. The amount done is [with the answers](./answers.md#is-this-a-question-at-all) |
| “Has it stopped?” | *Hypothetical* | Words. With less motion a still ring looks the same working or stuck, and no element distinguishes them | [Spinner](../../../src/components/spinner.md) says to put words beside it. Make that a condition of using it | App |
| “I changed the question. This is the old answer.” | *In use*: tabularius drops an answer that lands after a newer question, in two places | The app cancels the earlier request. Until the new answer comes it marks the old one, or takes it away. The reader pays for a blank, the app for a mark | Nothing, rightly. The combobox has the same case, in the family of answers | App, with a recipe |
| “These figures are from ten o'clock.” | *In use*: tabularius says “This page still shows what was read before”, with Refresh beside it | A sentence with a `time`, tied to the table by `aria-describedby`. Write the date in the words | Nothing needed | Native |
| “I went into a tunnel.” | *Specimen*: a dropped connection in the settings walk | Say what is not known: “We could not tell whether this was saved.” The request had already left, so trying again may do the thing twice. For one press on a connection already in use that dropped, the server received two posts from Chromium and ten from Firefox; WebKit sent one, and so did Chromium on a fresh connection | The app words it, and the server recognises a repeat | App, with a recipe |
| “Stop it.” | *In use*: practical-pig has Stop for its conversation and Cancel for its clash run | A button that says what stops: the waiting, or the work. After a cancel the server may still finish | The app | App |
| “Something is coming here.” | *Specimen*: the skeleton page | Nothing, for a short wait. A sentence, for a long one. If older content exists, keep it and mark it. A skeleton whose script never arrives is a page without a word | [Skeleton](../../../src/components/skeleton.md). The app must clear `aria-busy` on failure too: in Chromium the failed card kept its words and stayed marked busy | Repair the document |

**The near miss.** “No recipes yet” and “We could not load your recipes” can be drawn in the same dashed box. The first invites someone to begin. If the second is mistaken for it, a person believes their work is gone. The four kinds of nothing are [in reading](./reading.md#why-is-there-nothing-here).

**What would change my mind.** Two of the author's tools writing the same script for late answers. I found one, tabularius, which writes it twice: a counter, and a comparison when the answer lands. That is four lines, and an example is enough. If a second tool copies them, a pure function beside `keys.js` would earn its place, and still not an element.

**Read next:** [I pressed it. Did it take?](../recipes/did-it-take.md) and [Is this what I asked for?](../recipes/what-i-asked-for.md)

## Does the meaning survive the way I work?

The conditions here are ordinary: a larger zoom, a finger, a contrast theme, a phone on its side, an app that lives inside another page. They have been treated as checks to make at the end, so each finding looks like a stray defect. Two causes account for most of the serious ones. A state told by background colour alone is told to nobody in forced colours. And an identity made from a position is false as soon as something is inserted.

*Forced colours* is the mode, chosen in Windows for instance, in which the system replaces the page's colours with a few of its own. Our decisions say that no browser here forces colours. Playwright can emulate it in Chromium and Firefox. What a real Windows theme paints is still unknown.

| A person says | Evidence | What is lost, and the least that keeps it | The kit today, and who owns the rest | Disposition |
| --- | --- | --- | --- | --- |
| “I cannot see where I am.” Contrast theme, keyboard | *Requested*: the plan names forced colours | The focus. The ring exists at rest in a transparent colour, and forced colours paint it. So Firefox shows no difference at all on any of eight controls. Chromium shows a faint one on some and none on others. **One rule cures it**: in forced colours, what has no focus has no outline | The kit, everywhere it draws a ring. The rule sits in one layer of its own, after the kit's others, so an outline that an app draws still wins | Repair, first |
| “Is Bold on?” Contrast theme | *Requested* | The state. **First the combobox**: the option that Enter would choose looks like all the others, in both engines. Then the selected tab, pressed toggle, switch, current page, today, invalid field and callout kind. A button with `aria-disabled` looks available, and a busy button is blank in Firefox. A native checkbox keeps its state | The kit. An outline on the current option showed at once. A refused field shows if the ring's rule passes over it. A thick underline for *selected* and *pressed* is visible and slight. The chosen segment differs by some hundred pixels, which is not enough to rely on | Repair, with [a decision](../map.md#for-the-author) for what a shape cannot reach |
| “I never see the question.” 400% zoom, small window | *Requested* | At 320 by 256 a title of fifteen words makes the sticky header taller than the dialog: 347 px in 218 in my run. No paragraph can be reached. With the title “Edit” all is well | The kit. The header should stay only while there is room for it | Repair |
| “I tap the bar and nothing happens.” | *Requested*: touch in the plan | The splitter moves only by dragging. WCAG wants a [way without it](https://www.w3.org/TR/WCAG22/#dragging-movements) | The row and its answer are with the panes | [In working](./working.md#what-is-left-when-the-place-goes) |
| “This is the Apple panel. Why does it say Quince?” | *Hypothetical*: tabs an app adds | An id made from a tab's position is given twice when another is put in front. Write ids on the tabs and it never happens | The kit: `tabs.ts` and `tree.ts` | Repair |
| “Our tool sits inside another page.” | *Requested*: the ruling on light DOM | In Firefox no plain button style reaches a shadow root, and a pressed toggle looks unpressed. I isolated the cause: `@scope` rooted at `:host` matches nothing inside the root there, and does in the other two engines. An ordinary selector works in all three | The kit's button stylesheet | Repair |
| “I asked for less motion.” | *Specimen*: the progress page | The indeterminate bar still sweeps, against its document and the manual. The spinner stands still | One selector in `progress.css` | Repair |
| “The icons did not load.” | *Hypothetical* | Bold, Italic and Code become identical boxes, and so do both sort directions. The names survive | Words, where a mistake would cost something. The app chooses | App |
| “What is this character in the name?” | *Specimen*: the ledger walk | The stylesheet's sort and tree marks enter the names of sort buttons and parent nodes. CSS can give a mark an [empty spoken text](https://drafts.csswg.org/css-content/#alt). The breadcrumb already does, and all three engines accept the syntax | The kit: table and tree | Repair |

**How the ring's rule was tried.** Focus on eight kinds of control in both engines went from as little as no changed pixels to between 175 and 1,974. An app's own dotted outline stayed. Written with `!important`, as first proposed, it would have removed that outline. The underline changed 75 to 84 pixels on a tab and a toggle. It should be sketched before it is chosen.

Nothing new was lost at 200% zoom or with a root font of 32 px, and icon-only buttons kept their names. Leave those alone.

**The near miss.** Two copies of the kit on one page look like the case of the repeated id. The same kit twice under one prefix does not collide. Two prefixes do: both make `ins-tabs-1`, and the second copy's tabs are dead. That is a promise about generated names, and it should be decided with the prefix, apart from the position fault.

**Three smaller matters.** Several targets are under 24 px, but at the default density spacing excuses all of them except one short sort heading. A narrow page with text spacing scrolls sideways on five specimen pages. Playwright's WebKit refuses the CSS module import, so the studio page does not start there. Installed Safari was not tried.

**Read next:** no recipe. These rows go straight to the plans for the elements they name.

## What must I be told, to write the page?

The author of the page is a person too, and at the moment they do not choose, a mistake, the kit is mostly silent. A combobox without its words says nothing in the console, against the manual's promise. A misspelt key name, a nonsense date and a pair of colours at 1.16:1 all pass. In the app with its own prefix, [markup copied from the documents](../notes/walks/stranger.md) fails without a word.

Most of what is missing is an example. That matters for the size of the plan: these are paragraphs, and only a few are code.

| An author says | Evidence | The least that serves, and its limit | The kit today | Disposition |
| --- | --- | --- | --- | --- |
| “Two results in Polish is not the word for five.” | *Requested*: the ruling on `results` | **Choose a phrase that does not agree with its number**: “Liczba wyników: {n}”, “Results: {n}”. No code. Its limits are taste, Western digits on an Arabic page, and silence at zero | The document tells such languages to change the attribute as the count changes. With the default filter an app learns the count too late, unless it filters a second time | Repair the document; defer code |
| “A name in another script, with a count after it.” | *Hypothetical* | `<bdi>` around the name. In a tab the count was drawn on the wrong side without it. The same name in a button, a chip, a cell or a sentence was right | No page and no document mentions `bdi` | Native, with an example |
| “Show the shortcut beside the command.” | *In use*: practical-pig and tabularius write keys beside commands | The `kbd` becomes part of the item's name, and the key does nothing until the app listens. `aria-keyshortcuts` only declares it. The page shows ⌘ to everyone | The app picks the key, writes it and listens. The kit should not pretend to join the three | App, with an example. Who listens, and how to turn a letter off, is [in working](./working.md#how-else-can-i-get-at-it) |
| “Three German words in the segmented control.” | *Hypothetical* | The third choice was clipped by 23 px at 320. Toolbars and dialog footers wrapped and lost nothing. Radio rows, `fieldset.choices`, hold long names | [Segmented](../../../src/components/segmented.md) admits this for one very long word only | Repair the document |
| “I changed a colour. Can it still be read?” | *Requested*: the guide | Measure the pair with the exported `contrast`. The gate knows only the kit's own pairs, and by reading does not see an app's `light` and `dark` files | An example, and a true sentence about what the gate covers. One scratch build would settle whether a bad pair passes | Repair the document |
| “My icon is enormous. Where did the sort arrow go?” | *Specimen*: the prefixed app | A drawing on another grid passes in silence, and naming `icons` in the config drops the marks the stylesheet itself needs | The build should always keep its own marks, and refuse a drawing off its grid | Repair |
| “What day is it tomorrow?” | *Hypothetical* | `dates.js` is exported and never shown. It accepts nonsense and returns it | A short example | Compose |

**The near miss.** Two of these resemble each other: the plural, and the count beside a foreign name. The first is grammar, and a better phrase avoids it. The second is the order of characters on the screen, and only markup mends it.

**What would change my mind on plurals.** An app whose sentence must read “2 wyniki”. The smallest code is then for the element to accept a phrase for each plural form and choose with the platform's `Intl.PluralRules`. No translator has read the Polish above. One should.

**Read next:** no recipe, but a paragraph and an example each in the manual for direction, plurals, shortcuts and contrast.

## Where the sources disagree

| Question | One side | The other | My reading |
| --- | --- | --- | --- |
| Is Undo in a toast enough to skip the question? | The kit's example; the scout on asking says “offer undo” | The scout on news: a toast is for what costs nothing to miss | No. The way back must outlast the message. The author should rule on the example |
| May a failed save be a toast? | The toast page, twelve seconds | The Authoring Practices, and the walk through settings | No |
| How does an app refuse to close? | `dialog.md`: cancel `cancel` | After a limited allowance Escape closes it | Keep the words and let it close |
| Who returns the focus after a menu's dialog? | The scout: the app, in one line on `close` | The review and [my rerun](../probes/map-repairs.mjs): nobody, if the menu closes first | The menu closes first |
| What is an inspector? | The manual's table: a drawer, by `show()` | The probe: a drawer covers the records at 390 px, an `aside` covers nothing. Two tools use a pane | A pane in the flow |
| Do plurals need code? | The scout: the one gap a paragraph cannot mend | A phrase that needs no agreement | A paragraph first |
| Do focus and selection survive forced colours? | [Ultramarine](../../../decisions.md#ultramarine): a border and an outline are kept | The measures: the outline is always there, so it says nothing | Repair. The rule on system colours may have to give |

## My own checks

I ran again the toast under the pointer and the focus, the repeated tab id, the dialog opened from a menu, the four Escapes, the long title and the sweep under reduced motion. All agreed with the scouts' notes, whose probes show the same things.

[One probe file](../probes/telling-lead.mjs) holds what is mine: one Escape for one layer, with the hint as `hint` and as `manual`; the scope that matches nothing in a shadow root in Firefox; and forced colours, as shipped and with the rule for the ring and the shapes for the states. It also tries a menu whose unavailable item can be reached.

## Still unknown

- What any screen reader says: for a lost focus, a burst of messages, a toast inside a live region, `aria-busy`, the icon characters. One session with VoiceOver and one with NVDA would settle most of this family.
- What a Windows contrast theme paints, and whether installed Firefox shares the scope fault.
- A real finger: the long press on a tooltip, the splitter, the Android back gesture against a dialog that refuses to close.
- Whether installed browsers restore typed words after Back, or resend a dropped post.
- Whether people recover better with undo than with a question. The advice agrees; the one trial found concerns orders and favours the question.
