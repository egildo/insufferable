# Contract: the standard of a basic element

The lanes meet here, and so will the agents of the give-back. A page and a document are written against this
contract; `test/standard.test.ts` holds it. After the feature this text lives in `specs.md`, under "The element
contract", and this file is its draft.

## A page

`dev/<element>.html`, named as the element's stylesheet.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>insufferable · button</title>
<link rel="stylesheet" href="../dist/insufferable.css">
<link rel="stylesheet" href="page.css">
<script type="module" src="../dist/components/icon.js"></script>
<script type="module" src="page.js"></script>

<section id="anatomy">…</section>
<section id="variants">…</section>
<section id="states">…</section>
<section id="long-text">…</section>
<section id="rtl">…</section>
<section id="composition">…</section>
<section id="events">…</section>
```

- **The eight sections, in this order.** Seven are written; the eighth, the markup, is drawn by the frame under
  every element marked `data-sample`, from that element as it stands in the page. A section with nothing to show
  holds one sentence that says so.
- **Anatomy**: the element once, its parts named; then twice, in a box of class `light` and a box of class `dark`.
- **Variants**: one of each class the element reads.
- **States**: a table, variants down, attribute states across. Each cell is the element as an app writes it. No
  class, attribute or rule imitates hover, press or focus.
- **Long text**: a label three times the usual, and a narrow box.
- **Right to left**: the element in a box with `dir="rtl"`, with text in a right-to-left script.
- **Composition**: the element among the neighbours it is used with.
- **Events**: the controls whose events the log shows. The frame owns the log; a page calls `log(text)`, which the
  frame exports, and writes no log of its own.
- **No style element** on a basic element's page. Any other page on the frame may hold one for a layout of its own,
  and never a colour. **No style attribute** but for a layout the section itself is about, as the skeleton's three
  widths. No colour is written by hand: no hex, no `rgb()`, no `color-mix()`, no named colour.
- **A state that needs script to be reached**, an open menu, is opened by the element's own command.

## What the frame gives

`dev/page.css` and `dev/page.js`, written once.

- the header: the page's title, a link to the index (but on the index itself), and three switches under the title:
  scheme (light, dark, the system's), direction, theme (the kit's, the themed one). It is marked `class="frame"`, and
  the frame's rules reach only it, so a page's own header and sections stay the kit's;
- a heading for each section, from its id, but for a section the page has named already, as a tab names its panel;
- a box under a state table wider than the page, which scrolls sideways and, while it is wider, is a region named by
  the section's heading that takes focus, so a keyboard scrolls it too;
- the event log;
- the markup under each sample;
- the classes a page may use: `row`, `stack`, `fill` with `stack` for a column whose items take its width, `light`,
  `dark`, `narrow`.

## A document

One per element, a file beside its code, `src/components/<element>.md`. The headings, in this order, each
present:

1. the element's name, as the heading, then **what it is** and its **markup**, the smallest that works
2. **Writes**: the attributes and properties the element sets
3. **Reads**: the attributes, classes and tokens it reads
4. **Sends**: its events and commands
5. **Default**: what it does with nothing set
6. **States**
7. **Keyboard**
8. **Focus**
9. **Right to left**
10. **Contrast**: the pairs it owes, by the roles' names
11. **Without script**
12. **Not built**

A heading with nothing under it says "None." A figure with a unit follows its token, in brackets:
`size.control` (34 px). The document links its page and its page links back.

## The guardrails

`test/standard.test.ts`, one test each. Each failure names the element and the file.

1. Every stylesheet in `src/components` has a page of its name, and every basic element a document.
2. Every basic element's document has the twelve headings, in order.
3. No page on the frame holds a colour written by hand, and no basic element's page holds a style element.
4. Every figure in a document follows a token and agrees with it.
5. Every class variant of a basic element is a row of its page's state table.
6. Every basic element's page has the seven written sections, in order.

The list of the basic elements is one array in the test, the only list kept by hand.

## The keycap

- A `kbd` alone is one key. A `kbd` that holds `kbd` elements is a chord, and only the inner ones are drawn.
- Tokens: a group `kbd` in `tokens/kbd.tokens.json`, every token an alias, every group described.
- No class, no script, no attribute.
- The pairs it forms, its text on its ground and its edge on the surface, are in the contrast gate.
