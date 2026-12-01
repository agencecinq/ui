/** What a drag has done so far. */
export type DragValues = {
    /** Horizontal distance from the press, in px. */
    dx: number;
    /** Vertical distance from the press, in px. */
    dy: number;
    /** Horizontal speed over the last 50 ms, in px/ms, positive rightward. */
    vx: number;
    /** Vertical speed over the last 50 ms, in px/ms, positive downward. */
    vy: number;
};
export type DragEndValues = DragValues & {
    /** The browser took the pointer back before the release. */
    canceled: boolean;
};
export type DragOptions = {
    /** Removes the listeners and stops a running gesture when it aborts. */
    signal?: AbortSignal;
    /** Gets `[dragging]` while a gesture runs. */
    host?: Element;
    /**
     * The element that takes the pointer for this press, or `null` to ignore it.
     * Defaults to the listened element. Lets one listener on a container start
     * gestures on its children.
     */
    target?: (event: PointerEvent) => Element | null;
    /**
     * A primary press, once the gesture holds the pointer and the host has
     * `[dragging]`. Return `false` to give the gesture up: both are undone
     * before the next paint.
     */
    start?: (event: PointerEvent) => boolean | void;
    move?: (event: PointerEvent, values: DragValues) => void;
    end?: (event: PointerEvent, values: DragEndValues) => void;
};
export type Drag = {
    /** Stops a running gesture without calling `end`. */
    cancel(): void;
};
/**
 * Follows one pointer gesture at a time on `$element`: captures the pointer on
 * a primary press, follows that pointer only, and ends on release, cancel or
 * lost capture. The caller decides what the values mean.
 *
 * @param $element - Listens for the presses, and takes the pointer unless `target` picks another element.
 * @param options - The signal that unbinds it, the callbacks and the element that gets `[dragging]`.
 * @returns `cancel()`, to stop a running gesture.
 *
 * @example
 * #controller = new AbortController();
 *
 * // in init()
 * bindDrag($thumb, {
 *   signal: this.#controller.signal,
 *   host: this,
 *   move: (event, { dx }) => this.setValue(this.valueAt(dx)),
 * });
 *
 * // in destroy()
 * this.#controller.abort();
 */
export declare const bindDrag: ($element: EventTarget, options?: DragOptions) => Drag;
//# sourceMappingURL=bind-drag.d.ts.map