# Feature Specification: The tokens, refined

**Feature Branch**: `002-token-refinement`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "batch 0, then refine all the tokens, then perfect the presentation and documentation of the basic components, then a swarm of Sonnet agents completes the give-back, then the import." This feature is the second step. Its twelve rulings were put to the author on 18 December 2026, each with a proposed answer, and ruled: "All as proposed".

## Context

The BelType studio is giving its interface back to insufferable, and will then import the kit whole. A swarm of
agents does the give-back, batch by batch. A swarm that starts on tokens which break their own rules, or which lack
the roles a tool's chrome needs, invents a token per batch. So the tokens are put in order first, by rulings, and
the swarm stands on them.

An audit of 18 December 2026 read every token file, the built stylesheet and the studio's own values. What it found:

- **The written rules are broken, and no test says so.** The specification says no element token holds a literal;
  one does. A radius reads a space, a size reads a font size, and two element tokens read a primitive, since there
  is no style for code. The only token test checks that the files are listed.
- **Two conventions name a sub-element, and three name a variant.** `tabs.tab` is nested and `comboboxOption` is a
  sibling; a variant is a vocabulary class in one group, a class of the group's own in another, and a sibling group
  in a third. The custom properties come out alike; the token tree and the FigCraft collections do not.
- **Some roles are named after one element.** `size.toast`, `size.list`, `size.dialogSmall` and `size.side` hold
  one value. Motion has no fast and slow and no easing, only `toast`, `drawer`, `hintShow`.
- **An app cannot reach everything.** The stylesheets read a scale 23 times directly, past the element's own group,
  and five values are written raw. All nine letter-spacing properties of the type styles are declared and read by
  nothing, so overriding one changes nothing.
- **A token does not say what it is.** None of the 618 element tokens has a description, nor any of the 60 palette
  steps.
- **The documents have drifted.** The typography table, the heading margin, the quanta and colour tables and the two
  lists of what an app may override disagree with the tokens or with each other.
- **About half the studio's values have no token.** A pressed neutral ground, a sunk ground, a pasteboard, an ok
  tint, a square corner, a focus ring and generic motion are missing; its hit target and text size are smaller than
  the kit's.

### The rulings, 18 December 2026

1. **Renames are allowed, once, in this round,** released as 0.3.0. No app pins the kit yet; after the studio
   imports, every rename costs twice.
2. **A sub-element is nested:** `combobox.option`, not `comboboxOption`. Nesting is the token format's own way to
   group.
3. **A variant is a subgroup named after its class:** `dialog.small`, not `dialogSmall`, since a variant is a class
   (principle 6). The meter's and the progress bar's parts stay: they are the platform's parts, not classes.
4. **A role named after one element becomes generic.** The names are proposed below and ruled at this
   specification's gate.
5. **New colour roles:** the pressed and the sunk grounds, the ok tint, and a pasteboard, the layout tools' name for
   the desk around paper; `desk` keeps meaning the app's ground. `info` and a translucent accent wash are held:
   nothing reads the first, and the studio's nine uses of the second are marks on a plain ground, which the opaque
   accent tint serves.
6. **`text.3` keeps its meaning, disabled text, and takes its name,** `text.disabled`. Two readable levels are
   enough: the studio's third grey sits beside the kit's second.
7. **The studio keeps its accent, `#1a56db`, and takes the kit's grey hue, 80.**
8. **The studio's sans is `system-ui`.** No house face is then declared in a document the studio hosts, only the
   icon font.
9. **Density is an app's partial,** with no modifier yet: the studio overrides the control height and the text size
   in its own token file, cut from the ladder (29 for its 28, 13 for its 12). The manual's "not yet" stands for the
   system, and the studio is the trial.
10. **Icons are Tabler's, and Phosphor goes.** Where Tabler has no counterpart the studio adds its own SVG through
    its config. The icon map is counted in this feature.
