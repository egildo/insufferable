/**
 * `<insufferable-combobox>`: a text field with a list of suggestions under it, narrowed
 * as the person types. An editable combobox with list autocomplete, as the
 * WAI-ARIA Authoring Practices describe it
 * (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). It is for a value the
 * person may also write themselves; to pick one from a fixed list, use a
 * `<select>`, which the platform draws and keeps.
 *
 * The markup is native: an `<input>` that names a `<datalist>`, inside the element.
 *
 *   <insufferable-combobox results="Results: {n}">
 *     <label>Fruit <input list="fruit" name="fruit"></label>
 *     <datalist id="fruit"><option value="Apple"><option value="Pear"></datalist>
 *   </insufferable-combobox>
 *
 * Without script it is the platform's own datalist. With it, the element reads
 * the options, takes the `list` attribute off the field (and puts it back if it
 * is removed), and draws its own list as a popover under the field.
 *
 * Attributes in: `filter="none"` shows every option the datalist holds, for an
 * app that narrows them itself: it rewrites the datalist as the person types,
 * and the element follows. `results` is the phrase announced as the list
 * changes, `{n}` for the number, and `empty` the line shown when nothing
 * matches. They are the app's words: with none, nothing is announced and an empty
 * list is not shown. A datalist option that is `disabled` is shown, and cannot be chosen.
 *
 * Events out, as the platform's own text field sends them: `input` while the
 * person types, and `input` then `change` when an option is chosen, with the
 * value in the field's `.value`. The element keeps no state of its own: the
 * field's value is the value, and the app owns the rest.
 *
 * The keyboard: Down and Up open the list and move the active option, and wrap;
 * Alt with an arrow opens or closes it without moving; Enter chooses the active
 * option; with none it closes the list and is still the form's; Escape closes an open list and
 * is otherwise not the element's; Tab closes it and moves on. Home, End and the caret are
 * the field's.
 *
 * It writes: on the field `role="combobox"`, `aria-autocomplete="list"`,
 * `aria-expanded`, `aria-controls` and `aria-activedescendant`, with
 * `autocomplete="off"` so the browser's own list does not cover this one; a
 * listbox of options; and a status line with the count. Focus never leaves the field.
 *
 * Light DOM, as every element.
 */

import { freeId } from '../elements.ts';
import { comboboxAction, matches, notOurs } from '../keys.ts';

