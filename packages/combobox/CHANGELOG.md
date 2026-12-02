# @agencecinq/combobox

## 2.1.4

### Patch Changes

- 41ff6c4: Add `bindLightDismiss()` to utils: a press outside an element, or the focus moving to another element of the page, dismisses it, as an auto popover does for an element that stays in the flow of the page.
  
  Disclosure navigation closes its open submenus on a click outside, also in Safari, which does not focus a clicked button: the click listener the README suggested for it can go. The focus leaving the window no longer closes them.
  
  Combobox closes its list when the focus moves out, keeps it open when a drag starts in it and ends outside, and no longer stops the propagation of a click on its input. Its listeners go through an `AbortController`.
- Updated dependencies [41ff6c4]
  - @agencecinq/utils@12.3.0

## 2.1.3

### Patch Changes

- Updated dependencies [371a7a5]
- Updated dependencies [5fb591d]
  - @agencecinq/utils@12.0.0

## 2.1.2

### Patch Changes

- f65565b: Point the npm homepage to the package docs on agencecinq.github.io/ui, instead of the repository README.
- Updated dependencies [f65565b]
  - @agencecinq/utils@11.0.2

## 2.1.1

### Patch Changes

- Updated dependencies [ff4db3c]
  - @agencecinq/utils@11.0.0

## 2.1.0

### Minor Changes

- 40544f4: - Import `@agencecinq/utils` rather than bundle it, and list it in `dependencies` instead of `peerDependencies`: a page built with Vite or another bundler gets it with the component and loads one copy for all the components. A page without a bundler maps `@agencecinq/utils` in its import map.

### Patch Changes

- Updated dependencies [0508d43]
- Updated dependencies [2043c18]
  - @agencecinq/utils@10.0.0

## 2.0.1

### Patch Changes

- 32aa7fb: Restore `UpdateDetail` and `EmptyDetail` exports for `combobox:update` / `combobox:empty` listeners (dropped by mistake in 2.0.0).

## 2.0.0

### Major Changes

- Rename host data attributes: drop the `combobox` prefix (`data-mode`, `data-select-mode`, `data-debounce`, `data-min-length`, `data-open-on-empty`, `data-autoselect`).
- Require `[role="listbox"]` inside the host (drop `[data-combobox-listbox]` / `[data-listbox]` fallback).
- Drop built-in open-button handling: no `$button`, no internal toggle listeners or `aria-expanded` / `disabled` sync on the button (wire it in the app — see docs).
- Remove unused `Options.button` property.

## 1.0.4

### Patch Changes

- ddbd6be: Add cancelable `before-open` / `before-close` hooks with `detail.resolve()` to drawer and modal. Align modal on `open` attribute + ACC like drawer.

  **@agencecinq/utils:** `MODAL_*` / `DRAWER_*` before events; `scheduleRestoreReturnFocus`.

  **Docs:** async bestiary playground demos, pixelate sandbox hooks, UX note on defer vs in-panel loading.

  **Hosts:** `#` private fields and `init`/`destroy` lifecycle consistency (accordion, calendar, combobox, disclosure-button, switch, tabs, windowsplitter).

## 1.0.3

### Patch Changes

- ec6a727: Add `parseNumber` and `parseBoolean` helpers alongside `parseList` in a single `parse` module, and use them in combobox, accordion, and spinbutton.

## 1.0.2

### Patch Changes

- 264c92a: Resolve `aria-controls` targets via `Element.ariaControlsElements` instead of `parseList` + `getElementById`.

## 1.0.1

### Patch Changes

- 2e12ffb: Simplify disclosure-button around HTML source of truth and shared utils.

  **@agencecinq/utils**

  - Add `dispatchEvent` helper for cancelable `CustomEvent`s
  - Add `parseList` for space-separated ARIA ID reference lists

  **@agencecinq/disclosure-button** (breaking)

  - Resolve targets via `Element.ariaControlsElements`
  - `aria-expanded` is `true` while any controlled region is visible; click closes all if any remain open
  - Add `update()` for external dismiss; drop automatic linked-trigger sync (app responsibility)
  - Require a native inner `<button>` (no `[data-button]` escape hatch)
  - Remove the `button` getter (`$button` remains)

  **Consumers**

  - Migrate to shared `dispatchEvent` / `parseList` from `@agencecinq/utils`

## 1.0.0

### Major Changes

- Add `@agencecinq/combobox` with `<cinq-combobox>` Web Component for editable list autocomplete (managed and external modes, async search with AbortSignal, host events). Export `COMBOBOX_LOADING`, `COMBOBOX_LOADED`, `COMBOBOX_UPDATE`, `COMBOBOX_SUBMIT`, and `COMBOBOX_EMPTY` from `@agencecinq/utils`. Add combobox docs page and live playground.

### Patch Changes

- Updated dependencies
  - @agencecinq/utils@5.0.5