11. **The pressed state is the kit's solid accent.** The studio's wash measures 1.16:1 where a state's mark wants
    3:1.
12. **The pane head is the control height,** whatever that is, and not a number of its own.

### Ruled at the plan's gate, 18 December 2026

The plan put five items to the author, and he passed them as proposed: "Go, write tasks". Where one differs from
a requirement below, it is the ruling that holds.

1. The meter's and the progress bar's parts nest too, as every sub-element does; ruling 3 had left them.
2. A description is owed by every group of an element, and by a leaf only when it says what its group's does not;
   FR-013 and SC-003 had asked one of every leaf.
3. Six names: `breadcrumb.page`, `button.icon`, `toast.region`, `avatar.stacked`, `ring` for the focus ring's
   group, `motion.medium` for the toast's duration.
4. The field's placeholder reads the second text colour, since it is not disabled.
5. The letter spacing is fixed in Toghen's stylesheet writer, and the headless start in its FigCraft sync, both by
   the author.

The colour roles are spared by the rule on what is declared and never read: `sunk`, `okTint` and `pasteboard` are
added for an app to read, and FR-003 had named only the ladder and the palette.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The written rules hold, and a test says so (Priority: P1)

A maintainer, or an agent in a later batch, adds a token. If it holds a literal in an element file, reads a
primitive from an element file, aliases across types, or names a physical side, the test run fails and names the
token and the rule. The five places that break a rule today are put right.

**Why this priority**: Every later story adds or renames tokens. Without the check, each one can break a rule
unseen, and the swarm will.

**Independent Test**: Add one token that breaks each rule, in turn; each fails the test run naming the token. Remove
it; the run passes with no exception listed.

**Acceptance Scenarios**:

1. **Given** the tokens as they are today, **When** the rule check first runs, **Then** it names the five known
   violations and no element this audit did not find, or the audit is corrected.
2. **Given** the violations fixed, **When** the test run runs, **Then** it passes with no exception list.
3. **Given** an element token that holds a literal, reads a quantum, a palette step or a font primitive, aliases a
   role of another type, or is keyed by a physical property, **When** the test run runs, **Then** it fails naming
   the token's path and the rule it breaks.
4. **Given** the built stylesheet, **When** the report of unread custom properties is made, **Then** it lists only
   the steps of the ladder and of the palette that are kept on purpose, and each other entry is read or removed.

---

### User Story 2 - One vocabulary (Priority: P1)

A designer opening the FigCraft library, or a developer writing an app's token file, finds one way to name a
sub-element, one way to name a variant, and roles named for what they are. They can guess a name they have not
seen. The change is breaking, made once, released as 0.3.0, and a table says what every old name became.

**Why this priority**: It is the one moment the names can change for free. The rulings allow it once.

**Independent Test**: Read the token tree: no sibling group names a sub-element or a class variant, and no role is
named after a single element. Build the example app from its config, unchanged or changed only where the table says.

**Acceptance Scenarios**:

1. **Given** the renamed tokens, **When** the token tree is read, **Then** every sub-element is a nested group and
   every class variant a subgroup named after its class, and the meter's and progress bar's parts are as they were.
2. **Given** the renamed tokens, **When** the stylesheet is built, **Then** every custom property whose name changed
   is listed in the table with its old and new name, and every property not listed is spelt as before.
3. **Given** an app token file that names an old path, **When** the app builds, **Then** the build stops naming the
   path, as it does today for a path the system does not define.
4. **Given** the FigCraft library, **When** it is synced with breaking changes allowed, **Then** the report counts
   the variables renamed, added and removed, and they agree with the table.
5. **Given** the demo index before and after the renames, **When** the two are compared element by element,
   **Then** nothing looks different except where a ruling changed a value on purpose.

---

### User Story 3 - The roles a tool's chrome needs (Priority: P2)

An app that draws a dense tool, with pressed and sunk grounds, a pasteboard around paper, square corners, a focus
ring and quick motion, finds a role for each. Each new colour is measured against what meets it, in both schemes.

