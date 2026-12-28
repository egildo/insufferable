/**
 * The theme generator. From a small config, a brand hue, the neutrals' warmth and the fonts, it writes the token
 * files an app's resolver lists after the system's own: a palette, the roles that name the brand, and the fonts.
 * `insufferable build` runs it from the `theme` key of an app's config; see `config.mjs`.
 *
 * The palette is gosfuig's, the system's own families with the neutral's hue and chroma changed and a `brand`
 * family added, described by the same lines as the system's own (`palette.mjs`), the brand in the blue's words. The
 * roles are not a second table: they are the system's own theme files with every reference to the blue family
 * pointed at the brand, so a change to the system's roles reaches every generated theme. Four
 * roles are written values tied to the neutral, the paper, the raised surface, the text on the ink (the paper again) and the dark desk, and are computed.
 * The gate then measures every pair the elements use, in both themes. A solid brand role that falls short moves
 * along the ramp until it holds, as the dark tint may by one step, and the generator says so; a theme that cannot hold
 * is refused, and nothing is written. What the app's own files change afterwards, `checkContrast` measures.
 */

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { failures, oklchToHex } from '../dist/color.js';
import { describePalette } from './palette.mjs';

const at = (...parts) => resolve(fileURLToPath(new URL('../', import.meta.url)), ...parts);
/** gosfuig's command line, found as Node finds the package. */
const gosfuig = resolve(dirname(fileURLToPath(import.meta.resolve('gosfuig'))), 'bin.js');
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const color = (hex) => ({
  colorSpace: 'srgb',
  components: [1, 3, 5].map((i) => Math.round((Number.parseInt(hex.slice(i, i + 2), 16) / 255) * 10000) / 10000),
  hex,
});

/** The palette config: the system's own, the neutral changed, the brand added in place of the blue. */
function paletteConfig(config) {
  const base = read(at('tokens/palette.config.json'));
  const families = base.families.flatMap((family) => {
    if (family.name === 'gray') return [{ ...family, hue: config.neutral.hue, chroma: { kind: 'constant', value: config.neutral.chroma } }];
    if (family.name === 'blue') {
      // The brand takes the blue's place and its words: it is the accent the words describe.
      const brand = { name: 'brand', hue: config.brand.hue, $extensions: family.$extensions };
      if (config.brand.lock) brand.locks = { 600: config.brand.lock };
      return [brand];
    }
    return [family];
  });
  return { ...base, families };
}

/**
 * A role's colour as a hex: through the palette, or through the role it reads, as the sunk ground reads the desk in
 * dark; a value written in the file is its own hex.
 */
function resolveRoles(file, palette) {
  const raw = {};
  const walk = (node, path) => {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      if ('$value' in value) raw[[...path, key].join('.')] = value.$value;
      else walk(value, [...path, key]);
    }
  };
  walk(file.ins.color, []);
  const hexOf = (value) => {
    if (typeof value !== 'string') return value?.hex;
    const [, family, step] = /^\{palette\.([a-z]+)\.(\d+)\}$/.exec(value) ?? [];
    if (family) return palette[family]?.[step]?.$value.hex;
    const [, role] = /^\{ins\.color\.([\w.]+)\}$/.exec(value) ?? [];
    return role ? hexOf(raw[role]) : undefined;
  };
  return Object.fromEntries(Object.entries(raw).map(([role, value]) => [role, hexOf(value)]));
}

