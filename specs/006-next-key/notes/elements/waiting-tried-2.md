# Meter and skeleton, tried from their plans

## The answer

Both proposals repair their cases, in all three engines where the case exists, and their controls hold. No rule of either is wrong. Two sentences about the skeleton are: the page and the document say a page without script does not wait for ever, and it does; and "133.2 px before and after" holds only where each line of words fits on one line.

**How.** A copy of the kit in a folder of its own, with `git apply --include='*meter*' --include='*skeleton*' waiting.patch`: it applies cleanly, builds, and the 108 tests pass (**observed**). The probes serve that copy's sheet or page in place of today's: [`tried-waiting-meter.mjs`](../../probes/tried-waiting-meter.mjs), [`tried-waiting-skeleton.mjs`](../../probes/tried-waiting-skeleton.mjs), run with `COPY=` naming such a copy. Chromium 153, Firefox 155, WebKit 26.6 under Playwright.

## What I saw

**Meter**

- **observed** Today Firefox matches none of the three token colours or the track, light and dark. Patched it matches all four.
- **observed** Chromium and WebKit keep every ordinary pixel, on test boxes at 0, 24, 72, 93, 100 and on the whole of `dev/meter.html`. In Firefox only the meters change.
- **observed** Forced colours: today Chromium draws 0 as nothing. Patched, 0, 24, 72, 93, 100 and no meter are six pictures, light and dark, in Chromium and Firefox. The height stays 8 px, and at a quarter width the value fills all of it, the border included.
- **observed** The warning holds: with `background-image: none` alone, Firefox's forced meter is blank at every value.
- **observed** 12 of 10 is drawn as 10 of 10. A value on the boundary of the best part is the best in Chromium and WebKit, not in Firefox. The new example's name is "Disk used, 72 of 100 GB".

**Skeleton**

- **observed** Today's page: the busy card has no name, there is no way to fail, and in forced colours (Chromium, Firefox) the card is the same picture with its bars or without.
- **observed** Patched, 1280 wide: the card is 133.2 px before and after a good reading. A bad one leaves no bar and no card, and the sentence says so. Read again, and load straight after a failure, both work.
- **observed** 320 wide: the card goes from 133.2 to 157.2 px after a good reading. The failure sentence takes two lines (48 px against 24).
- **observed** Focus stays on the button when it is pressed from the keyboard. Clicked with the mouse, WebKit leaves focus on `body`, as it does for any button; Chromium and Firefox keep it.
- **observed** Without script the patched page shows three pulsing bars and "Reading Paola's card…" for good. The document's new bullet says the script draws the skeletons; its own example and the page write them in the HTML.
- **observed** Apart from comments, the built sheet differs from today's only in the meter's rules.

**Neighbours.** [`dependencies.md`](../../elements/dependencies.md) finds no tie for either sheet, so it names none. I took the progress bar, which the meter's document points to: its box at 40 does not change, and `progress.md` already holds the paragraph the patch removes from `meter.md`. For the skeleton, no rule changes.

## What I had to guess

- The neighbour, as above.
- "The card must measure 133.2 px" names no width. I read it as a wide window.
- "The focus is still on the button" names no way of pressing.
- Whether "the script that reads draws the skeletons" is advice to the app or a claim about the page. Either way the example contradicts it. The smallest repair is in words: say that a page written with skeletons in its HTML needs the script to arrive, or write the example's card empty and let the script fill it.

## What I could not settle

A real Windows contrast theme, an installed browser, and what a screen reader says.
