import { afterEach, describe, expect, it, vi } from 'vitest';
import { webglQueriesSafe, webKitEngine } from '../src/three/webgl-queries';

const agent = (userAgent: string): void => vi.stubGlobal('navigator', { userAgent });

describe('WebGL queries', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('are trusted where there is no browser to ask, and in Chromium and Firefox', () => {
    expect(webglQueriesSafe()).toBe(true);
    agent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    );
    expect(webKitEngine()).toBe(false);
    agent(
      'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36',
    );
    expect(webKitEngine()).toBe(false);
    agent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:140.0) Gecko/20100101 Firefox/140.0');
    expect(webglQueriesSafe()).toBe(true);
  });

  it('are not trusted in WebKit: Safari, an iOS web view, and other browsers on iOS', () => {
    agent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15',
    );
    expect(webglQueriesSafe()).toBe(false);
    agent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
    );
    expect(webglQueriesSafe()).toBe(false);
    agent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',
    );
    expect(webglQueriesSafe()).toBe(false);
  });

  it('are not trusted wherever GestureEvent exists, which only WebKit defines', () => {
    vi.stubGlobal('GestureEvent', class {});
    expect(webKitEngine()).toBe(true);
    expect(webglQueriesSafe()).toBe(false);
  });
});
