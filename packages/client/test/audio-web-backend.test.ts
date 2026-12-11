import { describe, expect, it, vi } from 'vitest';
import { WebAudioBackend } from '../src/audio/web-audio-backend';

function fixture(maxDecodedBytes: number) {
  const parameter = () => ({
    value: 0,
    setValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    linearRampToValueAtTime() {},
    cancelScheduledValues() {},
  });
  const sources: { onended?: () => void }[] = [];
  const filters: {
    frequency: ReturnType<typeof parameter>;
    disconnect: ReturnType<typeof vi.fn>;
  }[] = [];
  const oscillators: {
    frequency: ReturnType<typeof parameter>;
    stop: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }[] = [];
  const context = {
    state: 'running',
    currentTime: 0,
    destination: {},
    close: async () => {},
    createGain: () => ({ gain: parameter(), connect() {}, disconnect() {} }),
    createBiquadFilter: () => {
      const filter = { frequency: parameter(), Q: parameter(), connect() {}, disconnect: vi.fn() };
      filters.push(filter);
      return filter;
    },
    createOscillator: () => {
      const oscillator = {
        frequency: parameter(),
        connect() {},
        start() {},
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
      oscillators.push(oscillator);
      return oscillator;
    },
    createDynamicsCompressor: () => ({
      threshold: parameter(),
      knee: parameter(),
      ratio: parameter(),
      attack: parameter(),
      release: parameter(),
      connect() {},
      disconnect() {},
    }),
    decodeAudioData: async () => ({ length: 1000, numberOfChannels: 1 }),
    createBufferSource: () => {
      const source = {
        onended: undefined as (() => void) | undefined,
        playbackRate: parameter(),
        connect() {},
        disconnect() {},
        start() {},
        stop() {},
      };
      sources.push(source);
      return source;
    },
  } as unknown as AudioContext;
  const load = vi.fn(async (_ref: string) => new ArrayBuffer(4));
  const backend = new WebAudioBackend({ context, provider: { load }, maxDecodedBytes });
  return { backend, load, sources, filters, oscillators };
}

describe('Web Audio decoded clip budget', () => {
  it('modulates the rotor at audio rate and releases its oscillator after the voice ends', async () => {
    const { backend, filters, oscillators, sources } = fixture(8000);
    backend.apply([
      {
        op: 'start',
        voice: 'rotor',
        sound: 'rotor',
        ref: 'rotor.mp3',
        loop: true,
        bus: 'sfx',
        gain: 0.6,
        pitch: 1,
        tone: { lowpassHz: 2000, pulseHz: 8, pulseDepth: 0.2 },
      },
    ]);
    // Changes during decode must reach the eventual source as well.
    backend.apply([
      { op: 'set', voice: 'rotor', tone: { lowpassHz: 5000, pulseHz: 8, pulseDepth: 0.5 } },
    ]);
    await backend.preload(['rotor.mp3']);
    expect(filters).toHaveLength(1);
    expect(oscillators).toHaveLength(1);
    expect(filters[0]?.frequency.setTargetAtTime).toHaveBeenLastCalledWith(
      5000,
      0,
      expect.any(Number),
    );
    expect(oscillators[0]?.frequency.setTargetAtTime).toHaveBeenLastCalledWith(
      8,
      0,
      expect.any(Number),
    );
    backend.apply([{ op: 'stop', voice: 'rotor', fadeS: 0.1 }]);
    sources[0]?.onended?.();
    expect(oscillators[0]?.stop).toHaveBeenCalledOnce();
    expect(filters[0]?.disconnect).toHaveBeenCalledOnce();
    expect(backend.stats().voices).toBe(0);
    backend.dispose();
  });
  it('evicts the least recently used inactive audio as the listener travels', async () => {
    const { backend, load } = fixture(8000); // two 4000-byte PCM buffers
    await backend.preload(['forest']);
    await backend.preload(['beach']);
    await backend.preload(['forest']);
    await backend.preload(['rain']);
    await backend.preload(['forest']);
    expect(load.mock.calls.map(([ref]) => ref)).toEqual(['forest', 'beach', 'rain']);
    await backend.preload(['beach']);
    expect(load.mock.calls.map(([ref]) => ref)).toEqual(['forest', 'beach', 'rain', 'beach']);
    backend.dispose();
  });

  it('keeps playing and fading clips pinned even when they exceed the cache budget', async () => {
    const { backend, load, sources } = fixture(0);
    backend.apply([
      {
        op: 'start',
        voice: 'coast',
        sound: 'coast',
        ref: 'coast.mp3',
        loop: true,
        gain: 0.3,
        pitch: 1,
        bus: 'ambience',
      },
    ]);
    await backend.preload(['coast.mp3']);
    backend.apply([{ op: 'stop', voice: 'coast', fadeS: 5 }]);
    await backend.preload(['coast.mp3']);
    expect(load).toHaveBeenCalledTimes(1);
    sources[0]?.onended?.();
    await backend.preload(['coast.mp3']);
    expect(load).toHaveBeenCalledTimes(2);
    backend.dispose();
  });
});

/**
 * Positions as Web Audio holds them: 32-bit floats (Math.fround). Automation is taken to arrive
 * at once, so `value` is where each parameter settles.
 */
function spatialFixture() {
  const param = (initial = 0) => {
    const p = {
      value: Math.fround(initial),
      setTargetAtTime: (v: number) => {
        p.value = Math.fround(v);
      },
      setValueAtTime: (v: number) => {
        p.value = Math.fround(v);
      },
      linearRampToValueAtTime() {},
      cancelScheduledValues() {},
    };
    return p;
  };
  const node = () => ({ connect() {}, disconnect() {} });
  const listener = {
    positionX: param(),
    positionY: param(),
    positionZ: param(),
    forwardX: param(),
    forwardY: param(),
    forwardZ: param(-1),
    upX: param(),
    upY: param(1),
    upZ: param(),
  };
  const panners: {
    positionX: { value: number };
    positionY: { value: number };
    positionZ: { value: number };
  }[] = [];
  vi.stubGlobal(
    'PannerNode',
    class {
      positionX;
      positionY;
      positionZ;
      connect() {}
      disconnect() {}
      constructor(
        _ctx: unknown,
        opts: { positionX: number; positionY: number; positionZ: number },
      ) {
        this.positionX = param(opts.positionX);
        this.positionY = param(opts.positionY);
        this.positionZ = param(opts.positionZ);
        panners.push(this);
      }
    },
  );
  const context = {
    state: 'running',
    currentTime: 0,
    destination: {},
    listener,
    close: async () => {},
    createGain: () => ({ gain: param(), ...node() }),
    createDynamicsCompressor: () => ({
      threshold: param(),
      knee: param(),
      ratio: param(),
      attack: param(),
      release: param(),
      ...node(),
    }),
    decodeAudioData: async () => ({ length: 1000, numberOfChannels: 1 }),
  } as unknown as AudioContext;
  const backend = new WebAudioBackend({
    context,
    provider: { load: async () => new ArrayBuffer(4) },
  });
  /** Where the panner sits from the listener, as Web Audio computes it. */
  const heard = (i = 0): [number, number, number] => {
    const p = panners[i];
    if (!p) throw new Error(`no panner ${i}`);
    return [
      p.positionX.value - listener.positionX.value,
      p.positionY.value - listener.positionY.value,
      p.positionZ.value - listener.positionZ.value,
    ];
  };
  const local = () => [
    listener.positionX.value,
    listener.positionY.value,
    listener.positionZ.value,
  ];
  return { backend, heard, local };
}

const at = (p: readonly number[], d: readonly number[]): [number, number, number] => [
  (p[0] ?? 0) + (d[0] ?? 0),
  (p[1] ?? 0) + (d[1] ?? 0),
  (p[2] ?? 0) + (d[2] ?? 0),
];
const listenerOp = (position: [number, number, number]) =>
  ({ op: 'listener', position, forward: [0, 0, -1], up: [0, 1, 0] }) as const;

describe('Web Audio positions far from the world origin', () => {
  // A runway near Seattle in the explorer's Web Mercator world: |x| > 2^23, where a 32-bit float
  // holds only whole metres, and |z| > 2^22, only half metres.
  const runway: [number, number, number] = [-13_614_000.37, 152.4, -6_040_000.81];
  // A cabin's engine layer from the pilot's eye: below, to the right and a little behind.
  const engine: [number, number, number] = [-0.31, -1.82, 0.45];

  it('keeps an engine a metre from the ears where it is, rolling down the runway', () => {
    const { backend, heard } = spatialFixture();
    backend.apply([
      listenerOp(runway),
      {
        op: 'start',
        voice: 'cabin',
        sound: 'cabin',
        ref: 'cabin.mp3',
        loop: true,
        bus: 'sfx',
        gain: 1,
        pitch: 1,
        spatial: {
          refDistance: 2,
          maxDistance: 40,
          rolloff: 1,
          model: 'inverse',
          position: at(runway, engine),
        },
      },
    ]);
    let rawWorst = 0;
    // 65 knots at 60 frames a second: 0.56 m a frame, heading north-west.
    for (let frame = 0; frame <= 120; frame++) {
      const eye = at(runway, [-0.4 * frame, 0, -0.39 * frame]);
      const source = at(eye, engine);
      backend.apply([listenerOp(eye), { op: 'set', voice: 'cabin', position: source }]);
      const h = heard();
      for (let i = 0; i < 3; i++) {
        expect(h[i]).toBeCloseTo(engine[i] ?? 0, 3);
        // World coordinates sent as they are: the side the engine is on comes and goes.
        const raw = Math.fround(source[i] ?? 0) - Math.fround(eye[i] ?? 0);
        rawWorst = Math.max(rawWorst, Math.abs(raw - (engine[i] ?? 0)));
      }
    }
    expect(rawWorst).toBeGreaterThan(0.3);
    backend.dispose();
    vi.unstubAllGlobals();
  });

  it('moves the origin with a long flight without moving what is heard', () => {
    const { backend, heard, local } = spatialFixture();
    // A beacon that stays put while the listener flies past it.
    const beacon = at(runway, [900, 0, 0]);
    backend.apply([
      listenerOp(runway),
      {
        op: 'start',
        voice: 'beacon',
        sound: 'beacon',
        ref: 'beacon.mp3',
        loop: true,
        bus: 'sfx',
        gain: 1,
        pitch: 1,
        spatial: {
          refDistance: 1,
          maxDistance: 2000,
          rolloff: 1,
          model: 'inverse',
          position: beacon,
        },
      },
    ]);
    for (const along of [400, 1100, 2500, 6000]) {
      const eye = at(runway, [along, 0, 0]);
      backend.apply([listenerOp(eye)]);
      expect(heard()[0]).toBeCloseTo(900 - along, 3);
      // Web Audio's numbers stay small, so they stay precise.
      expect(Math.max(...local().map(Math.abs))).toBeLessThanOrEqual(1000);
    }
    backend.dispose();
    vi.unstubAllGlobals();
  });
});
