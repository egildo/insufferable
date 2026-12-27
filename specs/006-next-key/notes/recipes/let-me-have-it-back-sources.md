# Let me have it back: sources

## The answer

No source read here requires a question where the act can be reversed, and none says how long "reversible" must last. I found no study comparing undo with confirmation. One large trial shows a question preventing errors that people could already retract, and it did not measure whether a way back would serve better.

## What I saw

All **read** unless marked; nothing was run.

| Source and section | Force | What it says |
| --- | --- | --- |
| WCAG [3.3.4](https://www.w3.org/TR/WCAG22/#error-prevention-legal-financial-data) (AA) | must | Legal or financial commitments, changes to a person's stored data, test answers: reversible, checked **or** confirmed |
| WCAG [3.3.6](https://www.w3.org/TR/WCAG22/#error-prevention-all) (AAA) | must | The same three, for any required submission |
| WCAG [2.2.1](https://www.w3.org/TR/WCAG22/#timing-adjustable) (A) | must | A time limit can be turned off, adjusted or extended; over 20 hours is exempt |
| ARIA 1.2 [`alertdialog`](https://www.w3.org/TR/wai-aria-1.2/#alertdialog) | must / should | Must: a name. Should: be modal, focus some control inside, describe itself by the message |
| [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-dialog) | must | `dialog` may take only `alertdialog` (writing `dialog` is not recommended) |
| APG [modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | advice | "May be advisable" to focus the least destructive action when undoing is hard or impossible |
| APG [alert dialog example](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/examples/alertdialog/) | example | Focuses "No", the first control |
| HTML [dialog focusing steps](https://html.spec.whatwg.org/multipage/interactive-elements.html#dialog-focusing-steps) | must (browser) | `autofocus` wins; otherwise the first control in tab order; otherwise the dialog |
| HTML, `dialog` section | advice | Authors should mark the expected control with `autofocus` |
| HTML [implicit submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission) | must, where supported | Enter in a text field clicks the form's first submit button in source order |

**WCAG.** 3.3.4 and 3.3.6 give no period. The [3.3.4 explanation](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) aims at loss such as deleting a record, not at every save. Its techniques give periods only as examples: [24 hours and three days](https://www.w3.org/WAI/WCAG22/Techniques/general/G164) to cancel an order, [one week](https://www.w3.org/WAI/WCAG22/Techniques/general/G99) before real deletion. The [2.2.1 explanation](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) counts an expiring chance to react as a time limit, but not a vanishing message when the same thing can be done elsewhere. So (reasoned) a six-second Undo that is the only way back falls under 2.2.1; a thirty-day bin does not.

**Undo in the platform.**
- [Input Events Level 2](https://www.w3.org/TR/input-events-2/) (Working Draft, 20 November 2026): `beforeinput` with `historyUndo` or `historyRedo` is cancelable. It does not say whether it is sent with nothing to undo. An [editor author reports](https://github.com/w3c/editing/issues/509) that it is not.
- HTML: I found nothing on what a script setting `value` does to undo (searched five of its pages).
- [`execCommand`](https://w3c.github.io/editing/docs/execCommand/): an incomplete draft not expected to advance; authors should not use most of it.
- A script's own undo step: nothing shipped that I found. The [2012 UndoManager draft](https://dvcs.w3.org/hg/undomanager/raw-file/tip/undomanager.html) was followed by an [Undo API draft](https://rniwa.github.io/undo-api) and [explainer](https://github.com/whsieh/UndoManager) (last push September 2019). The [open issue](https://github.com/w3c/editing/issues/509) has a WebKit engineer still interested in November 2025, though it has not been a priority.

**Studies.** None compares the two. Searched: undo against confirmation (four wordings); habituation; consent dialogs; medical order confirmation; undo send.

| Study | People, measure | Found | Read |
| --- | --- | --- | --- |
| [Adelman and others, JAMIA 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3638184/) | 4,028 clinicians, randomised; orders retracted and re-entered for another patient | One-click "right patient?" cut the odds 16%; retyping identifiers, 40% (6.6 s more per session) | methods, results |
| [Green and others, Annals of Emergency Medicine 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4447590/) | five emergency departments, before and after; same measure | Question with a 2.5 s delay: 30% fewer, 24.8% after two years; 1.5 physician-hours per event prevented | abstract, part |
| [Vance and others, CHI 2017](https://doi.org/10.1145/3025453.3025896) | 16, five days; brain and eye response | Attention to a repeated warning fell | part |
| [Vance and others, MISQ 2018](https://doi.org/10.25300/MISQ/2018/14124) | count not read; three weeks of phone permission warnings | Heeding them fell | abstract |
| [Böhme and Köpsell, CHI 2010](https://doi.org/10.1145/1753326.1753689) | 80,000; consent rate | Licence-like dialogs were accepted blindly | abstract |

**How long others keep it.**
- [Gmail](https://support.google.com/mail/answer/7401): 30 days, in Trash. Deleted drafts cannot be recovered; emptying Trash ends it early.
- [Google Drive](https://support.google.com/drive/answer/2375102): 30 days, in Trash. Others keep access to a shared file until it is gone for good.
- [GitHub](https://docs.github.com/en/repositories/creating-and-managing-repositories/restoring-a-deleted-repository): 90 days, from the account's settings. Excluded: most repositories in a fork network; team permissions.

**Two versions, or some changes.**
- [MediaWiki edit conflict](https://www.mediawiki.org/wiki/Help:Edit_conflict): only the upper box, holding the current text, is published; yours shows below as a difference. The [paragraph view](https://www.mediawiki.org/wiki/Help:Paragraph-based_Edit_Conflict_Interface) pairs differing passages; the other person's are preselected, so publishing at once drops yours.
- [Google Docs suggestions](https://support.google.com/docs/answer/6033474): the original stays, changes are marked on it, and each is accepted or rejected, singly or all. The page does not say whether a rejected one can be recovered.
- **Reasoned:** the separating fact is whether there is a shared original and a list of changes against it. A choice between whole versions needs neither.

## What surprised me

The medical trials favour the question in one case: retraction was available throughout, yet asking first reduced errors. It is narrow: an order can harm before its author notices. Retraction is also how the errors were counted, after 78 seconds on average the year before. Nothing requires an `alertdialog` to focus a particular button.

## What I could not settle

- Whether recovery is more frequent with undo than with a question. A controlled comparison would settle it.
- What Safari does with `historyUndo` on an empty stack, and undo in installed Safari. A probe on the installed browser.
- Whether MediaWiki keeps the unpublished text anywhere. Trying it on a test wiki.
