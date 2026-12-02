import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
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
