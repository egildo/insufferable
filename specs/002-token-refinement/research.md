# Research: The tokens, refined

Measured on 18 December 2026 at the release commit of 0.2.0, by four read-only agents and checked by the integrator
where a finding changes a ruling. Every experiment ran on a copy; no tracked file changed.

## Nesting a sub-element costs nothing in the stylesheet

- **Decision**: every sibling group that names a sub-element moves under its element as a plain nested group.
- **Rationale**: the stylesheet writer spells a custom property and a mixin from the path, camelCase turned to
  kebab and the segments joined, so `comboboxOption` and `combobox.option` both give `--ins-combobox-option-…`.
  Tried on all 25 prefixed siblings at once with the stylesheets untouched: the built sheet was byte-identical
  but for the breadcrumb's current page. The old and the new spelling cannot stand side by side, since the writer
  refuses two groups that give one mixin; a family is therefore moved in one step.
- **Alternatives considered**: leaving the siblings and writing the convention down as it is (rejected: ruling 2).

## A vocabulary word cannot name a sub-element

- **Decision**: the breadcrumb's current page becomes `breadcrumb.page`, and the focus ring's group is `ring`,
  never `focus`.
- **Rationale**: a group is a state or a variant when its name is a word of the vocabulary in force at its parent,
  and nothing else decides it. `breadcrumb.current` was read as the state "current" of the list itself, silently:
  the current page lost its colour and no build failed. A group `ins.focus` is read by the FigCraft sync as a state
  of a component called `ins`, with a warning. The only switch the writer has, `parts: false`, clears every state
  of the parent. The words in force at the root: solid, plain, danger, selected, pressed, current, open, invalid,
  hover, active, focus, disabled.
- **Alternatives considered**: keeping `breadcrumbCurrent` as the one sibling left (rejected: an exception the test
  would have to list); `breadcrumb.item.current`, an item group with the vocabulary's own state (rejected: the
  breadcrumb's links are plain links, and a group with one state and no rest is more than the two tokens need).

## A variant is a plain subgroup, applied by the stylesheet

- **Decision**: `dialogSmall`, `dialogLarge`, `dialogAlert` and `dialogFloating` become `dialog.small`, `.large`,
  `.alert` and `.floating`, plain nested groups, as `tabs.pill` already is. The dialog's stylesheet keeps its four
  rules. They are not declared in the dialog's vocabulary.
- **Rationale**: as plain subgroups the built sheet is byte-identical, and a real sync on a copy of the library
  made four new variables, rebound the dialog's set and needed no breaking flag. Declared as variants of the
  vocabulary the names also hold, but the selectors move into the dialog's rule at a lower specificity, and the
  sync does again what was refused in November: the rest value moves to the `variant` collection and the old
  variable is removed, reproduced on a copy. That collection has room for two more modes only.
- **What stays as it is**: the variants that already are states of the vocabulary (`button.solid`, `status.ok`,
  `callout.warn`, `drawer.start`, `skeleton.circle`). Each overrides keys its element has at rest, which is what a
  vocabulary variant is for. One convention on the surface, a subgroup named after its class; two mechanisms under
  it, told apart by whether the variant re-points the rest's own keys.
- **Found on the way**: `skeleton.circle` is written twice, once by the vocabulary and once by a rule in the
  stylesheet. The rule goes.

## The platform's parts nest too

- **Decision, beyond ruling 3 and put to the author at this plan's gate**: `progressValue`, `progressBusy`,
  `meterOptimum`, `meterSuboptimum` and `meterWorst` become `progress.value`, `progress.busy`, `meter.optimum`,
  `meter.suboptimum`, `meter.worst`.
- **Rationale**: ruling 3 left them as they are because they are not classes. They are sub-elements, the
  platform's pseudo-elements, exactly as `dialog.backdrop`, `field.placeholder` and the slider's track and thumb
  are; nesting them is free, tried, and leaves one convention where there would be two.
