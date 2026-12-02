import { clamp } from "./clamp.js";

type ArrowKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";

export type StepByKeyOptions = {
  /** The current value. */
  value: number;
  /** The amount an arrow key adds or removes. */
  step: number;
  /** The amount Page Up adds and Page Down removes. */
  page: number;
  /** The value Home sets, and the lowest value. Without it, Home is left to the browser. */
  min?: number;
  /** The value End sets, and the highest value. Without it, End is left to the browser. */
  max?: number;
  /** The arrow keys that step the value: 1 adds a step, -1 removes one. The others are left to the browser. */
  arrows: Partial<Record<ArrowKey, 1 | -1>>;
};

/**
 * Gives the value a key sets on a range control, such as a slider, a
 * spinbutton or a window splitter: the arrow keys add or remove a step, Page Up
 * and Page Down a page, Home and End set the minimum and the maximum. The value
 * stays between the minimum and the maximum.
 *
 * Cancels the default action of the keys it handles, so the page does not
 * scroll. Keys pressed with Alt, Control or Meta are left to the browser.
 *
 * @param event - The keydown on the control.
 * @param options - The value, the amounts, the bounds and the arrow keys.
 * @returns The value the key sets, or `undefined` when the key is left to the browser.
 *
 * @example
 * $slider.addEventListener("keydown", (event) => {
 *   const value = stepByKey(event, {
 *     value: Number($slider.ariaValueNow),
 *     step: 1,
 *     page: 10,
 *     min: 0,
 *     max: 100,
 *     arrows: { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 },
 *   });
 *
 *   if (value !== undefined) {
 *     $slider.ariaValueNow = value.toString();
 *   }
 * });
 */
export const stepByKey = (
  event: KeyboardEvent,
  { value, step, page, min, max, arrows }: StepByKeyOptions,
): number | undefined => {
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return undefined;
  }

  const direction = arrows[event.key as ArrowKey];
  const keys: Partial<Record<string, number>> = {
    PageUp: value + page,
    PageDown: value - page,
    Home: min,
    End: max,
  };
  const next = direction ? value + direction * step : keys[event.key];

  if (next === undefined) {
    return undefined;
  }

  event.preventDefault();

  return clamp(next, min ?? -Infinity, max ?? Infinity);
};
