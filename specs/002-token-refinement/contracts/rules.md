# Contract: the rules of the tokens, as the test holds them

The lanes meet here. The lane that writes the test writes it against this page and not against the tokens as they
are; the lanes that move the tokens make them pass it. No rule has a list of exceptions. Each failure names the
token's path, its file and the rule.

The test is `test/rules.test.ts`. It reads the token files the resolver names and the built stylesheet, through
`@toghen/lib` where it needs a resolved value, and has one test per rule, named in prose.

## The layers

| Layer | Where | May read |
|---|---|---|
| Primitive | `quanta`, `palette`, `font.size` | nothing: a literal |
| Scale | `space`, `radius`, `border`, `size`, `motion`, `shadow`, `font.family`, `font.weight`, `font.lineHeight`, `font.letterSpacing` | a primitive, or a literal where the ladder has no step (a border of 1 px, a duration) |
| Role | `color.*`, `typography.*`, `ring.*` | a primitive or a scale; the ring's colour reads the accent, a role |
| Element | every other group under `ins` | a role or a scale, never a primitive, never a literal |

## The rules

1. **An element token is an alias.** Its value is one whole reference.
2. **An element token reads no primitive.** Not a quantum, not a palette step, not a font size.
3. **A key reads its own family.** The table below; a key not in it fails until it is added here with its reason.
4. **A key is logical.** No `Top`, `Bottom`, `Left`, `Right`, `width`, `height`.
5. **A sub-element is nested.** No group at the top level is named another top-level group's name followed by a
   capital.
6. **A nested group is not a vocabulary word by accident.** A plain sub-element or variant group is not named a
   word of the vocabulary in force at its parent; a group that is so named sits where the vocabulary puts a state.
   A state re-points keys its element has at rest, so each of its tokens has a twin there; a variant is another
   shape of the element and may add what the plain shape lacks, as the round skeleton adds a width.
7. **A stylesheet reads no role or scale.** Every `t(insufferable.…)` in `src/components/*.css` names a token of
   an element.
8. **A stylesheet names no easing by keyword** but `linear`, and no colour but `currentColor`. Inside a gradient
   `transparent` draws a shape, the edge of a dot or of a sweep, and is no colour of a theme. Inside
   `@media (forced-colors: active)`, where no theme's colour is left, `GrayText` may say what is unavailable.
9. **A description is owed** by every primitive, scale step, role, palette step and every group of an element. An
   alias repeats no `$type`. The ladder is described once, itself and each of its two rows: a step of it is its
   own number and means nothing until a scale names it, so a step owes no words.
10. **A name written by hand exists.** Every `--ins-…` in `src/**/*.ts` is declared in the built stylesheet.
11. **Nothing is declared and never read,** but the steps of the ladder and of the palette, the sizes of type,
    which are primitives as the ladder's steps are, and the colour roles, which are an app's vocabulary as much
    as the kit's: every other custom property of the built stylesheet is
    read by a `var()` there, or named in `src/**/*.ts`. The icon's stroke, `border.icon`, is read by the build to
    draw the icon font and is spared too. The run prints the list when it fails.

## A key and its family

| Keys | Family |
|---|---|
| `color`, `backgroundColor`, `border…Color`, `accentColor` | `color` |
| `outlineColor` | `color`, or the ring's colour: an outline is the focus ring, but for the selected option's, which stays on a colour role |
| `padding…`, `margin…`, `gap`, `rowGap`, `columnGap`, `inset…` | `space` |
| `borderRadius` and the corners one by one, `border…Radius` | `radius` |
| `border…Width`, `textDecorationThickness`, `textUnderlineOffset` | `border` |
| `outlineWidth`, `outlineOffset` | `ring` |
| `inlineSize`, `blockSize` and their `min` and `max` | `size` |
| `fontSize` | `size.icon`, `size.iconLarge`: an icon is sized by its font, and nothing else sets a font size alone |
| `font` | `typography` |
| `fontFamily`, `fontWeight`, `lineHeight` | `font.family`, `font.weight`, `font.lineHeight` |
| `boxShadow` | `shadow` |
| `transitionDuration`, `animationDuration`, `interestDelayStart`, `interestDelayEnd`, `transitionTimingFunction`, `animationTimingFunction` | `motion` |

## Proving a rule

Each rule's test also runs on a token made to break it, in memory, and asserts the failure names it. One broken
token per rule, no fixtures on disk.

## The app's side

`scripts/check.mjs` already stops an app's build on an override of a token path that does not exist. It gains the
palette: an override of `palette.<family>.<step>` that the generated palette does not hold stops the build, naming
the path and the steps that exist. Its check is in `test/check.test.ts`.
