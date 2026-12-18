/**
 * The check that stops a build on a token path the system does not define. A typo in an override, `ins.radius.3` for
 * `ins.radius.2`, would otherwise become a custom property nothing reads, and the page would look wrong without a word.
 *
 * What `@toghen/lib`'s `origins` holds, measured on 7 November 2026 against version 0.1.1, with a resolver named
 * `m` and one named `ins`: a key is the token's whole path as the file writes it, so `ins.radius.1` keeps
 * its `ins` whatever the collection is called, and groups are not keys. A file is named as its `$ref` led there, with
 * `.` and `..` folded but symbolic links kept, so a package reached through `node_modules` is named under
 * `node_modules` while `systemDir` may be its real folder: both sides are compared by their real paths. A source
 * written inline in a resolver is attributed to the resolver document, and contexts of a modifier count as any set.
 */

import { realpathSync } from 'node:fs';
import { sep } from 'node:path';

/**
 * Every `ins.*` path an app file defines must also be defined by a system file, and every `palette.*` step by the
 * generated palette. `origins` is @toghen/lib's `result.origins`; `systemDir` the package's `tokens/` folder, absolute;
 * `palettes` the palette files the theme script wrote for this app, absolute, none when the app has no theme.
 * Throws naming the first path and file, and for a palette step the steps its family has.
 *
 * The generated palette is gosfuig's: the system's own, and the one the theme script writes beside an app's config.
 * Both are named by their place and not by their file's name, so that a file of the app's own called
 * `palette.tokens.json` is not taken for one. A step written anywhere else, `palette.gray.975` in an app's token file,
 * would be a colour the generator never made, outside the ramp the contrast gate measured.
 */
export function checkOverrides(origins, systemDir, palettes = []) {
  const system = realpathSync(systemDir) + sep;
  const inSystem = (file) => realpathSync(file).startsWith(system);
  const written = new Set(palettes.map((file) => realpathSync(file)));
  const generated = (files) => files.some((file) => inSystem(file) || written.has(realpathSync(file)));
  const steps = new Map();
  for (const [path, files] of origins) {
    const [root, family, step] = path.split('.');
    if (root === 'palette' && generated(files)) steps.set(family, [...(steps.get(family) ?? []), step]);
  }
  for (const [path, files] of origins) {
    if (path.startsWith('ins.') && !files.some(inSystem)) {
      throw new Error(`The token ${path} in ${files[0]} is not one of the system's: a path under ins must exist in the system; an app's own tokens take the app's own group.`);
    }
    if (path.startsWith('palette.') && !generated(files)) {
      const family = path.split('.')[1];
      const held = steps.has(family) ? `the steps of ${family} are ${steps.get(family).join(', ')}` : `it has no family ${family}; its families are ${[...steps.keys()].join(', ')}`;
      throw new Error(`The token ${path} in ${files[0]} is not a step of the generated palette: ${held}. A step comes from the palette's config, through the generator.`);
    }
  }
}
