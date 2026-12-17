import {
  EVENTS,
  clamp,
  dispatchEvent,
  parseNumber,
  stepByKey,
  throttle,
} from "@agencecinq/utils";
import type { FormatValue, Options, Value } from "./types.js";

const DEFAULTS: Options = {
  step: 1,
  delay: 100,
};

/** A bound read from an attribute, `undefined` when missing or not a number. */
const parseBound = (raw: string | null): number | undefined => {
  const bound = parseNumber(raw, Number.NaN);

  return Number.isNaN(bound) ? undefined : bound;
};

/**
 * Spinbutton Web Component implementing the WAI-ARIA spinbutton pattern.
 *
 * The markup holds the state. On `input type="number"`, the native `min`,
 * `max` and `step` hold the bounds and the step, and the browser exposes them
 * to assistive technologies. On `input type="text"` with `role="spinbutton"`,
 * `aria-valuemin`, `aria-valuemax` and `data-step` on the host hold them, and
 * the component writes `aria-valuenow`. The component only keeps the last
 * committed value, to restore an emptied input.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 */
export class Spinbutton extends HTMLElement {
  $input: HTMLInputElement | null = null;
  $increase: HTMLButtonElement | null = null;
  $decrease: HTMLButtonElement | null = null;
  $live: HTMLElement | null = null;

  #formatValue?: FormatValue;
  /** The last value `setValue()` committed, restored when the input holds no number. */
  #committed = 0;
  #dispatchChange: () => void = () => { };
  /** Removes the listeners. */
  #controller: AbortController | null = null;

  get formatValue(): FormatValue | undefined {
    return this.#formatValue;
  }

  set formatValue(fn: FormatValue | undefined) {
    this.#formatValue = fn;

    if (!this.$input || !fn) {
      return;
    }

    this.#writeValueText(fn(this.#now));
  }

  /** The step and the `spinbutton:change` delay, read from the markup. */
  get options(): Options {
    const step = this.#native
      ? this.$input?.getAttribute("step")
      : this.getAttribute("data-step");

    return {
      step: parseNumber(step, DEFAULTS.step),
      delay: parseNumber(this.getAttribute("data-delay"), DEFAULTS.delay),
    };
  }

  /** The bounds, `false` when missing, and the current value, read from the markup. */
  get value(): Value {
    return {
      min: this.#min ?? false,
      max: this.#max ?? false,
      now: this.#now,
    };
  }

