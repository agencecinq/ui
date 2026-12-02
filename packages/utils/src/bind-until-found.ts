import { setExpanded } from "./set-expanded.js";

export type UntilFoundOptions = {
  /** Removes the listeners once it aborts. */
  signal?: AbortSignal;
  /** Opens the disclosure its own way, with its events and the siblings it closes. */
  reveal: () => void;
};

/**
 * Opens a disclosure when the browser reveals one of the elements its button
 * controls in `hidden="until-found"`, through find in page or fragment
 * navigation. The browser fires `beforematch` at the element, then shows it.
 *
 * The browser shows the element whatever `reveal` does, so a reveal that leaves
 * the button collapsed, as a canceled event does, still sets `aria-expanded` to
 * match what the page shows.
 *
 * @param $button - The disclosure button, whose `aria-controls` references the elements.
 * @param options - The reveal and the signal.
 *
 * @example
 * bindUntilFound($button, {
 *   signal: controller.signal,
 *   reveal: () => open($button),
 * });
 */
export const bindUntilFound = (
  $button: HTMLElement,
  { signal, reveal }: UntilFoundOptions,
): void => {
  const $elements = ($button.ariaControlsElements ?? []) as HTMLElement[];

  $elements.forEach(($element) => {
    $element.addEventListener(
      "beforematch",
      (event) => {
        // A nested element in until-found gets its own event first
        if (event.target !== $element) {
          return;
        }

        reveal();

        if ($button.ariaExpanded !== "true") {
          setExpanded($button, true);
        }

        // The browser removes `hidden` after this event, and stops revealing
        // the ancestors when it is already gone
        $element.hidden = "until-found";
      },
      { signal },
    );
  });
};
