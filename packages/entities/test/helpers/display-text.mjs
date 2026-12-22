import { vi } from 'vitest';

/**
 * Gives the live cockpit displays a canvas to paint on, which Node has not, and returns the list of
 * every text they write on it. Undo with `vi.unstubAllGlobals()`.
 */
export function recordDisplayText() {
  const written = [];
  const gradient = { addColorStop: () => undefined };
  const context = () =>
    new Proxy(
      {},
      {
        get(target, name) {
          if (name in target) return target[name];
          if (name === 'measureText') return (text) => ({ width: text.length * 6 });
          if (name === 'fillText') return (text) => void written.push(text);
          if (typeof name === 'string' && name.startsWith('create')) return () => gradient;
          return () => undefined;
        },
      },
    );
  vi.stubGlobal(
    'OffscreenCanvas',
    class {
      constructor(width, height) {
        Object.assign(this, { width, height });
      }
      getContext = () => context();
    },
  );
  return written;
}
