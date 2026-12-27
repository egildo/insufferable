# Phase 3, first · What a theme can change

A theme is a set of choices an application can make together, with an account of what will still hold when it makes them. To test that definition, put the same form in two tools. Change the type, measure, corners, ink, accent and the amount that fits on a line. Keep the question, answers, source order, key travel, command, focus after refusal and submitted values. Check that the selected answer can still be found.

This is a proposal for the first part of Phase 3. Settle the technique with the author and exercise it before distributing the [component work](3-refactor.md). The visual judgement of the default belongs to [Phase 5](5-ultramarine.md).

## Start with the distinctions we have

| Choice | Where it lives today | Useful counterexample |
| --- | --- | --- |
| The scheme in use | `color-scheme` on a page, host or subtree. The resolver's `theme` modifier has light and dark colour contexts emitted with `light-dark()` | A dark panel on a light page also affects native controls. It need not rename a single colour |
| The app's character | The coordinated roles and scales it overrides, its type, corners, icon choices and brand. The config key `theme` generates only part of this | A warm brand can appear in both schemes. Changing a hue alone says little about a whole theme |
| Density | Two app choices in [the density proof](../../dev/density.html), with the body style on [body or host](../../src/base.css) | A compact editor must leave the reader's rem alone. Scaling the root shrinks the entire ladder |
| A kind of thing | A scoped class such as `fieldset.segmented` or `button.solid` | Selecting a segment leaves the kind of group intact |
| A fact in the interaction | Native state, an ARIA attribute or a documented relationship, spelled in the [vocabulary](../../tokens/vocabulary.tokens.json) or locally | A change of theme cannot press a button, turn a table into a grid or change the value of a switch |
| A particular composition | The app's unlayered stylesheet and content | The quince drawing, the available room for a date and the precise location of a studio pane are poor candidates for global tokens |

Read [the token research](../../specs/002-token-refinement/research.md) alongside the installed versions of `@toghen/lib` and `@toghen/postcss`. In the neighbouring Toghen checkout the corresponding texts are `lib/model.md` and `postcss/reference.md`. Toghen can express choices insufferable has never offered. The kit narrows those possibilities deliberately. Its [eleven rules](../../specs/002-token-refinement/contracts/rules.md) require a state to re-point a key present at rest. A variant may add a key. The kit uses the platform's own spellings even when a general example in a tool uses data attributes.

