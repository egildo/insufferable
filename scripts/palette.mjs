/**
 * The palette's words. The generator, gosfuig, accepts no description and writes none, and the generated file is
 * never edited by hand; so the words live in the palette's config, under each family's `$extensions.insufferable`,
 * which the generator carries and never reads, and these lines put them on the generated file after it runs. The
 * `palette` script runs them on the system's own palette; the theme generator calls `describePalette` on an app's.
 *
 * A family's description is what the family is for, then what a step's number means. A step's says where it stands
 * on the ramp and at what lightness, and whether a lock in the config holds it rather than the ramp; no value is
 * touched.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Returns the generated palette with a `$description` on each family and each step; the config holds the words. */
export function describePalette(tokens, config) {
  const palette = {};
  for (const [name, family] of Object.entries(tokens.palette)) {
    const spec = config.families.find((f) => f.name === name);
    const words = spec?.$extensions?.insufferable;
    if (!words) throw new Error(`The palette's config has no words for the ${name} family, under $extensions.insufferable.`);
    const { $description, ...rest } = family;
    const steps = Object.keys(rest).filter((key) => !key.startsWith('$'));
    const described = { $description: `${words.description} ${words.steps}` };
    for (const [key, value] of Object.entries(rest)) {
      if (key.startsWith('$')) { described[key] = value; continue; }
      const { $description: _, ...step } = value;
      const lock = spec.locks?.[key];
      const held = lock ? ` A lock in the config holds it at ${lock}; the ramp does not place it.` : '';
      described[key] = {
        $description: `Step ${steps.indexOf(key) + 1} of ${steps.length} from the lightest, at lightness ${step.$value.components[0]} in OKLCH.${held}`,
        ...step,
      };
    }
    palette[name] = described;
  }
  return { ...tokens, palette };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = (path) => resolve(fileURLToPath(new URL('../', import.meta.url)), path);
  const read = (path) => JSON.parse(readFileSync(at(path), 'utf8'));
  const described = describePalette(read('tokens/palette.tokens.json'), read('tokens/palette.config.json'));
  writeFileSync(at('tokens/palette.tokens.json'), `${JSON.stringify(described, null, 2)}\n`, 'utf8');
}
