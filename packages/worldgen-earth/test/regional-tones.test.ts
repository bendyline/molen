/**
 * The colors and places of planted things, as the regional catalog ships them: rules read from
 * aerial photographs (content/ecology/source/{leaf-tones,ground-colors}.mjs) that a palette edit
 * or a new plant can break without anything failing to build.
 */
import { readFile } from 'node:fs/promises';
import { SHARED_MATERIAL_MEANS } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a build script's module, without types
import { roofTint } from '../../../content/ecology/source/roof-tones.mjs';
// @ts-expect-error a build script's module, without types
import { WALL_GRAPHS, wallTint } from '../../../content/ecology/source/wall-tones.mjs';
import { regionalCatalogSchema } from '../src/kernel/regional-content-schema';

const catalog = regionalCatalogSchema.parse(
  JSON.parse(
    await readFile(
      new URL('../../../content/ecology/regional.catalog.json', import.meta.url),
      'utf8',
    ),
  ),
);

/** Linear light and Lab hue and chroma of a hex color. */
function read(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (t * 24389) / 27 / 116 + 16 / 116);
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const fx = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505);
  const fz = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
  const [A, B] = [500 * (fx - f(y)), 200 * (f(y) - fz)];
  return {
    light: y,
    chroma: Math.hypot(A, B),
    hue: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360,
  };
}

const median = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1] as number;

describe('leaf tones', () => {
  it('keep trees about half as bright as the grass beside them', () => {
    const trees = catalog.plants.filter((plant) => plant.family === 'broadleaf');
    const grass = catalog.plants.filter((plant) => plant.family === 'grass');
    const [tree, blade] = [trees, grass].map((of) =>
      median(of.map((plant) => read(plant.foliage).light)),
    ) as [number, number];
    expect(tree / blade).toBeGreaterThan(0.35);
    expect(tree / blade).toBeLessThan(0.65);
    // The palest leaf there is, a silver mallee's, is no pastel.
    expect(Math.max(...trees.map((plant) => read(plant.foliage).light))).toBeLessThan(0.15);
  });

  it('keep green leaves a leaf green rather than teal', () => {
    for (const plant of catalog.plants) {
      if (plant.family !== 'broadleaf' && plant.family !== 'shrub') continue;
      const { hue, chroma } = read(plant.foliage);
      // The sun yellows it by some 4 b* more: 150 here is drawn near 130.
      if (chroma > 12 && hue < 200) expect(hue, plant.id).toBeLessThan(155);
    }
  });
});

describe('open ground', () => {
  const rules = catalog.scatters.flatMap((scatter) =>
    scatter.rules.map((rule) => ({ habitat: scatter.id, rule })),
  );
  const named = (name: string) => rules.filter(({ rule }) => rule.id.endsWith(name));

  it('has brush where the tree cover has some in wet country, and anywhere in dry', () => {
    const of = (name: string) =>
      [...named('open_brush'), ...named('verge_brush')].filter(({ habitat }) =>
        habitat.endsWith(`.${name}`),
      );
    // Orkney's treeless pasture, among others, is planted from the temperate list.
    expect(of('temperate')).toHaveLength(2);
    for (const { rule } of of('temperate'))
      expect(rule.canopy).toMatchObject({ full: 0.1, unknown: 1 });
    for (const name of ['steppe', 'sonoran', 'mediterranean'])
      for (const { rule } of of(name)) expect(rule.canopy, name).toBeUndefined();
  });

  it('leaves moles and quay walls bare of brush and boulders', () => {
    for (const { habitat, rule } of [...named('verge_brush'), ...named('outcrops')])
      expect(rule.avoid?.water, `${habitat} ${rule.id}`).toBeGreaterThanOrEqual(6);
  });
});

describe('wall tones', () => {
  it('draw a wall in the hue its family names, over the measured means of its graph', () => {
    const graphs = WALL_GRAPHS as Record<string, [number, number, number]>;
    for (const [material, mean] of Object.entries(graphs)) {
      expect(SHARED_MATERIAL_MEANS[material], material).toEqual(mean);
      for (const color of ['#c2a07c', '#a86a52', '#dcc9a3']) {
        const tint = (wallTint as (color: string, material: string) => string)(color, material);
        const drawn = [1, 3, 5].map((at, channel) => {
          const value = Number.parseInt(tint.slice(at, at + 2), 16) / 255;
          const light = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          const seen = light * (mean[channel] as number);
          return Math.round(255 * (1.055 * seen ** (1 / 2.4) - 0.055))
            .toString(16)
            .padStart(2, '0');
        });
        const [asked, got] = [read(color), read(`#${drawn.join('')}`)];
        expect(Math.abs(asked.hue - got.hue), `${color} on ${material}`).toBeLessThan(2.5);
        expect(got.light, `${color} on ${material}`).toBeLessThan(asked.light);
      }
    }
  });

  it('leave stone and painted boards as written', () => {
    const tint = wallTint as (color: string, material: string) => string;
    expect(tint('#d8d2c4', 'stone_limestone')).toBe('#d8d2c4');
    expect(tint('#a9c399', 'siding_lap')).toBe('#a9c399');
  });
});

