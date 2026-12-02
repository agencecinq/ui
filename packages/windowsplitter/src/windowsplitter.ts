import {
  EVENTS,
  clamp,
  dispatchEvent,
  parseBoolean,
  parseNumber,
  bindDrag,
  stepByKey,
  type DragValues,
  type StepByKeyOptions,
} from "@agencecinq/utils";
import type {
  FormatSize,
  FormatValue,
  Mode,
  Size,
  Detail,
} from "./types.js";

const defaultFormatSize = ({ ratio }: Size) => `${ratio * 100}%`;
const defaultFormatValue = (value: number) => String(value);

const parseMode = (value: string | null | undefined): Mode =>
  value === "clip" || value === "none" || value === "resize" ? value : "resize";


/**
 * Window splitter Web Component (APG-style).
 *
 * The host `<cinq-windowsplitter>` is the **layout wrapper** (bounds + CSS
 * custom properties). A nested separator (`role="separator"` or `slider`) is
 * the focusable control: ARIA value attributes and `aria-controls` live there.
 * Style the host via `[collapsed]` / `[dragging]` / `[disabled]`, or the
 * separator via `[role="separator"]`. Host CSS variables: `--value`, `--ratio`,
 * `--offset`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
 * @see https://github.com/19h47/19h47-windowsplitter
 */
export class WindowSplitter extends HTMLElement {
  static observedAttributes = [
    "data-mode",
    "data-step",
    "data-page",
    "data-fixed",
  ];

  /** Focusable separator control inside the host. */
  $separator: HTMLElement | null = null;

  mode: Mode = "resize";
  step = 1;
  page = 10;
  fixed = false;
  formatSize: FormatSize = defaultFormatSize;
  formatValue: FormatValue = defaultFormatValue;

  #history: number | null = null;
  #resizeObserver: ResizeObserver | null = null;
  #bound = false;
  /** Unbinds the listeners on the separator. */
  #controller: AbortController | null = null;
  /** Ratio and host length at the press while dragging; `null` when idle. */
  #drag: { ratio: number; length: number } | null = null;

  connectedCallback(): void {
    this.init();
  }

  disconnectedCallback(): void {
    this.destroy();
  }

  /**
   * Bind separator + listeners. Call {@link destroy} first if already bound.
   */
  init(): void {
    this.$separator = this.querySelector<HTMLElement>(
      '[role="separator"], [role="slider"]',
    );

    if (!this.$separator) {
      throw new Error(
        'cinq-windowsplitter: nested [role="separator"] or [role="slider"] not found',
      );
    }

    this.#read();
    this.$separator.style.touchAction = "none";

    this.#controller = new AbortController();

    const { signal } = this.#controller;

    this.$separator.addEventListener("keydown", this.#handleKeydown, { signal });
    this.$separator.addEventListener("pointerdown", this.#handleFixedPress, {
      signal,
    });
    bindDrag(this.$separator, {
      signal,
      host: this,
      target: this.#dragTarget,
      start: this.#handleDragStart,
      move: this.#handleDragMove,
      end: this.#handleDragEnd,
    });

    this.#bound = true;
    this.#observe();
    this.sync();
  }

  /** Detaches listeners and observers. Safe to call from outside while mounted. */
  destroy(): void {
    if (this.#bound && this.$separator) {
      this.$separator.style.removeProperty("touch-action");
      this.#bound = false;
    }

    this.#controller?.abort();
    this.#controller = null;
    this.#drag = null;
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    this.$separator = null;
  }

