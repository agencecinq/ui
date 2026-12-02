# @agencecinq/slider

## 7.1.4

### Patch Changes

- 9524cc2: Add `stepByKey()` to utils: the value an arrow, Page Up, Page Down, Home or End key sets on a range control, kept between the bounds.
  
  The slider, the range slider, the spinbutton and the window splitter use it, and now leave the keys pressed with Alt, Ctrl or Meta to the browser. The spinbutton leaves Home and End to the input when it has no bound. The window splitter removes its listeners with an `AbortController`.
- Updated dependencies [6db47ad]
- Updated dependencies [9524cc2]
  - @agencecinq/utils@12.2.0

## 7.1.3

### Patch Changes

- 5fb591d: - utils: name every export after one rule, `bind*` for a behavior bound until its `signal` aborts, a verb and its object for an action, `parse*` for a parser (see the README migration from 11.x).
  - utils: rename `trackDrag()` to `bindDrag()`. It takes a `signal` in its options and returns `cancel()` only, the abort replacing `destroy()`. The `DragTracker` type becomes `Drag`.
  - utils: rename the `Options` type to `DispatchEventOptions`.
  - utils: remove `disableScroll()`, `enableScroll()` and `parseList()`, which no component uses.
  - sheet, slider, snake, windowsplitter: bind the drag with `bindDrag()` and unbind it with an `AbortController`.
- Updated dependencies [371a7a5]
- Updated dependencies [5fb591d]
  - @agencecinq/utils@12.0.0

## 7.1.2

### Patch Changes

- f65565b: Point the npm homepage to the package docs on agencecinq.github.io/ui, instead of the repository README.
- Updated dependencies [f65565b]
  - @agencecinq/utils@11.0.2

## 7.1.1

### Patch Changes

- Updated dependencies [ff4db3c]
  - @agencecinq/utils@11.0.0

## 7.1.0

### Minor Changes

- 40544f4: - Import `@agencecinq/utils` rather than bundle it, and list it in `dependencies` instead of `peerDependencies`: a page built with Vite or another bundler gets it with the component and loads one copy for all the components. A page without a bundler maps `@agencecinq/utils` in its import map.

### Patch Changes

- Updated dependencies [0508d43]
- Updated dependencies [2043c18]
  - @agencecinq/utils@10.0.0

## 7.0.0

### Major Changes

- Range: lay the thumbs on a track two thumbs shorter than the host, as the range geometry assumes, so they meet side by side instead of overlapping then jumping apart. Update the thumb and fill CSS and drop the `[data-collapsed]` offsets: see the README migration from 6.x. The single slider does not change.
- Range: map the pointer from the leading edge of the thumb, so a press no longer moves the min thumb by half a thumb.

### Patch Changes

- Follow the thumbs with `trackDrag()` from `@agencecinq/utils` instead of its own pointer handling. Same behavior: the value follows the pointer from the grab offset, `[dragging]` is set from the press, and a non-primary button is ignored.
- Test the drags in Chromium, Firefox and WebKit.

## 6.0.1

### Patch Changes

- 4431fb3: Dragging honours fractional `data-step` again: pointer values are no longer rounded to integers before snapping, and snapped values are free of float noise (`4.2`, not `4.199999999999999`).

## 6.0.0

### Changed

- **Breaking:** unified `slider:change` detail on both hosts: `{ min, max, $thumb }`.
  Single thumb: `min === max` (current value), `$thumb` is the handle. Range:
  current endpoints plus `$thumb` for the focused or dragged handle. Replaces
  `{ value }` on `<cinq-slider>` and `{ min, max, active }` on range.
- `SliderChangeDetail` type.

## 5.0.0

### Added

- **Vertical orientation** (`aria-orientation="vertical"`) for `<cinq-slider>` and `<cinq-slider-range>`.
- Pointer mapping on `clientY`, vertical keyboard (Up/Down; RTL ignored on axis).
- Docs playground: **Potion potency** and **HP comfort band** vertical demos.

## 4.0.1

### Added

- `snapToStep()` — pointer and programmatic updates respect `data-step` (single + range).
- Docs playground: **Budget (stepped range)** demo (`data-step="50"`).

## 4.0.0

### Changed

- **Breaking:** no inline thumb positioning — removed `data-position`, `PositionMode`, and all JS `transform` / `z-index` on thumbs.
- The component only syncs ARIA and host CSS variables (`--ratio`, `--min-ratio`, etc.). Layout is consumer CSS.
- Document CSS variable positioning (README, docs, SPEC §8).

### Removed

- `data-position` attribute and `position` property.
- Unused geometry helpers (`thumbOffset`, `multiThumbTranslate`) and dead `getThumbs()` API.

## 3.0.1

### Changed

- Drop runtime ARIA / orientation validation — markup is the source of truth; use an a11y linter (aligned with `@agencecinq/spinbutton`).
- Only structural errors remain: wrong thumb count for the tag.

## 3.0.0

### Added

- **`cinq-slider-range`** — dedicated two-thumb range component (`SliderRange` class).
- **`slider-base.ts`** — shared rail lifecycle, pointer capture, resize, options.

### Changed

- **Breaking:** `<cinq-slider>` accepts **exactly one** thumb again. Use `<cinq-slider-range>` for two thumbs.
- Range API (`setValues`, `$min` / `$max`, `boundsMin` / `boundsMax`, range CSS vars) lives on `SliderRange` only.
- `slider:change` on `<cinq-slider>` always `{ value }`; on `<cinq-slider-range>` always `{ min, max, active }`.

### Removed

- Mode auto-detection (`isRange`, dual API on one tag).

## 2.0.0

### Added

- **Range mode:** two horizontal thumbs (APG DOM order: max, then min).
- Anti-crossing, dynamic `aria-valuemin` / `aria-valuemax` between thumbs.
- `setValues(min, max, options?)`, `$min` / `$max`, `isRange`, `boundsMin` / `boundsMax`.
- Host `[data-active="min"|"max"]`, CSS vars `--min`, `--max`, `--min-ratio`, `--max-ratio`.
- Multi-thumb APG Home / End semantics and z-index stacking when thumbs overlap.
- `slider:change` detail `{ min, max, active }` in range mode (`isRangeDetail()` helper).

### Changed

- Package version 2.0.0. Single-thumb API unchanged (`value`, `setValue`, `{ value }` event).

## 1.0.0

### Added

- Initial release: single-thumb horizontal slider with RTL support.
- APG keyboard and pointer interaction on `[role="slider"]` thumb.
- `slider:change` event (`EVENTS.SLIDER_CHANGE`) with `{ value }`.
- Host CSS custom properties `--value` and `--ratio`.
- `setValue()`, `sync()`, `rect()`, `init()` / `destroy()` lifecycle.
