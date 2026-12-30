/**
 * The keyboard, as pure functions: no element, and of the event only `notOurs` reads anything but the key, so a test
 * can hold them.
 *
 * Tabs follow the WAI-ARIA Authoring Practices
 * (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/): in a horizontal tab list
 * the arrow keys move to the next and previous tab and wrap, Home and End go to
 * the ends, and a tab that the walk does not stop at is passed over; which tabs
 * those are is the element's to say. In a right-to-left page the arrows follow
 * the reading direction.
 *
 * A menu is the same walk, vertical
 * (https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/): the arrows are Up and
 * Down, and the reading direction does not turn them.
 */

/**
 * Whether a key belongs to somebody else: already used, part of a composition, or a chord with Alt, Control or
 * Command, which is the browser's or the app's. A handler asks this first and leaves such a key alone; a chord that
 * its pattern names is excepted there, beside the key it goes with. Shift is not asked about: it makes a capital in
 * type-ahead, and a year in the calendar.
 *
 * `keyCode` 229 is the older mark of an input method's key, and a browser may send it without `isComposing`.
 */
export const notOurs = (event: Pick<KeyboardEvent, 'defaultPrevented' | 'isComposing' | 'keyCode' | 'altKey' | 'ctrlKey' | 'metaKey'>) =>
  event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey;

/**
 * The index a key moves to, or -1 when it moves nowhere (another key, or nothing enabled).
 *
 * @param key a `KeyboardEvent.key`
 * @param current the index that has focus
 * @param enabled for each tab, whether the walk stops at it
 * @param rtl whether the tab list reads right to left
 * @param vertical whether the items run down, as a menu's do: then Up and Down move, whatever the direction
 */
export function nextIndex(key: string, current: number, enabled: boolean[], rtl = false, vertical = false): number {
  if (!enabled.includes(true)) return -1;
  if (key === 'Home') return enabled.indexOf(true);
  if (key === 'End') return enabled.lastIndexOf(true);

  const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const step = key === forward ? 1 : key === back ? -1 : 0;
  if (!step) return -1;

  const count = enabled.length;
  for (let i = 1; i <= count; i++) {
    const at = (((current + step * i) % count) + count) % count;
    if (enabled[at]) return at;
  }
  return -1;
}

/**
 * A tree follows the WAI-ARIA Authoring Practices
 * (https://www.w3.org/WAI/ARIA/apg/patterns/treeview/), vertical, single
 * select, selection apart from focus. The rows are the visible nodes, in
 * order: a node inside a closed one is not a row.
 */
export interface TreeRow {
  /** The row of its parent node, or -1 for a root node. */
  parent: number;
  /** Open or closed for a parent node; `undefined` for an end node. */
  expanded?: boolean;
}

/** What a key asks of a tree: focus a row, open or close one, select one, or nothing. */
export type TreeAction = { focus: number } | { expand: number } | { select: number } | null;

/**
 * What a key does on the focused row of a tree.
 *
 * @param key a `KeyboardEvent.key`
 * @param current the row that has focus
 * @param rows the visible nodes, in order
 */
export function treeAction(key: string, current: number, rows: TreeRow[]): TreeAction {
  const row = rows[current];
  if (!row) return null;
  switch (key) {
    case 'ArrowDown':
      return current < rows.length - 1 ? { focus: current + 1 } : null;
    case 'ArrowUp':
      return current > 0 ? { focus: current - 1 } : null;
    case 'Home':
      return { focus: 0 };
    case 'End':
      return { focus: rows.length - 1 };
    case 'ArrowRight':
      // A closed node opens; an open one hands focus to its first child; an end node does nothing.
      if (row.expanded === false) return { expand: current };
      if (row.expanded === true && rows[current + 1]?.parent === current) return { focus: current + 1 };
      return null;
    case 'ArrowLeft':
      // An open node closes; otherwise focus goes to the parent, if there is one.
      if (row.expanded === true) return { expand: current };
      return row.parent >= 0 ? { focus: row.parent } : null;
    case 'Enter':
    case ' ':
      return { select: current };
    default:
      return null;
  }
}

/** A place in a grid: a row, and a cell in it, both from 0. */
export interface GridPlace {
  row: number;
  column: number;
}

/**
 * Where a key moves in a grid, or `null` for a key that is not the grid's. A grid follows the WAI-ARIA Authoring
 * Practices (https://www.w3.org/WAI/ARIA/apg/patterns/grid/): the arrows move by one cell, and nothing wraps, so at
 * an edge the place returned is the one it was given.
 *
 * ponytail: a column is a cell's index in its row, so a cell that spans columns shifts the ones after it; count the
 * spans when a table that is worked has them.
 *
 * @param key a `KeyboardEvent.key`
 * @param control whether Control is held, which takes Home and End to the ends of the grid
 * @param at the place that has focus
 * @param widths for each row, how many cells it has; a header is a row like any other
 * @param page how many rows Page Up and Page Down move by
 * @param rtl whether the grid reads right to left
 */
export function gridMove(key: string, control: boolean, at: GridPlace, widths: number[], page: number, rtl = false): GridPlace | null {
  const last = widths.length - 1;
  if (last < 0) return null;
  // Control goes with Home and End alone: with any other key it is the browser's.
  if (control && key !== 'Home' && key !== 'End') return null;
  let { row, column } = at;
  switch (key) {
    case 'ArrowDown': row += 1; break;
    case 'ArrowUp': row -= 1; break;
    case 'PageDown': row += page; break;
    case 'PageUp': row -= page; break;
    case 'ArrowRight': column += rtl ? -1 : 1; break;
    case 'ArrowLeft': column += rtl ? 1 : -1; break;
    case 'Home': column = 0; if (control) row = 0; break;
    case 'End': column = Infinity; if (control) row = last; break;
    default: return null;
  }
  row = Math.min(last, Math.max(0, row));
  return { row, column: Math.max(0, Math.min(widths[row] - 1, column)) };
}