/** Writes the theme into `out`. The config is the theme object itself, or the path of a file holding it. */
export function generateTheme(configOrPath, out = resolve(dirname(configOrPath), 'theme')) {
  const config = typeof configOrPath === 'string' ? read(configOrPath) : configOrPath;
  const work = mkdtempSync(resolve(tmpdir(), 'insufferable-theme-'));
  try {
    const spec = paletteConfig(config);
    write(resolve(work, 'palette.config.json'), spec);
    const run = spawnSync(process.execPath, [gosfuig, resolve(work, 'palette.config.json'), '--no-dashboard', '-o', resolve(work, 'out')], { encoding: 'utf8' });
    if (run.status !== 0 && run.status !== 1) throw new Error(`gosfuig failed:\n${run.stderr || run.stdout}`);
    const palette = describePalette(read(resolve(work, 'out/tokens.json')), spec);

    // The roles: the system's theme files, the blue's references pointed at the brand, and the three computed values.
    const { hue, chroma } = config.neutral;
    const computed = {
      light: { surface: oklchToHex(0.988, chroma * 0.5, hue), raised: oklchToHex(0.995, chroma * 0.3, hue), onInk: oklchToHex(0.988, chroma * 0.5, hue) },
      dark: { desk: oklchToHex(0.165, chroma, hue) },
    };
    // A solid brand role that falls short moves along the ramp, darker in light and lighter in dark, until its
    // pairs hold; the generator says how far. If the ramp runs out the theme is refused. A pale brand also makes the
    // dark tint too light for the quieter words: it goes one step darker, to where any other brand's tint already is.
    const steps = ['25', '50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
    const solid = ['accent', 'accentStrong', 'accentDeep'];
    const partial = {};
    const moved = [];
    for (const mode of ['light', 'dark']) {
      const file = read(at(`tokens/theme.${mode}.tokens.json`));
      const direction = mode === 'light' ? 1 : -1;
      let tried;
      for (const [shift, sunk] of [0, 1, 2, 3, 4].flatMap((n) => (mode === 'dark' ? [[n, 0], [n, 1]] : [[n, 0]]))) {
        const roles = {};
        for (const [role, value] of Object.entries(file.ins.color)) {
          if (role.startsWith('$') || typeof value.$value !== 'string') continue;
          const [, step] = /^\{palette\.blue\.(\d+)\}$/.exec(value.$value) ?? [];
          if (!step) continue;
          const at = solid.includes(role) ? Math.min(11, Math.max(0, steps.indexOf(step) + direction * shift)) : steps.indexOf(step) + (role === 'accentTint' ? sunk : 0);
          roles[role] = { $value: `{palette.brand.${steps[at]}}` };
        }
        for (const [role, hex] of Object.entries(computed[mode] ?? {})) roles[role] = { $value: color(hex) };
        const merged = structuredClone(file);
        Object.assign(merged.ins.color, roles);
        const problems = failures(resolveRoles(merged, palette.palette)).map((line) => `${mode}: ${line}`);
        tried ??= problems;
        if (!problems.length) {
          partial[mode] = { ins: { color: { $type: 'color', ...roles } } };
          if (shift) moved.push(`${mode}: the accent moved ${shift} step${shift > 1 ? 's' : ''} ${mode === 'light' ? 'darker' : 'lighter'} to hold its contrast`);
          if (sunk) moved.push(`${mode}: the accent's tint moved 1 step darker to hold the contrast of the words on it`);
          break;
        }
      }
      if (!partial[mode]) throw new Error(`The theme does not hold its contrast, even moved along the ramp:\n  ${tried.join('\n  ')}`);
    }
    // The blue's words name the steps the solid accent reads before any move; a brand that moved says so, or its
    // description would name a step the role no longer reads.
    if (moved.length) palette.palette.brand.$description += ` In this theme the accent has moved: ${moved.join('; ')}.`;

    const stack = (name, ...rest) => ({ $value: [name, ...rest], $type: 'fontFamily' });
    const fonts = {
      ins: { font: { family: {
        ...(config.fonts?.sans && { sans: stack(config.fonts.sans, 'system-ui', 'sans-serif') }),
        ...(config.fonts?.serif && { serif: stack(config.fonts.serif, 'ui-serif', 'serif') }),
        ...(config.fonts?.mono && { mono: stack(config.fonts.mono, 'ui-monospace', 'monospace') }),
      } } },
    };

    mkdirSync(out, { recursive: true });
    write(resolve(out, 'palette.tokens.json'), palette);
    write(resolve(out, 'light.tokens.json'), partial.light);
    write(resolve(out, 'dark.tokens.json'), partial.dark);
    write(resolve(out, 'fonts.tokens.json'), fonts);
    return { out, moved };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
