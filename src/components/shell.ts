/**
 * `<insufferable-shell>`: an application laid out on a desk, its docks, side panes and
 * main pane in a row. Below a width, a side pane no longer fits beside the
 * main one, so the element makes each side pane a popover: its dock opens it
 * over the main pane, and the platform closes it on Escape or a click outside
 * and hands focus back to the dock. Below a smaller width, the popover is
 * drawn as a sheet from the bottom.
 *
 * The widths are tokens, `ins.size.shellNarrow` and `ins.size.shellPhone`,
 * read from the stylesheet. The element shows them to CSS as custom states,
 * `:state(narrow)` and `:state(phone)`, since a container query cannot read a
 * custom property.
 *
 * Going narrow, the panes that were open close, so the overlay does not cover
 * the main pane unasked, except the one that holds the focus: it opens over
 * the main pane at once, and its dock takes the focus when it closes. Going
 * wide again, they open as they were, except that a pane that was closed before,
 * and was opened over the others, takes its side's place. The element writes
 * `aria-expanded` on their dock buttons for it, which the docks follow.
 *
 * Without script it is the row at every width.
 */

/** Sets an attribute only when it differs. */
function set(element: Element, name: string, value: string) {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

export class InsShell extends HTMLElement {
  #internals = this.attachInternals();
  /** Kept here, or WebKit may forget which states were set. */
  #states = this.#internals.states;
  #observer = new ResizeObserver(() => this.#fit());
  /** The side panes that were open when the shell went narrow. */
  #open = new Set<string>();

  connectedCallback() {
    this.#observer.observe(this);
    this.#fit();
  }

  disconnectedCallback() {
    this.#observer.disconnect();
  }

  get #panes() {
    return [...this.querySelectorAll<HTMLElement>(':scope > aside.pane[id]')];
  }

  /** A size token in pixels, read from the stylesheet's custom property. */
  #width(property: string) {
    const value = getComputedStyle(this).getPropertyValue(property).trim();
    const number = Number.parseFloat(value);
    if (value.endsWith('rem')) return number * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    return number;
  }

  #buttonsOf(pane: HTMLElement) {
    return [...(this.getRootNode() as Document | ShadowRoot).querySelectorAll<HTMLButtonElement>(`button[aria-controls="${pane.id}"][aria-expanded]`)];
  }

  /** The dock's button for a pane, which takes the focus when the pane goes. */
  #dockOf(pane: HTMLElement) {
    return this.#buttonsOf(pane).find((button) => button.closest('insufferable-toolbar'));
  }

  get #active() {
    return (this.getRootNode() as Document | ShadowRoot).activeElement as HTMLElement | null;
  }

  /**
   * A pane over the main pane closes with the focus in it. The platform gives the focus back to what had it at the
   * opening, which may be a field of this very pane: then it goes to the dock.
   */
  #onBeforetoggle = (event: Event) => {
    const pane = event.currentTarget as HTMLElement;
    if ((event as ToggleEvent).newState !== 'closed' || !pane.hasAttribute('popover') || !pane.contains(this.#active)) return;
    pane.addEventListener('toggle', () => {
      const active = this.#active;
      if (!active || active === document.body || pane.contains(active)) this.#dockOf(pane)?.focus();
    }, { once: true });
  };

  #measured = false;

  #fit() {
    const width = this.getBoundingClientRect().width;
    const narrow = width < this.#width('--ins-size-shell-narrow');
    const phone = width < this.#width('--ins-size-shell-phone');
    const first = !this.#measured;
    this.#measured = true;
    const states = this.#states;
    phone ? states.add('phone') : states.delete('phone');
    if (narrow === states.has('narrow')) return;
    narrow ? states.add('narrow') : states.delete('narrow');

    if (!narrow) {
      // A pane open over the others when the shell widens stays open in the row. One that was closed before the
      // shell went narrow takes the place of its side's others.
      const main = this.querySelector(':scope > main');
      const sideOf = (pane: HTMLElement) =>
        main && pane.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING ? 'start' : 'end';
      for (const over of this.#panes.filter((pane) => pane.matches(':popover-open'))) {
        if (this.#open.has(over.id)) continue;
        for (const pane of this.#panes) if (sideOf(pane) === sideOf(over)) this.#open.delete(pane.id);
        this.#open.add(over.id);
      }
    }

    const active = this.#active;
    for (const pane of this.#panes) {
      const buttons = this.#buttonsOf(pane);
      if (narrow) {
        // A dock whose script comes later has not hidden its closed panes yet: its button's word counts too.
        // Only the dock's button: a toolbar writes no other, so another may say `false` of an open pane.
        if (!pane.hidden && !buttons.some((button) => button.closest('insufferable-toolbar') && button.getAttribute('aria-expanded') === 'false')) this.#open.add(pane.id);
        const dock = this.#dockOf(pane);
        // At the first measurement the focus may only be an `autofocus` nobody has written in. But they may also have
        // been typing while the script was on its way, and then the page has been used and their field has changed.
        const field = active as HTMLInputElement | null;
        const idle = first && (!navigator.userActivation.hasBeenActive || (!!field?.autofocus && field.value === field.defaultValue));
        // A dock whose script came just before may have hidden the pane, with the focus still in it.
        const held = !idle && !pane.hidden && !!dock && pane.contains(active);
        pane.addEventListener('beforetoggle', this.#onBeforetoggle);
        set(pane, 'popover', 'auto');
        if (held) pane.showPopover({ source: dock } as ShowPopoverOptions);
        // Written even where it says the same, so that the dock looks at its panes again and hears this one close.
        for (const button of buttons) button.setAttribute('aria-expanded', String(held && button === dock));
        // Opening puts the focus on an `autofocus` in the pane, and closes a menu that was open there.
        if (held) (active!.checkVisibility() ? active! : dock).focus({ preventScroll: true });
        // The splitter goes with the row: the pane closes, and its dock takes the focus.
        if (active?.matches('insufferable-splitter') && active.getAttribute('aria-controls') === pane.id) dock?.focus();
      } else {
        const held = pane.matches(':popover-open') && pane.contains(active);
        pane.removeAttribute('popover');
        const open = this.#open.has(pane.id);
        pane.hidden = !open;
        for (const button of buttons) set(button, 'aria-expanded', String(open));
        if (held) active!.focus({ preventScroll: true });
      }
    }
    if (!narrow) this.#open.clear();
  }
}

if (!customElements.get('insufferable-shell')) customElements.define('insufferable-shell', InsShell);
