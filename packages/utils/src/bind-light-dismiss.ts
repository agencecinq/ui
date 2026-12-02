export type LightDismissOptions = {
  /** Removes the listeners once it aborts. */
  signal?: AbortSignal;
  /** Closes what `$element` shows. Runs on each dismissal, open or not. */
  dismiss: () => void;
};

/**
 * Light dismiss, as an auto popover has, for an element that stays in the flow
 * of the page: a press outside `$element` dismisses it, and so does the focus
 * moving to another element of the page.
 *
 * A press counts when it starts and ends outside, so a drag that leaves
 * `$element`, a text selection for instance, keeps it, and a touch that
 * scrolls the page does not end in a press. The focus leaving the window, to
 * another window or to the browser, keeps it too. Escape is the caller's.
 *
 * @param $element - The element that holds the control and what it shows.
 * @param options - The dismissal and the signal.
 *
 * @example
 * const controller = new AbortController();
 *
 * bindLightDismiss($menu, {
 *   signal: controller.signal,
 *   dismiss: () => setExpanded($button, false),
 * });
 */
export const bindLightDismiss = (
  $element: HTMLElement,
  { signal, dismiss }: LightDismissOptions,
): void => {
  const outside = (event: Event): boolean =>
    !event.composedPath().includes($element);
  let pressedOutside = false;

  // Captured, so a listener of the page that stops the event does not keep it open
  document.addEventListener(
    "pointerdown",
    (event) => {
      pressedOutside = outside(event);
    },
    { signal, capture: true },
  );

  document.addEventListener(
    "pointerup",
    (event) => {
      if (pressedOutside && outside(event)) {
        dismiss();
      }

      pressedOutside = false;
    },
    { signal, capture: true },
  );

  $element.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && !$element.contains(relatedTarget)) {
        dismiss();
      }
    },
    { signal },
  );
};
