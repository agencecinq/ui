import { FormatValue, Options, Value } from './types.js';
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
export declare class Spinbutton extends HTMLElement {
    #private;
    $input: HTMLInputElement | null;
    $increase: HTMLButtonElement | null;
    $decrease: HTMLButtonElement | null;
    $live: HTMLElement | null;
    get formatValue(): FormatValue | undefined;
    set formatValue(fn: FormatValue | undefined);
    /** The step and the `spinbutton:change` delay, read from the markup. */
    get options(): Options;
    /** The bounds, `false` when missing, and the current value, read from the markup. */
    get value(): Value;
    connectedCallback(): void;
    disconnectedCallback(): void;
    init(): void;
    decrease: () => void;
    increase: () => void;
    /** Sets the minimum, `min` on a number input, `aria-valuemin` otherwise, and keeps the value above it. */
    setMin(value: number, emit?: boolean): void;
    /** Sets the maximum, `max` on a number input, `aria-valuemax` otherwise, and keeps the value below it. */
    setMax(value: number, emit?: boolean): void;
    /** Sets the value, kept between the bounds. */
    setValue(value: number, emit?: boolean): void;
    destroy(): void;
}
//# sourceMappingURL=spinbutton.d.ts.map