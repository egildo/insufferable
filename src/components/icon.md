# Icon

`<insufferable-icon>` naming a [Tabler icon](https://tabler.io/icons) in its `name` attribute.

```html
<insufferable-icon name="x"></insufferable-icon>
<insufferable-icon name="heart" aria-label="Favourite"></insufferable-icon>
```

- **It reads:** `name`, and `aria-label` or `aria-labelledby`. With a label it is an image with that name (`role="img"`); without one it is decoration (`aria-hidden="true"`).
- **It sends:** nothing.
- **The stylesheet draws it,** with one rule per shipped icon from its name to its character in the icon font. The build draws that font from SVG at the weight of `ins.border.icon`: an icon's SVG is Tabler's outline, or ours in `icons/` when there is one. The icon draws without script; the script only says what it means, and warns in the console about a name that is not shipped, which draws an empty box.
- **Its name is a ligature.** The font holds every letter, digit and hyphen the names use as an empty glyph, and the name typed in the font, `home`, draws the icon, under the default script and under Latin. A design tool that reads no stylesheet, Figma or FigCraft, names an icon this way, as Material Symbols are named. The longest names are registered first, so `check-circle` is never read as `check`.
- **Its font's name** is `insufferable-icons`, and an app's is `<prefix>-icons`, so that an installed font never answers for another's. The build writes it as woff2 for a browser and as TTF to install: see [the icon font's name](../../specs.md#building-an-apps-own-stylesheet).
- **Its colour** is the text colour around it; its size is the icon style's, 1.25rem.
- **Its box** is one em square and clips, and sits on the middle of the text around it.

## The shipped icons

`src/icons.ts` lists the icons insufferable ships, by name. A name Tabler has takes Tabler's outline SVG and Tabler's own character, read from Tabler's stylesheet, since our stylesheets name some of those characters; any other name is `icons/<name>.svg`, a stroke drawing on the 24px grid, on a private-use character from U+F0000 on, a plane clear of Tabler's own. The build turns every stroke into one filled outline with [unstroke](https://github.com/tabler/unstroke), Tabler's own converter, writes the glyphs with opentype.js, and the rules. Twenty-eight icons make a font of 4.8 KB. To ship an icon, add its name to the list, and its SVG when it is not Tabler's. The list also exports the type `IconName`. A name is lower case letters and digits with single hyphens between them: what a file, a CSS attribute and a ligature can all carry.

**An app names its own icons** in its config, beside the prefix: `"icons": ["home", "search", "acme-mark"]`. The same rule holds: a Tabler name is Tabler's icon, any other is `icons/<name>.svg` beside the config, and a file of the app's wins over a Tabler icon of the same name. The build draws the font at the app's weight, names it `<prefix>-icons`, and writes the rules under the app's prefix and, in the app's layout, an `icons.js` holding the app's list, so the icon element warns against the app's icons and not ours. Without the list, the app ships ours.
