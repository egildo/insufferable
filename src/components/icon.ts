/**
 * `<insufferable-icon name="home">`: a glyph of the icon font. The name is Tabler's,
 * or one of our own SVGs; the stylesheet draws it, so the icon draws without
 * script. The script only says what it means, and warns about a name that is
 * not in `icons.ts`: ours, or the app's own list that its build writes there.
 *
 * Attributes in: `name` picks the icon. `aria-label` or `aria-labelledby` makes
 * it an image with that name. Without one it is decoration, hidden from
 * assistive technology.
 *
 * Commands out: none. An icon sends nothing.
 */

import { icons } from '../icons.ts';

const LABELS = ['aria-label', 'aria-labelledby'];

/** Sets an attribute only when it differs: an app that watches these may write `name` in reply, and would wake itself for ever. */
function set(element: Element, name: string, value: string) {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

export class InsIcon extends HTMLElement {
  static observedAttributes = ['name', ...LABELS];

  connectedCallback() {
    this.#sync();
  }

  // The platform calls this for each attribute present at upgrade, and then on each change: the one place a name
  // arrives, so it is warned of once, and not again when the element is connected or moved.
  attributeChangedCallback(attribute: string, old: string | null, name: string | null) {
    // The font holds only the shipped icons, so any other name draws an empty box.
    if (attribute === 'name' && name && name !== old && !(icons as readonly string[]).includes(name)) {
      console.warn(`<insufferable-icon name="${name}">: not in the list of icons. An app's list is "icons" in its insufferable.config.json; the system's is src/icons.ts`);
    }
    this.#sync();
  }

  #sync() {
    if (LABELS.some((label) => this.hasAttribute(label))) {
      set(this, 'role', 'img');
      this.removeAttribute('aria-hidden');
    } else {
      this.removeAttribute('role');
      set(this, 'aria-hidden', 'true');
    }
  }
}

if (!customElements.get('insufferable-icon')) customElements.define('insufferable-icon', InsIcon);
