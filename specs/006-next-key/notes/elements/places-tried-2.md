# Places, tried: paper, tab keys, an unavailable tab

## The answer

All three plans repair their cases. Two things fail as written: the document's line for keeping a fold shut leaves a gap on paper, and the tab patches do not compile, because no plan owns the function they import. The forced-colours rule for tabs also needs the ring's rule first.

## What I saw

The three patches were applied, as written, to a fresh export of `cda1976` in a `mktemp` folder, and its build was served in place of `dist/`. Engines: Playwright's Chromium 153, Firefox 155, WebKit 26.6. Probes, whose heads say how to make the copy: [paper](../../probes/tried-places-paper.mjs), [tabs](../../probes/tried-places-tabs.mjs). The paper probe fails on the keep-shut line, on purpose.

| What | Word | Result |
| --- | --- | --- |
| Patches apply | observed | All three, in order |
| Build | observed | Fails on `notOurs` until the plan's four lines are added to `src/keys.ts`; then it builds and 108 tests pass |
| The family's probe, `BUILT=1 REACH=1`, on the copy | observed | No failure |
| Paper, as built | observed | Only the open folds print |
| Paper, patched | observed | Nested, touching and grouped folds all print; `open` attributes and the screen do not change; bare words get the same room closed as open |
| Paper, neighbour: a count in a summary | observed | Unchanged |
| Six folds and 300 rows, Chromium PDF | observed | 1 page, then 14 |
| The `@scope` trap | observed | Firefox prints nothing inside it and still reports `visible` |
| **The keep-shut line** | observed | The fold stays shut but is 47 px high on paper and 34 on screen: the new padding rule still applies to it |
| Keys, form, names, hidden tab | observed | Each fails as built, then holds |
| In a form, as built | observed | Enter fails to save in Firefox only, as the plan says |
| Controls: arrows, Home, End, Shift, right to left, authored `type="submit"` | observed | Hold |
| Neighbours: the calendar's `--select`, a tab's look, the `init` page | observed | Unharmed |
| **Forced colours, patch alone** (Chromium, Firefox; emulated) | observed | Every tab is still a box. The selected one differs by a box 2 px taller. With the ring's rule it reads clearly |
| Unavailable tab | observed | The plan's table holds: focus and ring arrive, nothing is chosen or sent, Enter sends `--select` and is refused |
| Tab from a refused tab | observed | Stops on the selected tab only in the direction that faces it |
| Its controls | observed | `disabled` and `hidden` passed over; toolbar as before |

**The repair for the keep-shut line**, tried in three engines. The document's line becomes:

```css
@media print {
  .answers::details-content { content-visibility: hidden }
  .answers:not([open]) { padding-block-end: 0 }
}
```

## What surprised me

- [`places.md`](../../elements/places.md) links `shared.md` for `notOurs`. There is no such file, and I found no other plan that owns the function.
- The ring's rule for forced colours is called a prerequisite, but it lives in a scout's note. [`actions.md`](../../elements/actions.md) says it belongs to what is shared, so it too may have no owner.
- Arrowing from a refused tab back to the selected one sends `--select` for the tab already selected. An app that reloads on every command would reload.

## What I had to guess

- Where `notOurs` goes: the end of `src/keys.ts`, with no test of its own.
- The ring's rule: the one line the family's probe writes.
- How the app marks a fold to keep shut: the class on the `details`.
- The shape of the 300 rows. The earlier scout's table and margins give 14 pages; a narrower one gave 12.

## What I could not settle

- Paper from installed Safari and Firefox: only print emulation there.
- `isComposing` and key code 229: no probe typed with an input method.
- A browser without `::details-content`, and a real Windows contrast theme.
