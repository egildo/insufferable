// Four answers to "the shell runs out of room while a side pane holds the focus", as replacements in the built shell.js.
// Each is a before (SHIPPED) and an after. dist/ is served altered and never written.
import { readFileSync } from 'node:fs'

export const SHIPPED = `                set(pane, 'popover', 'auto');
                for (const button of buttons)
                    set(button, 'aria-expanded', 'false');`

// B: shown in the same step, its dock button as source. setAttribute, not set(): the mutation record is what
// makes the toolbar listen for the pane's toggle when this is its only disclosure button.
const shown = (kind) => `                const held = pane.matches(':focus-within');
                set(pane, 'popover', held ? '${kind}' : 'auto');
                if (held)
                    pane.showPopover({ source: buttons[0] });
                for (const button of buttons)
                    held ? button.setAttribute('aria-expanded', 'true') : set(button, 'aria-expanded', 'false');`

// D: left in the row; a popover once the focus has gone elsewhere.
const later = `                const close = () => {
                    set(pane, 'popover', 'auto');
                    for (const button of buttons)
                        set(button, 'aria-expanded', 'false');
                };
                if (!pane.matches(':focus-within'))
                    close();
                else {
                    const left = () => setTimeout(() => {
                        if (pane.contains(document.activeElement))
                            return;
                        pane.removeEventListener('focusout', left);
                        if (this.#internals.states.has('narrow'))
                            close();
                    });
                    pane.addEventListener('focusout', left);
                }`

export const variants = { A: SHIPPED, B: shown('auto'), C: shown('manual'), D: later }

// Not among the four: B's two weak points, tried. R lets the platform remember the dock button, by focusing it
// for an instant before the pane is shown. S is B with set() in place of setAttribute().
export const extras = {
  R: shown('auto').replace(`                    pane.showPopover({ source: buttons[0] });`, `{
                    const field = document.activeElement;
                    buttons[0]?.focus({ preventScroll: true });
                    pane.showPopover({ source: buttons[0] });
                    field.focus({ preventScroll: true });
                }`),
  S: shown('auto').replace(`button.setAttribute('aria-expanded', 'true')`, `set(button, 'aria-expanded', 'true')`),
}

const built = readFileSync(new URL('../../../dist/components/shell.js', import.meta.url), 'utf8')
if (!built.includes(SHIPPED)) throw new Error('shell.js no longer holds the shipped lines')

export async function use(page, name) {
  await page.unrouteAll()
  await page.route('**/dist/components/shell.js', (route) => route.fulfill({ contentType: 'text/javascript', body: built.replace(SHIPPED, () => variants[name] ?? extras[name]) }))
}
