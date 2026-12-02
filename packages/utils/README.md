[![](https://img.shields.io/npm/v/@agencecinq/utils)](https://www.npmjs.com/package/@agencecinq/utils)
[![](https://img.shields.io/npm/dm/@agencecinq/utils)](https://www.npmjs.com/package/@agencecinq/utils)

# @agencecinq/utils

> Shared event names and helpers for CINQ UI Web Components.

The contract between CINQ UI packages: event constants and their dispatch,
behaviors, focus helpers and attribute parsers. Every component package depends
on it and imports it rather than bundling it, so a page built with Vite or
another bundler loads one copy.

## Naming

The name of an export tells what it returns and how long it acts.

| Form | Role | Exports |
| ---- | ---- | ------- |
| `bind*(element, { signal, ... })` | Behavior: binds to an element until `signal` aborts. | `bindDrag`, `bindDialogDismiss` |
| `create*(...)` | Creates a function or an object that keeps a state, without touching the DOM. | `createRequest` |
| verb + object | Acts once on the DOM. | `dispatchEvent`, `dispatchBeforeEvent`, `focusByKey`, `getFocusableElements` |
| `parse*` | Reads an attribute as a value. | `parseBoolean`, `parseNumber` |
| common name | Computes a value or wraps a function. | `clamp`, `throttle`, `debounce` |

Each export has its own file, named after it in kebab-case, and each type is
named after its export (`DispatchEventOptions`, `DragOptions`).

## Installation

```bash
pnpm add @agencecinq/utils
```

A page without a bundler maps the package in its import map, next to the
components:

```html
<script type="importmap">
  { "imports": { "@agencecinq/utils": "/assets/utils.js" } }
</script>
```

## Events

Custom events follow `{package}:{action}` in kebab-case. Use the `EVENTS`
constants rather than string literals:

```js
import { EVENTS } from "@agencecinq/utils";

document.querySelector("cinq-tabs").addEventListener(EVENTS.TABS_ACTIVATE, (event) => {
  console.log(event.detail);
});
```

### `dispatchEvent(target, name, detail?, options?)`

Dispatches a typed `CustomEvent`. Defaults: `bubbles: true`,
`cancelable: true`. Returns `false` when a listener called `preventDefault()`.

```js
import { EVENTS, dispatchEvent } from "@agencecinq/utils";

if (!dispatchEvent(host, EVENTS.ACCORDION_OPEN, { el, index })) {
  return; // canceled
}
```

### `dispatchBeforeEvent(target, name, detail)`

Dispatches a cancelable, non-bubbling before-event whose `detail` gets a
`waitUntil(promise)` method. Drawer, Modal and Sheet use it for their
`before-open` / `before-close` events.

- `preventDefault()` cancels the action.
- `detail.waitUntil(promise)` defers it. Several listeners can defer the same
  action: it proceeds once every promise fulfills, and is canceled if one
  rejects.
- `waitUntil()` must be called synchronously in the listener. A later call
  throws.

Returns a boolean when no listener deferred, so the caller can commit
synchronously, otherwise a promise of whether the action may proceed.

```js
import { EVENTS, dispatchBeforeEvent } from "@agencecinq/utils";

const result = dispatchBeforeEvent(document.documentElement, EVENTS.DRAWER_BEFORE_OPEN, {
  drawer: id,
});

if (typeof result === "boolean") {
  if (result) commit();
} else {
  result.then((proceed) => proceed && commit());
}
```

Types: `WaitUntil`, `BeforeEventDetail<T>`.

### `createRequest(target)`

Creates the request of a component that runs one action at a time behind a
before-event: open, close, replace. Drawer, Modal and Sheet use it.

```js
import { EVENTS, createRequest } from "@agencecinq/utils";

#request = createRequest(document.documentElement);

close() {
  return this.#request(EVENTS.MODAL_BEFORE_CLOSE, { modal: id }, () => this.#commit(false));
}
```

`request(name, detail, commit)` dispatches the before-event on `target` with
`dispatchBeforeEvent()`, then calls `commit` once the listeners let it proceed.
It resolves to whether the action happened: `false` when a listener cancels, or
when a deferred promise rejects. A call made while a deferred request runs
joins it and gets the same promise, so a second click or Escape does not start
a second action.

## Behaviors

A behavior binds to an element and acts until its `signal` aborts, as an
`addEventListener()` does. It reads the state from the DOM and writes only the
attribute its pattern defines. It sets no role and no label.

### `bindDrag(element, options)`

`bindDrag()` follows one pointer gesture at a time on `element`: it captures
the pointer on a primary press, follows that pointer only, and ends on release,
cancel or lost capture. It returns raw values, and the component decides what
they mean (a value, a ratio, a dismiss).

```js
import { bindDrag } from "@agencecinq/utils";

// in init()
this.#controller = new AbortController();
this.#drag = bindDrag($handle, {
  signal: this.#controller.signal,
  host: this, // gets [dragging] while a gesture runs
  start: (event) => this.open, // return false to ignore this press
  move: (event, { dx, dy, vx, vy }) => {},
  end: (event, { dx, dy, vx, vy, canceled }) => {},
});

// in destroy()
this.#controller.abort();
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
instance when the component closes. Set `touch-action: none` on the element, or
touch drags turn into page scroll. Types: `Drag`, `DragOptions`, `DragValues`,
`DragEndValues`.

### `bindDialogDismiss($dialog, options)`

Routes the dismisses of a `<dialog>` through `dismiss`, so a component can run
them through its own `close()` and its before-event:

- Escape and the native light dismiss, which fire a cancelable `cancel`.
- A click outside the dialog box with `closedby="any"`, in a browser that lacks
  `closedby` (Safari before 27.3).

```js
import { bindDialogDismiss } from "@agencecinq/utils";

bindDialogDismiss(this.$dialog, {
  signal: this.#controller.signal,
  dismiss: () => this.close(),
});
```

A `cancel` that is no longer cancelable, as when Escape repeats without user
activation, is the browser forcing the close: it is left to the browser.
Type: `DialogDismissOptions`.

## Focus

| Export | Role |
| ------ | ---- |
| `getFocusableElements(container)` | Visible, tabbable descendants. |
| `focusByKey(event, elements, index)` | Move focus between `elements` with the arrow, Home and End keys, from `elements[index]`. Returns the new index, or `undefined` for a key left to the browser. |

`focusByKey()` wraps at both ends, swaps left and right in a right-to-left
context (read with `:dir(rtl)`, so a `dir` attribute is enough), cancels the
default action of the keys it handles, and leaves the keys pressed with Alt,
Ctrl or Meta to the browser. The component picks the elements and acts on the
new index, to activate a tab for instance.

```js
import { focusByKey } from "@agencecinq/utils";

#handleKeydown = (event) => {
  const index = this.$buttons.indexOf(event.target);

  if (index !== -1) {
    focusByKey(event, this.$buttons, index);
  }
};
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

See the [reference docs](https://agencecinq.github.io/ui/reference/utils/) for
the full `EVENTS` catalog.