  /** Whether the input is a native number input, which holds its own bounds and step. */
  get #native(): boolean {
    return this.$input?.type === "number";
  }

  get #min(): number | undefined {
    const attribute = this.#native ? "min" : "aria-valuemin";

    return parseBound(this.$input?.getAttribute(attribute) ?? null);
  }

  get #max(): number | undefined {
    const attribute = this.#native ? "max" : "aria-valuemax";

    return parseBound(this.$input?.getAttribute(attribute) ?? null);
  }

  /** The number in the input, or the last committed value while it holds none. */
  get #now(): number {
    return parseNumber(this.$input?.value, this.#committed);
  }

  connectedCallback(): void {
    this.init();
  }

  disconnectedCallback(): void {
    this.destroy();
    this.$input = null;
    this.$increase = null;
    this.$decrease = null;
    this.$live = null;
  }

  init(): void {
    this.$input = this.querySelector<HTMLInputElement>("input");

    if (!this.$input) {
      throw new Error("Spinbutton must have an input element");
    }

    this.$increase = this.querySelector<HTMLButtonElement>(
      'button[name="increase"]',
    );
    this.$decrease = this.querySelector<HTMLButtonElement>(
      'button[name="decrease"]',
    );
    this.$live = this.querySelector<HTMLElement>("[aria-live]");
    this.#committed = parseNumber(this.$input.value, 0);

    this.#controller = new AbortController();

    const { signal } = this.#controller;

    this.$input.addEventListener("keydown", this.#handleKeydown, { signal });
    this.$input.addEventListener("change", this.#handleChange, { signal });
    this.$input.form?.addEventListener("reset", this.#handleReset, { signal });
    this.$increase?.addEventListener("click", this.increase, { signal });
    this.$decrease?.addEventListener("click", this.decrease, { signal });

    // A number input reports its own validity while the user types
    if (!this.#native) {
      this.$input.addEventListener("input", this.#handleInput, { signal });
    }

    this.#dispatchChange = throttle(() => {
      dispatchEvent(this, EVENTS.SPINBUTTON_CHANGE, { value: this.#now });
    }, this.options.delay);
  }

  #handleChange = (): void => {
    this.setValue(this.#now);
  };

  /** Marks the text invalid while it is not a number or is out of the bounds. */
  #handleInput = (): void => {
    if (!this.$input) {
      return;
    }

    const { value } = this.$input;
    const number = parseNumber(value, Number.NaN);
    const outOfBounds =
      number < (this.#min ?? -Infinity) || number > (this.#max ?? Infinity);
    const invalid = value !== "" && (Number.isNaN(number) || outOfBounds);

    if (invalid) {
      this.$input.setAttribute("aria-invalid", "true");
    } else {
      this.$input.removeAttribute("aria-invalid");
    }
  };

  #handleReset = (): void => {
    // The form resets its fields after the reset event
    setTimeout(() => this.setValue(this.#now));
  };

  #handleKeydown = (event: KeyboardEvent): void => {
    const { step } = this.options;
    const next = stepByKey(event, {
      value: this.#now,
      step,
      page: step * 5,
      min: this.#min,
      max: this.#max,
      // Left and Right move the caret in the input
      arrows: { ArrowUp: 1, ArrowDown: -1 },
    });

    if (next !== undefined) {
      this.setValue(next);
    }
  };

  decrease = (): void => {
    this.setValue(this.#now - this.options.step);
  };

  increase = (): void => {
    this.setValue(this.#now + this.options.step);
  };

  /** Sets the minimum, `min` on a number input, `aria-valuemin` otherwise, and keeps the value above it. */
  setMin(value: number, emit: boolean = true): void {
    const attribute = this.#native ? "min" : "aria-valuemin";

    this.$input?.setAttribute(attribute, value.toString());
    this.setValue(this.#now, emit);
  }

  /** Sets the maximum, `max` on a number input, `aria-valuemax` otherwise, and keeps the value below it. */
  setMax(value: number, emit: boolean = true): void {
    const attribute = this.#native ? "max" : "aria-valuemax";

    this.$input?.setAttribute(attribute, value.toString());
    this.setValue(this.#now, emit);
  }

  /** Sets the value, kept between the bounds. */
  setValue(value: number, emit: boolean = true): void {
    if (!this.$input) {
      return;
    }

    const min = this.#min ?? -Infinity;
    const max = this.#max ?? Infinity;
    const now = clamp(value, min, max);
    const text = now.toString();

    this.#committed = now;
    this.$increase?.toggleAttribute("disabled", now === max);
    this.$decrease?.toggleAttribute("disabled", now === min);
    this.$input.value = text;

    // A number input exposes its value and its validity itself. The text input
    // holds a value between the bounds again
    if (!this.#native) {
      this.$input.setAttribute("aria-valuenow", text);
      this.$input.removeAttribute("aria-invalid");
    }

    if (this.#formatValue) {
      this.#writeValueText(this.#formatValue(now));
    }

    if (emit) {
      this.#dispatchChange();
    }
  }

  destroy(): void {
    this.#controller?.abort();
    this.#controller = null;
    this.#dispatchChange = () => { };
  }

  /** Writes `aria-valuetext`, and mirrors it into the `[aria-live]` element. */
  #writeValueText(valuetext: string): void {
    this.$input?.setAttribute("aria-valuetext", valuetext);

    if (this.$live) {
      this.$live.textContent = valuetext;
    }
  }
}

if (!customElements.get("cinq-spinbutton")) {
  customElements.define("cinq-spinbutton", Spinbutton);
}