/** Sets an attribute only when it differs, so the observer does not hear the element's own writes twice. */
function set(element: Element, name: string, value: string) {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

interface Choice {
  /** What goes into the field. */
  value: string;
  /** What the list shows. */
  text: string;
  disabled: boolean;
}

export class InsCombobox extends HTMLElement {
  #observer = new MutationObserver((records) => {
    // The element's own list and status are not news.
    if (records.every((record) => record.target === this.#list || this.#list.contains(record.target) || record.target === this.#status)) return;
    this.#setup();
  });
  #input: HTMLInputElement | null = null;
  #datalist: HTMLDataListElement | null = null;
  /** The datalist's id, kept for as long as the field does not carry it. */
  #listId = '';
  #list = document.createElement('ul');
  #status = document.createElement('p');
  #choices: Choice[] = [];
  /** The choices shown now, as indexes into `#choices`. */
  #shown: number[] = [];
  #active = -1;
  /** What the list was last drawn from. */
  #drawn = '';
  /**
   * The list takes its height as it is placed, after it opens, and another as the page scrolls or the window changes: the
   * option reached stays in view. WebKit puts the list back to its start a frame after placing it, hence the second time,
   * and again when a font lands, though no size changes, hence the third.
   */
  #sized = new ResizeObserver(() => {
    this.#reveal();
    requestAnimationFrame(() => this.#reveal());
    document.fonts.ready.then(() => this.#reveal());
  });
  /** True when the app has taken away the option a key had reached: the next Enter does nothing but close. */
  #gone = false;
  /** True while the element itself writes the field's value, so that its own `input` is not heard as typing. */
  #writing = false;

  connectedCallback() {
    if (!this.#list.id) this.#list.id = freeId(this, 'ins-combobox-list');
    set(this.#list, 'role', 'listbox');
    this.#list.setAttribute('popover', 'manual');
    set(this.#status, 'role', 'status');
    this.append(this.#list, this.#status);
    this.#sized.observe(this.#list);
    this.addEventListener('input', this.#onInput);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusout', this.#onFocusout);
    this.#list.addEventListener('pointerdown', (event) => event.preventDefault());
    this.#list.addEventListener('click', this.#onClick);
    this.#observer.observe(this, { childList: true, subtree: true });
    this.#setup();
  }

  disconnectedCallback() {
    this.removeEventListener('input', this.#onInput);
    this.removeEventListener('keydown', this.#onKeydown);
    this.removeEventListener('focusout', this.#onFocusout);
    this.#observer.disconnect();
    this.#datalistObserver.disconnect();
    // Forgotten, so that an element put back elsewhere listens to its datalist again.
    this.#datalist = null;
    this.#choices = [];
    this.#close();
    // Without the element, the field is the platform's again.
    if (this.#input && this.#listId) this.#input.setAttribute('list', this.#listId);
    this.#list.remove();
    this.#status.remove();
    this.#sized.disconnect();
  }

  #datalistObserver = new MutationObserver(() => this.#follow());

  /**
   * Reads the datalist again, whether its options changed or another came in its place. While the list is open it is
   * drawn again, and the option a key had reached stays reached if it is still there to choose. Written back as they
   * were, they draw nothing: a list drawn again has new names, and an app that replies to those would never rest.
   */
  #follow() {
    const was = this.#choices[this.#shown[this.#active]];
    this.#read();
    // A shut list is drawn again when it opens. Until then nothing is shown, so no index outlives its choice.
    if (!this.#isOpen) {
      this.#shown = [];
      return;
    }
    if (this.#from() === this.#drawn) return;
    this.#render();
    if (!was) return;
    this.#active = this.#shown.findIndex((index) => {
      const choice = this.#choices[index];
      return !choice.disabled && choice.value === was.value && choice.text === was.text;
    });
    this.#gone = this.#active < 0;
    this.#mark();
  }

  get #isOpen() {
    return this.#list.matches(':popover-open');
  }

  get #unfiltered() {
    return this.getAttribute('filter') === 'none';
  }

  /** Finds the field and its datalist, and writes the field's roles. Idempotent: it runs again as the markup changes. */
  #setup() {
    const input = this.querySelector<HTMLInputElement>('input');
    if (!input) return;
    this.#input = input;
    const listId = input.getAttribute('list');
    if (listId) {
      this.#listId = listId;
      input.removeAttribute('list');
    }
    const datalist = this.#listId ? (this.getRootNode() as Document | ShadowRoot).getElementById(this.#listId) : null;
    const source = datalist instanceof HTMLDataListElement ? datalist : null;
    if (source !== this.#datalist) {
      this.#datalistObserver.disconnect();
      this.#datalist = source;
      if (source) this.#datalistObserver.observe(source, { childList: true, subtree: true, characterData: true, attributes: true });
      // The app's words too: from "Looking…" to "No matches", over a list that was empty and still is.
      this.#datalistObserver.observe(this, { attributeFilter: ['empty', 'results', 'filter'] });
      this.#follow();
    }
    set(input, 'role', 'combobox');
    set(input, 'aria-autocomplete', 'list');
    set(input, 'aria-haspopup', 'listbox');
    set(input, 'aria-controls', this.#list.id);
    set(input, 'aria-expanded', String(this.#isOpen));
    set(input, 'autocomplete', 'off');
    // A field put in the old one's place while the list is open is told the option a key has reached.
    const active = this.#isOpen && this.#list.querySelector('[aria-selected=true]');
    if (active) set(input, 'aria-activedescendant', active.id);
  }

  /** The datalist's options as choices. Not from its `options`, which in Firefox leaves out the disabled ones. */
  #read() {
    this.#choices = [...(this.#datalist?.querySelectorAll('option') ?? [])].map((option) => ({
      value: option.value,
      text: option.label || option.textContent?.trim() || option.value,
      disabled: option.disabled,
    }));
  }

  /** All that the list and its count are drawn from, as one text to compare. */
  #from() {
    return JSON.stringify([this.#choices, this.#input?.value, ...['filter', 'empty', 'results'].map((name) => this.getAttribute(name))]);
  }

  /** Works out what to show for what the field holds, and draws it. */
  #render() {
    const input = this.#input;
    if (!input) return;
    this.#drawn = this.#from();
    const texts = this.#choices.map((choice) => `${choice.text} ${choice.value}`);
    this.#shown = this.#unfiltered ? texts.map((_, index) => index) : matches(input.value, texts);
    this.#active = -1;
    this.#list.replaceChildren(
      ...this.#shown.map((index) => {
        const choice = this.#choices[index];
        const item = document.createElement('li');
        item.id = freeId(this, 'ins-combobox-option');
        item.setAttribute('role', 'option');
        item.textContent = choice.text;
        if (choice.disabled) item.setAttribute('aria-disabled', 'true');
        return item;
      }),
    );
    const empty = this.getAttribute('empty');
    if (!this.#shown.length && empty) {
      const line = document.createElement('li');
      line.className = 'empty';
      line.setAttribute('role', 'presentation');
      line.textContent = empty;
      this.#list.append(line);
    }
    this.#announce(this.#shown.filter((index) => !this.#choices[index].disabled).length);
    this.#mark();
  }

  /** The count of what can be chosen, in the app's words, for the status line. */
  #announce(total: number) {
    const phrase = this.getAttribute('results');
    this.#status.textContent = phrase && total ? phrase.replace('{n}', String(total)) : '';
  }

  /** Scrolls the list, and only the list, to the option reached: the page may be scrolled away from it. */
  #reveal() {
    const active = this.#list.querySelector<HTMLElement>('[aria-selected=true]');
    if (!active) return;
    const end = active.offsetTop + active.offsetHeight - this.#list.clientHeight;
    this.#list.scrollTop = Math.min(active.offsetTop, Math.max(this.#list.scrollTop, end));
  }

  /** Writes which option is active, in the field and in the list. */
  #mark() {
    const options = [...this.#list.querySelectorAll<HTMLElement>('[role=option]')];
    options.forEach((option, position) => {
      if (position === this.#active) option.setAttribute('aria-selected', 'true');
      else option.removeAttribute('aria-selected');
    });
    const input = this.#input;
    if (!input) return;
    const active = options[this.#active];
    if (active) {
      input.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }

  #open() {
    const input = this.#input;
    if (!input || this.#isOpen) return;
    // Nothing to show, and no words for saying so: the list stays shut.
    if (!this.#list.childElementCount) return;
    this.#list.showPopover({ source: input });
    set(input, 'aria-expanded', 'true');
  }

  #close() {
    if (this.#isOpen) this.#list.hidePopover();
    this.#active = -1;
    this.#gone = false;
    this.#status.textContent = '';
    if (this.#input) {
      set(this.#input, 'aria-expanded', 'false');
      this.#input.removeAttribute('aria-activedescendant');
    }
  }

  /** Puts a choice in the field and says so as a text field does. */
  #accept(position: number) {
    const input = this.#input;
    const choice = this.#choices[this.#shown[position]];
    if (!input || input.readOnly || !choice || choice.disabled) return;
    this.#gone = false;
    this.#write(choice.value);
    input.dispatchEvent(new Event('change', { bubbles: true }));
    this.#close();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  /** Sets the field's value and sends `input`, without the element taking it for typing. */
  #write(value: string) {
    const input = this.#input;
    if (!input) return;
    this.#writing = true;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    this.#writing = false;
  }

  #onInput = (event: Event) => {
    if (this.#writing || event.target !== this.#input) return;
    this.#gone = false;
    // Chromium and Firefox empty a search field on Escape and say `input`: that opens nothing, and counts nothing aloud.
    // Words the person deletes are typing, and open the list.
    const field = event.target as HTMLInputElement;
    if (!field.value && field.type === 'search' && !this.#isOpen && !(event as InputEvent).inputType?.startsWith('delete')) return;
    this.#render();
    this.#open();
    if (!this.#list.childElementCount) this.#close();
  };

  #onKeydown = (event: KeyboardEvent) => {
    const input = this.#input;
    // A field that may only be read keeps its value, so it is offered nothing; Escape still closes an open list.
    if (event.target !== input || !input || (input.readOnly && !(event.key === 'Escape' && this.#isOpen))) return;
    // Not the element's: somebody else's key, though Alt with Up or Down is this pattern's; and Shift with an arrow,
    // which selects text.
    const { defaultPrevented, isComposing, keyCode, altKey, ctrlKey, metaKey } = event;
    const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
    if (notOurs({ defaultPrevented, isComposing, keyCode, altKey: altKey && !vertical, ctrlKey, metaKey })) return;
    if (event.shiftKey && event.key.startsWith('Arrow')) return;
    if (this.#gone && event.key === 'Enter') {
      event.preventDefault();
      this.#close();
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Escape') this.#gone = false;
    // Opening on Down shows what the field's text matches, not what was last shown.
    if (!this.#isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) this.#render();
    const action = comboboxAction(event.key, event.altKey, {
      open: this.#isOpen,
      active: this.#active,
      enabled: this.#shown.map((index) => !this.#choices[index].disabled),
    });
    if (!action) return;
    // Enter with no option reached only shuts the list: the key stays the form's.
    if (event.key !== 'Tab' && !(event.key === 'Enter' && action.accept === undefined)) event.preventDefault();
    if (action.accept !== undefined) this.#accept(action.accept);
    if (action.open === false) this.#close();
    if (action.open === true) this.#open();
    if (action.active !== undefined && action.open !== false) {
      this.#active = action.active;
      this.#mark();
    }
  };

  #onFocusout = (event: FocusEvent) => {
    if (this.contains(event.relatedTarget as Node | null)) return;
    this.#close();
  };

  #onClick = (event: MouseEvent) => {
    const option = (event.target as Element).closest('[role=option]');
    if (!option) return;
    this.#accept([...this.#list.querySelectorAll('[role=option]')].indexOf(option));
  };
}

if (!customElements.get('insufferable-combobox')) customElements.define('insufferable-combobox', InsCombobox);
