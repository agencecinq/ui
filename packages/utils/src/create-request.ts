import { dispatchBeforeEvent } from './dispatch-before-event.js';

/**
 * Creates the request of a component that runs one action at a time behind a
 * before-event: open, close, replace. Each call dispatches the before-event on
 * `target`, then commits once listeners let it proceed. A call made while a
 * deferred request runs joins it instead of starting another.
 *
 * @param target - Receives the before-events.
 * @returns `request(name, detail, commit)`, which resolves to whether the action happened.
 *
 * @example
 * #request = createRequest(document.documentElement);
 *
 * close(): Promise<boolean> {
 *   return this.#request(EVENTS.MODAL_BEFORE_CLOSE, { modal: id }, () => this.#commit(false));
 * }
 */
export const createRequest = (target: EventTarget) => {
  let pending: Promise<boolean> | null = null;

  return <T extends object>(
    name: string,
    detail: T,
    commit: () => boolean | Promise<boolean>,
  ): Promise<boolean> => {
    if (pending) {
      return pending;
    }

    const result = dispatchBeforeEvent(target, name, detail);

    if (result === false) {
      return Promise.resolve(false);
    }

    const committed =
      result === true ? commit() : result.then((proceed) => proceed && commit());

    if (typeof committed === 'boolean') {
      return Promise.resolve(committed);
    }

    pending = committed.finally(() => {
      pending = null;
    });

    return pending;
  };
};