- **Alternative**: they stay, and the vocabulary's rules name them as the exception.

## The option family: what the three share

- **Decision**: the options of the menu, the listbox and the combobox keep three groups and read the same roles
  for padding and for the focus mark; where one differs the difference is written in its description.
- **Rationale**: a shared `option` group would be a role named after an element, which ruling 4 removes. The
  recount's side-by-side table is the lanes' starting point.

## The roles: what merges, what stays

- **Decision**: the names ruled at the specification's gate, with four findings of the recount:
  - **The toast's 233 ms becomes `motion.medium`.** With fast at 144 and slow at 377 the three are consecutive
    steps of the ladder. Taking fast or slow would change how the toast moves.
  - **Four roles stay, with their reason written:** `size.dock`, `size.sideMin`, `size.shellNarrow` and
    `size.shellPhone`. Each is the shell's own measure, read by the shell alone; 233 is not a step of the measures,
    and the two widths at which the shell changes are read by name from the shell's script.
  - **The placeholder is not disabled text.** Of the nineteen readers of `text.3`, eighteen are disabled states
    and one is the field's placeholder. It moves to `text.2`: a placeholder is a hint to be read. The one visible
    change of the round that no ruling names.
  - **The pressed neutral ground exists unnamed.** Six elements read `line`, an edge's colour, for their ground
    while pressed. `fillDeep` takes that value in each scheme, so nothing changes to the eye.
- **`size.measure` is a token today and becomes a group,** so its two readers move in the same step as the roles.
  Every other new role is added beside the old one, and the old ones are removed last, when the build proves no
  reader is left.

## The focus ring

- **Decision**: a group `ring` with `color`, `width`, `inset` and `outset`. The seventeen elements that draw an
  outline read it; `border.inset` and `border.outset` move there. The listbox's ring on a selected option keeps
  reading the text-on-accent colour.
- **Rationale**: the ring is written seventeen times with one width and two offsets; an app that wants a thicker
  or a differently coloured ring overrides one property. "Focus ring" is the platform documents' own name.

## What counts as a primitive

- **Decision**: an element token may read a role, or a scale for the key the scale is made for: `fontFamily` reads
  `font.family`, `fontWeight` reads `font.weight`, as `gap` reads `space` and `borderRadius` reads `radius`. A font
  size is read only inside a type style; the size of a box reads `size`. The quanta and the palette are read by
  roles and scales only.
- **Rationale**: the recount found six "primitive" reads. Two set a weight and two a family, on elements that
  inherit the rest of their type: a whole type style there would also set a size. The remaining two are the chip's
  remove button taking the icon's font size as its width; it gets `size.icon`.
- **Consequence**: `typography.code` is added and read by the property name and the log's time, which are the two
  monospace reads, only if their type comes out unchanged; otherwise they keep reading the family and the style is
  first read by the keycap of the next feature. The lane measures the computed font before and after and says
  which.

## Physical keys

- **Decision**: the nine tokens keyed `borderBottom…` and `borderTop…` become `borderBlockEnd…` and
  `borderBlockStart…`. Their nine custom properties change spelling and are in the rename table.

## Direct reads and raw values in the stylesheets

- **Decision**: the 28 calls that read a role or a scale from a stylesheet become element tokens that alias it,
  read by the stylesheet through the element's own token or mixin. Of the 173 declarations with a literal, 159 are
  geometry and are listed with their reason in the vocabulary's rules; 14 become tokens.
- **Rationale**: the earlier count of 23 was of declarations; the calls are 31, three of which already read an
  element's own token. An element token is what an app overrides.
