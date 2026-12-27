# What we hand people to copy

## The answer

Often not. The frame is wrong for the elements that write on their markup: a printed tabs list, toolbar or sortable table pasted twice commands the first copy, and the markup as written does not. A second fault is under both: inside a `<form>`, a button with a command and no `type="button"` does nothing at all, and most of our openers, tabs and toggles have none.

## What I saw

Observed lines are from [`element-copied.mjs`](../../probes/element-copied.mjs), in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 unless the line says Chromium. Pasting came out the same in all three. It fails on purpose where printed markup breaks. It pasted 79 samples and 50 fenced blocks.

**The frame.** Observed: the samples are the same in number and order in the page's source, read with `fetch` and `DOMParser`; no script builds one. Callouts with no element inside, the control, print the same both ways. A printed list pasted after a hand-written one gets the same id, `ins-tabs-1`, and its Pear shows nothing; the written one works. A printed toolbar with no script lets Tab reach only Bold (Chromium); the written one gives all four.

**What the written markup would lose** (observed, Chromium): the printed text follows use in the samples of chips, count, disclosure, status, table, tabs and toolbar. It would no longer show a removed chip or a pressed button. Reasoned: [`specs.md`](../../../../specs.md), "What the frame gives", would have to change.

| Sample | What goes wrong (observed) | Fault |
| --- | --- | --- |
| Printed tabs (three), toolbar (three), `status.html` 5, `table.html` 1 | Pasted twice, the second copy commands the first; duplicate `ins-` ids. As written, it does not | Frame |
| Printed `menu.html` 2 and 4 | Points to an opener id that is not in the sample | Frame |
| Tabs, toolbar, sortable table: `dev/`, `tabs.md`, `toolbar.md`, `table.md`, `shell.md` | In a form every tab, toggle and sort button is dead: the element gives a command to an untyped button | Element |
| Openers, Close, Remove, Dismiss: `dialog`, `drawer`, `popover`, `menu`, `chips`, `toast` | Dead in a form | Example |
| Tabs samples, toolbar 1 and 3, `status.html` 5 | The panels they name are outside the sample | Example |
| `menu.html` 1 and 3 | The sample is the opener alone: its menu is missing | Example |
| `menu.md` | Cut and Copy name `editor`, which is not there | Example |
| `dialog.md` 2, `shell.md`, `splitter.md`, `tabs.md` 2 | Name a heading or panel that is not there | Example |
| Buttons for show in `button`, `count`, `empty`, `tooltip`; `menu` items; table row Done; Undo; toolbar Clear | Send the form. Save, Send, Search and Apply do too, as one would expect | Example |
| `pagination.md`, previous page | `aria-disabled` link still goes to `?p=1` | Example |
| Any sample with an id, pasted twice | Duplicate ids; Close, Remove or a sort acts on the first copy | None: ids must be renamed |
| Starter from `init` | A button that does nothing; `icon.js` loaded for no icon; the two panels are a word each ("An apple.") | Example |
| `examples/app/index.html`, `dev/demo.html` | Kilograms keeps `aria-invalid` and its message after typing 5 (Chromium) | Example |

**The starter** (script or stylesheet blocked, 320 px, emulated print; scripting off in Chromium only). It works, and nothing overflows at 320 px. Without script both panels show and the tab buttons do nothing. On paper only the chosen panel prints, under a strip naming both. Without the stylesheet it reads as heading, sentence, "A button", "Apple Pear", "An apple." I found nothing false in its words.

**The brief's check.** `init` writes neither the number field for kilos nor the stale `aria-invalid`. Both are in `examples/app/index.html` line 113 and `dev/demo.html` line 115 (read), so a repair touches those two files.

## What surprised me

- The dead button in a form is larger than the frame's fault, and it is silent. A typed button beside an untyped one is the control: only the typed one opens its dialog.
- A dialog with `<form method="dialog">` pasted inside a form loses the inner form, since HTML does not nest them, so Cancel and Save send the outer one.

## What I could not settle

Installed browsers, a real printout, and whether people copy from the printed block or the documents. Watching one person would settle the last.
