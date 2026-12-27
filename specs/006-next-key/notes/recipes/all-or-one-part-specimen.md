# All of it, or one part: the specimen

## The answer

On the real page the table serves comparing best (82 to 154 px between the two sugar figures) but carries no method. Everything on the page fails no errand except closeness. The folds keep the link and, only with the page's print rule, paper; the named group cannot compare; tabs as shipped fail the link and print one country.

[Specimen](../../recipes/all-or-one-part.html), [probe](../../probes/recipe-all-or-one-part-specimen.mjs).

## What I saw

Observed in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. Gaps are between the Portuguese and Spanish sugar figures, at 1280, 390 and 320 px wide, window 700 px high.

| Arrangement | Spain by link (followed and opened afresh) | Compare | Paper, with the print rule | Without script | Tab stops to pass |
|---|---|---|---|---|---|
| Everything on the page | yes | 478, 718, 814; together only at 1280 | all | all | 0 |
| Separate folds, Portugal open, Spain pressed | yes | 286, 406, 478; together at all three | all; without the rule, only the open one | Portugal shown, folds still open | 3 |
| Folds sharing a name | yes | no | all; without the rule, only the open one | same as separate | 3 |
| Tabs | **no**. Firefox alone, opened afresh, scrolls to the tabs; the others stay at the top | no | selected panel only | all panels show, buttons do nothing, the link lands | 2 (tab, panel) |
| Table | not linked | 82 to 154; together | all | all (reasoned: it needs no script) | 0 |

- **Observed.** The page never scrolls sideways at 320 px, and the table fits.
- **Observed.** Removing the print rule takes `paiolo` and `chinois` off paper (print media in three engines, a Chromium PDF read with `pdftotext`). With the rule, both are there. `spurtle` is absent either way.
- **Observed**, by eye. "900 g" broke over two lines at 390 px. I mended it in the page with non-breaking spaces.
- **Observed**, by eye; a fault or a taste for the table's owner. A row header (`th scope="row"`) is drawn as a column header: small, quiet, above the baseline of its row, with the strong line under it. `table.md` says this is intended.

## What surprised me

- Without script the tabs do better than the folds: every passage shows and the link lands. The arrangement loses these only when its script arrives.
- Separate folds bring the figures closer than the open page only because a closed Italy stands between them: length again.
- Headless Firefox kept focus on the last panel when Tab ran off the end of the page; the probe adds an end button so this is not counted.

## Unusual words

| Word | Where | State on load |
|---|---|---|
| `paiolo` | separate folds, Italy (second fold) | closed |
| `chinois` | folds sharing a name, Spain | closed |
| `spurtle` | tabs, Spain panel | hidden |

## Trying Find and print by hand

In a terminal: `cd /Volumes/dev/Codeberg/insufferable && python3 -m http.server`. Address: `http://localhost:8000/specs/006-next-key/recipes/all-or-one-part.html`. Do this in Safari, then Chrome, then Firefox. Note each browser's version.

1. Open the address, then reload so only the Portugal folds are open.
2. Press Cmd+F, type `paiolo`, press Return. Note: found? did the Italy fold open? is the word in the window?
3. Replace with `chinois`. Note the same, and whether the Portugal fold of that group closed.
4. Replace with `spurtle`. Expected: not found, or found with nothing shown. Note which.
5. Close Find, reload, press Cmd+P.
6. Save as PDF. Safari: the PDF menu at the foot of the dialog. Chrome: Destination, "Save as PDF". Firefox: Destination, "Save to PDF".
7. Open the PDF in Preview and search the three words. Expected: the first two found, `spurtle` not.

## What I could not settle

- Find in any browser: nothing here can press it.
- Paper from installed Safari and Firefox: print media under Playwright is not a printout.
- Back and the late script: not tried.
