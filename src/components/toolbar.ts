/**
 * `<insufferable-toolbar>`: a row of buttons with one tab stop. A toolbar, as the
 * WAI-ARIA Authoring Practices describe it
 * (https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/).
 *
 * The markup is native: `<button>`s inside the element. A button with
 * `aria-pressed` is a toggle button; a button with `aria-expanded` and
 * `aria-controls` is a disclosure button
 * (https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), which shows and
 * hides the element it names; any other is left as it is. Without script,
 * every button is an ordinary button in the tab order, and nothing toggles.
 *
 * Attributes in: `aria-pressed` on a toggle button says whether it is pressed;
 * `aria-expanded` on a disclosure button whether what it names is shown, and
 * the element keeps that element's `hidden` in step, or, for a popover, shows
 * and hides it, and hears the platform close it (Escape, a click outside);
 * `disabled` or `hidden` takes a button out of the walk; `aria-disabled="true"`
 * leaves it there, and refuses the press; `aria-orientation="vertical"` on the
 * element turns the walk to Up and Down.
 *
 * Commands out: each toggle button sends `--press` to the element, each
 * disclosure button `--expand`, unless it names another command, or another
 * target with its own `commandfor`. Unless the
 * app cancels it, the element turns the button's `aria-pressed` or
 * `aria-expanded` over.
 *
 * The keyboard: the arrows move between the buttons and wrap, following the
 * reading direction, and Home and End go to the ends. Moving presses nothing.
 *
 * Light DOM: `commandfor` finds its target by id in the same tree.
 */

import { commands } from '../commands.ts';
import { freeId } from '../elements.ts';
import { nextIndex, notOurs } from '../keys.ts';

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

/** Whether the arrows and the tab stop reach a button. One with `aria-disabled` is reached, so that it can be read, and refuses. */
const isReachable = (button: HTMLButtonElement) => !button.disabled && !button.hidden;
const isEnabled = (button: HTMLButtonElement) => isReachable(button) && button.getAttribute('aria-disabled') !== 'true';

export class InsToolbar extends HTMLElement {
  #observer = new MutationObserver(() => this.#sync());
  /** The button that holds the tab stop: the last one focused, or the first that can be reached. */
  #stop: HTMLButtonElement | null = null;

  connectedCallback() {
    if (!this.id) this.id = freeId(this, 'ins-toolbar');
    this.addEventListener('command', this.#onCommand);
    this.addEventListener('click', this.#onClick, true);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusin', this.#onFocusin);
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-pressed', 'aria-expanded', 'aria-controls', 'aria-disabled', 'disabled', 'hidden', 'aria-orientation'],
    });
    // Whoever is already on a button when the script arrives keeps their place.
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    this.#stop = this.#buttons.find((button) => button === active) ?? this.#stop;
    this.#sync();
  }

