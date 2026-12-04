/**
 * Keeping a long export alive in a browser: noticing when the page goes to the background (a phone
 * suspends it, and iOS drops its hardware encoder), waiting until it is visible again, and holding
 * the screen awake meanwhile.
 *
 * Copied from `@bendyline/squisq-video-react` 2.5.41 `src/hooks/useVideoExport.ts`
 * (`watchBackgroundInterruptions`, `holdScreenWakeLock`; MIT, Bendyline).
 */

/** Whether the page has been in the background during an export. */
export interface BackgroundInterruptionMonitor {
  /** Whether the page is hidden right now. */
  readonly hidden: boolean;
  /** Whether the page went to the background since the last {@link takeInterruption}. */
  readonly interrupted: boolean;
  /** Report, and clear, whether the page went to the background since the last call. */
  takeInterruption(): boolean;
  /** Resolve once the page is visible: at once when it already is, or on abort. */
  waitUntilVisible(signal?: AbortSignal): Promise<void>;
  dispose(): void;
}

/**
 * Track the page leaving the foreground during an export. Hidden visibility is the standard
 * signal; the Page Lifecycle `freeze` event and a web view's `pause` event also count, for views
 * that report a suspension without changing visibility.
 */
export function watchBackgroundInterruptions(doc: Document): BackgroundInterruptionMonitor {
  let interrupted = doc.visibilityState !== 'visible';
  const waiters = new Set<() => void>();
  const markInterrupted = (): void => {
    interrupted = true;
  };
  const handleVisibilityChange = (): void => {
    if (doc.visibilityState !== 'visible') {
      interrupted = true;
      return;
    }
    for (const wake of [...waiters]) wake();
  };
  doc.addEventListener('visibilitychange', handleVisibilityChange);
  doc.addEventListener('freeze', markInterrupted);
  doc.addEventListener('pause', markInterrupted);
  return {
    get hidden() {
      return doc.visibilityState !== 'visible';
    },
    get interrupted() {
      return interrupted;
    },
    takeInterruption() {
      const result = interrupted;
      interrupted = false;
      return result;
    },
    waitUntilVisible(signal?: AbortSignal) {
      if (doc.visibilityState === 'visible' || signal?.aborted) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const wake = (): void => {
          waiters.delete(wake);
          signal?.removeEventListener('abort', wake);
          resolve();
        };
        waiters.add(wake);
        signal?.addEventListener('abort', wake);
      });
    },
    dispose() {
      doc.removeEventListener('visibilitychange', handleVisibilityChange);
      doc.removeEventListener('freeze', markInterrupted);
      doc.removeEventListener('pause', markInterrupted);
      for (const wake of [...waiters]) wake();
    },
  };
}

/**
 * Keep the screen on while an export runs, so auto-lock does not send the app to the background
 * partway through. Best effort: the lock is asked for again each time the page is visible (the
 * platform drops it when hidden), and a browser without the Screen Wake Lock API exports anyway.
 * Returns the release function.
 */
export function holdScreenWakeLock(doc: Document): () => void {
  const wakeLock =
    typeof navigator === 'undefined'
      ? undefined
      : (navigator as Partial<Pick<Navigator, 'wakeLock'>>).wakeLock;
  if (!wakeLock) return () => {};
  let released = false;
  let requesting = false;
  let sentinel: WakeLockSentinel | null = null;
  const request = (): void => {
    if (released || requesting || sentinel || doc.visibilityState !== 'visible') return;
    requesting = true;
    wakeLock.request('screen').then(
      (lock) => {
        requesting = false;
        if (released) {
          void lock.release().catch(() => {});
          return;
        }
        sentinel = lock;
        lock.addEventListener('release', () => {
          if (sentinel === lock) sentinel = null;
        });
      },
      () => {
        // Denied or unsupported here; exporting does not depend on it.
        requesting = false;
      },
    );
  };
  doc.addEventListener('visibilitychange', request);
  request();
  return () => {
    if (released) return;
    released = true;
    doc.removeEventListener('visibilitychange', request);
    const lock = sentinel;
    sentinel = null;
    if (lock) void lock.release().catch(() => {});
  };
}
