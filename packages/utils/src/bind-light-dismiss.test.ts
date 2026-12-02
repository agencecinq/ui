import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { bindLightDismiss } from "./bind-light-dismiss.js";

const $ = (id: string): HTMLElement => document.getElementById(id)!;

let controller: AbortController;

function mount(): { dismissals: () => number } {
  document.body.innerHTML = `
    <div id="menu">
      <button id="inside" type="button">Spells</button>
      <p id="text">Magic missile</p>
    </div>
    <p id="page">Dungeon map</p>
    <input id="outside" aria-label="Notes" />
  `;

  let count = 0;

  controller = new AbortController();
  bindLightDismiss($("menu"), {
    signal: controller.signal,
    dismiss: () => {
      count += 1;
    },
  });

  return { dismissals: () => count };
}

const pointer = (
  $target: HTMLElement,
  type: "pointerdown" | "pointerup",
): void => {
  $target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, composed: true, isPrimary: true }),
  );
};

afterEach(() => {
  controller.abort();
  document.body.innerHTML = "";
});

describe("bindLightDismiss", () => {
  it("dismisses on a click outside", async () => {
    const { dismissals } = mount();

    await userEvent.click($("page"));

    expect(dismissals()).toBe(1);
  });

  it("keeps it on a click inside", async () => {
    const { dismissals } = mount();

    await userEvent.click($("inside"));
    await userEvent.click($("text"));

    expect(dismissals()).toBe(0);
  });

  it("keeps it on a press that starts inside and ends outside", () => {
    const { dismissals } = mount();

    pointer($("text"), "pointerdown");
    pointer($("page"), "pointerup");

    expect(dismissals()).toBe(0);
  });

  it("keeps it on a press that starts outside and ends inside", () => {
    const { dismissals } = mount();

    pointer($("page"), "pointerdown");
    pointer($("text"), "pointerup");

    expect(dismissals()).toBe(0);
  });

  it("dismisses even when the page stops the press", async () => {
    const { dismissals } = mount();

    $("page").addEventListener("pointerdown", (event) => event.stopPropagation());
    $("page").addEventListener("pointerup", (event) => event.stopPropagation());
    await userEvent.click($("page"));

    expect(dismissals()).toBe(1);
  });

  it("dismisses when the focus moves to another element of the page", () => {
    const { dismissals } = mount();

    $("inside").focus();
    $("outside").focus();

    expect(dismissals()).toBe(1);
  });

  it("keeps it when the focus moves inside, or leaves for nowhere", () => {
    const { dismissals } = mount();

    $("inside").focus();
    $("text").tabIndex = -1;
    $("text").focus();
    $("text").blur();

    expect(dismissals()).toBe(0);
  });

  it("removes the listeners once the signal aborts", async () => {
    const { dismissals } = mount();

    controller.abort();
    $("inside").focus();
    $("outside").focus();
    await userEvent.click($("page"));

    expect(dismissals()).toBe(0);
  });
});
