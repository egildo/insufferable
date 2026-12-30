/**
 * `<insufferable-tabs>`: which panel is in front. A tab list, as the WAI-ARIA Authoring
 * Practices describe it (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).
 *
 * The markup is native: `<button>`s inside the element, each naming its panel
 * with `aria-controls`. The panels sit anywhere in the page. Without script,
 * every panel shows and the buttons do nothing.
 *
 * Attributes in: `aria-selected` on a tab says which one is in front, and the
 * element shows that tab's panel and hides the others. `disabled`, `hidden` or
 * `aria-disabled="true"` takes a tab out of the choice; the arrows pass over
 * the first two and stop at the third.
 *
 * Commands out: each tab sends `--select` to the element, unless it names
 * another command, or another target with its own `commandfor`. Unless the app
 * cancels the command, the element selects the tab that sent it. The arrow
 * keys, Home and End move focus and select the tab they land on (automatic
 * activation), through the same command, so an app that owns the state owns the
 * keyboard's choices too.
 *
 * Light DOM: `commandfor` finds its target by id in the same tree.
 */

import { commands } from '../commands.ts';
import { nextIndex, notOurs } from '../keys.ts';

let count = 0;

/** Sets an attribute only when it differs, so the observer does not hear the element's own writes twice. */
function set(element: Element, name: string, value: string) {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

/**
 * The `commandfor` an element of this kind last wrote on each button. A value the app wrote
 * stands; one an element wrote is its own, and is rewritten when the button moves into another
 * element of this kind.
 */
const aimed = new WeakMap<Element, string>();

/** Points a button at the element, unless the app pointed it somewhere of its own. */
function aim(button: Element, id: string) {
  const current = button.getAttribute('commandfor');
  if (current !== null && current !== aimed.get(button)) return;
  set(button, 'commandfor', id);
  aimed.set(button, id);
}

/** Whether the arrows stop at a tab. One with `aria-disabled` is reached, so that it can be read, and refuses to be chosen. */
const isReachable = (tab: HTMLButtonElement) => !tab.disabled && !tab.hidden;
const isEnabled = (tab: HTMLButtonElement) => isReachable(tab) && tab.getAttribute('aria-disabled') !== 'true';

export class InsTabs extends HTMLElement {
  #observer = new MutationObserver(() => this.#sync());

  connectedCallback() {
    if (!this.id) this.id = `ins-tabs-${++count}`;
    this.addEventListener('command', this.#onCommand);
    this.addEventListener('click', this.#onClick, true);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusin', this.#onFocusin);
    // The app replaces tabs, writes `aria-selected` or points a tab at another panel; the panels and the tab stop follow.
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-selected', 'aria-controls', 'aria-disabled', 'disabled', 'hidden'],
    });
    this.#sync();
  }

  disconnectedCallback() {
    this.removeEventListener('command', this.#onCommand);
    this.removeEventListener('click', this.#onClick, true);
    this.removeEventListener('keydown', this.#onKeydown);
    this.removeEventListener('focusin', this.#onFocusin);
    this.#observer.disconnect();
  }

  get #tabs() {
    return [...this.querySelectorAll<HTMLButtonElement>(':scope > button')];
  }

  #panelOf(tab: HTMLButtonElement) {
    const id = tab.getAttribute('aria-controls');
    return id ? (this.getRootNode() as Document | ShadowRoot).getElementById(id) : null;
  }

  /** A name for a tab that has none: its place, or the next number that nothing in the tree has taken. */
  #freeId(from: number) {
    const root = this.getRootNode() as Document | ShadowRoot;
    while (root.getElementById(`${this.id}-tab-${from}`)) from++;
    return `${this.id}-tab-${from}`;
  }

  /** Writes roles, wiring, the tab stop and the panels from `aria-selected`. */
  #sync() {
    set(this, 'role', 'tablist');
    const tabs = this.#tabs;
    const enabled = tabs.map(isEnabled);
    const marked = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    // A list that marks no tab selects the one with the focus, or whose panel has it, so that a script that comes late
    // takes nothing from whoever is writing there; else its first enabled one, as a native list box shows its first option.
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const held = tabs.findIndex((tab, index) => enabled[index] && (tab === active || this.#panelOf(tab)?.contains(active)));
    const selected = marked >= 0 ? marked : held >= 0 ? held : enabled.indexOf(true);
    const reachable = tabs.map(isReachable);
    const stop = reachable[selected] ? selected : enabled.includes(true) ? enabled.indexOf(true) : reachable.indexOf(true);

    tabs.forEach((tab, index) => {
      set(tab, 'role', 'tab');
      aim(tab, this.id);
      // Inside a form, a button with a command and no type does nothing at all.
      if (!tab.hasAttribute('type')) tab.setAttribute('type', 'button');
      if (!tab.hasAttribute('command')) tab.setAttribute('command', commands.select);
      set(tab, 'aria-selected', String(index === selected));
      set(tab, 'tabindex', index === stop ? '0' : '-1');

      const panel = this.#panelOf(tab);
      if (!panel) return;
      if (!tab.id) tab.id = this.#freeId(index);
      set(panel, 'role', 'tabpanel');
      // Two tabs may name one panel: it shows for either, and is named by the one in front.
      const front = selected >= 0 && panel === this.#panelOf(tabs[selected]);
      if (!front || index === selected) set(panel, 'aria-labelledby', tab.id);
      if (!panel.hasAttribute('tabindex')) panel.tabIndex = 0;
      // Asked first, since a write that changes nothing would wake the observer for ever from a panel inside the strip.
      if (panel.hidden !== !front) panel.hidden = !front;
    });
  }

  /**
   * An unavailable tab that opens a dialog or sends a form would still be obeyed, so its click is cancelled. Only a custom
   * command goes out: `#onCommand` refuses `--select`, and the app any other.
   */
  #onClick = (event: Event) => {
    const tab = (event.target as Element).closest('button');
    if (tab?.parentElement !== this || tab.getAttribute('aria-disabled') !== 'true') return;
    const sends = tab.commandForElement && tab.getAttribute('command')?.startsWith('--');
    if (!sends || (tab.form && tab.type !== 'button')) event.preventDefault();
  };

  #onCommand = (event: Event) => {
    const { command, source } = event as CommandEvent;
    if (command !== commands.select || event.defaultPrevented) return;
    const tabs = this.#tabs;
    if (!(source instanceof HTMLButtonElement) || !tabs.includes(source) || !isEnabled(source)) return;
    for (const tab of tabs) set(tab, 'aria-selected', String(tab === source));
    this.#sync();
  };

  /**
   * A strip that scrolls keeps a tab that is only partly in view where it is, since the browser brings a focused
   * element in only when none of it shows, and the ring would be cut: so the tab in focus is brought wholly in.
   * Only the strip scrolls, and only sideways: `scrollIntoView` would move the page as well.
   */
  #onFocusin = (event: FocusEvent) => {
    const tab = event.target as HTMLButtonElement;
    if (!this.#tabs.includes(tab)) return;
    const strip = this.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    if (box.left < strip.left) this.scrollLeft -= strip.left - box.left;
    else if (box.right > strip.right) this.scrollLeft += box.right - strip.right;
  };

  #onKeydown = (event: KeyboardEvent) => {
    if (notOurs(event)) return;
    const tabs = this.#tabs;
    const current = tabs.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    const next = nextIndex(event.key, current, tabs.map(isReachable), this.matches(':dir(rtl)'));
    if (next < 0) return;
    event.preventDefault();
    tabs[next].focus();
    // A click sends the tab's command, so the keyboard's choice goes through the app like any other. A tab that cannot be
    // chosen is not clicked: an app that owns the state would hear a choice nobody made.
    if (isEnabled(tabs[next])) tabs[next].click();
  };
}

if (!customElements.get('insufferable-tabs')) customElements.define('insufferable-tabs', InsTabs);
