import { focusByKey } from "./focus-by-key.js";

export type RovingFocusOptions = {
  /** Removes the listeners once it aborts. The tabindex stays as it stands. */
  signal?: AbortSignal;
  /** The items of the group, in order. Read on each key and each focus, so the group can change. */
  items: () => HTMLElement[];
};

/** Makes `$stop` the one item of the group that Tab reaches. */
const setTabStop = ($items: HTMLElement[], $stop: HTMLElement): void => {
  $items.forEach(($item) => {
    $item.tabIndex = $item === $stop ? 0 : -1;
  });
};

/**
 * Makes a group of items one tab stop, as a toolbar, a radio group or a listbox
 * does: the arrow, Home and End keys move the focus between the items (see
 * {@link focusByKey}), and the tab stop follows the focus, so Tab comes back to
 * the item focused last.
 *
 * The first tab stop is the focused item, else the item with `tabindex="0"`,
 * else the first item.
 *
 * @param $group - The element that holds the items and gets the listeners.
 * @param options - The items and the signal.
 *
 * @example
 * const controller = new AbortController();
 *
 * bindRovingFocus($toolbar, {
 *   signal: controller.signal,
 *   items: () => [...$toolbar.querySelectorAll("button")],
 * });
 */
export const bindRovingFocus = (
  $group: HTMLElement,
  { signal, items }: RovingFocusOptions,
): void => {
  const $items = items();
  const $stop =
    $items.find(($item) => $item === document.activeElement) ??
    $items.find(($item) => $item.getAttribute("tabindex") === "0") ??
    $items[0];

  if ($stop) {
    setTabStop($items, $stop);
  }

  $group.addEventListener(
    "keydown",
    (event) => {
      const $current = items();
      const index = $current.indexOf(event.target as HTMLElement);

      if (index !== -1) {
        focusByKey(event, $current, index);
      }
    },
    { signal },
  );

  $group.addEventListener(
    "focusin",
    (event) => {
      const $current = items();
      const $target = event.target as HTMLElement;

      if ($current.includes($target)) {
        setTabStop($current, $target);
      }
    },
    { signal },
  );
};
