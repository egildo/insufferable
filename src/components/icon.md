# Icon

`<insufferable-icon>` naming a [Tabler icon](https://tabler.io/icons), or one of insufferable's own, in its `name` attribute: a small picture for an action or a thing, drawn as a glyph of the icon font. The stylesheet draws it, so it draws without script; the script only says what it means.

**When not.** Beside a word that says the same, give an icon no `aria-label`: a button with an icon labelled “Search” and the word Search is called “Search Search”. In a button that holds only the icon, put `aria-label` on the [button](./button.md), not on the icon.

In plain HTML, with what was tried: [names and announcements](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/names-and-announcements.md).

```html
<insufferable-icon name="x"></insufferable-icon>
<insufferable-icon name="heart" aria-label="Favourite"></insufferable-icon>
```

Its page is [`dev/icon.html`](../../dev/icon.html), which links back here.

## Writes

- **With a label,** `aria-label` or `aria-labelledby`: `role="img"`, and it takes `aria-hidden` away, so it is an image with that name.
- **Without one:** `aria-hidden="true"`, and it takes `role` away, so it is decoration, hidden from assistive technology.

It writes these when it is connected and whenever `name`, `aria-label` or `aria-labelledby` changes. It writes nothing else; a name it does not ship draws an empty box, and the script warns in the console, once for each name it is given, not again when the icon is moved: `<insufferable-icon name="…">: not in the list of icons. An app's list is "icons" in its insufferable.config.json; the system's is src/icons.ts`.

## Reads

- **`name`,** the icon, checked against the list in `src/icons.ts`: ours, or an app's own, which its build writes in its `icons.js`.
- **`aria-label` and `aria-labelledby`,** whether it is named.
- **No class.** It has one look.
- **The tokens:** the group `ins.icon`, in `tokens/icon.tokens.json`: its type, `typography.icon`, and nothing else. Its face is the icon font, `font.family.icon`, named after the prefix as the font is, so the stylesheet names no family.

**The stylesheet draws it,** with one rule per shipped icon from its name to its character in the icon font. The build draws that font from SVG at the weight of `border.icon` (1.5 px): an icon's SVG is Tabler's outline, or ours in `icons/` when there is one.

**Its name is a ligature.** The font holds every letter, digit and hyphen the names use as an empty glyph, and the name typed in the font, `home`, draws the icon, under the default script and under Latin. A design tool that reads no stylesheet, Figma or FigCraft, names an icon this way, as Material Symbols are named. The longest names are registered first, so `check-circle` is never read as `check`.

**Its font's name** is `insufferable-icons`, and an app's is `<prefix>-icons`, so that an installed font never answers for another's. The build writes it as woff2 for a browser and as TTF to install: see [the icon font's name](../../specs.md#building-an-apps-own-stylesheet).

### The shipped icons

`src/icons.ts` lists the icons insufferable ships, by name. A name Tabler has takes Tabler's outline SVG and Tabler's own character, read from Tabler's stylesheet, since our stylesheets name some of those characters; any other name is `icons/<name>.svg`, a stroke drawing on Tabler's grid of 24 by 24, `viewBox="0 0 24 24"`, which the build refuses without, on a private-use character from U+F0000 on, a plane clear of Tabler's own. The build turns every stroke into one filled outline with [unstroke](https://github.com/tabler/unstroke), Tabler's own converter, writes the glyphs with opentype.js, and the rules. Twenty-eight icons make a font of 4.8 KB. To ship an icon, add its name to the list, and its SVG when it is not Tabler's. The list also exports the type `IconName`. A name is lower case letters and digits with single hyphens between them: what a file, a CSS attribute and a ligature can all carry.

**An app names its own icons** in its config, beside the prefix: `"icons": ["home", "search", "acme-mark"]`. The same rule holds: a Tabler name is Tabler's icon, any other is `icons/<name>.svg` beside the config, and a file of the app's wins over a Tabler icon of the same name. The build draws the font at the app's weight, names it `<prefix>-icons`, and writes the rules under the app's prefix and, in the app's layout, an `icons.js` holding the app's list, so the icon element warns against the app's icons and not ours. Without the list, the app ships ours. Five icons come with any list, since our own elements draw them: `arrow-down`, `arrow-up`, `chevron-left`, `chevron-right` and `selector`.

### Its drawing in the library

The icon's component file for the FigCraft library is not kept beside its code, as every other element's is. `scripts/figcraft.mjs` writes it on each sync, from `src/icons.ts`, into `figcraft/out/icon.component.kdl`, a folder that git ignores, and hands it to the sync with the kept ones. Its variants are the shipped icons, one per name, each the icon's character in the font, so the list in `src/icons.ts` is its one source: a kept copy would be a second source, and would fall behind the list the first time an icon is added.

## Sends

Nothing. An icon sends no event and no command.

## Default

An inline box one em square, which clips what overflows and is set on the middle of the text around it, since a box that clips takes its bottom edge as its baseline. The glyph is in the icon style, `typography.icon`, at `font.size.icon` (21 px), on a line of `font.lineHeight.tight`, in the text colour around it. It cannot be selected as text. Without a label it is decoration.

## States

None that it draws. What it is to assistive technology follows its label: an image of that name, or decoration.

## Keyboard

None. An icon is never focused; a button around it is.

## Focus

None. An icon is never focused; a button around it draws the ring.

## Right to left

Nothing. An icon mirrors nothing: a chevron that points right points right in either direction, so an app that means "next" picks the icon for its direction.

## Contrast

None of its own. Its colour is the text colour around it, so it owes what that text owes, on the same ground. Where an icon alone carries a meaning, as in an icon button, the button's pairs hold it: see [Button](./button.md#contrast).

## Without script

The same drawing: the stylesheet draws the icon, and gives its character no spoken text, so a button's name is its words. It is not marked as decoration or as an image, and a name not shipped draws an empty box with no warning.

Checked at the default and at the compact density: the close, restore, chevron, selector and search glyphs sit within half a pixel of the centre of an icon button, so the glyph's own drawing is the optical centre, and a button's hit area is the control's, unchanged. The glyph is the same size at both densities, so at the compact one it fills more of the control; the type tokens are not this element's to change.

## Not built

Sizes other than the icon style's, a filled style beside the outline, a colour of its own, icons that mirror right to left.