A name alone can change a drawing. In [the breadcrumb experiment](../../specs/002-token-refinement/research.md#a-vocabulary-word-cannot-name-a-sub-element), `breadcrumb.current` accidentally named a state of the whole list. The page lost its colour in a successful build. Compare [the variant experiment](../../specs/002-token-refinement/research.md#a-variant-is-a-plain-subgroup-applied-by-the-stylesheet) before adding a vocabulary value. A class can select a plain subgroup explicitly, as the sheet does for pill tabs. Turning every class into a vocabulary entry would also change how FigCraft groups the variables.

## Trace one choice in both directions

1. Inspect [the resolver](../../tokens/insufferable.resolver.json), [light](../../tokens/theme.light.tokens.json) and [dark](../../tokens/theme.dark.tokens.json). For an ordinary tab, `ins.tabs.tab.selected.borderBlockEndColor` aliases `ins.color.accent`, which reads `palette.blue.600` in light and `palette.blue.200` in dark. The focus outline reads the ring. Find both paths in [the tab tokens](../../tokens/tabs.tokens.json).
2. Follow [the layers and mixins](../../src/index.css), [contexts](../../src/tokens.css) and [the tab rule](../../src/components/tabs.css). Build and inspect the emitted declarations and winning selectors. Compare selected, selected plus focus, hover plus disabled, and the pill variant. Test simultaneous states. Toghen considers how many parts match and their vocabulary order. Reading the JSON in file order is insufficient.
3. Change the role in a root override, then the tab alias alone in an app build. Predict which ring, link, selected edge and ink button should change. Read computed styles and the [tab drawing](../../src/components/tab.component.kdl). Trace an unexpected result back to its source. Do the same for [the tree](../../tokens/tree.tokens.json), where the holder's focus changes the treatment of a selection.
4. Repeat with a nested scheme. Separately try a nested override of a role. A custom property inherited after its references were resolved on an ancestor may retain the ancestor's answer. Test where the aliases are declared before promising arbitrary subtree theming. Keep the supported root and host examples explicit.

The invariant is the four layers in [the token specifications](../../specs.md#tokens). Primitives give the raw material. Scales choose steps. Roles give them a purpose. Element tokens name a property of a particular part and alias a role or scale. Keep logical keys and the element's own group in its sheet. A role is warranted when several uses should change together for the same reason. Find a plausible app that would want them to diverge before merging two equal values.

## Keep the three ways in

- **An override.** Try the [terracotta switch](../../dev/page.css) on the document and a corresponding unlayered rule on `:host` in [the shadow proof](../../dev/shadow.html). Keep the accent family together, including the text on it. A hand override needs its own measurements. Check `color-scheme`, the adopted sheet and the document's font declarations.
- **An app build.** In a disposable copy of [the example](../../examples/app/insufferable.config.json), run `node scripts/cli.mjs build <path-to-config>` from the repository. Follow [the wiring study](../../specs/001-app-wiring/research.md), [composition](../../scripts/config.mjs), [generation](../../scripts/theme.mjs) and [checks](../../scripts/check.mjs). Inspect the written resolver. Base precedes app, then the theme modifier. Within each context the system comes first, generated roles next, app partials last. Verify square corners, family choice, icon weight, custom glyph and prefix in actual output. The prefix changes element names and names the icon font. Commands, classes and token paths stay familiar.
- **A supplied resolver.** Exercise the [guide](../../guide.md#what-you-may-change) and [schema](../../contracts/config.schema.json) with a resolver of the app's own, optionally with `out`. It replaces composition. Verify the document name, contexts, prefix, icon family, known paths and failure messages. Keep the W3C [Format](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) and [Resolver](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/) documents readable by the other tools.

## A contrast check with a surprising result

At `cda1976`, a temporary app build accepted text the same colour as its surface. The two builds below were run with Node 25.6.1. This was an inspection of the emitted stylesheet. No browser or assistive technology was involved.

1. In a fresh temporary directory create `insufferable.config.json` containing just the complete `theme` member from [the example config](../../examples/app/insufferable.config.json). Build it with the CLI above. In light, `--ins-color-text-1` reads `--palette-gray-950` and `--ins-color-surface` is `#fcfbf9`.
2. Beside it write `override.json` as follows and add `"light": ["override.json"]` beside `theme` in the config. Build again.

```json
{ "ins": { "color": { "text": { "1": { "$value": "{ins.color.surface}" } } } } }
```

3. Both runs exited successfully. The light arm of `--ins-color-text-1` now reads `var(--ins-color-surface)`. That pair has a ratio of 1:1, where [the pair list](../../src/color.ts) asks for 4.5:1. Generation checks its own roles before the later app partial is composed. A valid path passes the path check.

Decide the guarantee. I recommend measuring the named pairs again on the final resolved light and dark roles for app builds, reporting the scheme, pair, source and threshold. Keep automatic adjustment within brand generation. An explicit app value should never be silently rewritten. Compare with documenting a narrower guarantee, including compatibility for existing builds and custom resolvers. The author should rule before introducing a new failure. Neither option can certify arbitrary CSS written afterwards or the background under every possible element.

## Before the first parallel change

Leave a short contract with a worked override, a generated theme, a supplied resolver, a failing example and a table of what each route checks. Exercise [theme](../../test/theme.test.ts), [configuration](../../test/config.test.ts), [token rules](../../test/rules.test.ts) and [the build](../../test/build.test.ts). For every new foreground and background record where they meet, the applicable threshold, the result in each scheme and whether the gate covers them. Check cut-off focus, user colours and loss of motion separately. A ratio cannot prove geometry.

Settle any shared changes to the resolver, vocabulary, scales, names, contrast list and tests in one place. Demonstrate ordinary and compact use in the notebook and studio, then a different consumer. Check which bindings survive in FigCraft and name what cannot be drawn. An app-specific FigCraft library is still listed under [Not yet](../../guide.md#not-yet). Publish the agreed constraints to the workers with the revision on which they were proved.
