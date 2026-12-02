import {
  bindDrag,
  parseNumber,
  type Drag,
  type StepByKeyOptions,
} from "@agencecinq/utils";
import type { FormatValue } from "./types.js";

/**
 * Shared slider host: lifecycle, `data-step` / `data-page`, pointer capture,
 * resize sync, and thumb event wiring.
 *
 * Subclasses implement value mapping (`valueFromPointer`, `commitPointerValue`)
 * and keyboard handling. Orientation comes from thumb `aria-orientation`.
 */
export abstract class SliderBase extends HTMLElement {
  static observedAttributes = ["data-step", "data-page"];

  step = 1;
  page = 10;

  #formatValue?: FormatValue;
  #resizeObserver: ResizeObserver | null = null;
  /** One drag per thumb, with the controller that unbinds it: a range has two. */
  #drags = new Map<HTMLElement, { drag: Drag; controller: AbortController }>();
  /** Pointer to thumb center while dragging, so the thumb does not jump under the pointer. */
  #drag: { offset: number; $thumb: HTMLElement } | null = null;

  protected abstract syncValuetext(): void;

  /** Sync CSS custom properties from current ARIA values (no event). */
  protected abstract sync(): void;

  /** Raw value from pointer position before step snapping. */
  protected abstract valueFromPointer(
    event: PointerEvent,
    $thumb: HTMLElement,
  ): number;

  /** Apply pointer-derived value (called on pointerdown and pointermove). */
  protected abstract commitPointerValue(
    event: PointerEvent,
    $thumb: HTMLElement,
  ): void;

  protected abstract onKeydown(event: KeyboardEvent): void;

  protected onThumbFocus(_event: FocusEvent): void {
    // Range slider overrides to track the active thumb.
  }

  /** Optional formatter for thumb `aria-valuetext`. */
  get formatValue(): FormatValue | undefined {
    return this.#formatValue;
  }

  set formatValue(fn: FormatValue | undefined) {
    this.#formatValue = fn;
    this.syncValuetext();
  }

  protected get isRtl(): boolean {
    return getComputedStyle(this).direction === "rtl";
  }

  /** `aria-orientation` on the thumb markup (`null` if unset). */
  protected abstract get orientation(): string | null;

  /** `true` when `orientation === "vertical"`. */
  protected get isVertical(): boolean {
    return this.orientation === "vertical";
  }

  /**
   * The arrow keys that step a thumb: Up and Right add a step, Down and Left
   * remove one. Left and Right swap on a horizontal right-to-left slider.
   */
  protected get arrows(): StepByKeyOptions["arrows"] {
    if (this.isRtl && !this.isVertical) {
      return { ArrowUp: 1, ArrowLeft: 1, ArrowDown: -1, ArrowRight: -1 };
    }

    return { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };
  }

  connectedCallback(): void {
    this.init();
  }

  disconnectedCallback(): void {
    this.destroy();
  }

  abstract init(): void;

  abstract destroy(): void;

  attributeChangedCallback(
    name: string,
    _oldValue: string | null,
    newValue: string | null,
  ): void {
    if (name === "data-step") {
      this.step = parseNumber(newValue, 1);
      return;
    }

    if (name === "data-page") {
      this.page = parseNumber(newValue, 10);
    }
  }

  /** Host rail bounding rect (same as `getBoundingClientRect()`). */
  rect(): DOMRect {
    return this.getBoundingClientRect();
  }

  protected observeResize(): void {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = new ResizeObserver(() => {
      this.sync();
    });
    this.#resizeObserver.observe(this);
  }

  protected disconnectResize(): void {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
  }

  protected setValuetext($el: HTMLElement, value: number): void {
    const text = this.formatValue
      ? this.formatValue(value)
      : String(value);

    $el.setAttribute("aria-valuetext", text);
  }

  protected bindThumb($thumb: HTMLElement): void {
    if ($thumb.tabIndex < 0 && !$thumb.hasAttribute("tabindex")) {
      $thumb.tabIndex = 0;
    }

    $thumb.style.touchAction = "none";
    $thumb.addEventListener("keydown", this.#handleKeydown);

    const controller = new AbortController();
    const drag = bindDrag($thumb, {
      signal: controller.signal,
      host: this,
      start: this.#handleDragStart,
      move: this.#handleDragMove,
      end: this.#handleDragEnd,
    });

    this.#drags.set($thumb, { drag, controller });

    $thumb.addEventListener("focus", this.#handleThumbFocus);
  }

  protected unbindThumb($thumb: HTMLElement): void {
    $thumb.removeEventListener("keydown", this.#handleKeydown);
    this.#drags.get($thumb)?.controller.abort();
    this.#drags.delete($thumb);
    $thumb.removeEventListener("focus", this.#handleThumbFocus);
    $thumb.style.removeProperty("touch-action");
  }

  /** Stops a running drag: the cancel removes `[dragging]`. */
  protected clearDragState(): void {
    this.#drags.forEach(({ drag }) => drag.cancel());
    this.#drag = null;
  }

  #handleKeydown = (event: KeyboardEvent): void => {
    this.onKeydown(event);
  };

  #handleThumbFocus = (event: FocusEvent): void => {
    this.onThumbFocus(event);
  };

  #handleDragStart = (event: PointerEvent): void => {
    const $thumb = event.currentTarget as HTMLElement;
    const { clientY, clientX } = event;

    $thumb.focus({ preventScroll: true });
    event.preventDefault();

    const { top, left, width, height } = $thumb.getBoundingClientRect();

    let offset = left + width / 2 - clientX;

    if (this.isVertical) {
      offset = top + height / 2 - clientY;
    }

    this.#drag = { offset, $thumb };
    this.commitPointerValue(event, $thumb);
  };

  #handleDragMove = (event: PointerEvent): void => {
    if (!this.#drag) {
      return;
    }

    this.commitPointerValue(event, this.#drag.$thumb);
    event.preventDefault();
  };

  #handleDragEnd = (): void => {
    this.#drag = null;
  };

  /** Pointer-to-thumb-center offset while dragging (`0` when idle). */
  protected get offset(): number {
    return this.#drag?.offset ?? 0;
  }
}
