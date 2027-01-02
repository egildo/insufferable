# The close of the round on the documents

1 January 2027. Every step of [the plan](../plan.md) is done. Nothing is committed or pushed.

## What is there

- **The recipes,** 33 files in `docs/recipes/`, 31 of them with a check that runs their code as printed.
- **The 42 element pages** all open in the same way: what the element is, when not to use it and what to write then, its recipes, the sample. [The standard](../../../specs.md#the-standard-a-page-and-a-document) says so, and a ninth test holds it. 15 pages had no “when not” before.
- **The front door.** The README offers the recipes to somebody who wants none of the kit, [the index of the documents](../../../docs/README.md) lists the elements by what they are for, and the guide and the manual lead to the recipes.
- **What was false in the guide and the manual** is mended: a clone must be built before its pages are opened, a page with scripts must be served, the solid button's hover is `inkStrong`, and the manual's own element follows the manual's own order of states and reads the kit's ring.

## The measures

| | Before | Wanted | Now |
| --- | --- | --- | --- |
| Documents opened before the first answer, from the README | 9, 9, 8 | 3 at most | 3, 3, 3 |
| Tasks answered in full | 6 of 9 | 9 of 9 | 9 of 9 |
| Samples that run as printed with nothing of the kit | 45 of 65, by reading | All | All, in three engines. One page is about our own elements and needs them |
| Element pages that say when not to use the element | 27 of 42 | 42 | 42 |

For the second and third task each stranger counted the shortest way from the README, by the links they had seen.

## What the strangers found

[Three new readers](./strangers-again.md) did the nine tasks and built seven pages. Two faults were ours, in all three engines, and no checker had met them because every checker ran the sample where the page puts it:

- **After a link from the list of errors, typing went in front of the refused answer,** and in Playwright's WebKit nowhere. The script on [refused by the server](../../../docs/recipes/refused-by-the-server.md) now selects the answer, as Tab does. Without a script it stays as it was.
- **A menu whose button stands at the end of a line was as narrow as the button,** and low in the window it covered it. The kit never had this: its stylesheet has the fallbacks that turn along the line. Three recipes had only the one that turns upwards, and now have them too.

Smaller ones, mended: a second press on the form in [menu or links](../../../docs/recipes/menu-or-links.md), and its use with the menu script; which page a yes leads to; where the line goes when a way back has gone; a birthday; what MIT asks of somebody who copies the words; an address in the example of a citation; the README's shorter list of what was not tried. Each mend of code has a line in its page's check, seen to fail on a broken copy.

**For the next round: try a sample somewhere else.** At the end of a line, at the foot of the window, in the middle of somebody's own page. That is where a copied sample lives.

## How it went

Nine Sonnet agents: four writers, two checkers and three strangers, 1.7 million tokens, against the 1.4 million of the plan, which had no checkers. [What the writers and checkers reported](./close-reports.md). The checkers mended eight openings out of 42, one of them a circle: the toolbar sent people to the segmented control, which sent them to tabs.

The whole round took 36 agents. The 25 after the pilot cost 4.9 million tokens.

## Where the kit left its own advice

The documents showed four places where the kit and its own advice parted. Egildo ruled on 1 January 2027 that all four be mended, and they were, the same day: [what was decided](../../../decisions.md#where-the-kit-left-its-own-advice-four-mends), and [how it went](./four-mends.md). As they stood:

- **The menu's button does not say that it opens a menu.** The W3C's pattern and our recipe give it `aria-haspopup="menu"`.
- **A conflict in the property rows interrupts,** with `role="alert"` and two buttons. The recipes keep an alert for bad news about the person's own press, and answer a conflict with radio buttons.
- **A value that is only read, in the property rows, is an `output`,** which is for results and is announced as news.
- **The stack of avatars has no `role="list"`,** which the recipes give a list without bullets, for Safari. (This line said that our other lists have it. They do not: the chips' page leaves it to the app.)

## Not settled

- **No screen reader, no installed Safari or Firefox, no phone, no person at work.** Every recipe says so.
- **Whether installed Safari loses the typing after a link,** as Playwright's WebKit does, was not tried.
- **Five pages are full:** `select-all`, `sent-twice`, `refused-by-the-server`, `menu-or-links` and `link-tab-or-radio`. The next addition to one of them splits it.
- **Sent twice has no whole server** for a form without script: the page says it in a sentence, and a stranger wrote the rest without trouble.
- **The README on npm** links to `docs/`, which the package does not carry.
- **Carried over:** `one-element-alone` was tried on today's code and not on the version npm has; search with links as results has no page; whether the tooltip meets WCAG 1.4.13 is open.
