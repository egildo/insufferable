# Put me back where I was: sources

## The answer

HTML names a next place for dialogs and popovers only: what had the focus at opening. If that cannot take focus, or a thing is removed, hidden or disabled, the focus falls to the document. Where Tab goes next is the browser's, and no WCAG criterion says in words that the page must place it.

## What I saw

All lines are **read**, unless marked.

| Step | What the source says | Force | Link |
| --- | --- | --- | --- |
| Dialog opens | Records the focused element, then hides popovers without restoring, then focuses inside | must | [show modal](https://html.spec.whatwg.org/multipage/interactive-elements.html#show-a-modal-dialog) |
| Button with `command` | `command` fires at the dialog before it records. A listener may cancel, or (reasoned) move the focus | must | [button](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) |
| Dialog closes | Focuses the recorded element if it was modal or holds the focus | must | [close](https://html.spec.whatwg.org/multipage/interactive-elements.html#close-the-dialog) |
| Popover closes | Restores only if the caller asks *and* focus is inside. Light dismiss does not ask. Only a stack's first popover records | must | [hide](https://html.spec.whatwg.org/multipage/popover.html#hide-popover-algorithm), [show](https://html.spec.whatwg.org/multipage/popover.html#show-popover) |
| Recorded element hidden or gone | Focus steps do nothing. No substitute | must | [focus steps](https://html.spec.whatwg.org/multipage/interaction.html#focusing-steps) |
| Element removed | Focus goes to the viewport at once (`activeElement`: `body`). No `blur`, no `change` | must | [removing steps](https://html.spec.whatwg.org/multipage/infrastructure.html#html-element-removing-steps) |
| Element hidden, inert or `disabled` | The "focus fixup", at the next rendering step; a note says `blur` usually fires | must | [event loop](https://html.spec.whatwg.org/multipage/webappapis.html#focus-fixup-rule) |
| `aria-disabled` | Not part of HTML's test for focusability, so focus stays | reasoned | [focusable area](https://html.spec.whatwg.org/multipage/interaction.html#focusable-area) |
| List moved with `moveBefore` | No removing steps, so focus should survive; rebuilt nodes lose it | reasoned | [DOM move](https://dom.spec.whatwg.org/#dom-parentnode-movebefore) |
| Tab after the loss | A starting point *may* follow the user's pointing; *required* only for fragment links. Removal unmentioned | silent | [starting point](https://html.spec.whatwg.org/multipage/interaction.html#sequential-focus-navigation-starting-point) |
| Escape | One request closes the last *group*. Layers opened without a new user activation share a group and close together. `keydown` may cancel; the browser may bypass the page | must; skip is optional | [close requests](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers), [process](https://html.spec.whatwg.org/multipage/interaction.html#process-close-watchers) |
| Dialog closes (guidance) | Back to the invoker, unless it is gone or another place is more logical: re-opening unlikely, or a next step | guidance | [APG dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/#keyboardinteraction) |
| Deleted list item | "Essential" that focus is not left on `body`; names the following item | guidance, strongly worded | [APG persistence](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#discernibleandpredictablekeyboardfocus) |
| Unavailable control | Real `disabled` where neighbours let it be inferred (a toolbar's "Up"); `aria-disabled` where it must be found (Cut, Paste, menu items) | convention | [APG disabled](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) |
| Focus order, 2.4.3 | Preserve meaning and operability. Removal unnamed | must, interpreted | [criterion](https://www.w3.org/TR/WCAG22/#focus-order) |
| Message that leaves; focus visible, on input | [Status text](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) vanishing can be information. Neither [on input](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) nor focus visible speaks of removal | advice; silent | linked in the row |
| Return after a modal dialog | The button *or the element after it*; F85 allows the next tag after a deleted one | example | [understanding](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [F85](https://www.w3.org/WAI/WCAG22/Techniques/failures/F85) |
| Clicked button, WebKit | Source: form controls take click focus only with explicit `tabindex` (or a site quirk), except GTK and WPE; so macOS **and iOS**. HTML allows it | browser's choice | [source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/HTMLFormControlElement.cpp), [HTML](https://html.spec.whatwg.org/multipage/interaction.html#click-focusable) |

Safari does this [by design](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#clicking_and_focus). Bug [22261](https://bugs.webkit.org/show_bug.cgi?id=22261) is closed WONTFIX (last change April 2026); [229895](https://bugs.webkit.org/show_bug.cgi?id=229895) is still open.

### Screen readers after a lost focus

| Evidence | Kind | What it showed |
| --- | --- | --- |
| [Higley](https://sarahmhigley.com/writing/focus-navigation-start-point/), February 2020, no versions | test | Tab continued on desktop. "document" (NVDA with Edge, Narrator), "frame" (JAWS with Firefox), else silent. Virtual cursor jumped to the top in JAWS, Narrator, TalkBack; VoiceOver macOS kept the place |
| [NVDA pull request 20970](https://github.com/nvaccess/nvda/pull/20970), October 2026, Chrome 155, Firefox 157, closed unmerged | author's speech log | "(page title) document" if focus is placed 50 ms after removal; not within one frame |
| [aclio issue 614](https://github.com/AgenticCLIOrchestra/aclio-go-browser/issues/614), December 2026, macOS 26.7.3 and 27.2.1 | third-party recording, unverified | VoiceOver, Chrome: "(page title) web content" after a dialog was hidden |

What to focus after a deletion: **no study found**. [Roselli](https://adrianroselli.com/2023/08/where-to-put-focus-when-deleting-a-thing.html) (2023, opinion): the *previous* like control, else container or heading; beware a second Enter on another Delete. The APG names the *following* item.

No WCAG failure or technique names a lost focus after a removal among those opened (F85, F55, H102, G107).

## What surprised me

- "The menu closes first" is wrong: the dialog records the menu item *before* the menu is hidden; the kit closes it later still ([`menu.ts`](../../../../src/components/menu.ts), `setTimeout`). Closing then loses the focus, as [an earlier run](../map/telling-stop-and-ask.md) observed. [`dialog.md`](../../../../src/components/dialog.md) promises the opposite.
- The APG does not by itself argue for `aria-disabled` on Undo: Redo beside it arguably lets it be inferred. The toolbar's lost arrows ([earlier run](../map/working-one-press.md)) argue the other way.
- Among these sources none forbids focusing a `tabindex="-1"` container; neither HTML nor DOM obliges Tab to continue from the removed place.

## What I could not settle

- **Unknown:** what current readers say and where they read next; which target serves best. Shortest session: NVDA with Firefox, then VoiceOver with Safari, one list. (1) Delete a row, unhandled, and read the next item. (2) Delete another and press Tab. (3) Delete another with focus moved to the next row's button and listen.
- **Unknown:** installed Safari and iOS behaviour on a real device; the WebKit line is source, not a run.
