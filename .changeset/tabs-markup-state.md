---
"@agencecinq/tabs": major
---

The markup is the only state of the tabs: the component reads `aria-selected`, `aria-controls` and the panels on each interaction, so tabs added or removed later need no `destroy()` and `init()`. See the migration in the README.

- The tabs and panels no longer get the `is-active` class: style with `[aria-selected="true"]` and `hidden`.
- `activate($tab)` replaces `tabs[index].toggle()`, and the other public fields and methods are gone.
- `tabs:activate` fires once the tab is selected and its panel shows.
- `destroy()` removes every listener, the `tabs:activate` ones included, clears the `data-delay` wait, and leaves the markup as it is.
- `data-delay` waits for the last key.