/**
 * Type-ahead: the next row after the focused one whose name starts with what was typed, wrapping, or -1.
 *
 * @param typed the characters typed in quick succession
 * @param current the row that has focus
 * @param names each visible row's name
 */
export function typeAhead(typed: string, current: number, names: string[]): number {
  const wanted = typed.toLocaleLowerCase();
  const count = names.length;
  // A single character starts after the focused row; a string keeps the focused row if it still matches.
  const start = typed.length > 1 ? 0 : 1;
  for (let i = start; i < count + start; i++) {
    const at = (current + i) % count;
    if (names[at].trim().toLocaleLowerCase().startsWith(wanted)) return at;
  }
  return -1;
}

/**
 * A window splitter follows the WAI-ARIA Authoring Practices
 * (https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/), vertical: its
 * value, 0 to 100, is the primary pane's size between its smallest and its
 * largest. Left and Right move the splitter itself, so which of them grows the
 * pane depends on which side of the splitter the pane is.
 */

/** How far one arrow press moves a splitter, in its value's units. */
export const splitterStep = 5;

/**
 * The value a key moves a splitter to, or `null` for another key.
 *
 * @param key a `KeyboardEvent.key`
 * @param value the splitter's value, 0 to 100
 * @param paneOnLeft whether the primary pane is to the left of the splitter on screen
 * @param restore the value Enter restores after a collapse
 */
export function splitterValue(key: string, value: number, paneOnLeft: boolean, restore: number): number | null {
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  switch (key) {
    case 'ArrowLeft':
      return clamp(value + (paneOnLeft ? -splitterStep : splitterStep));
    case 'ArrowRight':
      return clamp(value + (paneOnLeft ? splitterStep : -splitterStep));
    case 'Home':
      return 0;
    case 'End':
      return 100;
    case 'Enter':
      // Collapsed, the pane goes back to where it was; otherwise it collapses.
      return value === 0 ? restore : 0;
    default:
      return null;
  }
}

/**
 * An editable combobox follows the WAI-ARIA Authoring Practices
 * (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), with list
 * autocomplete: focus stays in the text field, and the option a key has
 * reached is the field's active descendant. Nothing is chosen until Enter or a
 * click.
 */
export interface ComboboxState {
  /** Whether the list is showing. */
  open: boolean;
  /** The option that is active, or -1 for none. */
  active: number;
  /** For each option shown, whether it can be chosen. */
  enabled: boolean[];
}

/**
 * What a key asks of a combobox: show or hide the list (`open`), move the active option (`active`), or choose
 * an option (`accept`). Only what changes is present.
 */
export interface ComboboxAction {
  open?: boolean;
  active?: number;
  accept?: number;
}

/** The enabled option a step of `direction` from `active` reaches, wrapping, or -1 when none is enabled. */
function stepEnabled(enabled: boolean[], active: number, direction: 1 | -1): number {
  const count = enabled.length;
  const from = active < 0 ? (direction > 0 ? -1 : 0) : active;
  for (let i = 1; i <= count; i++) {
    const at = (((from + direction * i) % count) + count) % count;
    if (enabled[at]) return at;
  }
  return -1;
}

/**
 * What a key does in a combobox's text field, or `null` when it is the field's own (typing, Home, End, the
 * caret). Alt with an arrow opens or closes the list without moving the active option.
 *
 * @param key a `KeyboardEvent.key`
 * @param alt whether Alt is held
 */
export function comboboxAction(key: string, alt: boolean, state: ComboboxState): ComboboxAction | null {
  const { open, active, enabled } = state;
  switch (key) {
    case 'ArrowDown': {
      if (open && alt) return null;
      if (!open) return alt ? { open: true } : stepEnabled(enabled, -1, 1) < 0 ? null : { open: true, active: stepEnabled(enabled, -1, 1) };
      const next = stepEnabled(enabled, active, 1);
      return next < 0 ? null : { active: next };
    }
    case 'ArrowUp': {
      if (open && alt) return { open: false, active: -1 };
      if (!open) return alt ? { open: true } : stepEnabled(enabled, 0, -1) < 0 ? null : { open: true, active: stepEnabled(enabled, 0, -1) };
      const previous = stepEnabled(enabled, active, -1);
      return previous < 0 ? null : { active: previous };
    }
    case 'Enter':
      if (!open) return null;
      return active >= 0 ? { accept: active, open: false, active: -1 } : { open: false, active: -1 };
    case 'Escape':
      // It closes what was opened. With the list shut the key is the page's: a dialog closes, the word stays.
      return open ? { open: false, active: -1 } : null;
    case 'Tab':
      return open ? { open: false, active: -1 } : null;
    default:
      return null;
  }
}

/** A text as a person compares it: no accents, no case. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();

/**
 * The options that match what was typed, as their indexes in order: those whose text holds it, in any case and
 * with or without accents. Nothing typed matches every option.
 *
 * @param typed what the field holds
 * @param texts each option's text
 */
export function matches(typed: string, texts: string[]): number[] {
  const wanted = plain(typed.trim());
  const all = texts.map((_, index) => index);
  return wanted ? all.filter((index) => plain(texts[index]).includes(wanted)) : all;
}
