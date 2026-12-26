/**
 * Tiny module-level live store so multiple React subscribers share one
 * backend query instead of opening a duplicate realtime channel each.
 */

export type LiveListener<T> = (value: T, loading: boolean) => void;

export function createLiveStore<T>(initial: T) {
  let value = initial;
  let loading = true;
  let started = false;
  let unsub: (() => void) | null = null;
  const listeners = new Set<LiveListener<T>>();

  function emit() {
    for (const listener of listeners) listener(value, loading);
  }

  return {
    get(): { value: T; loading: boolean } {
      return { value, loading };
    },
    prime(next: T) {
      value = next;
      loading = false;
      emit();
    },
    set(next: T, nextLoading = false) {
      value = next;
      loading = nextLoading;
      emit();
    },
    subscribe(listener: LiveListener<T>, start: () => () => void): () => void {
      listeners.add(listener);
      listener(value, loading);
      if (!started) {
        started = true;
        unsub = start();
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          unsub?.();
          unsub = null;
          started = false;
        }
      };
    },
  };
}
