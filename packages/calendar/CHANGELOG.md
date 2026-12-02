# @agencecinq/calendar

## 4.3.4

### Patch Changes

- aaad183: Remove the listeners with an `AbortController` in `destroy()`, as the other components do.
  
  The toast also stops a close in progress from clearing its message after `destroy()`.
- Updated dependencies [41ff6c4]
  - @agencecinq/utils@12.3.0

## 4.3.3

### Patch Changes

- Updated dependencies [371a7a5]
- Updated dependencies [5fb591d]
  - @agencecinq/utils@12.0.0

## 4.3.2

### Patch Changes

- f65565b: Point the npm homepage to the package docs on agencecinq.github.io/ui, instead of the repository README.
- Updated dependencies [f65565b]
  - @agencecinq/utils@11.0.2

## 4.3.1

### Patch Changes

- Updated dependencies [ff4db3c]
  - @agencecinq/utils@11.0.0

## 4.3.0

### Minor Changes

- 40544f4: - Import `@agencecinq/utils` rather than bundle it, and list it in `dependencies` instead of `peerDependencies`: a page built with Vite or another bundler gets it with the component and loads one copy for all the components. A page without a bundler maps `@agencecinq/utils` in its import map.

### Patch Changes

- Updated dependencies [0508d43]
- Updated dependencies [2043c18]
  - @agencecinq/utils@10.0.0

## 4.2.0

### Minor Changes

- ad31101: Drop the `form` and `willValidate` getters, unused wrappers of the element internals: read the form with `closest("form")`, and the validation with `validity` and `checkValidity()`, which stay. A disabled calendar reads `:disabled` instead of keeping its own flag.

## 4.1.0

### Minor Changes

- f7ea749: The calendar matches custom states for CSS: `:state(empty)` without a picked day, `:state(picking)` while a range waits for its end, and `:state(pending)` while a `waitUntil()` of `calendar:before-change` holds a change. The README shows hints that follow them in a `role="status"` element, which screen readers announce.

### Patch Changes

- 3ce7c23: The range preview follows the pointer and the focused day only: a month button no longer paints a range up to the day that holds the tab stop.

## 4.0.1

### Patch Changes

- 29c21a6: Arrow keys cross months again: from the 31st, the right arrow goes to the 1st of the next month instead of the same day number there. Page Up and Page Down start from the focused day.

## 4.0.0

### Major Changes

- 421e95f: The calendar reads its markup, language and bounds from standard HTML and takes part in forms. Each change is a search and replace step in the README, under "Migration from 3.x to 4.0".

  - Markup: no more `.js-*` classes. The calendar fills the `<tbody>` and the `<thead> <tr>` of its `role="grid"` table and the first `[aria-live]` element. Month buttons send invoker commands to the calendar `id`: `commandfor="calendar" command="--previous-month"`, or `--next-month`, `--previous-year`, `--next-year`. Clicking the title no longer moves to the next month.
  - State: no more classes nor `stateClasses`. Each selected cell gets `aria-selected="true"`, and a range adds `data-range`, `data-start` and `data-end` on its cells, preview included. Day buttons sit directly in their `<td>` with `data-day`, the full date as `aria-label` and the language's digits.
  - Attributes: `locale` and `data-locale` become `lang`, the calendar's own or inherited. `deselect` becomes `deselectable`. `allow-past` gives way to `min` and `max`: past days can be picked by default. `lang`, `first-day`, `min`, `max` and `required` are observed.
  - Forms: the element is form-associated. With a `name`, it submits the picked days joined by commas and validates like a date field: `required`, `min`, `max` and an unfinished range, with the browser's own messages. `form.reset()`, `disabled`, a disabled `<fieldset>` and history restore work, along with `form`, `validity`, `validationMessage`, `willValidate`, `checkValidity()` and `reportValidity()`.
  - Events: the cancelable `calendar:before-change`, with `waitUntil()`, comes before a change from a click or a key. `calendar:render` comes after each render and replaces `renderInner()`. `calendar:change` fires only when the selection changes.
  - API: `toDayString`, `fromDayString` and `getWeekStart` become `dayFromDate`, `dateFromDay` and `getFirstDay`, and `getWeekdays()` becomes `getWeekdayNames()`. `renderHeader()` and `renderCalendar()` take the year before the month. `setPicked()` paints the grid. `options.locale` and `options.firstDay` are read-only. Removed: `setDaySelected()`, `getMonthName()`, `options.months`, `$previous` and `$next`.
  - Accessibility and fixes: labels on the Gregorian calendar for any language, arrow keys that follow the screen in a right-to-left grid, the native Enter and Space activation, focus kept when the grid renders again, and events still dispatched after a move in the DOM.
  - Requires `@agencecinq/utils` 7.10.0 or later.

## 3.0.0

### Major Changes

- b3c745e: Rename `data-picked-dates` to `data-picked` and simplify internal selection updates through `setPicked`.

## 2.0.1

### Patch Changes

- ddbd6be: Add cancelable `before-open` / `before-close` hooks with `detail.resolve()` to drawer and modal. Align modal on `open` attribute + ACC like drawer.

  **@agencecinq/utils:** `MODAL_*` / `DRAWER_*` before events; `scheduleRestoreReturnFocus`.

  **Docs:** async bestiary playground demos, pixelate sandbox hooks, UX note on defer vs in-panel loading.

  **Hosts:** `#` private fields and `init`/`destroy` lifecycle consistency (accordion, calendar, combobox, disclosure-button, switch, tabs, windowsplitter).

## 2.0.0

### Major Changes

- 8cb9b80: Replace boolean `single` with `mode="single|range|multiple"` on `<cinq-calendar>`. Document and demo multiple dates in the docs playground.

## 1.0.0

### Major Changes

- 1f15fe4: Add `@agencecinq/calendar` with `<cinq-calendar>` Web Component for single-date and range selection (ported from `@19h47/calendar`). Export `CALENDAR_CHANGE` from `@agencecinq/utils`. Add calendar docs page and live playgrounds.
