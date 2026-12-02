[![](https://img.shields.io/npm/v/@agencecinq/accordion)](https://www.npmjs.com/package/@agencecinq/accordion)
[![](https://img.shields.io/npm/dm/@agencecinq/accordion)](https://www.npmjs.com/package/@agencecinq/accordion)

# @agencecinq/accordion

> Accessible, WAI-ARIA accordion as a lightweight Web Component.

An accordion shows and hides sections of content. `<cinq-accordion>` wires up
header buttons, `aria-expanded` / `aria-controls` relationships, optional
height transitions, keyboard navigation between headers, and open/close events.

Implementation follows the
[WAI-ARIA Authoring Practices accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/).
Inspired by [`@19h47/accordion`](https://github.com/19h47/19h47-accordion).

## Installation

```bash
pnpm add @agencecinq/accordion
```

## Usage

### Web Component (`<cinq-accordion>`)

```html
<cinq-accordion>
  <div data-panel data-open="true" data-deselectable="true">
    <button
      type="button"
      data-header
      id="section-1-header"
      aria-expanded="true"
      aria-controls="section-1-body"
    >
      Section 1
    </button>

    <div id="section-1-body" role="region" aria-labelledby="section-1-header">
      <div data-inner>
        Panel content
      </div>
    </div>
  </div>

  <div data-panel data-open="false">
    <button
      type="button"
      data-header
      id="section-2-header"
      aria-expanded="false"
      aria-controls="section-2-body"
    >
      Section 2
    </button>

    <div id="section-2-body" role="region" aria-labelledby="section-2-header" hidden>
      <div data-inner>
        More content
      </div>
    </div>
  </div>
</cinq-accordion>
```

```js
import "@agencecinq/accordion";
```

Importing `@agencecinq/accordion` registers the Web Component automatically.
No manual `init()` call required.

> **HTML is the source of truth.** The component will not auto-set `role`,
> auto-migrate attributes, or warn about missing labels. Use an a11y linter
> (axe-core, Lighthouse) to catch invalid markup.

### Required markup

| Selector / attribute | Required | Role |
| -------------------- | -------- | ---- |
| `<cinq-accordion>` | **Yes** | Accordion container. |
| `[data-panel]` | **Yes** | Panel wrapper for each section. |
| `[data-header]` or `button` | **Yes** | Focusable trigger inside each panel. |
| `aria-expanded` | **Yes** | Current panel state on the trigger. |
| `aria-controls` | **Yes** | ID of the controlled region. |
| `role="region"` | **Yes** | On each panel body element. |
| `aria-labelledby` | **Yes** | On each region, referencing the header `id`. |
| `hidden` | **Yes** | On collapsed regions in their initial state, or `hidden="until-found"` to keep them searchable. |
| `[data-inner]` | Recommended | Inner wrapper used for height measurement. |

### Find in page

Write `hidden="until-found"` on a collapsed region and its content stays
searchable. When find in page or a link to a fragment reveals it, the panel opens
through `accordion:open`, and gets `until-found` back when it closes. The browser
shows the region whatever a listener does: canceling `accordion:open` there still
opens the panel, so the open panels in a single-open accordion stay open.

```html
<div id="class-body" role="region" aria-labelledby="class-header" hidden="until-found">
```

`hidden="until-found"` needs Chrome 102, Firefox 139 and Safari 26.2, and acts as
`hidden` elsewhere. A stylesheet that sets `[hidden] { display: none }` keeps the
content out of the search: restore `display` for `[hidden="until-found"]`.

### Options

Configured via data attributes on `<cinq-accordion>`:

| Attribute | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `data-multiselectable` | boolean | `false` | Allow multiple panels open at once. |
| `data-hash` | boolean | `true` | Open the panel whose region `id` matches the URL hash (`#id` or `#/id`). |

Per panel:

| Attribute | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `data-open` | boolean | - | Reflected open state. Useful for styling. |
| `data-deselectable` | boolean | `false` | Allow collapsing the panel when it is already open. |

### Nested accordion

Nest a `<cinq-accordion>` inside a panel body. Each instance only binds its own
panels. Set `data-hash="false"` on nested hosts to avoid hash
collisions.

### Keyboard support

| Key | Function |
| --- | -------- |
| `Tab` / `Shift + Tab` | Move focus through focusable elements in the page. |
| `Space` / `Enter` | Toggle the focused header (native button behavior). |
| `Arrow Up` / `Arrow Down` | Move focus between accordion headers. |
| `Arrow Left` / `Arrow Right` | Move focus between accordion headers, following the reading direction. |
| `Home` | Focus the first header. |
| `End` | Focus the last header. |

The arrow keys wrap at both ends. In a right-to-left context, read with
`:dir(rtl)` so a `dir` attribute is enough, Arrow Left and Arrow Right swap.
Keys pressed with Alt, Ctrl or Meta are left to the browser.

### Programmatic API

```js
const $accordion = document.querySelector("cinq-accordion");

$accordion.closeAll();
$accordion.destroy();
// mutate panel DOM...
$accordion.init();
```

Each panel exposes `openPanel(emit?)`, `close(emit?)`, and `toggle()` on the
`Panel` instances via `$accordion.panels` (also exported as `Panel`).

## Events

| Event | Cancelable | Detail | Description |
| ----- | ---------- | ------ | ----------- |
| `accordion:open` | Yes | `{ el, index }` | Fired before a panel opens. Cancel to abort. |
| `accordion:close` | Yes | `{ el, index }` | Fired before a panel closes. Cancel to abort. |

```js
import { EVENTS } from "@agencecinq/utils";

$accordion.addEventListener(EVENTS.ACCORDION_OPEN, (event) => {
  console.log(event.detail.index);
});
```

## Build setup

```bash
pnpm -C packages/accordion build
```

## Acknowledgments

- [Accordion Pattern (WAI-ARIA Practices)](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)
- [`@19h47/accordion`](https://github.com/19h47/19h47-accordion), original implementation

See the [interactive docs](https://agencecinq.github.io/ui/components/accordion/) for live examples.