  disconnectedCallback() {
    this.removeEventListener('command', this.#onCommand);
    this.removeEventListener('click', this.#onClick, true);
    this.removeEventListener('keydown', this.#onKeydown);
    this.removeEventListener('focusin', this.#onFocusin);
    this.#observer.disconnect();
  }

  get #buttons() {
    return [...this.querySelectorAll<HTMLButtonElement>(':scope > button')];
  }

  /** Writes the role, wires each toggle button, and keeps one tab stop. */
  #sync() {
    set(this, 'role', 'toolbar');
    const buttons = this.#buttons;
    if (!this.#stop || !buttons.includes(this.#stop) || !isReachable(this.#stop)) {
      this.#stop = buttons.find(isReachable) ?? null;
    }
    for (const button of buttons) {
      const kind = this.#kindOf(button);
      if (kind) {
        aim(button, this.id);
        if (!button.hasAttribute('command')) button.setAttribute('command', kind);
        // Inside a form a button with a command and no type does nothing at all.
        if (!button.hasAttribute('type')) button.setAttribute('type', 'button');
      }
      if (kind === commands.expand) this.#show(button);
    }
    this.#rove();
  }

  /** Writes the tab stop, and nothing else. */
  #rove() {
    for (const button of this.#buttons) set(button, 'tabindex', button === this.#stop ? '0' : '-1');
  }

  /** The command a button sends by its kind: `--press` for a toggle button, `--expand` for a disclosure button. */
  #kindOf(button: HTMLButtonElement) {
    if (button.hasAttribute('aria-pressed')) return commands.press;
    if (button.hasAttribute('aria-expanded') && button.hasAttribute('aria-controls')) return commands.expand;
    return null;
  }

  /** Popovers this toolbar listens to, so each is heard once. */
  #heard = new WeakSet<HTMLElement>();

  /** Shows or hides what a disclosure button names, from its `aria-expanded`. */
  #show(button: HTMLButtonElement) {
    const target = this.#targetOf(button);
    if (!target) return;
    const expanded = button.getAttribute('aria-expanded') === 'true';
    if (!target.hasAttribute('popover')) {
      // Written only when it differs: a target inside the toolbar would wake the observer for ever.
      target.toggleAttribute('hidden', !expanded);
      return;
    }
    // A popover: the platform shows it, and may close it, which the button then says.
    target.hidden = false;
    if (!this.#heard.has(target)) {
      this.#heard.add(target);
      target.addEventListener('toggle', (event) => {
        // A toggle heard after the pane stopped being a popover is the shell's doing, not the user's.
        if (!target.hasAttribute('popover')) return;
        const open = (event as ToggleEvent).newState === 'open';
        for (const each of this.#buttons) {
          if (each.getAttribute('aria-controls') === target.id) set(each, 'aria-expanded', String(open));
        }
      });
    }
    const open = target.matches(':popover-open');
    if (expanded && !open) target.showPopover({ source: button } as ShowPopoverOptions);
    if (!expanded && open) target.hidePopover();
  }

  #targetOf(button: HTMLButtonElement) {
    const id = button.getAttribute('aria-controls');
    return id ? (this.getRootNode() as Document | ShadowRoot).getElementById(id) : null;
  }

  /**
   * An unavailable button that opens a dialog or sends a form would still be obeyed, so its click is cancelled. Only a custom
   * command goes out: `#onCommand` refuses `--press` and `--expand`, and the app any other.
   */
  #onClick = (event: Event) => {
    const button = (event.target as Element).closest('button');
    if (button?.parentElement !== this || button.getAttribute('aria-disabled') !== 'true') return;
    const sends = button.commandForElement && button.getAttribute('command')?.startsWith('--');
    if (!sends || (button.form && button.type !== 'button')) event.preventDefault();
  };

  #onCommand = (event: Event) => {
    const { command, source } = event as CommandEvent;
    if (event.defaultPrevented) return;
    if (!(source instanceof HTMLButtonElement) || !this.#buttons.includes(source) || !isEnabled(source)) return;
    const state = command === commands.press ? 'aria-pressed' : command === commands.expand ? 'aria-expanded' : null;
    if (!state || !source.hasAttribute(state)) return;
    set(source, state, String(source.getAttribute(state) !== 'true'));
    this.#sync();
  };

  #onKeydown = (event: KeyboardEvent) => {
    if (notOurs(event)) return;
    const buttons = this.#buttons;
    const current = buttons.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    const vertical = this.getAttribute('aria-orientation') === 'vertical';
    const next = nextIndex(event.key, current, buttons.map(isReachable), this.matches(':dir(rtl)'), vertical);
    if (next < 0) return;
    event.preventDefault();
    buttons[next].focus();
  };

  #onFocusin = (event: FocusEvent) => {
    const button = event.target;
    if (!(button instanceof HTMLButtonElement) || button.parentElement !== this) return;
    this.#stop = button;
    // Not the whole of `#sync`: Escape in a pane sends the focus here while the pane is still closing.
    this.#rove();
  };
}

if (!customElements.get('insufferable-toolbar')) customElements.define('insufferable-toolbar', InsToolbar);
