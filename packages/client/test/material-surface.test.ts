import type { MaterialBaker, MatGraphDoc, SurfaceBake } from '@bendyline/molen-materials';
import { describe, expect, it, vi } from 'vitest';
import { MaterialResolver } from '../src/three/materials';

const graph = (extra: Partial<MatGraphDoc> = {}): MatGraphDoc =>
  ({
    format: 'molen/matgraph@1',
    size: [16, 16],
    seed: 3,
    nodes: [{ id: 'c', type: 'const', params: { value: [0.5, 0.25, 0.125, 1] } }],
    outputs: { baseColor: 'c' },
    ...extra,
  }) as MatGraphDoc;

const provider = (docs: Record<string, unknown>) => ({
  load: vi.fn(async () => new ArrayBuffer(0)),
  loadText: vi.fn(async (ref: string) => JSON.stringify(docs[ref])),
});

describe('baking a surface for a texture array', () => {
  it('bakes a ref or a graph, in the workers where there are some', async () => {
    const assets = provider({ brick: graph() });
    const here = new MaterialResolver(assets);
    const surface = (await here.bakeSurface('matgraph:brick', 32)) as SurfaceBake;
    expect(surface.size).toBe(32);
    expect(await here.bakeSurface(graph(), 32)).toEqual(surface);

    const baker = {
      bakeMatGraph: vi.fn(),
      bakePixelGrid: vi.fn(),
      bakeSurface: vi.fn(async () => surface),
    };
    const workers = new MaterialResolver(assets, baker as unknown as MaterialBaker);
    expect(await workers.bakeSurface('matgraph:brick', 32)).toBe(surface);
    expect(baker.bakeSurface).toHaveBeenCalledExactlyOnceWith(expect.anything(), 32);
  });

  it('declines what a layer cannot hold, and rejects a graph that is not one', async () => {
    const resolver = new MaterialResolver(
      provider({ screen: graph({ alphaTest: 0.5 }), broken: { format: 'molen/matgraph@1' } }),
    );
    expect(await resolver.bakeSurface('matgraph:screen', 32)).toBeUndefined();
    expect(await resolver.bakeSurface('pixelgrid:sign', 32)).toBeUndefined();
    await expect(resolver.bakeSurface('matgraph:broken', 32)).rejects.toThrow();
  });
});
