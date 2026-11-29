/**
 * Promises a frame loop settles: a host awaits something the view reaches on some later frame
 * (the walker standing on streamed ground), and the loop offers the current value every frame.
 * Each wait also has a wall-clock deadline and an abort signal, so it settles even when no frame
 * ever comes (a hidden tab, a paused view, a headless browser that draws only when asked).
 *
 * Used by the Earth view for `walker.whenPlaced`; the staging player keeps its own deadlines.
 */

interface Waiter<T> {
  resolve(value: T): void;
  reject(error: unknown): void;
}

/** Waits a frame loop settles with a value, by abort, by deadline or by disposal. */
export class FrameWaiters<T> {
  private readonly waiters = new Set<Waiter<T>>();
  private disposed = false;

  constructor(
    /** Names the wait in its errors, e.g. `whenPlaced`. */
    private readonly label: string,
    /** Default deadline in ms; a non-finite one waits until settled, aborted or disposed. */
    private readonly timeoutMs: number,
  ) {}

  /** Whether anyone is waiting (the loop can skip computing the value otherwise). */
  get waiting(): boolean {
    return this.waiters.size > 0;
  }

  /** A promise the next `settle` with a value resolves; rejects on abort, deadline or disposal. */
  wait(options: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<T> {
    if (this.disposed) return Promise.reject(new Error(`${this.label}: the view is disposed`));
    const { signal } = options;
    if (signal?.aborted) return Promise.reject(abortError(this.label));
    const timeoutMs = options.timeoutMs ?? this.timeoutMs;
    return new Promise<T>((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const onAbort = (): void => waiter.reject(abortError(this.label));
      const cleanup = (): void => {
        this.waiters.delete(waiter);
        if (timer !== undefined) clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
      };
      const waiter: Waiter<T> = {
        resolve: (value) => {
          cleanup();
          resolve(value);
        },
        reject: (error) => {
          cleanup();
          reject(error);
        },
      };
      if (Number.isFinite(timeoutMs))
        timer = setTimeout(
          () => waiter.reject(timeoutError(this.label, timeoutMs)),
          Math.max(0, timeoutMs),
        );
      signal?.addEventListener('abort', onAbort, { once: true });
      this.waiters.add(waiter);
    });
  }

  /** Resolve every wait with `value` (nothing happens for undefined). */
  settle(value: T | undefined): void {
    if (value === undefined) return;
    for (const waiter of [...this.waiters]) waiter.resolve(value);
  }

  /** Reject every wait and refuse new ones. */
  dispose(): void {
    this.disposed = true;
    for (const waiter of [...this.waiters])
      waiter.reject(new Error(`${this.label}: the view was disposed`));
  }
}

function abortError(label: string): Error {
  return typeof DOMException === 'function'
    ? new DOMException(`${label} aborted`, 'AbortError')
    : Object.assign(new Error(`${label} aborted`), { name: 'AbortError' });
}

function timeoutError(label: string, ms: number): Error {
  return typeof DOMException === 'function'
    ? new DOMException(`${label} timed out after ${ms} ms`, 'TimeoutError')
    : Object.assign(new Error(`${label} timed out after ${ms} ms`), { name: 'TimeoutError' });
}
