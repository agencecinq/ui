[![](https://img.shields.io/npm/v/@agencecinq/utils)](https://www.npmjs.com/package/@agencecinq/utils)
[![](https://img.shields.io/npm/dm/@agencecinq/utils)](https://www.npmjs.com/package/@agencecinq/utils)

# @agencecinq/utils

> Behaviors and helpers for any element, with or without CINQ UI components.

The behaviors, event helpers, focus helpers and attribute parsers CINQ UI
components are built on. Each one works on any element: your own toolbar, your
own dialog, your own drag.

## Naming

The name of an export tells what it returns and how long it acts.

| Form | Role | Exports |
| ---- | ---- | ------- |
| `bind*(element, { signal, ... })` | Behavior: binds to an element until `signal` aborts. | `bindDrag`, `bindDialogDismiss`, `bindLightDismiss`, `bindRovingFocus`, `bindUntilFound` |
| `create*(...)` | Creates a function or an object that keeps a state, without touching the DOM. | `createRequest` |
| verb + object | Acts once on the DOM. | `dispatchEvent`, `dispatchBeforeEvent`, `focusByKey`, `getFocusableElements`, `setExpanded`, `stepByKey` |
| `parse*` | Reads an attribute as a value. | `parseBoolean`, `parseNumber` |
| common name | Computes a value or wraps a function. | `clamp`, `throttle`, `debounce` |

Each export has its own file, named after it in kebab-case, and each type is
named after its export (`DispatchEventOptions`, `DragOptions`).

## Installation

```bash
pnpm add @agencecinq/utils
```

A page without a bundler maps the package in its import map:

```html
<script type="importmap">
  { "imports": { "@agencecinq/utils": "/assets/utils.js" } }
</script>
```

When the page also loads CINQ UI components, they import the same package
rather than bundling it, so it loads once.

## Events

### `dispatchEvent(target, name, detail?, options?)`

Dispatches a typed `CustomEvent`. Defaults: `bubbles: true`,
`cancelable: true`. Returns `false` when a listener called `preventDefault()`.

```js
import { dispatchEvent } from "@agencecinq/utils";

if (!dispatchEvent($door, "dungeon:open", { room: 3 })) {
  return; // canceled
}
```

### `dispatchBeforeEvent(target, name, detail)`

Dispatches a cancelable, non-bubbling before-event whose `detail` gets a
`waitUntil(promise)` method, so the listeners can cancel or defer an action.

- `preventDefault()` cancels the action.
- `detail.waitUntil(promise)` defers it. Several listeners can defer the same
  action: it proceeds once every promise fulfills, and is canceled if one
  rejects.
- `waitUntil()` must be called synchronously in the listener. A later call
  throws.

Returns a boolean when no listener deferred, so the caller can commit
synchronously, otherwise a promise of whether the action may proceed.

```js
import { dispatchBeforeEvent } from "@agencecinq/utils";

const result = dispatchBeforeEvent(document.documentElement, "inn:before-rest", {
  inn: "Yawning Portal",
});

if (typeof result === "boolean") {
  if (result) rest();
} else {
  result.then((proceed) => proceed && rest());
}
```

Types: `WaitUntil`, `BeforeEventDetail<T>`.

### `createRequest(target)`

Creates a request that runs one action at a time behind a before-event: open,
close, replace.

```js
import { createRequest } from "@agencecinq/utils";

const request = createRequest(document.documentElement);

$rest.addEventListener("click", () => {
  request("inn:before-rest", { inn: "Yawning Portal" }, () => {
    $dialog.close();

    return true;
  });
});
```

`request(name, detail, commit)` dispatches the before-event on `target` with
`dispatchBeforeEvent()`, then calls `commit` once the listeners let it proceed.
It resolves to whether the action happened: `false` when a listener cancels, or
when a deferred promise rejects. A call made while a deferred request runs
joins it and gets the same promise, so a second click or Escape does not start
a second action.

### `EVENTS`

The names of the events CINQ UI components dispatch, such as
`EVENTS.DRAWER_BEFORE_OPEN`. Use them rather than string literals when you
listen to a component. The
[Events reference](https://agencecinq.github.io/ui/reference/events/) lists
them, with where to listen and which ones cancel.

```js
import { EVENTS } from "@agencecinq/utils";

document.querySelector("cinq-tabs").addEventListener(EVENTS.TABS_ACTIVATE, (event) => {
  console.log(event.detail);
});
```

## Behaviors

A behavior binds to an element and acts until its `signal` aborts, as an
`addEventListener()` does. It reads the state from the DOM and writes only the
attribute its pattern defines. It sets no role and no label.

### `bindDrag(element, options)`

`bindDrag()` follows one pointer gesture at a time on `element`: it captures
the pointer on a primary press, follows that pointer only, and ends on release,
cancel or lost capture. It returns raw values, and the caller decides what they
mean (a value, a ratio, a dismiss).

```js
import { bindDrag } from "@agencecinq/utils";

const controller = new AbortController();
const drag = bindDrag($handle, {
  signal: controller.signal,
  host: $tray, // gets [dragging] while a gesture runs
  start: (event) => true, // return false to ignore this press
  move: (event, { dx, dy, vx, vy }) => {},
  end: (event, { dx, dy, vx, vy, canceled }) => {},
});

controller.abort(); // unbinds
```

| Value | Meaning |
| ----- | ------- |
| `dx`, `dy` | Distance from the press, in px. |
| `vx`, `vy` | Speed over the last 50 ms, in px/ms, positive rightward and downward. A pause before the release brings it back to 0. |
| `canceled` | The browser took the pointer back before the release (`pointercancel` or lost capture). |

| Option | Role |
| ------ | ---- |
| `signal` | An `AbortSignal`. Its abort removes the listeners and stops a running gesture without calling `end`. |
| `host` | Element that gets `[dragging]` while a gesture runs. |
| `target(event)` | Element that takes the pointer for this press, or `null` to ignore it. Defaults to `element`. Lets one listener on a container start gestures on its children. |
| `start(event)` | A primary press, once the gesture holds the pointer and the host has `[dragging]`. Return `false` to give it up. |
| `move(event, values)` | Each move of the tracked pointer. |
| `end(event, values)` | The release, or the cancel with `canceled: true`. |

The returned `cancel()` stops a running gesture without calling `end`, for
instance when the dialog that holds the handle closes. Set `touch-action: none`
on the element, or touch drags turn into page scroll. Types: `Drag`,
`DragOptions`, `DragValues`, `DragEndValues`.

### `bindDialogDismiss($dialog, options)`

Routes the dismisses of a `<dialog>` through `dismiss`, which decides whether
the dialog closes, after a before-event for instance:

- Escape and the native light dismiss, which fire a cancelable `cancel`.
- A click outside the dialog box with `closedby="any"`, in a browser that lacks
  `closedby` (Safari before 27.3).

```js
import { bindDialogDismiss, createRequest } from "@agencecinq/utils";

const controller = new AbortController();
const request = createRequest(document.documentElement);

bindDialogDismiss($dialog, {
  signal: controller.signal,
  dismiss: () => request("inn:before-leave", {}, () => {
    $dialog.close();

    return true;
  }),
});
```

A `cancel` that is no longer cancelable, as when Escape repeats without user
activation, is the browser forcing the close: it is left to the browser.
Type: `DialogDismissOptions`.

### `bindLightDismiss($element, options)`

Light dismiss, as an auto popover has, for an element that stays in the flow
of the page: `dismiss` runs on a press outside `$element`, and when the focus
moves to another element of the page.

- **Press**: it counts when it starts and ends outside, so a drag that leaves
  `$element`, a text selection for instance, keeps it, and a touch that scrolls
  the page does not end in a press. The listeners capture, so a listener of the
  page that stops the event does not keep it open.
- **Focus**: the focus leaving the window, to another window or to the browser,
  keeps it.
- **Escape** is the caller's, since one press should close one layer.

`dismiss` runs on each dismissal, whether something is open or not.

```js
import { bindLightDismiss, setExpanded } from "@agencecinq/utils";

const controller = new AbortController();

bindLightDismiss($spellbook, {
  signal: controller.signal,
  dismiss: () => setExpanded($button, false),
});
```

A `popover="auto"` has it built in, but shows in the top layer, out of the
flow of the page. Type: `LightDismissOptions`.

### `bindRovingFocus($group, options)`

Makes a group of items one tab stop, as the
[toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/), the radio group
and the listbox patterns of the APG do. The arrow, Home and End keys move the
focus between the items with `focusByKey()`, and the tab stop follows the
focus: the focused item gets `tabindex="0"`, the others `tabindex="-1"`. Tab
leaves the group, and comes back to the item focused last.

```html
<div role="toolbar" aria-label="Spells">
  <button type="button">Magic Missile</button>
  <button type="button">Fireball</button>
  <button type="button">Sleep</button>
</div>
```

```js
import { bindRovingFocus } from "@agencecinq/utils";

const controller = new AbortController();

bindRovingFocus($toolbar, {
  signal: controller.signal,
  items: () => [...$toolbar.querySelectorAll("button")],
});
```

- **First tab stop**: the focused item, else the item with `tabindex="0"` in the
  markup, else the first item.
- **`items`**: read on each key and each focus, so items added later join the
  group. A key on an element that is not an item, a field in the toolbar for
  instance, is left to it.
- **Abort**: removes the listeners and leaves the `tabindex` as it stands.

When the tab stop must follow something other than the focus, as the selected
tab of a [tablist](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) with manual
activation, use `focusByKey()` and set the `tabindex` yourself. Type:
`RovingFocusOptions`.

### `bindUntilFound($button, options)`

Opens a disclosure when the
browser reveals an element its button controls in `hidden="until-found"`,
through find in page or a link to a fragment. The browser fires `beforematch` at
the element, `reveal` opens the disclosure its own way, with its events and the
siblings it closes, then the browser shows the element.

```js
import { bindUntilFound, setExpanded } from "@agencecinq/utils";

const controller = new AbortController();

bindUntilFound($button, {
  signal: controller.signal,
  reveal: () => setExpanded($button, true),
});
```

The browser shows the element whatever `reveal` does. When `reveal` leaves the
button collapsed, as a canceled before-event does, `bindUntilFound` still sets
`aria-expanded="true"` to match the page. Nested elements in until-found each
get their own `beforematch`, innermost first. `hidden="until-found"` needs
Chrome 102, Firefox 139 and Safari 26.2, and acts as `hidden` elsewhere. Type:
`UntilFoundOptions`.

## Disclosure

### `setExpanded($button, expanded)`

Shows or hides the elements a disclosure button
controls, the ones its `aria-controls` references, and sets its `aria-expanded`
to match, as the
[disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) of
the APG asks.

```html
<button type="button" aria-expanded="false" aria-controls="bestiary">Bestiary</button>
<div id="bestiary" hidden="until-found">...</div>
```

```js
import { setExpanded } from "@agencecinq/utils";

$button.addEventListener("click", () => {
  setExpanded($button, $button.ariaExpanded !== "true");
});
```

- **`until-found`**: hiding gives an element back the `hidden` value it had
  before it showed, so `hidden="until-found"` in the markup stays findable. An
  element already hidden keeps its own value.
- **Focus**: hiding the element that holds the focus would send the focus to the
  body, so the focus moves back to the button first.

Pair it with [`bindUntilFound()`](#binduntilfoundbutton-options) to open the disclosure when find
in page reaches its content.

## Focus

| Export | Role |
| ------ | ---- |
| `getFocusableElements(container)` | Visible, tabbable descendants. |
| `focusByKey(event, elements, index)` | Move focus between `elements` with the arrow, Home and End keys, from `elements[index]`. Returns the new index, or `undefined` for a key left to the browser. |

`focusByKey()` wraps at both ends, swaps left and right in a right-to-left
context (read with `:dir(rtl)`, so a `dir` attribute is enough), cancels the
default action of the keys it handles, and leaves the keys pressed with Alt,
Ctrl or Meta to the browser. It moves the focus only: the caller picks the
elements and acts on the new index, to select a tab for instance.

```js
import { focusByKey } from "@agencecinq/utils";

$tablist.addEventListener("keydown", (event) => {
  const index = $tabs.indexOf(event.target);

  if (index !== -1) {
    focusByKey(event, $tabs, index);
  }
});
```

## Range keys

`stepByKey(event, options)` gives the value a key sets on a range control, such
as a slider, a spinbutton or a window splitter, or `undefined` for a key left to
the browser. Type: `StepByKeyOptions`.

| Option | Role |
| ------ | ---- |
| `value` | The current value. |
| `step` | The amount an arrow key adds or removes. |
| `page` | The amount Page Up adds and Page Down removes. |
| `min` | Optional. The value Home sets, and the lowest value. |
| `max` | Optional. The value End sets, and the highest value. |
| `arrows` | The arrow keys that step the value, `1` to add a step, `-1` to remove one. |

- **Bounds**: the value stays between `min` and `max`. Without `min`, Home is
  left to the browser, and the same goes for `max` and End.
- **Arrows**: an arrow key missing from `arrows` is left to the browser, so
  Left and Right still move the caret in a text field. The caller picks the
  directions, to swap Left and Right in a right-to-left slider, or to make Down
  move a separator down.
- **Keys**: it cancels the default action of the keys it handles, so the page
  does not scroll, and leaves the keys pressed with Alt, Ctrl or Meta to the
  browser. Shift is the caller's: pass the page as `step` to move further.

```js
import { stepByKey } from "@agencecinq/utils";

$thumb.addEventListener("keydown", (event) => {
  const rtl = $thumb.matches(":dir(rtl)");
  const value = stepByKey(event, {
    value: Number($thumb.ariaValueNow),
    step: 1,
    page: 10,
    min: 0,
    max: 100,
    arrows: {
      ArrowUp: 1,
      ArrowDown: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    },
  });

  if (value !== undefined) {
    $thumb.ariaValueNow = value.toString();
  }
});
```

## Attribute parsers

| Export | Role |
| ------ | ---- |
| `parseBoolean(value, fallback?)` | `"false"` / `"0"` to `false`, absent to `fallback`. |
| `parseNumber(value, fallback)` | Finite number or `fallback`. |

## Functions

| Export | Role |
| ------ | ---- |
| `clamp(value, min, max)` | Numeric clamp. |
| `throttle(fn, wait)` | Trailing throttle. |
| `debounce(fn, wait)` | Trailing debounce. |

## Migration

### From 11.x to 12.0

The exports follow one naming rule (see [Naming](#naming)). `trackDrag()` becomes
the behavior `bindDrag()`, unbound by an `AbortSignal`, and the helpers no
component used are gone.

1. **Replace `trackDrag()` with `bindDrag()`** and pass it a `signal`. Abort
   the controller where you called `destroy()`. `cancel()` stays on the
   returned object, and the `DragTracker` type becomes `Drag`:

   ```js
   // Before
   this.#drag = trackDrag($handle, { host: this, move });
   this.#drag.destroy();

   // After
   this.#controller = new AbortController();
   this.#drag = bindDrag($handle, { signal: this.#controller.signal, host: this, move });
   this.#controller.abort();
   ```

2. **Rename the `Options` type** to `DispatchEventOptions`.
3. **Replace `disableScroll()` and `enableScroll()`.** A modal `<dialog>`
   already makes the rest of the page inert. To stop the page from scrolling
   behind it, lock the scroll in CSS:

   ```css
   html:has(dialog:modal) {
     overflow: hidden;
   }
   ```

4. **Replace `parseList(value)`** with
   `value?.trim().split(/\s+/).filter(Boolean) ?? []`, or with
   `ariaControlsElements` and the other element reflections when you resolve
   ID references.
5. **Update the components with utils.** The components released with utils
   12 import `bindDrag()`. On a page without a bundler, update `utils.js` in the
   import map together with every component file.

### From 10.x to 11.0

`addTrapFocus()`, `removeTrapFocus()`, `rememberReturnFocus()`,
`restoreReturnFocus()` and `scheduleRestoreReturnFocus()` are gone. No component
used them since the drawer, the sheet and the modal open a native `<dialog>`.

1. **Open the overlay as a modal `<dialog>`** with `showModal()` or
   `command="show-modal"`. The browser keeps Tab inside the dialog, makes the
   rest of the page inert and gives the focus back to the control that opened
   it when the dialog closes.
2. **For a non-modal overlay**, use a `popover` or a non-modal `<dialog>`. Tab
   leaves it like any other content, which is the expected behavior for a
   non-modal overlay.

### From 9.x to 10.0

The environment exports are gone, with the `pointermove` listener and the media
queries they set up on import. Nothing in the components used them, and the
package now has no side effect, so a bundler keeps only what you import.

1. **Replace `html` and `body`** with `document.documentElement` and
   `document.body`.
2. **Replace `breakpoints`** with your own `window.matchMedia()` queries.
3. **Replace `mouse`** with your own `pointermove` listener.
4. **Replace `isDebug`** with `document.documentElement.hasAttribute("data-debug")`.
5. **Replace `production`** with `import.meta.env.PROD` in a Vite project.
6. **Drop `scroll`.** `disableScroll()` and `enableScroll()` keep the position
   for themselves.

### From 8.x to 9.0

`DRAWER_TOGGLE`, `DRAWER_OPEN`, `DRAWER_CLOSE`, `SHEET_TOGGLE`, `SHEET_OPEN` and
`SHEET_CLOSE` are gone: `@agencecinq/drawer` 9.0 and `@agencecinq/sheet` 3.0 open
with invoker commands and leave the after-events to the native `toggle` event.
See the [drawer](https://github.com/agencecinq/ui/tree/main/packages/drawer#migration)
and [sheet](https://github.com/agencecinq/ui/tree/main/packages/sheet#migration)
migrations.

### From 7.x to 8.0

`MODAL_TOGGLE`, `MODAL_OPEN` and `MODAL_CLOSE` are gone: `@agencecinq/modal`
6.0 opens with invoker commands and leaves the after-events to the native
`toggle` event. See the
[modal migration](https://github.com/agencecinq/ui/tree/main/packages/modal#migration).

## Build setup

```bash
pnpm -C packages/utils build
```

## Acknowledgments

See the [Utils reference](https://agencecinq.github.io/ui/reference/utils/) and
the [Events reference](https://agencecinq.github.io/ui/reference/events/) for
the full `EVENTS` catalog.