- **The easing**: no stylesheet names a timing function for a transition, so the browser's `ease` applies. The
  new `motion.ease` holds that curve, `cubic-bezier(0.25, 0.1, 0.25, 1)`, as a W3C `cubicBezier` token, which the
  writer emits. The drawer and the toast gain a timing-function token that reads it: nothing changes to the eye
  and the curve becomes an app's to override. The loops keep `linear`, a constant speed, as geometry. The
  skeleton's pulse reads `motion.ease` in place of the keyword `ease-in-out`, checked by eye.

## Letter spacing: one line, upstream

- **Decision**: the fix is made in Toghen's stylesheet writer, by the author's word, and this feature takes the
  release that carries it. If none is out when the lanes are integrated, the requirement is reported open.
- **Rationale**: confirmed in the built sheet: nine `--ins-typography-…-letter-spacing` properties are declared
  and none is read, because an element that aliases a type style gets its letter spacing from the primitive, not
  from the style's own property. On a patched copy of the installed writer, 74 lines changed, all letter spacing,
  and all nine were then read. No option does this, and inside insufferable the only route is to stop aliasing
  whole styles.
- **Not as the specification's edge case said**: "the elements read the style's own property until it is" has no
  small form; the plan does not build it.

## The stylesheet writer's version

- **Decision**: the first step of the integration is moving `@toghen/postcss` and `@toghen/lib` from 0.1.1 to the
  current release, alone, with the built sheet compared.
- **Rationale**: every experiment ran on the installed 0.1.1; the checkouts are at 0.2.0 and 0.2.2, whose naming
  code reads the same and also escapes characters that are not identifiers. Not run.

## A missed rename

- **Decision**: one new test reads every `--ins-…` name written by hand in the scripts of `src/` and fails when the
  built sheet does not declare it.
- **Rationale**: a stylesheet or a token that still reads a removed path stops the build by name, and so does an
  `@apply` of a removed mixin. What fails silently: the two names the shell's script reads, the two the tooltip's
  reads, the documents, and an app's own overrides. The changelog's table is the only guard for the last.

## The FigCraft library

- **Decision**: one sync after the lanes are integrated, by the integrator. The component files are edited with
  each rename, in the same lane. The variables left behind are counted and deleted in the same sitting.
- **Rationale**:
  - **The dry run does not run today.** The current `figcraft-cli` refuses the bare headless command that
    `@toghen/figma` starts. A wrapper named by `FIGCRAFT_CLI`, which adds the two automation roots, makes it run;
    the fix belongs in `@toghen/figma` and is the author's.
  - **A rename is neither breaking nor a rename there.** The new path gets a new variable; the old one stays,
    bound to nothing. The library's own sets rebind, provided the component file names the new path: 297
    references name a token by path, 72 of them a sibling group.
  - **A description is not carried.** The sync writes none, for a token or a group; the library's 629 variables
    have empty descriptions today though 66 tokens carry one.
  - **A `cubicBezier` token is skipped and counted,** as the durations are.
- **Not checked**: which other files use the library and would keep pointing at an old variable.

## Where descriptions are written, and how many

- **Decision, a change to the specification's FR-013 put to the author at this plan's gate**: a description is
  owed by every primitive, every role, every step of the palette and every group of an element, its states and
  variants among them. A leaf of an element carries one only when it says what its group's does not.
- **Rationale**: an element has 618 leaves. A description of `button.hover.backgroundColor` can only say "the
  button's ground under the pointer", which is the path again, and the house rule removes a comment that repeats
  the code. The group is where there is something to say: why the pressed button is solid, why the tab's ring is
  inset. 93 groups have one today and 166 do not.
- **The palette**: the generator accepts no description and writes none. A few lines after it in the `palette`
  script add one per family and per step, from words kept in the palette's config under each family's
  `$extensions`, which the generator carries and never reads. The generated file is still never edited by hand.
  The theme script, which runs the generator for an app's accent, gets the same lines.

## The studio's two maps

- **Decision**: two documents of this feature, written by a lane that reads the studio and writes nothing there.
- **Rationale**: the specification's FR-017. The recount found no reader of any renamed role in the studio.