describe('roof tones', () => {
  /** L* of a tint drawn over the coated membrane, whose graph returns 0.785 of it. */
  const deck = (hex: string) => {
    const seen = read(roofTint(hex, 'membrane_coated')).light * 0.785;
    return 116 * Math.cbrt(seen) - 16;
  };

  it('draw a white roof white, and leave a dark one dark', () => {
    // A fifth of the flat roofs of Washington or Tokyo read L* 82 to 97 from the air.
    expect(deck('#f4f6f8')).toBeGreaterThan(84);
    expect(deck('#5c5f62')).toBeLessThan(45);
    // In order between them, so no two grays of a palette change places.
    const grays = ['#4a4c4e', '#707274', '#96989a', '#bcbec0', '#e2e4e6'].map(deck);
    expect(grays).toEqual([...grays].sort((a, b) => a - b));
  });

  it('cool a gray covering by what sunlight warms it, and keep fired clay its own hue', () => {
    const [shingle, laid] = ['#77726a', roofTint('#77726a', 'shingle_asphalt')].map(read) as [
      ReturnType<typeof read>,
      ReturnType<typeof read>,
    ];
    expect(laid.light).toBeGreaterThan(shingle.light * 1.3);
    expect(laid.chroma).toBeLessThan(shingle.chroma);
    const clay = [read('#a5583c'), read(roofTint('#a5583c', 'tile_pantile'))] as const;
    expect(Math.abs(clay[0].hue - clay[1].hue)).toBeLessThan(3);
  });
});

describe('lawns', () => {
  const palettes = [...catalog.scatters, ...catalog.profiles].flatMap((entry) => {
    const colors = entry.surface?.colors;
    // Nobody mows Antarctica.
    if (entry.id.endsWith('.ice')) return [];
    return colors?.golf_course && colors.grass ? [{ id: entry.id, colors }] : [];
  });
  /** a* of a color: below zero is green. */
  const green = (hex: string | undefined) => {
    const { hue, chroma } = read(hex as string);
    return chroma * Math.cos((hue * Math.PI) / 180);
  };

  it('waters golf courses and pitches wherever they lie, deserts included', () => {
    expect(palettes.length).toBeGreaterThan(50);
    for (const { id, colors } of palettes) {
      expect(green(colors.golf_course), id).toBeLessThan(-8);
      expect(green(colors.golf_course), id).toBeLessThanOrEqual(green(colors.grass) + 0.5);
    }
  });

  it('keeps parks green, and greener than the grass of the streets where that is dry', () => {
    for (const { id, colors } of palettes) {
      if (colors.park === undefined || id.endsWith('.aravalli_thorn')) continue;
      expect(green(colors.park), id).toBeLessThan(-2);
      // Where it rains, a park reads as the streets' grass does, or a little browner.
      const streets = green(colors.grass);
      expect(green(colors.park), id).toBeLessThanOrEqual(streets > -1 ? streets - 2 : streets + 5);
    }
  });

  it('gives the worn ground between houses a warm neutral, lighter than the lawns there', () => {
    const yards = palettes.filter(({ colors }) => colors.yard !== undefined);
    expect(yards.length).toBeGreaterThan(20);
    for (const { id, colors } of yards) {
      const yard = read(colors.yard as string);
      expect(yard.chroma, id).toBeLessThan(14);
      expect(yard.light, id).toBeGreaterThan(read(colors.residential as string).light);
    }
  });
});

describe("a northern town's ground", () => {
  it('stands darker than the streets through it, whatever a host paves the world with', () => {
    const towns = [...catalog.scatters, ...catalog.profiles].filter((entry) =>
      ['european_broadleaf', 'atlantic_lowland', 'siberian_boreal'].includes(
        entry.id.split('.').at(-1) as string,
      ),
    );
    const surfaces = towns.flatMap((entry) => ('surface' in entry && entry.surface) || []);
    expect(surfaces.length).toBeGreaterThanOrEqual(3);
    for (const { colors, fixed } of surfaces)
      for (const label of ['urban_ground', 'commercial', 'industrial'] as const) {
        expect(read(colors[label] as string).light).toBeLessThan(0.25);
        expect(fixed).toContain(label);
      }
  });
});