  attributeChangedCallback(
    name: string,
    _oldValue: string | null,
    newValue: string | null,
  ): void {
    if (!this.#bound) return;

    if (name === "data-mode") {
      this.mode = parseMode(newValue);
      this.sync();
      return;
    }

    if (name === "data-step") {
      this.step = parseNumber(newValue, 1);
      return;
    }

    if (name === "data-page") {
      this.page = parseNumber(newValue, 10);
      return;
    }

    if (name === "data-fixed") {
      this.fixed = parseBoolean(newValue);
    }
  }

  /** Raw `aria-orientation` on `$separator` (HTML source of truth). */
  get orientation(): string | null {
    return this.$separator?.getAttribute("aria-orientation") ?? null;
  }

  /**
   * Primary pane from `$separator.ariaControlsElements`
   * (reflects `aria-controls`; HTML source of truth).
   */
  get $primary(): HTMLElement | null {
    return (
      ((this.$separator?.ariaControlsElements ?? [])[0] as
        | HTMLElement
        | undefined) ?? null
    );
  }

  get min(): number {
    return parseNumber(this.$separator?.getAttribute("aria-valuemin"), 0);
  }

  get max(): number {
    return parseNumber(this.$separator?.getAttribute("aria-valuemax"), 100);
  }

  get value(): number {
    return parseNumber(this.$separator?.getAttribute("aria-valuenow"), this.min);
  }

  set value(next: number) {
    this.setValue(next, false);
  }

  get ratio(): number {
    const { min, max, value } = this;
    const span = max - min;
    return span > 0 ? (value - min) / span : 0;
  }

  get disabled(): boolean {
    return (
      this.hasAttribute("disabled") ||
      this.getAttribute("aria-disabled") === "true" ||
      this.$separator?.getAttribute("aria-disabled") === "true"
    );
  }

  set disabled(on: boolean) {
    if (on) {
      this.setAttribute("disabled", "");
      this.setAttribute("aria-disabled", "true");
      this.$separator?.setAttribute("aria-disabled", "true");
      return;
    }

    this.removeAttribute("disabled");
    this.removeAttribute("aria-disabled");
    this.$separator?.removeAttribute("aria-disabled");
  }

  get collapsed(): boolean {
    return this.value === this.min;
  }

  /** Re-read ARIA and apply layout. */
  sync(): void {
    if (!this.$separator) return;

    this.$separator.setAttribute("aria-valuetext", this.formatValue(this.value));
    this.#apply(this.value, false);
  }

  /**
   * Set the splitter value (primary pane size).
   * Writes `aria-valuenow` on the separator, positions it, updates the primary pane.
   */
  setValue(next: number, trigger = true): boolean {
    if (!this.$separator || this.disabled) return false;

    const previous = this.value;
    const value = clamp(Math.round(next), this.min, this.max);
    const changed =
      value !== previous || !this.$separator.hasAttribute("aria-valuenow");

    this.$separator.setAttribute("aria-valuenow", String(value));
    this.$separator.setAttribute("aria-valuetext", this.formatValue(value));
    this.#apply(value, trigger && changed);

    return changed;
  }

  /** Collapse the primary pane to `aria-valuemin` (remembers previous value). */
  collapse(trigger = true): boolean {
    if (this.disabled || this.collapsed) {
      return false;
    }

    this.#history = this.value;
    return this.setValue(this.min, trigger);
  }

  /** Restore the primary pane to its pre-collapse value (or midpoint). */
  restore(trigger = true): boolean {
    if (this.disabled || !this.collapsed) {
      return false;
    }

    const fallback = Math.round((this.min + this.max) / 2);
    const next = this.#history ?? fallback;
    this.#history = null;
    return this.setValue(next, trigger);
  }

  toggle(trigger = true): boolean {
    return this.collapsed ? this.restore(trigger) : this.collapse(trigger);
  }

  #read(): void {
    this.mode = parseMode(this.getAttribute("data-mode"));
    this.step = parseNumber(this.getAttribute("data-step"), 1);
    this.page = parseNumber(this.getAttribute("data-page"), 10);
    this.fixed = parseBoolean(this.getAttribute("data-fixed"));
  }

