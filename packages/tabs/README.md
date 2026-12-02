[![](https://img.shields.io/npm/v/@agencecinq/tabs)](https://www.npmjs.com/package/@agencecinq/tabs)
[![](https://img.shields.io/npm/dm/@agencecinq/tabs)](https://www.npmjs.com/package/@agencecinq/tabs)

# @agencecinq/tabs

> Accessible, WAI-ARIA tabs as a lightweight Web Component.

Tabs organize content into selectable panels. `<cinq-tabs>` wires tablist
keyboard navigation, optional hash sync, automatic activation delay, and
deletable tabs.

Implementation follows the
[WAI-ARIA Authoring Practices tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).

## Installation

```bash
pnpm add @agencecinq/tabs
```

## Usage

### Web Component (`<cinq-tabs>`)

```html
<cinq-tabs data-hash="true" data-delay="0">
  <div role="tablist" aria-label="Navigation">
    <button
      type="button"
      role="tab"
      aria-selected="true"
      aria-controls="home-tab"
      id="home"
    >
      Home
    </button>
    <button
      type="button"
      role="tab"
      aria-selected="false"
      aria-controls="project-tab"
      id="project"
      tabindex="-1"
    >
      Project
    </button>
    <button
      type="button"
      role="tab"
      aria-selected="false"
      aria-controls="contact-tab"
      id="contact"
      tabindex="-1"
      data-deletable
    >
      Contact
    </button>
  </div>

  <section tabindex="0" role="tabpanel" aria-labelledby="home" id="home-tab">
    ...
  </section>
  <section tabindex="0" role="tabpanel" aria-labelledby="project" id="project-tab" hidden>
    ...
  </section>
  <section tabindex="0" role="tabpanel" aria-labelledby="contact" id="contact-tab" hidden>
    ...
  </section>
</cinq-tabs>
```

```js
import "@agencecinq/tabs";
```

Importing `@agencecinq/tabs` registers the Web Component automatically.
No manual `init()` call required.

> **HTML is the source of truth.** The component will not auto-set `role`,
> auto-migrate attributes, or warn about missing labels. Use an a11y linter
> (axe-core, Lighthouse) to catch invalid markup.

### Required markup

| Selector / attribute | Required | Role |
| -------------------- | -------- | ---- |
| `<cinq-tabs>` | **Yes** | Tabs container. |
| `[role="tablist"]` | **Yes** | Container for tab triggers (not on `<ul>`). |
| `[role="tab"]` | **Yes** | Tab trigger. Direct child of the tablist. |
| `aria-selected` | **Yes** | Current tab state on each trigger. |
| `aria-controls` | **Yes** | ID of the associated tabpanel. |
| `[role="tabpanel"]` | **Yes** | Panel content region. |
| `aria-labelledby` | **Yes** | On each tabpanel, referencing the tab `id`. |
| `data-deletable` | Optional | On a tab trigger. Enables Delete / Backspace removal. |

The component reads `aria-selected` to determine the active tab on load, then
keeps `aria-selected`, `tabindex` and the `hidden` of the panels up to date.
Style the state with them:

```css
[role="tab"][aria-selected="true"] {
  /* The selected tab */
}

[role="tabpanel"][hidden] {
  display: none;
}
```

### Options

Configured via data attributes on `<cinq-tabs>`:

| Attribute | Type | Default | Description |
| --------- | ---- | ------- | ----------- |
| `data-hash` | boolean | `false` | Sync the active tab id to `location.hash` on activation, and select the tab it names on load. |
| `data-delay` | number (ms) | `0` | When `> 0`, the tab focused with the arrow, Home or End keys activates after the delay. `0` is manual activation. |

### Keyboard

| Key | Function |
| --- | -------- |
| `Tab` | Move focus into the tablist, then to the active tabpanel. |
| `Enter` / `Space` | Activate the focused tab. |
| `ArrowLeft` / `ArrowRight` | Move focus between tabs, following the reading direction. |
| `ArrowUp` / `ArrowDown` | Move focus between tabs. |
| `Home` / `End` | Focus the first / last tab. |
| `Delete` / `Backspace` | Remove the focused tab when it is selected and has `data-deletable`. |

The arrow keys wrap at both ends. In a right-to-left context, read with
`:dir(rtl)` so a `dir` attribute is enough, ArrowLeft and ArrowRight swap.
Keys pressed with Alt, Ctrl or Meta are left to the browser.

### Programmatic API

| Member | Description |
| ------ | ----------- |
| `activate($tab)` | Activates `$tab` as a click does, without moving the focus. Returns `false` when it is already selected or `tabs:before-activate` is canceled. |
| `$tabList` | The `[role="tablist"]` element. |
| `$tabs` | The tabs of the tablist, in order, read from the markup on each call. |
| `init()` / `destroy()` | Bind and remove the listeners. `destroy()` leaves the markup as it is. |

The component reads the markup on each interaction: tabs and panels added or
removed later need no `destroy()` and `init()`.

```js
const $tabs = document.querySelector("cinq-tabs");

$tabs.activate(document.getElementById("project"));
```

## Events

Events are dispatched on the **tab** element (the button with `role="tab"`).
Listen on each tab, or use event delegation from `<cinq-tabs>`. Prefer
constants from `@agencecinq/utils`:

| Event | Constant | Cancelable | Detail | Description |
| ----- | -------- | ---------- | ------ | ----------- |
| `tabs:before-activate` | `TABS_BEFORE_ACTIVATE` | Yes | `{ index, controls, element }` | Fired before activation. Cancel to abort. |
| `tabs:activate` | `TABS_ACTIVATE` | No | `{ controls, element }` | Fired once the tab is selected and its panel shows. |
| `tabs:delete` | `TABS_DELETE` | No | `{ controls, element }` | Fired when a deletable tab is removed. |

```js
import { EVENTS } from "@agencecinq/utils";

const $tabs = document.querySelector("cinq-tabs");

const loaded = new Set();

$tabs.addEventListener(EVENTS.TABS_BEFORE_ACTIVATE, (event) => {
  const { controls, element } = event.detail;

  if (loaded.has(controls)) {
    return;
  }

  event.preventDefault();

  void fetchData(controls).then(() => {
    loaded.add(controls);
    $tabs.activate(element);
  });
});

$tabs.addEventListener(EVENTS.TABS_ACTIVATE, ({ detail }) => {
  console.log(detail.controls, detail.element);
});
```

## Migration

### From 12.x to 13.0

The markup is the only state: the component reads `aria-selected`,
`aria-controls` and the panels on each interaction, and keeps no copy of them.

1. **Style with ARIA and `hidden`, not `is-active`.** The tabs and panels no
   longer get the `is-active` class. Use `[role="tab"][aria-selected="true"]`
   for the selected tab and `[role="tabpanel"]:not([hidden])` for the shown
   panel, and remove `class="is-active"` from the markup.
2. **Replace `$tabs.tabs[index].toggle()`** with `$tabs.activate($tab)`, which
   takes the tab element. It does not move the focus: call `$tab.focus()`
   first if you need it. The `tabs`, `tabPanels`, `current`, `href`, `hash` and
   `delay` fields, and the `deactivateTabs()`, `deactivateTabPanels()`,
   `delete()`, `initEvents()` and `handleKeydown()` methods are gone. Read the
   tabs from `$tabs` and the options from `data-hash` and `data-delay`.
3. **Read the new state in `tabs:activate`.** It fired before the tab was
   selected. It now fires once the tab is selected and its panel shows.
4. **Expect `destroy()` to leave the markup as it is.** It removed `tabindex`,
   `aria-selected` and `hidden`, so `init()` after it showed the first tab. The
   selected tab now stays selected.
5. **Drop `destroy()` and `init()` around adding or removing a tab.** They still
   work, but are no longer needed.
6. **Expect `data-delay` to wait for the last key.** It counted from the first
   key. Each arrow, Home or End key now restarts the wait, so the tab activates
   once the focus has stayed on it for the delay.

### From 11.x to 12.0

The keyboard runs on `focusByKey()` from `@agencecinq/utils`, shared with the
accordion and the disclosure navigation, and follows the tabs pattern of the APG.

1. **Expect Home and End to move the focus only.** They activated the first or
   last tab at once. They now focus it, like the arrow keys, and `data-delay`
   activates it after the delay. Press Enter or Space to activate it.
2. **Drop PageUp and PageDown from your docs or tests.** They went to the first
   and last tabs. They are now left to the browser.
3. **Set the reading direction with `dir`.** It was read from the CSS
   `direction` of the tablist. It is now read with `:dir(rtl)`: a `dir="rtl"` on
   the page or an ancestor is enough, a CSS `direction: rtl` alone is not.
4. **Expect the keys pressed with Alt, Ctrl or Meta to reach the browser.** They
   moved the focus too.

## Build setup

```bash
pnpm -C packages/tabs build
```

## Acknowledgments

- [Tabs Pattern (WAI-ARIA Practices)](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [Manual activation example](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/examples/tabs-manual/)
- [Automatic activation example](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/examples/tabs-automatic/)

See the [interactive docs](https://agencecinq.github.io/ui/components/tabs/) for live examples.
