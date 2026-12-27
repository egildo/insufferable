# Waiting, tried: progress and spinner

## The answer

Both plans work. Every failing case reproduces, the changes repair it in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, and the controls hold. One thing does not work as written: the proof's exit condition cannot be met by the worker who builds only progress and spinner.

## What I saw

[Probe](../../probes/tried-waiting-progress-spinner.mjs), run twice, exit 0 both times: the plan's prose snippets as an override on today's sheet, and a fresh copy built with the patch. All **observed** unless marked.

| Case, as written | Today | With the change |
| --- | --- | --- |
| Firefox: waiting is the same picture as 100 | yes, light and dark | gone |
| Less motion: the light still moves | yes, all three | stops; ring, ring with a value and busy button stop too |
| Forced colours, Chromium: 0 to 100, waiting and no bar are one blank | yes; without the kit they differ | all differ, also with less motion |
| Forced colours, Firefox: waiting equals 100 | yes | gone |
| Loose words leave bar and ring without a name; `aria-label` says the words twice | yes | `label` and `aria-labelledby` name the bar; the hidden ring says the words once |
| Ring in a tight row, 8 by 16 | Chromium and WebKit; Firefox 16 | 16 by 16 |
| Forced colours: the ring cannot be seen to turn | Chromium and Firefox | a half turn changes it |

- **Controls.** With ordinary motion all four animations run. In ordinary colours Chromium and WebKit repaint nothing, and Firefox only the waiting bar. A bar whose value is set and then removed goes back to waiting, not to full.
- **Neighbour, the busy button** (it borrows `ins-spin`). It turns, stands still under less motion, and no pixel changes, in forced colours either.
- **The patch.** The `git apply` line, as written, applies in a fresh copy; build and 108 tests pass.
- **The exit condition.** The lead's probe with `KIT`, on a sheet built from the progress and spinner files only, fails four lines, all the meter's: forced colours in Chromium (0 equals no meter) and the three parts in Firefox. The plan says “stop when it passes with `KIT`”, and also that the three pieces of work share no file. A worker building one piece cannot stop. Smallest repair: the progress worker stops when only meter lines fail, or the meter is built first.

## What I had to guess

- **Where the prose rules go.** “Two declarations” does not say that the forced one joins the bar's `forced-colors` block. The patch settles it; a hand edit could write two blocks, with the same result.
- **The changelog line.** “By hand, a line” gives no words.
- **How to hold the override against “in place of the selector”.** A style element cannot remove the old `progress:indeterminate`; it stays and is outweighed. The patched build covers the real replacement.

## What surprised me

In forced colours Chromium draws the busy button's words under its ring, and Firefox draws no ring there. Neither is caused by this change; [the button's plan](../../elements/actions.md#button) already has both.

In a picture, the forced ring's missing side reads as a slightly thinner bottom more than as a gap. It does change as it turns.

## What I could not settle

Screen readers, a real contrast theme, installed browsers. WebKit reports the emulated `forced-colors` as matching, but I did not judge its forced pictures, as the plan does not either.