  #observe(): void {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = new ResizeObserver(() => this.#apply(this.value, false));
    this.#resizeObserver.observe(this);
  }

  #apply(value: number, trigger: boolean): void {
    if (!this.$separator) {
      return;
    }

    const { min, max } = this;
    const span = Math.max(1, max - min);
    let length = 0;

    if (this.#drag) {
      length = this.#drag.length;
    }

    if (!this.#drag) {
      const { width, height } = this.getBoundingClientRect();
      length = this.orientation === "vertical" ? width : height;
    }

    const offset = Math.round(((value - min) / span) * length);
    const ratio = (value - min) / span;

    this.style.setProperty("--value", String(value));
    this.style.setProperty("--ratio", String(ratio));
    this.style.setProperty("--offset", `${offset}px`);

    if (this.orientation === "vertical") {
      this.$separator.style.setProperty(
        "transform",
        `translate3d(${offset}px, 0, 0)`,
      );
    } else {
      this.$separator.style.setProperty(
        "transform",
        `translate3d(0, ${offset}px, 0)`,
      );
    }

    if (this.collapsed) {
      this.setAttribute("collapsed", "");
    } else {
      this.removeAttribute("collapsed");
    }
    this.#update(value, ratio, length, offset);
    this.#emit(trigger, value, ratio);
  }

  #update(
    value: number,
    ratio: number,
    length: number,
    offset: number,
  ): void {
    if (!this.$primary || this.mode === "none") {
      return;
    }

    if (this.mode === "clip") {
      const remaining = Math.max(0, length - offset);

      if (this.orientation === "vertical") {
        this.$primary.style.clipPath = `inset(0px ${remaining}px 0px 0px)`;
      } else {
        this.$primary.style.clipPath = `inset(0px 0px ${remaining}px 0px)`;
      }

      return;
    }

    const size = this.formatSize({ value, ratio, offset, length });

    if (this.orientation === "vertical") {
      this.$primary.style.width = size;
    } else {
      this.$primary.style.height = size;
    }
  }

  #emit(trigger: boolean, value: number, ratio: number): void {
    if (!trigger) {
      return;
    }

    const detail: Detail = {
      value,
      min: this.min,
      max: this.max,
      ratio,
      collapsed: value === this.min,
    };

    dispatchEvent(this, EVENTS.WINDOWSPLITTER_CHANGE, detail, {
      cancelable: false,
    });
  }

  /** Value from the ratio at the press and the distance the pointer has moved. */
  #valueFromDrag({ dx, dy }: DragValues): number {
    const { min, max } = this;
    const drag = this.#drag;

    if (!drag) {
      return this.value;
    }

    const distance = this.orientation === "vertical" ? dx : dy;
    const ratio = drag.length > 0 ? drag.ratio + distance / drag.length : 0;

    return clamp(Math.round(min + (max - min) * ratio), min, max);
  }

  /**
   * The keys of the APG window splitter: Enter collapses or restores the
   * primary pane, the arrow keys move the separator, a page with Shift.
   */
  #handleKeydown = (event: KeyboardEvent): void => {
    if (this.disabled) {
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      this.toggle();
      return;
    }

    if (this.fixed) {
      return;
    }

    const { value, min, max, page } = this;
    const step = event.shiftKey ? page : this.step;
    // The arrow keys move the separator: the primary pane grows to the right
    // of a vertical separator and down from a horizontal one
    let arrows: StepByKeyOptions["arrows"] = { ArrowUp: -1, ArrowDown: 1 };

    if (this.orientation === "vertical") {
      arrows = { ArrowLeft: -1, ArrowRight: 1 };
    }

    const next = stepByKey(event, { value, step, page, min, max, arrows });

    if (next !== undefined) {
      this.setValue(next);
    }
  };

  /** A fixed or disabled separator never drags. */
  #dragTarget = (): Element | null =>
    this.disabled || this.fixed ? null : this.$separator;

  /** A press on a fixed separator collapses or restores the primary pane. */
  #handleFixedPress = (event: PointerEvent): void => {
    if (!this.$separator || !this.fixed || this.disabled || event.button !== 0) {
      return;
    }

    this.$separator.focus({ preventScroll: true });
    event.preventDefault();
    this.toggle();
  };

  #handleDragStart = (event: PointerEvent): void => {
    const { width, height } = this.getBoundingClientRect();

    this.$separator?.focus({ preventScroll: true });
    event.preventDefault();

    this.#drag = {
      ratio: this.ratio,
      length: this.orientation === "vertical" ? width : height,
    };
  };

  #handleDragMove = (event: PointerEvent, values: DragValues): void => {
    this.setValue(this.#valueFromDrag(values));
    event.preventDefault();
  };

  #handleDragEnd = (): void => {
    this.#drag = null;
  };
}

if (!customElements.get("cinq-windowsplitter")) {
  customElements.define("cinq-windowsplitter", WindowSplitter);
}
