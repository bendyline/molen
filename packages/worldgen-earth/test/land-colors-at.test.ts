import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { createWorldgenSemanticRenderers } from '../src/client/renderers';
import type { EcologyAtlasDoc } from '../src/kernel/ecology-atlas';
import { projectWgs84 } from '../src/kernel/projection';
import type { RegionalCatalogDoc } from '../src/kernel/regional-content';
import { createRegionalEnvironment } from '../src/kernel/regional-environment';
import { loadDefaultPack } from './helpers/pack';

const json = async (path: string): Promise<unknown> =>
  JSON.parse(await readFile(new URL(`../../../content/ecology/${path}`, import.meta.url), 'utf8'));
const environment = createRegionalEnvironment(
  {
    atlas: (await json('ecoregions.json')) as EcologyAtlasDoc,
    catalogs: [(await json('regional.catalog.json')) as RegionalCatalogDoc],
  },
  1,
);
const pack = await loadDefaultPack();

describe("a region's land colors at a point", () => {
  it("are its own with the host's palette over them, except what the region fixes", () => {
    const renderers = createWorldgenSemanticRenderers(pack, {
      environment,
      landcover: { landcoverColors: { grassland: '#00ff00', park: '#ff0000' } },
    });
    const [x, z] = projectWgs84(-2.2, 56.95);
    const surface = environment.scatterAt(x, z)?.surface;
    const colors = renderers.landColorsAt(x, z);
    expect(colors?.park).toBe('#ff0000');
    // Measured grassland is the region's to keep, and so its river banks are.
    expect(surface?.fixed).toContain('grassland');
    expect(colors?.grassland).toBe(surface?.colors.grassland);
    // Beaches are measured by region: Scotland's shingle is not the Outer Banks' sand.
    const [cx, cz] = projectWgs84(-75.53, 35.25);
    expect(colors?.beach).not.toBe(renderers.landColorsAt(cx, cz)?.beach);
    renderers.dispose();
  });

  it('are undefined without regional ecology, and at sea', () => {
    const bare = createWorldgenSemanticRenderers(pack);
    expect(bare.landColorsAt(0, 0)).toBeUndefined();
    bare.dispose();
    const renderers = createWorldgenSemanticRenderers(pack, { environment });
    const [x, z] = projectWgs84(-35, 40);
    expect(renderers.landColorsAt(x, z)).toBeUndefined();
    renderers.dispose();
  });
});
