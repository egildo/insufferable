# Dialog and drawer: what stays in view

## The answer

Below a window height of 30rem, let nothing stick, and keep one padding of scroll room. Then 320×256 shows every paragraph and field whole, and 1280×800 does not change. A long word needs a second line; a wrapped footer in a tall narrow window stays unsolved.

```css
@media (max-height: 30rem) {
  dialog > header, dialog > footer, dialog > form > footer { position: static; }
  dialog, dialog.drawer { scroll-padding-block: var(--ins-dialog-padding); }
}
dialog > header > :is(h1, h2, h3, h4) { min-inline-size: 0; overflow-wrap: anywhere; }
```

## What I saw

**Observed** with [element-dialog.mjs](../../probes/element-dialog.mjs), Chromium 153, Firefox 155, WebKit 26.6.

Pixels left between what sticks (default dialog, fifteen words, Firefox). "none": no paragraph is ever seen whole.

| Cure | 1280×800 | 390×700 | 700×320 | 320×256 |
| --- | --- | --- | --- | --- |
| shipped | 259 | 349 | 74 | −130, none |
| nothing sticks below 30rem | 259 | 349 | 280 | 216 |
| only the close button sticks, below 30rem | 259 | 349 | 280 | 216 |
| header scrolls at every height | 397 | 592 | 212 | 148 |
| header and footer capped at 30dvh | 259 | 349 | 82 | 37, none |

The drawer as shipped leaves 489, 389, 9 (none) and −55 (none).

**When the title breaks it, as shipped.** At 320×256: two words, as soon as the title wraps (drawer: six). At 700×320: 17 words (small: 9; drawer: 12). At 390×700: 34 in `small`, 40 in the drawer, none up to 40 in the default. The rule does not help the last.

**Wheel and keys.** As shipped at 320×256, wheel, arrows, PageDown and Space reach the end, and show no paragraph whole. With nothing stuck they show at least five of six.

**The focus under the footer.** Scroll room is 68px; a one-line footer is 68px, three long buttons 152px. With the proposed rule, Tab through six fields covers none at 700×320 and 320×256. As shipped:

- At 390×700: nothing covered.
- At 320×640, twelve fields, three buttons: fields lie up to 94px under the footer.
- At 320×256, three buttons: every field is covered. With the title "Edit", header and footer are taller than the dialog.
- At 700×320 even one line covers some fields, by up to 13px. Why is unknown.

Extra room of 10rem, only above 30rem, brings the 320×640 case down to 15px at worst. It is a guess.

**The other cures.**

- *Which height.* With fifteen words at 320 wide, shipped shows everything from 464px high (544 with three buttons). So 30rem (480px) misses the latter.
- *Scroll room set to 0* leaves fields 7 to 14px past the edge after Tab. Keeping one padding cures it.
- *Close button only.* The button follows the title in the markup, so a long title pushes it out of view on opening, and floating it lays it over fields.
- *Header scrolls.* This changes the desktop, and the footer still covers fields.
- *Depending on the header's height.* I know no plain CSS for it (**reasoned**): sticky takes no condition on its own size. The nearest, a ceiling, fails: Chromium focused the capped header on opening, and the drawer's header shrank to 34px.

**The price.** At 320×256 Done is over 500px below the close button. An upright phone is unchanged.

## What surprised me

- **One long German word is its own fault**, at every window, 1280×800 included. It widens the dialog's single column, and every paragraph runs off sideways with it. The second line above cures it.
- **The wrapped footer does as much harm as the header**, with a one-word title.
- A two-line title is enough.

## What I could not settle

- A real browser at 400% zoom, or with a larger default font.
- Rings: judged by eye.
- Whether `test/build.test.ts` still matches with the rule added (**reasoned**: yes).
- One Chromium picture comparison differed once; it held on rerun.
