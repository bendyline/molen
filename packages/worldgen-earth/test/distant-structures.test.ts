import { describe, expect, it, vi } from 'vitest';
import { distantStructures } from '../src/client/distant-structures';
import { MAP_OVERRIDE_STRUCTURE_SOURCE } from '../src/kernel/map-override-structures';
import type { StructurePlacement } from '../src/kernel/structure-index';

const place = (id: string, extra: Partial<StructurePlacement> = {}): StructurePlacement => ({
  id,
  title: id,
  asset: `asset.${id}`,
  anchor: [0, 0],
  status: 'preview',
  source: 'https://example.com',
  ...extra,
});
const models = (sizes: Record<string, readonly [number, number, number]>) => ({
  size: vi.fn(async (ref: string) => {
    const size = sizes[ref.replace('asset.', '')];
    if (size === undefined) throw new Error(`No manifest for ${ref}`);
    return size;
  }),
});
const ids = (entries: readonly StructurePlacement[]) => entries.map(({ id }) => id);

describe('landmarks on a distant tile', () => {
  it('keeps the largest by their longest side, in the order given', async () => {
    const source = models({
      arch: [15, 17, 15],
      bridge: [1300, 87, 26],
      kiosk: [4, 5, 4],
      palace: [160, 40, 140],
      tower: [60, 440, 60],
    });
    const all = ['arch', 'bridge', 'kiosk', 'palace', 'tower'].map((id) => place(id));
    expect(ids(await distantStructures(all, source, 3))).toEqual(['bridge', 'palace', 'tower']);
    // A scaled placement counts as it stands: this arch is 170 m tall.
    const scaled = [place('arch', { scale: [1, 10, 1] }), ...all.slice(1)];
    expect(ids(await distantStructures(scaled, source, 3))).toEqual(['arch', 'bridge', 'tower']);
  });

  it("puts a host's models first and category matches last, whatever their size", async () => {
    const source = models({ chapel: [12, 18, 9], tower: [60, 440, 60], turbine: [120, 160, 20] });
    const all = [
      place('host-kiosk', { source: MAP_OVERRIDE_STRUCTURE_SOURCE }),
      place('chapel'),
      place('tower'),
      place('map.wind-turbine.class.1', { asset: 'asset.turbine' }),
      place('map.wind-turbine.class.2', { asset: 'asset.turbine' }),
    ];
    expect(ids(await distantStructures(all, source, 3))).toEqual(['host-kiosk', 'chapel', 'tower']);
    expect(ids(await distantStructures(all, source, 2))).toEqual(['host-kiosk', 'tower']);
  });

  it('asks for no sizes where everything fits, and keeps the given order without them', async () => {
    const source = models({});
    const all = ['a', 'b', 'c'].map((id) => place(id));
    expect(await distantStructures(all, source, 3)).toBe(all);
    expect(source.size).not.toHaveBeenCalled();
    // Unreadable manifests, a source without sizes, and no source at all.
    expect(ids(await distantStructures(all, source, 2))).toEqual(['a', 'b']);
    expect(ids(await distantStructures(all, {}, 2))).toEqual(['a', 'b']);
    expect(ids(await distantStructures(all, undefined, 2))).toEqual(['a', 'b']);
  });
});
