# @agencecinq/disclosure-button

## 3.2.0

### Minor Changes

- 6db47ad: - utils: add `setExpanded($button, expanded)`, which shows or hides the elements a disclosure button controls and sets its `aria-expanded`. It gives `hidden="until-found"` back on hide and moves the focus back to the button when it hides the focused element.
  - utils: add the `bindUntilFound($button, { signal, reveal })` behavior, which opens a disclosure when find in page or a link to a fragment reveals its content in `hidden="until-found"`.
  - accordion, disclosure-button: support `hidden="until-found"`. Find in page and links to a fragment open the panel or the region through their open event, and closing gives `until-found` back.
  - accordion, disclosure-button: closing a region that holds the focus gives the focus back to its button.
  - accordion: a resize no longer rewrites the `hidden` of closed panels.
  - disclosure-navigation: show and hide the submenus with `setExpanded()` and `bindUntilFound()`.

### Patch Changes

- Updated dependencies [6db47ad]
- Updated dependencies [9524cc2]
  - @agencecinq/utils@12.2.0

## 3.1.3

### Patch Changes

- Updated dependencies [371a7a5]
- Updated dependencies [5fb591d]
  - @agencecinq/utils@12.0.0

## 3.1.2

### Patch Changes

- f65565b: Point the npm homepage to the package docs on agencecinq.github.io/ui, instead of the repository README.
- Updated dependencies [f65565b]
  - @agencecinq/utils@11.0.2

## 3.1.1

### Patch Changes

- Updated dependencies [ff4db3c]
  - @agencecinq/utils@11.0.0

## 3.1.0

### Minor Changes

- 40544f4: - Import `@agencecinq/utils` rather than bundle it, and list it in `dependencies` instead of `peerDependencies`: a page built with Vite or another bundler gets it with the component and loads one copy for all the components. A page without a bundler maps `@agencecinq/utils` in its import map.

### Patch Changes

- Updated dependencies [0508d43]
- Updated dependencies [2043c18]
  - @agencecinq/utils@10.0.0

## 3.0.1

### Patch Changes

- ddbd6be: Add cancelable `before-open` / `before-close` hooks with `detail.resolve()` to drawer and modal. Align modal on `open` attribute + ACC like drawer.

  **@agencecinq/utils:** `MODAL_*` / `DRAWER_*` before events; `scheduleRestoreReturnFocus`.

  **Docs:** async bestiary playground demos, pixelate sandbox hooks, UX note on defer vs in-panel loading.

  **Hosts:** `#` private fields and `init`/`destroy` lifecycle consistency (accordion, calendar, combobox, disclosure-button, switch, tabs, windowsplitter).

## 3.0.0

### Major Changes

- 852229a: Drop JS `.focus` class; rename event detail `el` → `$button`; document `init`/`destroy`.

  - Remove `focus` / `blur` listeners (style with `:focus-visible`)
  - Event detail field `el` renamed to `$button` (breaking)
  - Document `init` / `destroy`, `ariaControlsElements` browser support, destroy→re-init

## 2.0.0

### Major Changes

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

## 1.1.1

### Patch Changes

- Add `@agencecinq/switch` Web Component (`<cinq-switch>`) with activate/deactivate/toggle API, WAI-ARIA switch pattern support, and interactive docs playground. Export `SWITCH_ACTIVATE` and `SWITCH_DEACTIVATE` from `@agencecinq/utils`. Align disclosure-button event handlers to `handle*` naming convention.
- Updated dependencies
  - @agencecinq/utils@5.0.3

## 1.1.0

### Minor Changes

- e5e3c14: Toggle the native `hidden` attribute on controlled regions. Linked triggers sync through bubbling disclosure events. `<cinq-disclosure-button>` Web Component with `DisclosureButton` class (aligned with drawer/modal button wrappers).

## 1.0.0

### Major Changes

- Add `@agencecinq/disclosure-button` package with `DisclosureButton` class, open/close/toggle API, and typed event details. Export `DISCLOSURE_BUTTON_OPEN` and `DISCLOSURE_BUTTON_CLOSE` from `@agencecinq/utils`.

### Patch Changes

- Updated dependencies
  - @agencecinq/utils@5.0.2
