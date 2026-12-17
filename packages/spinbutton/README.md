[![](https://img.shields.io/npm/v/@agencecinq/spinbutton)](https://www.npmjs.com/package/@agencecinq/spinbutton)
[![](https://img.shields.io/npm/dm/@agencecinq/spinbutton)](https://www.npmjs.com/package/@agencecinq/spinbutton)

# @agencecinq/spinbutton

> Accessible, WAI-ARIA spinbutton as a lightweight Web Component.

A spinbutton restricts its value to a set or range of discrete values. `<cinq-spinbutton>`
provides an accessible, keyboard-navigable interface for numerical input that
maintains value constraints, and dispatches events when values change.

Implementation follows the
[WAI-ARIA Authoring Practices spinbutton pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/).
Inspired by [`@19h47/spinbutton`](https://github.com/19h47/19h47-spinbutton/).

## Installation

```bash
pnpm add @agencecinq/spinbutton
```

## Usage

### Web Component (`<cinq-spinbutton>`)

```html
<cinq-spinbutton>
  <button name="decrease" type="button" aria-label="Decrease" tabindex="-1">
    −
  </button>

  <input
    type="number"
    aria-label="Quantity"
    min="0"
    max="10"
    value="1"
  />

  <button name="increase" type="button" aria-label="Increase" tabindex="-1">
    +
  </button>

  <!-- Optional: announce changes while the input stays focused -->
  <div aria-live="polite" aria-atomic="true" class="sr-only"></div>
</cinq-spinbutton>
```

```js
import "@agencecinq/spinbutton";
```

Importing `@agencecinq/spinbutton` registers the Web Component automatically.
No manual `init()` call required.

> **HTML is the source of truth.** The component will not auto-set `role`,
> auto-migrate attributes, or warn about missing labels. Use an a11y linter
> (axe-core, Lighthouse) to catch invalid markup.

Use `input type="number"` (implicit `role="spinbutton"`) or set `role="spinbutton"`
explicitly on `input type="text"`.

### Required markup

| Attribute / element | Required | Role |
| ------------------- | -------- | ---- |
| `<cinq-spinbutton>` | **Yes** | Wrapper component, controls the inner input. Carries no ARIA state. |
| `<input>` | **Yes** | The focusable element. One input per host. Holds the bounds, the step and the value. |
| `button[name="increase"]` | Optional | Click to increase by step. Auto-disabled at the max. |
| `button[name="decrease"]` | Optional | Click to decrease by step. Auto-disabled at the min. |
| `[aria-live]` | Optional | Live region mirrored when `formatValue` is set. One per host. Style/hide in your CSS. |

### Bounds, step and value

The markup is the only state: the component reads the bounds, the step and the
value from it on each interaction, and keeps no copy of them. It only remembers
the last committed value, to restore it when the input is emptied.

| | `input type="number"` | `input type="text"` + `role="spinbutton"` |
| - | --------------------- | ----------------------------------------- |
| Minimum | `min` | `aria-valuemin` |
| Maximum | `max` | `aria-valuemax` |
| Step | `step` | `data-step` on the host |
| Value | `value` | `value`, and `aria-valuenow` the component writes |

A number input exposes `min`, `max` and its value to assistive technologies
itself, and its native stepper arrows stop at the bounds. Do not add
`aria-valuemin`, `aria-valuemax` or `aria-valuenow` to it. A text input has no
native bounds, so the ARIA attributes hold them. Each bound is optional: omit it
for an open range on that side.

The component sets the value of the input, not its `value` attribute: the
attribute keeps the initial value, which a form reset restores. Set `aria-valuetext` in the markup
yourself, or assign `formatValue` to keep it in sync (and optionally mirror into
`[aria-live]`). Without `formatValue`, the component does not touch
`aria-valuetext`.

Per the [APG spinbutton pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/),
all ARIA state lives on the focusable `<input>`. The host carries no ARIA state.

### Markup variants

| Variant | Markup |
| ------- | ------ |
| Number input | `input type="number"` (implicit `role="spinbutton"`) |
| Text input | `input type="text"` + `role="spinbutton"` |
| Visible label | `aria-labelledby` referencing external text |
| Compact | `aria-label` on the `<input>` |
| Input only | `<input>` without + / − buttons |
| `formatValue` | `(value) => string` for `aria-valuetext` (+ optional `[aria-live]`) |
| Vertical layout | CSS only, no attribute: `aria-orientation` does not apply to a spinbutton. Write `button[name="increase"]` before `button[name="decrease"]` when it shows above it, so the DOM order matches what a screen reader swipes through. |

See the [interactive docs](https://agencecinq.github.io/ui/components/spinbutton/) for live examples of each variant.

### `formatValue` and plural rules

Assign `formatValue` in JS. Use `Intl.PluralRules` (or your i18n library) for
locale-aware pluralisation (English: one/other, Polish: one/few/many/other;
Arabic: up to six categories):

```js
const labels = { one: "level", other: "levels" };
const pluralRules = new Intl.PluralRules("en");

host.formatValue = (value) => {
  const unit = labels[pluralRules.select(value)] ?? labels.other;
  return `${value} ${unit}`;
};
```

### Buttons out of the tab sequence

The + / − buttons must not be in the tab order. They are operated via the
keyboard arrows of the `<input>` itself (per the APG pattern). Always set
`tabindex="-1"` on them, and provide an `aria-label` so screen-reader users
who do reach them via swipe gestures still get a meaningful name.

### API

| Attribute | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `data-step` | number | `1` | Text input only. Increment used by buttons and arrow keys. A number input reads its native `step`. |
| `data-delay` | number | `100` | Minimum interval (ms) between `spinbutton:change` dispatches during rapid value changes. DOM updates are not throttled. |

| Property | Description |
| -------- | ----------- |
| `formatValue` | Optional formatter for `aria-valuetext` and the optional `[aria-live]` child. |
| `value` | Read only. `{ min, max, now }` read from the markup, `false` for a missing bound. |
| `options` | Read only. `{ step, delay }` read from the markup. |

| Method | Description |
| ------ | ----------- |
| `init()` | Binds markup + listeners. Call `destroy()` first if already bound. |
| `setValue(value, emit?)` | Sets the current value. Clamped to min/max. |
| `setMin(value, emit?)` | Writes `min` (number input) or `aria-valuemin` (text input) and re-clamps the current value. |
| `setMax(value, emit?)` | Writes `max` (number input) or `aria-valuemax` (text input) and re-clamps the current value. |
| `increase()` | Adds step to the current value. |
| `decrease()` | Subtracts step from the current value. |
| `destroy()` | Detaches listeners. |

| Property | Description |
| -------- | ----------- |
| `$input` | The inner `<input>`. |
| `$increase` | The optional increase `<button>`. |
| `$decrease` | The optional decrease `<button>`. |
| `$live` | The optional `[aria-live]` element. |

### Keyboard support

Strictly the keys defined by the
[APG pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/#keyboardinteraction).
Other keys (Arrow Left/Right, Backspace, Delete, printable characters) are left
to the browser so the user can freely edit the input's text.

| Key | Function |
| --- | -------- |
| Arrow Up | Increase value by step. |
| Arrow Down | Decrease value by step. |
| Page Up | Increase value by step × 5 (optional per APG). |
| Page Down | Decrease value by step × 5 (optional per APG). |
| Home | Jump to the minimum (when defined). |
| End | Jump to the maximum (when defined). |

Left and Right Arrow move the caret in the input, and so do Home and End
without a bound. Keys pressed with Alt, Ctrl or Meta are left to the browser.

### Typing and validity

Typed values commit on `change` (blur / Enter), not on every keystroke.

- **While the user types**, a number input reports a value out of the bounds as
  invalid itself: it matches `:invalid`, and the browser exposes the invalid
  state to assistive technologies. A text input has no native validation, so
  the component sets `aria-invalid="true"` while the text is not a number or is
  out of the bounds.
- **On commit**, the value is clamped to the nearest bound, so it is valid
  again, and the component removes the `aria-invalid` it set. An emptied input
  gets the last committed value back.

Style the invalid state with `:invalid` on a number input and
`[aria-invalid="true"]` on a text input. `:user-invalid` does not fit: browsers
may apply it only once the value commits, and the committed value is valid.

### Forms

The component sets the value of the input, never its `value` attribute. On a
form reset, the input gets its initial value back, and the component updates
the buttons, `aria-valuenow` and `aria-valuetext` to match, then dispatches
`spinbutton:change`.

### Programmatic API

```js
const $spinbutton = document.querySelector("cinq-spinbutton");

$spinbutton.setMin(10);
$spinbutton.setMax(200);
$spinbutton.setValue(50);
$spinbutton.increase();
$spinbutton.decrease();
```

`setValue()`, `setMin()`, and `setMax()` accept an optional `emit` argument (default
`true`). Pass `false` to update state without dispatching an event.

Call `destroy()` when removing the element from the DOM to detach listeners.
After mutating light DOM (e.g. swapping the input), call `destroy()` then
`init()`:

```js
$spinbutton.destroy();
// mutate light DOM...
$spinbutton.init();
```

## Events

| Event | Cancelable | Detail | Description |
| ----- | ---------- | ------ | ----------- |
| `spinbutton:change` | Yes | value: number | Throttled notification when the value changes (see `data-delay`). |

```js
import { EVENTS } from "@agencecinq/utils";

$spinbutton.addEventListener(EVENTS.SPINBUTTON_CHANGE, (event) => {
  console.log(event.detail.value);
});
```

`spinbutton:change` is a throttled notification fired after the value is
committed to the DOM. Calling `event.preventDefault()` does not revert the value.

## Migration

### From 4.x to 5.0

The markup is the only state. On `input type="number"`, the component reads the
native `min`, `max` and `step`, the attributes the browser already exposes to
assistive technologies and its stepper arrows obey. It used `aria-valuemin` and
`aria-valuemax`, so the native arrows went past the bounds before the component
clamped the value back.

1. **On a number input, replace `aria-valuemin` and `aria-valuemax` with `min`
   and `max`, and remove `aria-valuenow`.** The component no longer reads them
   on a number input, and no longer writes `aria-valuenow` there.
2. **On a number input, move `data-step` from the host to `step` on the
   input.** `data-step` now applies to the text input only.
3. **Keep the text input as it is.** `input type="text"` with
   `role="spinbutton"` still reads `aria-valuemin`, `aria-valuemax` and
   `data-step`, and the component still writes `aria-valuenow`.
4. **Stop writing `value` and `options`.** Both are read-only getters over the
   markup: `value.now`, `value.min`, `value.max` and `options.step` read as
   before, but assigning them no longer does anything. Use `setValue()`,
   `setMin()`, `setMax()` or the attributes.
5. **Expect the keys to step from the number in the input.** They stepped from
   the last committed value, so a number typed but not yet committed was
   ignored. Arrow Up after typing `7` now gives `8`.
6. **Read the current value from `$input.value` or `value.now`, not from the
   `value` attribute.** The component wrote each committed value to the
   attribute, so a form reset brought back the last value instead of the
   initial one. The attribute now keeps the initial value, and a reset
   restores it.
7. **Style the invalid state with `:invalid` on a number input.** The
   component set `aria-invalid="true"` on commit when the entry was out of the
   bounds, and left it there after clamping it to a valid value. It no longer
   touches `aria-invalid` on a number input, whose own validity the browser
   exposes while the user types. On a text input, `aria-invalid="true"` now
   marks the text while it is invalid, and goes once the value commits.

## Build setup

```bash
pnpm -C packages/spinbutton build
```

## Acknowledgments

- [Spinbutton Pattern (WAI-ARIA Practices)](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/)
- [`@19h47/spinbutton`](https://github.com/19h47/19h47-spinbutton/): original implementation
