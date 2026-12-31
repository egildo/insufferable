/**
 * `<insufferable-tooltip>`: a short hint beside the control it explains, shown when the
 * pointer rests on the control or the keyboard reaches it, and hidden when it
 * leaves. A tooltip is never where a person learns something they need: the
 * control already has its name.
 *
 * The markup is native: the control carries `interestfor`, naming the tooltip
 * by id, and the tooltip is a popover of the kind made for it.
 *
 *   <button interestfor="save-hint" aria-label="Save">...</button>
 *   <insufferable-tooltip id="save-hint" popover="hint">Save the recipe</insufferable-tooltip>
 *
 * Where the platform has `interestfor`, it does
 * all the showing and hiding, with the delays in the control's own custom
 * properties, and the element only writes the roles. Where it has not, the
 * element listens for the pointer resting and for focus on the controls that
 * name it, with the same delays, and shows the tooltip itself, while the pointer
 * rests on the control or on the hint; Escape hides it as it would a popover. Touch is the platform's long press, or nothing.
 *
 * Wherever it lies over another control, the hint goes as the pointer comes to that control, which it would
 * otherwise keep out of reach, the next one of a column or a menu above all.
 *
 * It writes: `role="tooltip"`, and `aria-describedby` on each control that
 * names it, so a screen reader hears the hint as the control's description.
 *
 * Light DOM, as every element: the control finds the tooltip by id in the
 * same tree.
 */

/** Whether the platform shows a tooltip for a control that names it. */
const native = 'interestForElement' in HTMLButtonElement.prototype;

/** A duration custom property of the control, in milliseconds. */
function delay(control: Element, property: string) {
  const value = getComputedStyle(control).getPropertyValue(property).trim();
  return value.endsWith('ms') ? Number.parseFloat(value) : value.endsWith('s') ? Number.parseFloat(value) * 1000 : 0;
}

export class InsTooltip extends HTMLElement {
  #root: Document | ShadowRoot = document;
  /** The control that raised the hint: several may name one. */
  #source: HTMLElement | null = null;
  /** A control that goes takes its hint with it, as a chip's button does, which removes its own chip. */
  #gone = new MutationObserver(() => {
    if (this.#source && !this.#source.isConnected) this.hidePopover();
  });
  #timer = 0;

  connectedCallback() {
    this.#root = this.getRootNode() as Document | ShadowRoot;
    if (!this.hasAttribute('role')) this.setAttribute('role', 'tooltip');
    // A bare or auto popover would close an open menu as it shows. A browser that does not know the hint kind reads it as a manual popover, which only the listener for Escape closes.
    const kind = this.getAttribute('popover');
    if (!kind || kind === 'auto') this.setAttribute('popover', 'hint');
    this.#describe();
    this.addEventListener('beforetoggle', this.#onBeforetoggle);
    this.addEventListener('pointermove', this.#onPointermove);
    if (native) return;
    for (const type of ['pointerover', 'pointerout', 'pointerdown', 'focusin', 'focusout']) this.#root.addEventListener(type, this.#onEvent as EventListener);
    this.#root.addEventListener('keydown', this.#onKeydown as EventListener);
  }

  disconnectedCallback() {
    clearTimeout(this.#timer);
    this.#gone.disconnect();
    for (const type of ['pointerover', 'pointerout', 'pointerdown', 'focusin', 'focusout']) this.#root.removeEventListener(type, this.#onEvent as EventListener);
    this.#root.removeEventListener('keydown', this.#onKeydown as EventListener);
  }

  /** The controls that name this tooltip. */
  get #controls() {
    return this.id ? [...this.#root.querySelectorAll<HTMLElement>(`[interestfor="${this.id}"]`)] : [];
  }

  #describe() {
    for (const control of this.#controls) {
      const ids = (control.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
      if (!ids.includes(this.id)) control.setAttribute('aria-describedby', [...ids, this.id].join(' '));
    }
  }

  #controlOf(event: Event) {
    const control = (event.target as Element).closest?.('[interestfor]');
    return control?.getAttribute('interestfor') === this.id ? (control as HTMLElement) : null;
  }

  #show(control: HTMLElement, wait: number) {
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      const open = this.matches(':popover-open');
      if (!control.checkVisibility() || (open && control === this.#source)) return;
      // It stands by another control that names it. Firefox keeps the old place unless it is laid out closed.
      if (open) {
        this.hidePopover();
        this.getBoundingClientRect();
      }
      this.showPopover({ source: control });
      this.#source = control;
    }, wait);
  }

  #hide(wait: number) {
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      if (this.matches(':popover-open')) this.hidePopover();
    }, wait);
  }

  #onEvent = (event: Event) => {
    // The hint counts as its control's own place, so that the pointer may rest on it.
    const resting = this.contains(event.target as Node);
    const control = resting ? this.#source ?? this.#controls[0] : this.#controlOf(event);
    if (!control) return;
    // A press before the delay ends is not a rest: what the press opens would lie under the hint.
    if (event.type === 'pointerdown') {
      if (!resting) clearTimeout(this.#timer);
      return;
    }
    // Moving onto the control's own icon is neither coming nor going; leaping from the control to the hint is.
    if (event instanceof PointerEvent && control.contains(event.target as Node) && control.contains(event.relatedTarget as Node)) return;
    // The pointer resting is a mouse's or a pen's: a touch has no hover to rest.
    if (event instanceof PointerEvent && event.pointerType === 'touch') return;
    // The keyboard reached it, and not a tap or a dialog giving the focus back after one.
    if (event.type === 'focusin' && !control.matches(':focus-visible')) return;
    const entering = event.type === 'pointerover' || event.type === 'focusin';
    if (entering && resting) clearTimeout(this.#timer);
    else if (entering) this.#show(control, delay(control, '--ins-tooltip-trigger-interest-delay-start'));
    else this.#hide(delay(control, '--ins-tooltip-trigger-interest-delay-end'));
  };

  #onBeforetoggle = (event: Event) => {
    const { newState, source } = event as ToggleEvent & { source?: HTMLElement | null };
    this.#gone.disconnect();
    if (newState !== 'open') return;
    // A control drawn after the hint has not been given its description.
    this.#describe();
    this.#source = source ?? null;
    this.#gone.observe(this.#root, { childList: true, subtree: true });
  };

  /** The pointer is on the hint, over another control that the hint covers: it was on its way there. */
  #onPointermove = (event: PointerEvent) => {
    const under = this.#root.elementsFromPoint(event.clientX, event.clientY).find((element) => !this.contains(element));
    const control = under?.closest('a[href], button, input, select, textarea, summary, label, [contenteditable]:not([contenteditable=false]), [role=option], [role=treeitem], [role=separator]');
    // A panel or a heading may take the focus too, and is no control: over it the pointer rests on the hint.
    // The control that raised the hint is not another, nor is the row or the label that holds it.
    if (!control || control.contains(this.#source)) return;
    clearTimeout(this.#timer);
    this.hidePopover();
  };

  #onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.matches(':popover-open')) this.#hide(0);
  };
}

if (!customElements.get('insufferable-tooltip')) customElements.define('insufferable-tooltip', InsTooltip);
