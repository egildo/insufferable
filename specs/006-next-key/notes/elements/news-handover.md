# Handed over: news

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`news.md`](../../elements/news.md), by an Opus lead, finished at 12:02.
- **Scouts** (Sonnet) reported on callout, log, status, toast.
- **Patches:** [`news-toast.patch`](../../elements/news-toast.patch), [`news.patch`](../../elements/news.patch).
- **Trial 1** (Sonnet): finished, [note](./news-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./news-tried-2.md).
- **A correction begun:** an Opus lead was correcting the plan from the trials, and was stopped at 13:28. The plan and its patches may already hold part of that, and may disagree with each other or with the table below.

The lead's own summary:

> All four news elements stay, and none is missing. Most of the work is prose, plus three small rules in the stylesheets.
> 
> - **Callout:** its document and page only. It now says how a callout arrives, stays and leaves, and gives a quieter form for news that can wait.
> - **Status:** the example said its word twice. One declaration keeps the mark filled on paper and in forced colours.
> - **Toast:** one rule keeps it off paper; that part is ready. Losing its buttons and its failure waits on the author.
> - **Log:** one rule gives the words their own column and breaks long paths. The document gains a tested script for following the end.
> 
> The plan is /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/news.md, with news.patch (ready) and news-toast.patch (after the ruling) beside it. Both were applied to a copy of the kit: it builds and its 108 tests pass. The proof is probes/element-news-lead.mjs. It passes on the built copy with --built and, as it should, fails on today's kit. Sketches: status.html, log.html, toast.html. The callout has none, because nothing is drawn differently.
> 
> One mistake of mine: at 11:12 I unpacked the base over scratchpad/kit, which looked like the records lead's working copy, and overwrote its source edits there. The repository was not touched. I saved its built output as scratchpad/kit-dist-saved, left a note in the folder and told the main session. Records patches now exist in elements/, but I did not check that they are complete; the records lead should.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| callout | change | callout.md says it arrives whole, interrupts or goes as a note inside a role=status, stays beside its subject, and is taken away by the app; dev/callout.html gains a button that shows the quieter form. No rule changes. | nothing |
| status | change | The word is written once, beside an empty mark or inside a lone one. In status.css, small.status:not(.off) gets a border half its size, so the mark stays filled where grounds are not drawn. | The marks patch changes the same line of guide.md; whoever comes second writes that sentence by hand |
| toast, on paper | change | toast.css ends with @media print { .toasts { display: none } }, and toast.md says so. | nothing |
| toast, with nothing to press | waiting | The document and pages show one plain message at a time, with no Undo, no failure and no buttons. The warn and danger variants stay until the two apps have moved. | Author's ruling: may an Undo or a failure be in a toast? The plan takes the recommended no; news.patch applied first |
| log | change | In log.css everything in a line but the time and the mark goes in column 3, with min-inline-size: 0 and overflow-wrap: anywhere. log.md says when a mark is due, where the role goes, and gives a tested script for following the end. | nothing |

Left for the author:

- May an Undo or a failure be in a toast? I recommend neither, and no buttons. The case against is real: a toast never moves the text being read, while a callout can move it by 100 to 200 px. If you rule the other way, drop news-toast.patch and give the example's buttons type="button".
- Whether a refusal interrupts does not hold this family up. If yes, it is role="alert"; if no, it is a note inside a role="status". The kit draws both, except in a property row.
- States in forced colours: this family needs no system colour. Status keeps its shape through its border, and callouts are told apart by their words, or by a status mark before them.
- With VoiceOver, two things to hear: whether a note put into a role="status" is spoken (if not, the quieter form must go from callout.md), and whether ol.log is announced as a list.

Handed to other families:

- hidden does not hide about twenty of the kit's elements, because their display outranks the browser's. One rule in a layer after ins.components mends them: [hidden]:not([hidden=until-found]) { display: none }. Tried on sixteen dev pages in three engines: nothing of the kit's stayed drawn, nothing else changed, and an app's own unlayered display still wins. The shared plan should own it; element-news-lead.mjs --hidden repeats the trial. Practical-pig could then drop its rule in app/welcome.html, line 13.
- Lists without markers: WebKit's source makes them plain groups outside nav unless role="list" is written (read, not heard). Log, chips and avatars share one decision.
- Properties (panes family): aria-describedby in dev/properties.html and dev/studio.html names the whole notice, so the field's description includes the button names. The pages' script finds the notice by the same attribute, so pointer and script must change together.
- Properties: if the author rules that a refusal in a row should not interrupt, properties.css must let role=status span the row, as practical-pig already does for itself. A wrapper there squeezes the field to 26 px at 390.
- dev/page.js line 87, named(), throws when a command's source has already been removed from the page, as with Keep mine in dev/properties.html. The frame's owner should mend it.
- guide.md: news.patch and marks.patch change the same line. The other element patches that apply to the base alone also take news.patch and news-toast.patch after them; those that need another patch first were not tried.
- Recipe tell-me-what-happened: its lines for following the end leave the reader behind when the box was closed. log.md now has a version that catches up. Its instruction to hide toasts on paper becomes the kit's own rule once built.
- Scratchpad: my overwrite of scratchpad/kit may have cost the records lead unsaved source edits. Check that the records patches are complete.
- A stray untracked folder, undefined/, stands at the repository root; a scout had already reported it. I left it.

## What was done with it

Sonnet, 27 December. Both trials had finished and nothing of theirs was in the plan or the patches. The patches were regenerated and apply to a fresh `cda1976`: it builds and its 108 tests pass. [`tried-news.mjs`](../../probes/tried-news.mjs) and [`element-news-lead.mjs`](../../probes/element-news-lead.mjs) pass in the three engines.

- **Callout:** corrected. An empty status takes one gap in a column with a gap. The sentence naming the `<p>` in `aria-describedby` is out of `callout.md`, since it contradicted `properties.md`. A sentence was added: a focus inside a callout moves to its subject before the app removes it (words, not tried).
- **Status:** corrected. The border rule is now inside `@media print, (forced-colors: active)`, because everywhere it dropped a lone word from WebKit's copied text. The sketch follows.
- **Toast, on paper:** kept as received.
- **Toast, with nothing to press:** corrected in one line of `dev/toast.html` (its buttons are in view, against its own document). Still waiting on the author.
- **Log:** corrected. `dev/page.css` loses the rule that beat the kit's on our own pages. The script in `log.md` looks before it scrolls, because a reader in Chromium could not leave a fast stream. The lead probe's copies of the rule and script follow. Left open: Firefox holds her about one time in ten, with or without.

## The last sweep, 27 December 2026

- No change to the plan, but for a broken line. Its probe holds on the kit with every patch in.
