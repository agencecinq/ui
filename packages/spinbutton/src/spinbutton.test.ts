import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import type { Spinbutton } from "./index.js";
import "./index.js";

const markup = (bounds = 'aria-valuemin="0" aria-valuemax="20"') => `
  <cinq-spinbutton>
    <button name="decrease" type="button" aria-label="Fewer arrows" tabindex="-1">-</button>
    <input id="arrows" type="text" aria-label="Arrows" role="spinbutton" ${bounds} aria-valuenow="10" value="10" />
    <button name="increase" type="button" aria-label="More arrows" tabindex="-1">+</button>
  </cinq-spinbutton>
`;

const mount = (bounds?: string): HTMLInputElement => {
  document.body.innerHTML = markup(bounds);

  return document.getElementById("arrows") as HTMLInputElement;
};

const press = async ($input: HTMLInputElement, keys: string): Promise<void> => {
  $input.focus();
  await userEvent.keyboard(keys);
};

const now = ($input: HTMLInputElement): string | null =>
  $input.getAttribute("aria-valuenow");

afterEach(() => {
  document.body.innerHTML = "";
});

describe("keyboard", () => {
  it("adds a step on ArrowUp and removes one on ArrowDown", async () => {
    const $input = mount();

    await press($input, "{ArrowUp}");
    expect(now($input)).toBe("11");

    await press($input, "{ArrowDown}{ArrowDown}");
    expect(now($input)).toBe("9");
  });

  it("adds or removes five steps on Page Up and Page Down", async () => {
    const $input = mount();

    await press($input, "{PageUp}");
    expect(now($input)).toBe("15");

    await press($input, "{PageDown}{PageDown}");
    expect(now($input)).toBe("5");
  });

  it("stops at the bounds", async () => {
    const $input = mount();

    await press($input, "{PageUp}{PageUp}{PageUp}");
    expect(now($input)).toBe("20");
  });

  it("sets the minimum on Home and the maximum on End", async () => {
    const $input = mount();

    await press($input, "{End}");
    expect(now($input)).toBe("20");

    await press($input, "{Home}");
    expect(now($input)).toBe("0");
  });

  it("leaves Home and End to the input without bounds", () => {
    const $input = mount("");
    const event = new KeyboardEvent("keydown", { key: "Home", cancelable: true });

    $input.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(now($input)).toBe("10");
  });

  it("leaves ArrowLeft, ArrowRight and the keys pressed with a modifier to the input", () => {
    const $input = mount();
    const events = [
      new KeyboardEvent("keydown", { key: "ArrowLeft", cancelable: true }),
      new KeyboardEvent("keydown", { key: "ArrowRight", cancelable: true }),
      new KeyboardEvent("keydown", { key: "ArrowUp", metaKey: true, cancelable: true }),
    ];

    events.forEach((event) => {
      $input.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });

    expect(now($input)).toBe("10");
  });

  it("removes the listeners on destroy(), and binds them once after init()", async () => {
    const $input = mount();
    const $host = $input.closest("cinq-spinbutton") as HTMLElement & {
      destroy(): void;
      init(): void;
    };

    $host.destroy();
    await press($input, "{ArrowUp}");
    expect(now($input)).toBe("10");

    $host.init();
    await press($input, "{ArrowUp}");
    expect(now($input)).toBe("11");
  });
});

const numberMarkup = (attributes = 'min="0" max="20"') => `
  <cinq-spinbutton>
    <button name="decrease" type="button" aria-label="Fewer bolts" tabindex="-1">-</button>
    <input id="bolts" type="number" aria-label="Bolts" ${attributes} value="10" />
    <button name="increase" type="button" aria-label="More bolts" tabindex="-1">+</button>
  </cinq-spinbutton>
`;

const mountNumber = (attributes?: string): HTMLInputElement => {
  document.body.innerHTML = numberMarkup(attributes);

  return document.getElementById("bolts") as HTMLInputElement;
};

const hostOf = ($input: HTMLInputElement): Spinbutton =>
  $input.closest("cinq-spinbutton") as Spinbutton;

