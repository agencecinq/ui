# @agencecinq/windowsplitter

## 3.1.4

### Patch Changes

- 9524cc2: Add `stepByKey()` to utils: the value an arrow, Page Up, Page Down, Home or End key sets on a range control, kept between the bounds.
  
  The slider, the range slider, the spinbutton and the window splitter use it, and now leave the keys pressed with Alt, Ctrl or Meta to the browser. The spinbutton leaves Home and End to the input when it has no bound. The window splitter removes its listeners with an `AbortController`.
- Updated dependencies [6db47ad]
- Updated dependencies [9524cc2]
  - @agencecinq/utils@12.2.0

## 3.1.3

### Patch Changes

- 5fb591d: - utils: name every export after one rule, `bind*` for a behavior bound until its `signal` aborts, a verb and its object for an action, `parse*` for a parser (see the README migration from 11.x).
  - utils: rename `trackDrag()` to `bindDrag()`. It takes a `signal` in its options and returns `cancel()` only, the abort replacing `destroy()`. The `DragTracker` type becomes `Drag`.
  - utils: rename the `Options` type to `DispatchEventOptions`.
  - utils: remove `disableScroll()`, `enableScroll()` and `parseList()`, which no component uses.
  - sheet, slider, snake, windowsplitter: bind the drag with `bindDrag()` and unbind it with an `AbortController`.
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

- Follow the separator with `trackDrag()` from `@agencecinq/utils` instead of its own pointer handling. Same behavior: the value follows the pointer from the grab offset, `[dragging]` is set from the press, and a fixed separator still toggles on a press without dragging.
- Test the drags in Chromium, Firefox and WebKit.

## 3.0.0

### Major Changes

- Rename host data attributes: drop the `windowsplitter` prefix (`data-mode`, `data-step`, `data-page`, `data-fixed`).
- Rename host CSS custom properties: `--value`, `--ratio`, `--offset` (was `--windowsplitter-*`).

## 2.0.1

### Patch Changes

- ddbd6be: Add cancelable `before-open` / `before-close` hooks with `detail.resolve()` to drawer and modal. Align modal on `open` attribute + ACC like drawer.

  **@agencecinq/utils:** `MODAL_*` / `DRAWER_*` before events; `scheduleRestoreReturnFocus`.

  **Docs:** async bestiary playground demos, pixelate sandbox hooks, UX note on defer vs in-panel loading.

  **Hosts:** `#` private fields and `init`/`destroy` lifecycle consistency (accordion, calendar, combobox, disclosure-button, switch, tabs, windowsplitter).

## 2.0.0

### Major Changes

- ec6a727: Make `<cinq-windowsplitter>` the layout wrapper: nest a `[role="separator"]` (or `slider`) as `$separator`, drop `parentElement` / `container` override. ARIA values and `aria-controls` live on the separator; CSS vars and events stay on the host. Drop exported `Orientation` type; rename detail/size types to `Detail` / `Size`; export `FormatValue`. Use shared `parseNumber` / `parseBoolean` from `@agencecinq/utils`.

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

- Add `@agencecinq/windowsplitter` with `<cinq-windowsplitter>` Web Component for accessible pane resizing (resize/clip/none modes, keyboard + pointer, collapse/restore). Export `WINDOWSPLITTER_CHANGE` from `@agencecinq/utils`. Add window splitter docs page and live playground.

### Patch Changes

- Updated dependencies
  - @agencecinq/utils@5.0.6
