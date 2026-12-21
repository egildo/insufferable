# Status

A status: `<small class="status ok">Synced</small>`. A mark: its word is read by assistive technology and not shown, so a page that wants the word seen writes it beside.

```html
<small class="status ok">Synced</small> Synced
```

Its page is [`dev/status.html`](../../dev/status.html), which links back here.

## Writes

None.

## Reads

- **`small` with the class `status`,** and its kind, as a second class:

  ```html
  <small class="status warn">Changed</small>
  ```

  - **`ok`,** a dot, in `color.ok`, green;
  - **`warn`,** a triangle, in `color.warn`, amber, cut by the stylesheet from a square;
  - **`danger`,** a square, in `color.danger`;
  - **`off`,** a ring, unfilled, in the strong line's grey, `color.lineStrong`;
  - **`new`,** the news dot on a dock button: the danger's colour, a dot. It lives on a dock button, where no other status sits, and its word is read with the button's name, so it shares the dot's shape with `ok`.
- **The tokens:** the group `ins.status`, in `tokens/status.tokens.json`, with one part for each kind, and nothing outside it.

## Sends

None.

## Default

Without a kind, a grey dot, `color.text.2`: `size.dot` (8 px) square, round, filled and edged in its colour at `border.2` (2 px). The word inside is pushed out of sight and kept on one line, and the mark sits on the middle of the text around it.

## States

None of its own: a status is itself a state, written as its kind. Each has its own shape as well as its colour, since colour alone says nothing to some readers (WCAG's use of colour).

## Keyboard

None.

## Focus

None.

## Right to left

Nothing of its own. Every shape is symmetric, so nothing mirrors.

## Contrast

The pairs it forms, in light and in dark, measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them. A mark owes 3:1 against the page, as a graphic must; each holds it.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.2` on `surface`, the default | 3 | 4.96 | 6.73 | gated, at 4.5 |
| `ok` on `surface` | 3 | 4.63 | 6.76 | gated, at 4.5 |
| `warn` on `surface` | 3 | 5.09 | 6.39 | gated, at 4.5 |
| `danger` on `surface`, and `new` | 3 | 5.61 | 7.19 | gated, at 4.5 |
| `lineStrong` on `surface`, `off` | 3 | 3.49 | 4.84 | gated |

## Without script

The same.

A warning and a count of three digits on one line read without colour: the warning is a triangle and its word is beside it, the count is a figure.

## Not built

A status whose word is shown inside it; a mark that pulses.