describe("number input", () => {
  it("reads the bounds from min and max", async () => {
    const $input = mountNumber();

    await press($input, "{End}");
    expect($input.value).toBe("20");

    await press($input, "{Home}");
    expect($input.value).toBe("0");
  });

  it("steps by the step attribute", async () => {
    const $input = mountNumber('min="0" max="20" step="5"');

    await press($input, "{ArrowUp}");
    expect($input.value).toBe("15");

    await userEvent.click(document.querySelector<HTMLButtonElement>('button[name="decrease"]')!);
    expect($input.value).toBe("10");
  });

  it("leaves the ARIA value attributes to the browser", async () => {
    const $input = mountNumber();

    await press($input, "{ArrowUp}");

    expect($input.hasAttribute("aria-valuenow")).toBe(false);
    expect($input.hasAttribute("aria-valuemin")).toBe(false);
    expect($input.hasAttribute("aria-valuemax")).toBe(false);
  });

  it("writes min and max with setMin() and setMax(), and keeps the value between them", () => {
    const $input = mountNumber();
    const $host = hostOf($input);

    $host.setMax(8, false);
    expect($input.max).toBe("8");
    expect($input.value).toBe("8");

    $host.setMin(9, false);
    expect($input.min).toBe("9");
    expect($input.hasAttribute("aria-valuemin")).toBe(false);
  });

  it("disables the increase button at max", async () => {
    const $input = mountNumber('min="0" max="11"');

    await press($input, "{ArrowUp}");

    expect(document.querySelector('button[name="increase"]')?.hasAttribute("disabled")).toBe(true);
  });

  it("leaves the validity of a typed value to the browser, and clamps it on change", async () => {
    const $input = mountNumber();

    await userEvent.fill($input, "30");
    expect($input.validity.rangeOverflow).toBe(true);
    expect($input.hasAttribute("aria-invalid")).toBe(false);

    $input.dispatchEvent(new Event("change"));
    expect($input.value).toBe("20");
    expect($input.validity.valid).toBe(true);
    expect($input.hasAttribute("aria-invalid")).toBe(false);
  });

  it("restores the last value when the input is emptied", async () => {
    const $input = mountNumber();

    await press($input, "{ArrowUp}");
    await userEvent.fill($input, "");
    $input.dispatchEvent(new Event("change"));

    expect($input.value).toBe("11");
  });

  it("keeps the value attribute, so a form reset restores the initial value", async () => {
    document.body.innerHTML = `<form>${numberMarkup('min="0" max="11"')}</form>`;
    const $input = document.getElementById("bolts") as HTMLInputElement;
    const $increase = document.querySelector<HTMLButtonElement>('button[name="increase"]')!;

    await press($input, "{ArrowUp}");
    expect($input.getAttribute("value")).toBe("10");
    expect($increase.disabled).toBe(true);

    $input.form?.reset();

    await expect.poll(() => $increase.disabled).toBe(false);
    expect($input.value).toBe("10");
  });
});

describe("text input", () => {
  it("steps by data-step on the host", async () => {
    document.body.innerHTML = markup().replace("<cinq-spinbutton>", '<cinq-spinbutton data-step="3">');
    const $input = document.getElementById("arrows") as HTMLInputElement;

    await press($input, "{ArrowUp}");
    expect(now($input)).toBe("13");
  });

  it("marks the text invalid while it is out of the bounds or not a number, until it commits", async () => {
    const $input = mount();

    await userEvent.fill($input, "30");
    expect($input.getAttribute("aria-invalid")).toBe("true");

    await userEvent.fill($input, "12");
    expect($input.hasAttribute("aria-invalid")).toBe(false);

    await userEvent.fill($input, "twelve");
    expect($input.getAttribute("aria-invalid")).toBe("true");

    await userEvent.fill($input, "30");
    $input.dispatchEvent(new Event("change"));
    expect(now($input)).toBe("20");
    expect($input.hasAttribute("aria-invalid")).toBe(false);
  });

  it("writes aria-valuemax with setMax()", () => {
    const $input = mount();

    hostOf($input).setMax(5, false);

    expect($input.getAttribute("aria-valuemax")).toBe("5");
    expect(now($input)).toBe("5");
  });
});

describe("value", () => {
  it("reads the bounds and the current value from the markup", () => {
    const $input = mountNumber('min="2"');

    expect(hostOf($input).value).toEqual({ min: 2, max: false, now: 10 });

    $input.max = "12";
    expect(hostOf($input).value.max).toBe(12);
  });
});
