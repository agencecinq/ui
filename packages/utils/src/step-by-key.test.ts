import { describe, expect, it } from "vitest";
import { stepByKey, type StepByKeyOptions } from "./step-by-key.js";

const options: StepByKeyOptions = {
  value: 50,
  step: 5,
  page: 20,
  min: 0,
  max: 100,
  arrows: { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 },
};

const press = (key: string, init: KeyboardEventInit = {}): KeyboardEvent =>
  new KeyboardEvent("keydown", { key, cancelable: true, ...init });

describe("stepByKey", () => {
  it("adds or removes a step with the arrow keys", () => {
    expect(stepByKey(press("ArrowUp"), options)).toBe(55);
    expect(stepByKey(press("ArrowRight"), options)).toBe(55);
    expect(stepByKey(press("ArrowDown"), options)).toBe(45);
    expect(stepByKey(press("ArrowLeft"), options)).toBe(45);
  });

  it("follows the direction each arrow key is given", () => {
    const arrows = { ArrowUp: -1, ArrowDown: 1 } as const;

    expect(stepByKey(press("ArrowUp"), { ...options, arrows })).toBe(45);
    expect(stepByKey(press("ArrowDown"), { ...options, arrows })).toBe(55);
  });

  it("leaves the arrow keys it is not given to the browser", () => {
    const event = press("ArrowLeft");

    expect(stepByKey(event, { ...options, arrows: { ArrowUp: 1 } })).toBeUndefined();
    expect(event.defaultPrevented).toBe(false);
  });

  it("adds or removes a page with Page Up and Page Down", () => {
    expect(stepByKey(press("PageUp"), options)).toBe(70);
    expect(stepByKey(press("PageDown"), options)).toBe(30);
  });

  it("sets the minimum on Home and the maximum on End", () => {
    expect(stepByKey(press("Home"), options)).toBe(0);
    expect(stepByKey(press("End"), options)).toBe(100);
  });

  it("leaves Home and End to the browser without bounds", () => {
    const bounds = { min: undefined, max: undefined };

    expect(stepByKey(press("Home"), { ...options, ...bounds })).toBeUndefined();
    expect(stepByKey(press("End"), { ...options, ...bounds })).toBeUndefined();
  });

  it("keeps the value between the bounds", () => {
    expect(stepByKey(press("PageUp"), { ...options, value: 95 })).toBe(100);
    expect(stepByKey(press("ArrowDown"), { ...options, value: 2 })).toBe(0);
  });

  it("cancels the default action of the keys it handles", () => {
    const event = press("PageDown");

    stepByKey(event, options);

    expect(event.defaultPrevented).toBe(true);
  });

  it("leaves the keys pressed with Alt, Control or Meta to the browser", () => {
    ["altKey", "ctrlKey", "metaKey"].forEach((modifier) => {
      const event = press("ArrowUp", { [modifier]: true });

      expect(stepByKey(event, options)).toBeUndefined();
      expect(event.defaultPrevented).toBe(false);
    });
  });

  it("handles a key pressed with Shift", () => {
    expect(stepByKey(press("ArrowUp", { shiftKey: true }), options)).toBe(55);
  });

  it("leaves the other keys to the browser", () => {
    expect(stepByKey(press("Enter"), options)).toBeUndefined();
  });
});
