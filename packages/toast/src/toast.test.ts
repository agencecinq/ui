import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import type { Toast } from "./index.js";
import "./index.js";

const mount = (): Toast => {
  document.body.innerHTML = `
    <cinq-toast id="host" role="alert" aria-atomic="true">
      <div id="content" data-content></div>
      <button id="dismiss" type="button" data-dismiss aria-label="Close">x</button>
    </cinq-toast>
  `;

  return document.getElementById("host") as Toast;
};

const content = (): string | null | undefined =>
  document.getElementById("content")?.textContent;

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

afterEach(() => {
  document.body.innerHTML = "";
});

describe("cinq-toast", () => {
  it("closes on the dismiss button, and clears its message once closed", async () => {
    const $host = mount();

    $host.show("The party levels up");
    expect(content()).toBe("The party levels up");

    await userEvent.click(document.getElementById("dismiss")!);

    expect($host.open).toBe(false);
    await expect.poll(content).toBe("");
  });

  it("removes the listener of the dismiss button on destroy()", async () => {
    const $host = mount();

    $host.show("Initiative");
    $host.destroy();
    await userEvent.click(document.getElementById("dismiss")!);

    expect($host.open).toBe(true);
  });

  it("leaves the message of a close in progress on destroy()", async () => {
    const $host = mount();

    $host.show("Natural 20");
    $host.close();
    $host.destroy();
    $host.dispatchEvent(new TransitionEvent("transitionend"));
    await wait(450);

    expect(content()).toBe("Natural 20");
  });
});
