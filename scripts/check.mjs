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

import { readFileSync, realpathSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { normalizeColorToSRGB01 } from '@toghen/lib';
import { failures, pairs } from '../dist/color.js';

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

/**
 * The pairs of roles the elements use, measured on the colours the app ends with: its own files come after the
 * generated theme, and a supplied resolver never met the generator. Every context the resolver declares is measured.
 * Nothing is moved, since a colour the app wrote is the app's word: throws naming the context, the pair and the app's
 * files that set either role, from `dir`, the config's folder. The first argument is what `loadSystem` gives;
 * `folders` those no app writes in, the package's `tokens/` and the generated `theme/`.
 */
export function checkContrast({ system, name, load }, folders, dir) {
  if (name !== 'insufferable') return; // writeCss says so, in its own words.
  const inside = folders.map((folder) => realpathSync(folder) + sep);
  const roles = [...new Set(pairs.flatMap(({ role, on }) => [role, on]))];
  const { tokens } = system.collections.get(name);
  const at = (tree, path) => path.split('.').reduce((node, key) => node?.[key], tree);
  // `origins` lists every file that defines a token, whatever its scheme, and those a later file overrides. So a file
  // is named only if its own value is the one read, or if it holds the token elsewhere and we cannot tell.
  const wrote = (file, path, read) => {
    const own = at(JSON.parse(readFileSync(file, 'utf8')), path)?.$value;
    if (own === undefined || JSON.stringify(own) === JSON.stringify(read)) return true;
    try {
      return String(Object.values(normalizeColorToSRGB01(own))) === String(Object.values(normalizeColorToSRGB01(read)));
    } catch {
      return false; // An alias that is not the one read, or a value no colour can be made of.
    }
  };
  // The app's files that set a token, or one it reads: a role is often changed by changing its step of the palette.
  const written = (path, mode) => {
    const read = at(tokens, path)?.get?.(mode)?.$value;
    const [, next] = /^\{(.+)\}$/.exec(read) ?? [];
    const files = (load.origins.get(path) ?? []).map((file) => realpathSync(file)).filter((file) => !inside.some((folder) => file.startsWith(folder)) && wrote(file, path, read));
    return [...files.map((file) => relative(realpathSync(dir), file)), ...(next ? written(next, mode) : [])];
  };
  const short = system.collections.get(name).getModes().flatMap((mode) => {
    const source = (role) => {
      const files = [...new Set(written(`ins.color.${role}`, mode))];
      return files.length ? ` (${files.join(', ')})` : '';
    };
    const theme = Object.fromEntries(roles.map((role) => {
      let color;
      try {
        color = normalizeColorToSRGB01(system.resolveValue(`${name}.ins.color.${role}`, mode));
      } catch (error) {
        throw new Error(`${mode}: ${role}${source(role)} cannot be measured: ${error.message}`);
      }
      const { r, g, b, a } = color;
      if (a < 1) throw new Error(`${mode}: ${role}${source(role)} is see-through, so its contrast cannot be measured. Write the colour it makes on its ground.`);
      return [role, `#${[r, g, b].map((channel) => Math.round(channel * 255).toString(16).padStart(2, '0')).join('')}`];
    }));
    return failures(theme, source).map((line) => `${mode}: ${line}`);
  });
  if (short.length) throw new Error(`The colours do not hold their contrast:\n  ${short.join('\n  ')}`);
}