**Why this priority**: About half the studio's values have no token. Without the roles the give-back invents them.

**Independent Test**: Each new role is declared in both schemes, read by at least one element or listed as the
studio's, and the contrast gate passes with the new pairs.

**Acceptance Scenarios**:

1. **Given** the new colour roles, **When** the contrast gate runs in light and dark, **Then** every pair it lists
   passes, the pressed and sunk grounds against text and against a control's edge among them.
2. **Given** a plain control under the pointer and pressed, **When** it is drawn, **Then** each state has a ground
   of its own role, and no line colour is used as a ground.
3. **Given** `text.disabled`, **When** the tokens and the stylesheet are searched, **Then** `text.3` is gone and
   every former reader reads the new name.
4. **Given** a corner that is square, **When** its token is read, **Then** it reads a radius role and not a space.
5. **Given** an element with a focus ring, **When** its tokens are read, **Then** the ring's colour, width and
   offset come from one shared group, and an app that sets that group changes every ring.
6. **Given** an element that moves, **When** its tokens are read, **Then** its duration and its easing are roles,
   and no stylesheet names an easing by keyword.
7. **Given** text in the monospace face, **When** its tokens are read, **Then** it reads a type style for code.

---

### User Story 4 - An app's override reaches every element (Priority: P2)

A developer overrides one element's dimension or colour in their token file, and that element changes and no other.
Today 23 reads in the stylesheets go past the element's own group to a scale, so there is nothing to override.

**Why this priority**: It is the kit's promise to an app, and the studio's partial for density depends on it.

**Independent Test**: No stylesheet of an element reads a scale or a colour role directly. An app partial that sets
the control height and the text size to the studio's draws every control, tab and pane head at that height.

**Acceptance Scenarios**:

1. **Given** the element stylesheets, **When** they are searched, **Then** none reads a role directly: each read is
   a token of the element's own group.
2. **Given** the five values written raw today, **When** the stylesheets are searched, **Then** each is a token, or
   is listed as geometry with its reason.
3. **Given** an app partial with a control height of 29 and a text size of 13, **When** the demo index is built with
   it, **Then** every control, tab and pane head follows, and nothing keeps 34.
4. **Given** the option of a menu, of a listbox and of a combobox, **When** the three are drawn side by side,
   **Then** they share padding and a focus mark, or the difference is written with its reason.
5. **Given** a type style whose letter spacing an app overrides, **When** the page is drawn, **Then** every element
   that uses the style follows.

---

### User Story 5 - A token says what it is, and the documents agree (Priority: P3)

A designer hovering a variable in FigCraft, or a developer reading a token file, reads what the token is for. The
specification's tables say what the tokens say.

**Why this priority**: It serves every reader and blocks nothing.

**Independent Test**: Every token has a description, and a test fails when one has none. Each number in the
specification's token tables is the tokens' own.

**Acceptance Scenarios**:

1. **Given** the token files, **When** the test run runs, **Then** it fails for any primitive, role, palette step
   or element token with no description.
2. **Given** the typography, quanta and colour tables and the heading margin in the specification, **When** each
   figure is checked against the tokens, **Then** it agrees, and the rulings they came from are named.
3. **Given** the two lists of what an app may override, **When** they are compared, **Then** they are one list,
   and it names motion and the focus ring.
4. **Given** an app token file that misspells a palette step, **When** the app builds, **Then** the build stops
   naming the path.

---

### User Story 6 - The studio's values have a home (Priority: P3)

Whoever writes the studio's config, and every agent of the give-back, reads one table: each of the studio's values
beside the token it becomes, or the reason it is dropped; and each icon the studio draws beside its Tabler name, or
marked as the studio's own SVG.

**Why this priority**: It is the last thing before the swarm, and it needs the roles of the stories above.

**Independent Test**: The table has a row for each of the studio's 34 custom properties and for each icon name the
studio's source uses, and no row is empty.

