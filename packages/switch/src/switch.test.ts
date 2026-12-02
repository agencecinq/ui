import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import type { Switch } from "./index.js";
import "./index.js";

const mount = (): Switch => {
  document.body.innerHTML = `
    <cinq-switch id="host" role="switch" aria-checked="false" tabindex="0">
      <span>Darkvision</span>
    </cinq-switch>
  `;

  return document.getElementById("host") as Switch;
};

const checked = ($host: Switch): string | null => $host.getAttribute("aria-checked");

afterEach(() => {
  document.body.innerHTML = "";
});

describe("cinq-switch", () => {
  it("toggles on a click, on Space and on Enter", async () => {
    const $host = mount();

    await userEvent.click($host);
    expect(checked($host)).toBe("true");

    await userEvent.keyboard(" ");
    expect(checked($host)).toBe("false");

    await userEvent.keyboard("{Enter}");
    expect(checked($host)).toBe("true");
  });

  it("removes the listeners on destroy()", async () => {
    const $host = mount();

    $host.destroy();
    await userEvent.click($host);
    await userEvent.keyboard(" ");

    expect(checked($host)).toBe("false");
  });

  it("binds the listeners once after destroy() and init()", async () => {
    const $host = mount();

    $host.destroy();
    $host.init();
    await userEvent.click($host);

    expect(checked($host)).toBe("true");
  });
});
