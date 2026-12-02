import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequest } from "./create-request.js";
import type { BeforeEventDetail } from "./dispatch-before-event.js";

const NAME = "party:before-rest";

type Detail = BeforeEventDetail<{ inn: string }>;

const listeners: EventListener[] = [];

function listen(listener: (event: CustomEvent<Detail>) => void): void {
  listeners.push(listener as EventListener);
  document.addEventListener(NAME, listener as EventListener);
}

afterEach(() => {
  listeners.splice(0).forEach((listener) => document.removeEventListener(NAME, listener));
});

describe("createRequest", () => {
  it("commits at once when no listener defers", async () => {
    const request = createRequest(document);
    const commit = vi.fn(() => true);

    await expect(request(NAME, { inn: "Yawning Portal" }, commit)).resolves.toBe(true);
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it("passes the detail to the listeners and skips the commit on preventDefault()", async () => {
    const request = createRequest(document);
    const commit = vi.fn(() => true);
    const inns: string[] = [];

    listen((event) => {
      inns.push(event.detail.inn);
      event.preventDefault();
    });

    await expect(request(NAME, { inn: "Yawning Portal" }, commit)).resolves.toBe(false);
    expect(inns).toEqual(["Yawning Portal"]);
    expect(commit).not.toHaveBeenCalled();
  });

  it("commits once the deferred promise fulfills, and not when it rejects", async () => {
    const request = createRequest(document);
    const commit = vi.fn(() => true);
    let outcome: Promise<void> = Promise.resolve();

    listen((event) => event.detail.waitUntil(outcome));

    await expect(request(NAME, { inn: "Yawning Portal" }, commit)).resolves.toBe(true);
    expect(commit).toHaveBeenCalledTimes(1);

    outcome = Promise.reject(new Error("The innkeeper is out"));

    await expect(request(NAME, { inn: "Yawning Portal" }, commit)).resolves.toBe(false);
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it("joins a deferred request rather than starting another", async () => {
    const request = createRequest(document);
    const commit = vi.fn(() => true);
    const dispatched = vi.fn();
    const releases: (() => void)[] = [];
    const release = () => releases.splice(0).forEach((resolve) => resolve());

    listen((event) => {
      dispatched();
      event.detail.waitUntil(new Promise<void>((resolve) => releases.push(resolve)));
    });

    const first = request(NAME, { inn: "Yawning Portal" }, commit);
    const second = request(NAME, { inn: "Blue Alley" }, commit);

    expect(second).toBe(first);
    expect(dispatched).toHaveBeenCalledTimes(1);

    release();

    await expect(first).resolves.toBe(true);
    expect(commit).toHaveBeenCalledTimes(1);

    const third = request(NAME, { inn: "Blue Alley" }, commit);

    expect(dispatched).toHaveBeenCalledTimes(2);

    release();
    await third;
  });

  it("keeps one pending request per created request", async () => {
    const commit = vi.fn(() => true);
    const releases: (() => void)[] = [];

    listen((event) => {
      event.detail.waitUntil(new Promise<void>((resolve) => releases.push(resolve)));
    });

    const first = createRequest(document)(NAME, { inn: "Yawning Portal" }, commit);
    const other = createRequest(document)(NAME, { inn: "Blue Alley" }, commit);

    expect(other).not.toBe(first);

    releases.forEach((resolve) => resolve());

    await expect(Promise.all([first, other])).resolves.toEqual([true, true]);
    expect(commit).toHaveBeenCalledTimes(2);
  });
});