**Acceptance Scenarios**:

1. **Given** the studio's custom properties, **When** the table is read, **Then** each is mapped to a token, to an
   override in the studio's partial, or to "dropped" with a reason.
2. **Given** the rulings on the studio's look, **When** the table's draft of the studio's config is read, **Then**
   it names the accent `#1a56db`, the grey hue 80, `system-ui`, a control height of 29 and a text size of 13.
3. **Given** every icon name in the studio's source, **When** the icon map is read, **Then** each has a Tabler name
   that exists, or is marked as an SVG the studio adds.

### Edge Cases

- A rename that changes a custom property's spelling: listed in the table; an app's CSS that set the old property
  is not stopped by any build, so the changelog says so.
- A variant subgroup whose name is also a vocabulary word of another axis: the plan checks that the stylesheet
  writer spells it as a class and not as a state.
- The FigCraft sync refused the subgroup form for the dialog's variants in November, as breaking. With breaking
  allowed it should pass; if it does not, the dialog's sibling groups stay and the ruling's record says why.
- The toast's duration, 233 ms, is neither the fast nor the slow step: it takes one of them by eye on its page, or
  a middle step is added.
- A new colour that cannot hold its contrast in one scheme: it moves along its ramp, as a brand colour does, and
  the measured ratio is written.
- A palette description: the palette is generated, so its descriptions come from the generator's config or a step
  after it, never from an edit by hand.
- The dead letter-spacing properties may be the stylesheet writer's to fix, upstream; if so, the elements read the
  style's own property until it is.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The test run MUST fail, naming the token and the rule, when an element token holds a literal, reads
  a quantum, a palette step or a font primitive, aliases a role of another type, or is keyed by a physical property.
- **FR-002**: The five violations the audit found MUST be fixed without an exception list: the drawer's zero
  width, the status radius, the chip's remove size, and the two monospace reads.
- **FR-003**: A report MUST list every custom property declared and never read; each entry MUST be read, removed,
  or kept as a step of the ladder or the palette.
- **FR-004**: Every sub-element group MUST be nested under its element, and every class variant MUST be a subgroup
  named after its class; platform parts are left as they are.
- **FR-005**: Every role named after a single element MUST take a generic name, or keep its name with a written
  reason; roles that hold one value for one meaning MUST become one role.
- **FR-006**: A table MUST give every renamed token path and every custom property whose spelling changed, old
  beside new, and the changelog MUST carry it under 0.3.0.
- **FR-007**: The colour roles MUST gain a pressed ground, a sunk ground, an ok tint and a pasteboard, in both
  schemes; `text.3` MUST become `text.disabled` with its meaning unchanged.
- **FR-008**: Every pair a new colour forms with text or with a control's edge MUST be in the contrast gate, and
  the gate MUST pass in both schemes.
- **FR-009**: The scales MUST gain a square radius, a fast and a slow duration, an easing, and one group for the
  focus ring's colour, width and offset; the type styles MUST gain a style for code.
- **FR-010**: No element stylesheet MAY read a role directly or name an easing by keyword; each of the five raw
  values MUST become a token or be listed as geometry with its reason.
- **FR-011**: The options of the menu, the listbox and the combobox MUST share their padding and their focus mark,
  or state the difference.
- **FR-012**: Overriding a type style's letter spacing MUST change every element that uses the style.
- **FR-013**: Every primitive, role, palette step and element token MUST carry a description, and the test run
  MUST fail when one does not; a type repeated on an alias MUST be dropped.
- **FR-014**: The specification's token tables, the heading margin and the override lists MUST agree with the
  tokens; the guide and the manual MUST name the same list of what an app may override.
- **FR-015**: An app's build MUST stop, naming the path, on an override of a palette step that does not exist.
- **FR-016**: An app partial MUST be able to set the control height and the text size, and every control, tab and
  pane head MUST follow; a demo page MUST show the kit under the studio's two values.
