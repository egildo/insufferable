/**
 * Colour arithmetic for the theme generator: OKLCH to a hex colour, the WCAG contrast ratio, and the gate that
 * says which pairs of a theme's roles fall under the ratio they owe.
 */

/** An OKLCH colour as an sRGB hex string, chroma reduced until it fits the gamut. */
export function oklchToHex(lightness: number, chroma: number, hue: number): string {
  const channels = (c: number) => {
    const a = c * Math.cos((hue * Math.PI) / 180);
    const b = c * Math.sin((hue * Math.PI) / 180);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
  };
  let c = chroma;
  let linear = channels(c);
  while (linear.some((v) => v < -1e-4 || v > 1 + 1e-4) && c > 0) {
    c = Math.max(0, c - 0.001);
    linear = channels(c);
  }
  const encode = (v: number) => {
    const x = Math.min(1, Math.max(0, v));
    return Math.round((x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055) * 255);
  };
  return `#${linear.map((v) => encode(v).toString(16).padStart(2, '0')).join('')}`;
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** The WCAG 2 contrast ratio of two hex colours. */
export function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/**
 * The pairs of roles the build measures, with the ratio each owes: 4.5 for text and for a status mark that
 * is read as text, 3 for the edge of a control and for a mark that carries meaning, a callout's bar or the focus
 * ring (WCAG 1.4.11). Disabled text and the quieter text on the desk, on the sunk ground and on the pasteboard are
 * not here: the first is exempt, and the second is not used there.
 */
export const pairs: { role: string; on: string; owes: number }[] = [
  { role: 'text.1', on: 'surface', owes: 4.5 },
  { role: 'text.2', on: 'surface', owes: 4.5 },
  { role: 'text.1', on: 'raised', owes: 4.5 },
  { role: 'text.2', on: 'raised', owes: 4.5 },
  { role: 'text.1', on: 'fill', owes: 4.5 },
  { role: 'text.2', on: 'fill', owes: 4.5 },
  { role: 'text.1', on: 'fillDeep', owes: 4.5 },
  { role: 'text.1', on: 'sunk', owes: 4.5 },
  { role: 'text.1', on: 'pasteboard', owes: 4.5 },
  { role: 'lineStrong', on: 'surface', owes: 3 },
  { role: 'accent', on: 'surface', owes: 4.5 },
  { role: 'accent', on: 'fill', owes: 4.5 },
  { role: 'accentStrong', on: 'surface', owes: 4.5 },
  { role: 'onAccent', on: 'accent', owes: 4.5 },
  { role: 'onAccent', on: 'accentStrong', owes: 4.5 },
  { role: 'onAccent', on: 'accentDeep', owes: 4.5 },
  // The main action: the ink is its ground, the text on it, the ink under the pointer and pressed; the ink is also a
  // control's boundary against the page.
  { role: 'onInk', on: 'ink', owes: 4.5 },
  { role: 'onInk', on: 'inkStrong', owes: 4.5 },
  { role: 'onInk', on: 'inkDeep', owes: 4.5 },
  { role: 'ink', on: 'surface', owes: 3 },
  // A link on a card, at rest and under the pointer. The first is also the focus ring inside a menu item.
  { role: 'accent', on: 'raised', owes: 4.5 },
  { role: 'accentStrong', on: 'raised', owes: 4.5 },
  // The focus ring inside a menu item: on the sunk ground while the item is under the pointer, and on the deep fill
  // inside a menu item or a chip's remove button while it is pressed.
  { role: 'accent', on: 'sunk', owes: 3 },
  { role: 'accent', on: 'fillDeep', owes: 3 },
  { role: 'text.1', on: 'accentTint', owes: 4.5 },
  // The quieter words of a checked choice, and a tag or code in a selected row; a face with nobody's picture.
  { role: 'text.2', on: 'accentTint', owes: 4.5 },
  { role: 'accentDeep', on: 'accentTint', owes: 4.5 },
  { role: 'accent', on: 'accentTint', owes: 4.5 },
  { role: 'accentStrong', on: 'accentTint', owes: 4.5 },
  { role: 'danger', on: 'surface', owes: 4.5 },
  { role: 'danger', on: 'raised', owes: 4.5 },
  // A callout of each kind: its text, a link in it at rest and under the pointer, and the bar at its start that
  // carries its kind.
  { role: 'text.1', on: 'dangerTint', owes: 4.5 },
  { role: 'accent', on: 'dangerTint', owes: 4.5 },
  { role: 'accentStrong', on: 'dangerTint', owes: 4.5 },
  { role: 'danger', on: 'dangerTint', owes: 3 },
  { role: 'text.1', on: 'warnTint', owes: 4.5 },
  { role: 'accent', on: 'warnTint', owes: 4.5 },
  { role: 'accentStrong', on: 'warnTint', owes: 4.5 },
  { role: 'warn', on: 'warnTint', owes: 3 },
  { role: 'text.1', on: 'okTint', owes: 4.5 },
  { role: 'accent', on: 'okTint', owes: 4.5 },
  { role: 'ok', on: 'surface', owes: 4.5 },
  { role: 'warn', on: 'surface', owes: 4.5 },
];

/**
 * The pairs of a theme, `role -> hex`, that fall under their ratio: a line of words for each. `source` may say after a
 * role's colour where it comes from.
 */
export function failures(theme: Record<string, string>, source: (role: string) => string = () => ''): string[] {
  return pairs.flatMap(({ role, on, owes }) => {
    const missing = [role, on].filter((name) => !theme[name]);
    if (missing.length) return [`${role} on ${on}: the theme has no colour for ${missing.join(' or ')}`];
    const ratio = contrast(theme[role], theme[on]);
    return ratio < owes ? [`${role} ${theme[role]}${source(role)} on ${on} ${theme[on]}${source(on)}: ${(Math.floor(ratio * 100) / 100).toFixed(2)}, owes ${owes}`] : [];
  });
}
