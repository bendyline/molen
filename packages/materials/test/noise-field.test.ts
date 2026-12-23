import { describe, expect, it } from 'vitest';
import { bakeMatGraph } from '../src/matgraph';
import type { MatGraphDoc, MatNode } from '../src/matgraph-types';
import { fbm, gradientNoise, valueNoise, worley } from '../src/noise';
import { type FieldCoordinates, fillFbm, fillWorley } from '../src/noise-field';

const COUNT = 400;

/** Scattered points, some negative: `spread` of 1000 leaves lattice points far outnumbering them. */
function scattered(spread: number): FieldCoordinates {
  const x = new Float64Array(COUNT);
  const y = new Float64Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    x[i] = Math.sin(i * 12.9898) * spread;
    y[i] = Math.cos(i * 78.233) * spread;
  }
  return { x, y, step: 1, length: COUNT };
}

describe('noise over a field', () => {
  it.each([1, 1000])('matches the point functions over a spread of %i', (spread) => {
    const at = scattered(spread);
    const out = new Float64Array(COUNT);
    for (const [kind, base] of [
      ['simplex', gradientNoise],
      ['value', valueNoise],
    ] as const) {
      fillFbm(out, at, { kind, octaves: 4, lacunarity: 2.1, gain: 0.6, scale: 7 }, 99);
      for (let i = 0; i < COUNT; i++) {
        const [x, y] = [at.x[i] as number, at.y[i] as number];
        expect(out[i]).toBeCloseTo(fbm(base, x * 7, y * 7, 99, 4, 2.1, 0.6), 12);
      }
    }
    for (const output of ['f1', 'f2', 'f2-f1'] as const) {
      fillWorley(out, at, { scale: 5, jitter: 0.8, output }, 3);
      for (let i = 0; i < COUNT; i++)
        expect(out[i]).toBeCloseTo(
          worley((at.x[i] as number) * 5, (at.y[i] as number) * 5, 3, 0.8, output),
          12,
        );
    }
  });

  it('fills a field from one coordinate', () => {
    const at: FieldCoordinates = {
      x: new Float64Array([0.3]),
      y: new Float64Array([0.7]),
      step: 0,
      length: 5,
    };
    const out = new Float64Array(5);
    fillWorley(out, at, { scale: 5, jitter: 1, output: 'f1' }, 3);
    expect([...out]).toEqual(Array(5).fill(worley(1.5, 3.5, 3, 1, 'f1')));
  });
});

describe('noise in a repeating texture', () => {
  const SIZE = 128;
  /** The largest step between neighbors inside the texture, and across the edge it repeats at. */
  function steps(node: MatNode, more: MatNode[] = []): { inside: number; across: number } {
    const doc: MatGraphDoc = {
      format: 'molen/matgraph@1',
      size: [SIZE, SIZE],
      seed: 11,
      nodes: [...more, node],
      outputs: { baseColor: node.id },
    };
    const data = bakeMatGraph(doc).slots.baseColor?.data as Uint8ClampedArray;
    let inside = 0;
    let across = 0;
    const at = (x: number, y: number): number =>
      data[((y % SIZE) * SIZE + (x % SIZE)) * 4] as number;
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const right = Math.abs(at(x + 1, y) - at(x, y));
        const down = Math.abs(at(x, y + 1) - at(x, y));
        if (x === SIZE - 1) across = Math.max(across, right);
        else inside = Math.max(inside, right);
        if (y === SIZE - 1) across = Math.max(across, down);
        else inside = Math.max(inside, down);
      }
    return { inside, across };
  }
  const noise = (scale: number, input?: string): MatNode => ({
    id: 'n',
    type: 'noise',
    ...(input === undefined ? {} : { input }),
    params: { kind: 'simplex', octaves: 2, lacunarity: 2, gain: 0.5, scale, seedOffset: 0 },
  });
  const twice: MatNode = {
    id: 't',
    type: 'uv-transform',
    params: { scale: 2, offset: [0.3, 0.1], rotateDeg: 90 },
  };

  it('has no seam when a whole number of cells spans a repeat', () => {
    for (const { inside, across } of [
      steps(noise(5)),
      steps(noise(3, 't'), [twice]),
      steps({ id: 'w', type: 'worley', params: { scale: 6, jitter: 0.9, output: 'f1' } }),
    ]) {
      expect(inside).toBeGreaterThan(3);
      expect(across).toBeLessThanOrEqual(inside);
    }
  });

  it('leaves noise that cannot repeat as it is', () => {
    const { inside, across } = steps(noise(5.5));
    expect(across).toBeGreaterThan(inside * 2);
  });
});
