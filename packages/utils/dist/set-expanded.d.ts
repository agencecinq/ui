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
export declare const setExpanded: ($button: HTMLElement, expanded: boolean) => void;
//# sourceMappingURL=set-expanded.d.ts.map