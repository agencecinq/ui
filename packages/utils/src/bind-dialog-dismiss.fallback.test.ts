import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { bindDialogDismiss } from "./bind-dialog-dismiss.js";

/**
 * Own file: every test browser supports `closedby`, unlike Safari before 27.3.
 * Hiding it makes the fallback bind, as in that Safari. The native light
 * dismiss still runs, so these tests also check the fallback adds no second
 * dismiss.
 */
beforeAll(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, "closedBy");
});

let controller = new AbortController();

function open(): HTMLDialogElement {
  document.body.innerHTML = `
    <dialog id="a" closedby="any" style="padding: 40px">
      <button type="button">Inside</button>
    </dialog>
  `;

  const $dialog = document.querySelector<HTMLDialogElement>("#a")!;

  $dialog.showModal();

  return $dialog;
}

afterEach(() => {
  controller.abort();
  controller = new AbortController();
  document.body.innerHTML = "";
});

describe("bindDialogDismiss without closedby", () => {
  it("dismisses once on a backdrop click", async () => {
    const $dialog = open();
    const dismiss = vi.fn(() => $dialog.close());

    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });

    await userEvent.click(document.documentElement, { position: { x: 5, y: 5 }, force: true });

    expect(dismiss).toHaveBeenCalledTimes(1);
    expect($dialog.open).toBe(false);
  });

  it("dismisses on a click outside the dialog box on its own", () => {
    const $dialog = open();
    const dismiss = vi.fn();

    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });

    // Synthetic: the native light dismiss ignores it, only the fallback runs.
    $dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 5, clientY: 5 }));

    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it("does not dismiss on a click on the dialog padding", async () => {
    const $dialog = open();
    const dismiss = vi.fn();

    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });

    await userEvent.click($dialog, { position: { x: 5, y: 5 } });

    expect(dismiss).not.toHaveBeenCalled();
    expect($dialog.open).toBe(true);
  });

  it("does not dismiss without closedby=any", () => {
    const $dialog = open();
    const dismiss = vi.fn();

    $dialog.setAttribute("closedby", "closerequest");
    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });

    $dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 5, clientY: 5 }));

    expect(dismiss).not.toHaveBeenCalled();
  });

  it("stops the fallback once the signal aborts", () => {
    const $dialog = open();
    const dismiss = vi.fn();

    bindDialogDismiss($dialog, { signal: controller.signal, dismiss });
    controller.abort();

    $dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 5, clientY: 5 }));

    expect(dismiss).not.toHaveBeenCalled();
  });
});