- **FR-017**: The feature MUST deliver the studio's value map and icon map as documents of this feature, and MUST
  change no file of the studio.
- **FR-018**: The FigCraft library MUST be synced once, with breaking changes allowed, and the variables renamed,
  added and removed MUST be counted in the ruling's record.
- **FR-019**: `specs.md`, `manual.md`, `guide.md`, `decisions.md` and the changelog MUST say what changed, and the
  rules of the vocabulary MUST be written where the token rules are today.

### Key Entities

- **The rename table**: every old token path beside its new one, and every custom property whose spelling changes.
  The plan delivers it whole, for the author's gate, before a token is renamed.
- **The names proposed for the generic roles**, to be ruled at this specification's gate:

  | Today | Proposed | Why |
  |---|---|---|
  | `size.hint`; `size.toast`, `size.list`, `size.dialogSmall`, `size.side`; `size.measure`, `size.sideMax`; `size.dialogLarge` | `size.measure.1` to `size.measure.4` (199, 322, 521, 610) | Each caps a line's length, which typography calls the measure; numbered as space and radius are |
  | `motion.hintHide`; `motion.hintShow`, `motion.drawer` | `motion.fast` (144 ms); `motion.slow` (377 ms) | What they are; `spin` and `sweep` name a motion and stay |
  | none | `motion.ease` | The one curve the elements share |
  | `typography.tag` | `typography.caps` | Small spaced capitals; Material calls the same style "overline" |
  | `typography.dock` | `typography.caption` | A word under an icon is a caption; `small` then stops claiming the word |
  | none | `typography.code` | Text in the monospace face |
  | `color.text.3` | `color.text.disabled` | Its meaning, said |
  | none | `color.fillDeep` | The fill while pressed, as `accentDeep` is the accent while pressed; the ground under the pointer is `fill` already, by its description |
  | none | `color.sunk`, `color.okTint`, `color.pasteboard` | A ground below the page; the ok beside the danger and warn tints; the desk around paper |
  | none | `radius.0` | A square corner, so a radius never reads a space |
  | none | `focus.color`, `focus.width`, `focus.inset`, `focus.outset` | The ring, written 17 times today |

- **The studio's value map**: the studio's 34 custom properties and its raw values, each beside a token, an
  override or "dropped".
- **The icon map**: every icon name in the studio's source beside a Tabler name or "the studio's own SVG".

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The rule check finds no violation in the tokens, and each of its rules is proved by a token that
  breaks it.
- **SC-002**: No element stylesheet reads a role directly: 23 such reads today, none after.
- **SC-003**: Every token has a description: none of 618 element tokens and none of 60 palette steps today, all
  after.
- **SC-004**: Every renamed name is in the table, and the demo index looks the same before and after except where a
  ruling changed a value.
- **SC-005**: The contrast gate passes in both schemes with the new pairs in it.
- **SC-006**: The demo index drawn under the studio's control height and text size shows no control, tab or pane
  head at the old height.
- **SC-007**: Each of the studio's 34 custom properties and each of its icon names has a row with an answer.
- **SC-008**: `pnpm build`, `pnpm typecheck` and `pnpm test` pass, and the example app builds from its config.

## Assumptions

- The author releases 0.2.0 before this feature's release, and tags 0.3.0 himself.
- `figcraft-cli` and `@toghen/figma` run the sync on this machine; the sync has broken against the CLI before, and
  if it does again the feature reports it and the library waits.
- A fix to how the stylesheet writer emits a type style's letter spacing, if it is needed upstream, is the
  author's to release; this feature does not wait on it.
- The palette generator accepts descriptions through its config, or a step after it writes them; which is a
  research item of the plan.
- A density modifier, the `info` role, a translucent accent wash and any new element are out of scope.
- The studio's files, its config among them, are written in the last phase of the give-back, from this feature's
  two maps.
- Node 24 or later, pnpm, as today.
