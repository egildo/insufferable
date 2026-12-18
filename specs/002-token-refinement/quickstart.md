# Quickstart: checking the round

Run from the repository's root. Each step says what passing looks like.

## 1. The three commands

```bash
pnpm build && pnpm typecheck && pnpm test
```

All pass. `test/rules.test.ts` runs eleven tests, one per rule of [contracts/rules.md](./contracts/rules.md), and
none carries a list of exceptions.

## 2. The stylesheet against the baseline

The baseline is the stylesheet built before the round, kept by the integrator.

```bash
diff <(sort baseline/insufferable.css) <(sort dist/insufferable.css)
```

Every line that differs is one of: a custom property respelled in [data-model.md](./data-model.md), sections 2 to
4; a role added in section 5; a value changed in section 6; a description. Nothing else.

## 3. A rule, broken on purpose

Change `ins.button.backgroundColor` in `tokens/button.tokens.json` to read `{palette.gray.100}`; run `pnpm test`.
It fails, naming the token, the file and the rule "an element token reads no primitive". Put it back.

## 4. A missed rename, on purpose

Change `--ins-size-shell-narrow` in `src/components/shell.ts` to `--ins-size-shell-wide`; run `pnpm test`. It
fails, naming the property and the file. Put it back.

## 5. The index, by eye

Serve the repository and open `dev/index.html`, light, dark, and right to left. Beside the two baseline pictures
it is the same, but for the field's placeholder, which is darker.

Then `dev/shadow.html`: every check passes, as before the round.

Then `dev/density.html`: no control, tab or pane head stands at the old height.

## 6. An app

Build the example app from its config, in `examples/app`, as the guide says:

```bash
node ../../scripts/cli.mjs build
```

It builds. Add an override of `palette.gray.975` to the example's token file: the build stops, naming the path
and the steps that exist. Remove it.

## 7. The library

```bash
FIGCRAFT_CLI=<the wrapper> pnpm figcraft --dry-run
```

It lists the variables to create and reports nothing breaking. The sync itself is run once, by the integrator;
the count of variables made and of leftovers deleted is in the ruling's record.

## Not checked by this feature

A screen reader. Firefox and Safari. Any file outside this repository that binds a variable of the library.
