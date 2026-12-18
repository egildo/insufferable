# Quickstart: checking the standard

Run from the repository's root. Each step says what passing looks like.

## 1. The three commands

```bash
pnpm build && pnpm typecheck && pnpm test
```

All pass. `test/standard.test.ts` runs six tests, the guardrails of [contracts/standard.md](./contracts/standard.md).

## 2. A page, whole

Serve the repository and open `dev/button.html`.

- The header has the title, a link to the index and three switches.
- Eight sections, in order: anatomy, variants, states, long text, right to left, composition, events, markup.
- The anatomy stands light beside dark, whatever the scheme switch says.
- Turn each switch: the scheme, the direction and the theme change the whole page.
- Press a button under "events": the log names the event.
- The markup under a sample is the sample's own: edit the sample in the file and reload, and the markup follows.

Then any three other basic elements, one from each of lanes A, B and C.

## 3. A guardrail, broken on purpose

- Rename `dev/tag.html`: the run fails, naming the tag and "no page".
- Remove the "Focus" heading from the dialog's document: it fails, naming the dialog and the heading.
- Write `color: #333` on the link's page: it fails, naming the page.
- Change a figure in the button's document: it fails, naming the token and both values.
- Remove the row of `solid` from the button's state table: it fails, naming the class.

Put each back.

## 4. The keycap

Open `dev/kbd.html`. One key is a cap. A chord is caps with a plus between them, and the outer element draws
nothing. In dark the cap still reads. `pnpm test` holds its two pairs in the contrast gate.

## 5. The map

Open `dev/index.html`. Three groups in the navigation. Every section links to its page, and every page back.

Then `dev/shadow.html`: every check passes, as before this feature.

## 6. The demo and the benchmark

`dev/demo.html` with the theme switch turned: the accent and the corners change. `dev/theme.html` is gone, and no
document names it.

`dev/studio.html`: the scheme button turns the page dark. In the inspector the page's content is inside one
shadow root. Each block carries the name of the studio piece it stands for.

## 7. An old link

Open `specs.md` at its headings for tabs, disclosure and icon: each is there, with a line and a link to its
document.

## Not checked by this feature

A screen reader. Forced colours. Reduced motion. Firefox and Safari.
