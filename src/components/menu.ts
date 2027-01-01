/**
 * `<insufferable-menu popover>`: a list of actions under the button that opens it. A
 * menu button, as the WAI-ARIA Authoring Practices describe it
 * (https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/).
 *
 * The markup is native: a popover holding `<button>`s, opened by a button
 * elsewhere whose `commandfor` names the menu and whose `command` is
 * `toggle-popover`. Without script the popover still opens and closes, and Tab
 * walks its buttons.
 *
 * Attributes in: `hidden` or `disabled` on an item takes it out of the walk;
 * `aria-disabled="true"` leaves it there, the menu stays open, and only a custom
 * command goes out, for the app to refuse. On the opening button it refuses the
 * opening. Whether the menu is open is the platform's (`:popover-open`): an app
 * hears `toggle`, and cancels `beforetoggle` to refuse an opening.
 *
 * Commands out: none of its own. Each item sends what its author gives it;
 * once one is chosen, the element closes the menu, and the item then acts, so that a
 * dialog it opens returns the focus to the opening button.
 *
 * The keyboard: on the opening button, Down opens the menu on its first item and
 * Up on its last; in the menu, Up and Down move and wrap, Home and End go to the
 * ends, and Tab closes it and moves on. Escape is the platform's.
 *
 * Light DOM: the opening button finds the menu by id in the same tree.
 */

import { freeId } from '../elements.ts';
import { nextIndex, notOurs } from '../keys.ts';

