/** The `hidden` value of each element before it showed, so `until-found` survives a hide. */
const hiddenValues = new WeakMap<HTMLElement, true | "until-found">();

/**
 * Shows or hides the elements a disclosure button controls, the ones its
 * `aria-controls` references, and sets its `aria-expanded` to match.
 *
 * Hiding gives an element back the `hidden` value it had before it showed, so
 * `hidden="until-found"` in the markup stays findable, and leaves an element
 * already hidden as it is. Hiding the element that holds the focus would send
 * the focus to the body, so the focus moves back to the button first.
 *
 * @param $button - The button whose `aria-expanded` holds the state.
 * @param expanded - Whether the controlled elements show.
 *
 * @example
 * $button.addEventListener("click", () => {
 *   setExpanded($button, $button.ariaExpanded !== "true");
 * });
 */
export const setExpanded = ($button: HTMLElement, expanded: boolean): void => {
  const $elements = ($button.ariaControlsElements ?? []) as HTMLElement[];

  $button.ariaExpanded = expanded.toString();

  $elements.forEach(($element) => {
    if (expanded) {
      if ($element.hidden) {
        hiddenValues.set($element, $element.hidden);
      }

      $element.hidden = false;

      return;
    }

    // An element already hidden keeps its own value
    if ($element.hidden) {
      return;
    }

    // Read from the document: `:focus-within` stops matching while the window
    // is in the background
    if ($element.contains(document.activeElement)) {
      $button.focus();
    }

    $element.hidden = hiddenValues.get($element) ?? true;
  });
};