/** Sets an attribute only when it differs, so the observer does not hear the element's own writes twice. */
function set(element: Element, name: string, value: string) {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

/** A hidden item is not drawn and cannot take focus, so the walk passes over it as over a disabled one. One with `aria-disabled` is reached. */
const isReachable = (item: HTMLButtonElement) => !item.hidden && !item.disabled;

export class InsMenu extends HTMLElement {
  #observer = new MutationObserver(() => this.#sync());
  #root: Document | ShadowRoot = document;
  /** Where the next opening lands: Up on the opening button lands on the last item. */
  #land: 'first' | 'last' = 'first';
  /** What opened it last. */
  #source: Element | null = null;
  /** What had the focus before the menu opened, and whether the menu had it as it closed. */
  #back: HTMLElement | null = null;
  #held = false;

  connectedCallback() {
    if (!this.id) this.id = freeId(this, 'ins-menu');
    this.#root = this.getRootNode() as Document | ShadowRoot;
    this.addEventListener('beforetoggle', this.#onBeforetoggle);
    this.addEventListener('toggle', this.#onToggle);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('pointerdown', this.#onPointerdown);
    // In the capture phase, so that the menu closes before the item's own listeners act.
    this.addEventListener('click', this.#onClick, true);
    this.addEventListener('focusout', this.#onFocusout);
    // The opening button sits outside the menu, so its keys are heard from the root.
    this.#root.addEventListener('keydown', this.#onOpenerKeydown as EventListener);
    this.#observer.observe(this, { childList: true });
    this.#sync();
  }

  disconnectedCallback() {
    this.removeEventListener('beforetoggle', this.#onBeforetoggle);
    this.removeEventListener('toggle', this.#onToggle);
    this.removeEventListener('keydown', this.#onKeydown);
    this.removeEventListener('pointerdown', this.#onPointerdown);
    this.removeEventListener('click', this.#onClick, true);
    this.removeEventListener('focusout', this.#onFocusout);
    this.#root.removeEventListener('keydown', this.#onOpenerKeydown as EventListener);
    this.#observer.disconnect();
  }

  /** Tab, a chosen item and the app's script close the menu here; Escape and a click outside are heard in `toggle`. */
  hidePopover() {
    super.hidePopover();
    this.#giveBack();
  }

  /** The platform gives the focus back to nothing when the menu stands inside another popover, so the menu does. */
  #giveBack() {
    if (this.#held && (document.activeElement === document.body || this.contains(this.#root.activeElement)))
      this.#back?.focus({ preventScroll: true });
    this.#held = false;
  }

  get #items() {
    return [...this.querySelectorAll<HTMLButtonElement>(':scope > button')];
  }

  /** What a button that opens the menu writes: the menu's id. */
  get #naming() {
    return `[commandfor="${CSS.escape(this.id)}"]`;
  }

  /** The buttons that name the menu. An item may name it too, when the app hears its commands there, and opens nothing. */
  get #openers() {
    return [...this.#root.querySelectorAll(this.#naming)].filter((button) => !this.contains(button));
  }

  /** The button that names the menu: the one that opened it, or else the first. */
  get #opener() {
    const source = this.#source?.isConnected && this.#source.matches(this.#naming) ? this.#source : null;
    return source ?? this.#openers[0];
  }

  /** What has the focus, inside another shadow root too, for which `activeElement` names only the host. */
  get #focused() {
    let at = this.#root.activeElement ?? document.activeElement;
    while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement;
    return at as HTMLElement | null;
  }

  /** Whether one element stands around another as they are drawn, through slots and shadow roots. */
  #isAround(outer: Element, inner: Element) {
    for (let at: Node | null = inner; at; at = (at as Element).assignedSlot ?? at.parentNode ?? (at as ShadowRoot).host)
      if (at === outer) return true;
    return false;
  }

  get #open() {
    return this.matches(':popover-open');
  }

  /**
   * Writes the roles, the label from the opening button, and takes the items out of the page's tab order. Each button that
   * opens the menu says so, unless its author has written what it opens. Another command may not open it, and on an item of
   * another menu the attribute draws the mark of a submenu: both are the author's to tell.
   */
  #sync() {
    set(this, 'role', 'menu');
    for (const button of this.#openers)
      if (button.matches(':is([command="toggle-popover" i], [command="show-popover" i]):not([aria-haspopup])') && button.parentElement?.localName !== this.localName)
        button.setAttribute('aria-haspopup', 'menu');
    const opener = this.#opener;
    if (opener) {
      if (!opener.id) opener.id = freeId(opener, `${this.id}-opener`);
      set(this, 'aria-labelledby', opener.id);
    }
    for (const item of this.#items) {
      set(item, 'role', 'menuitem');
      set(item, 'tabindex', '-1');
    }
  }

  /**
   * The platform hands the focus back to whatever has it now. WebKit does not focus a pressed button, so the menu does, when
   * the focus is nowhere or around that button. Anywhere else, a field the app opens the menu from, is the place to return to.
   */
  #onBeforetoggle = (event: Event) => {
    const { newState, source } = event as ToggleEvent & { source?: Element | null };
    if (newState !== 'open') { this.#held = this.contains(this.#root.activeElement); return; }
    if (event.defaultPrevented) return;
    // An unavailable button opens nothing, whether by a key or by a press.
    if (source?.matches('button[aria-disabled="true"]')) return event.preventDefault();
    this.#source = source ?? null;
    const at = this.#focused;
    if (source instanceof HTMLElement && (!at || (!at.isContentEditable && this.#isAround(at, source)))) source.focus({ preventScroll: true });
    // Closed and opened again at once, the focus is still on an item, and the place to return to is the one already held.
    const back = this.#focused;
    if (!this.contains(back)) this.#back = back;
  };

  #onToggle = (event: Event) => {
    if ((event as ToggleEvent).newState !== 'open') return this.#giveBack();
    // The opening button may have come or been renamed since the last item did: name the menu again before it shows.
    this.#sync();
    const items = this.#items;
    const reachable = items.map(isReachable);
    const at = this.#land === 'last' ? reachable.lastIndexOf(true) : reachable.indexOf(true);
    this.#land = 'first';
    items[at]?.focus();
  };

  #onKeydown = (event: KeyboardEvent) => {
    const items = this.#items;
    const current = items.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    // Closing hands focus back to the opening button, and Tab then moves on from it.
    if (event.key === 'Tab') return this.hidePopover();
    if (notOurs(event)) return;
    const next = nextIndex(event.key, current, items.map(isReachable), false, true);
    if (next < 0) return;
    event.preventDefault();
    items[next].focus();
  };

  #onOpenerKeydown = (event: KeyboardEvent) => {
    if (notOurs(event) || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    const opener = event.target;
    if (!(opener instanceof HTMLElement) || opener.getAttribute('commandfor') !== this.id || this.#open) return;
    event.preventDefault();
    this.#land = event.key === 'ArrowUp' ? 'last' : 'first';
    this.showPopover({ source: opener });
    // The app may have refused it, and the next opening is not this key's.
    if (!this.#open) this.#land = 'first';
  };

  #onClick = (event: MouseEvent) => {
    const item = (event.target as Element).closest('button');
    if (!item || item.parentElement !== this) return;
    // An unavailable item leaves the menu open. Its custom command goes out, for the app to refuse and say why. A dialog
    // or a form would obey, so anything else is stopped here, and an app's listener hears the click, already cancelled.
    if (item.getAttribute('aria-disabled') === 'true') {
      const sends = item.commandForElement && item.getAttribute('command')?.startsWith('--');
      if (!sends || (item.form && item.type !== 'button')) event.preventDefault();
      return;
    }
    // Closed first, the focus is back on the opening button when the item acts, and a dialog it opens will return there.
    if (this.#open) this.hidePopover();
  };

  /** A press on a separator, a disabled item or the ground between must not take the focus out of the menu. Its scrollbar is left alone. */
  #onPointerdown = (event: PointerEvent) => {
    if ((event.target as Element).closest('button:not(:disabled)')) return;
    const x = event.clientX - this.getBoundingClientRect().left - this.clientLeft;
    if (x >= 0 && x < this.clientWidth) event.preventDefault();
  };

  #onFocusout = (event: FocusEvent) => {
    // Only focus that lands outside closes the menu. A click outside is the platform's light dismiss, and a browser
    // that does not focus a clicked button reports nowhere, which must not close the menu before the click.
    const to = event.relatedTarget;
    if (!(to instanceof Node) || this.contains(to) || to === this.#opener) return;
    // Whoever moved the focus, the app as the menu closes among them, has said where it goes.
    this.#held = false;
    if (this.#open) this.hidePopover();
  };
}

if (!customElements.get('insufferable-menu')) customElements.define('insufferable-menu', InsMenu);
