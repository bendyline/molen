import type { ArchStyleDoc, ResolvedStylePack } from '@bendyline/molen-worldgen/kernel';
import { describe, expect, it } from 'vitest';
import { mappedAppearance, mappedColor } from '../src/kernel/mapped-appearance';

const channels = (color: string): number[] =>
  [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
const chroma = (color: string): number =>
  Math.max(...channels(color)) - Math.min(...channels(color));

const style = {
  materials: {
    wall: {
      choices: [
        { ref: 'matgraph:molen.worldgen.material.stucco', weight: 3 },
        { ref: 'matgraph:molen.worldgen.material.brick', weight: 1 },
      ],
    },
    roof: { choices: [{ ref: 'matgraph:molen.worldgen.material.tile_pantile', weight: 1 }] },
  },
  roof: { choices: [{ type: 'flat', weight: 1 }] },
} as unknown as ArchStyleDoc;
const materials = {
  'molen.worldgen.material.slate': {},
  'molen.worldgen.material.stone_limestone': {},
} as unknown as ResolvedStylePack['materials'];

describe('mapped colors', () => {
  it('keeps a muted color as it was read, and makes a named one a pigment of its hue', () => {
    expect(mappedColor('#b8a88c', 'wall')).toBe('#b8a88c');
    for (const name of ['#ff0000', '#ffff00', '#00ff00', '#0000ff', '#ff00ff', '#ffa500']) {
      const roof = mappedColor(name, 'roof');
      const wall = mappedColor(name, 'wall');
      expect(chroma(roof), name).toBeLessThan(120);
      expect(chroma(wall), name).toBeLessThan(120);
      // The same hue: its strongest and weakest channels stay so.
      const [r = 0, g = 0, b = 0] = channels(roof);
      if (name === '#ff0000') expect(r).toBeGreaterThan(Math.max(g, b) + 40);
      if (name === '#0000ff') expect(b).toBeGreaterThan(r + 20);
      // A painted wall is lighter than a roof of the name.
      expect(channels(wall).reduce((x, y) => x + y)).toBeGreaterThan(
        channels(roof).reduce((x, y) => x + y),
      );
    }
  });

  it('is darker for the darker name, and never paper white or black', () => {
    const sum = (color: string) => channels(color).reduce((x, y) => x + y);
    expect(sum(mappedColor('#8b0000', 'roof'))).toBeLessThan(sum(mappedColor('#ff0000', 'roof')));
    expect(Math.max(...channels(mappedColor('#ffffff', 'wall')))).toBeLessThanOrEqual(230);
    expect(Math.max(...channels(mappedColor('#000000', 'roof')))).toBeGreaterThanOrEqual(40);
  });
});

describe('a mapped appearance', () => {
  it('says nothing for a building the map says nothing of', () => {
    expect(mappedAppearance(undefined, style, materials, 'a')).toBeUndefined();
    expect(mappedAppearance({ roofShape: 'onion' }, style, materials, 'a')).toBeUndefined();
  });

  it("draws a mapped material as the building's own style does, where it has it", () => {
    const own = mappedAppearance({ wallMaterial: 'brick' }, style, materials, 'a');
    expect(own?.known?.wall).toEqual({ material: 'matgraph:molen.worldgen.material.brick' });
    // Else as the shared one, in one of its ordinary colors; the same each time for a building.
    const stone = mappedAppearance({ wallMaterial: 'stone' }, style, materials, 'a');
    expect(stone?.known?.wall?.material).toBe('matgraph:molen.worldgen.material.stone_limestone');
    expect(stone?.known?.wall?.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(mappedAppearance({ wallMaterial: 'stone' }, style, materials, 'a')).toEqual(stone);
    // A pack without it takes the color alone.
    expect(
      mappedAppearance({ wallMaterial: 'marble' }, style, materials, 'a')?.known?.wall?.material,
    ).toBeUndefined();
  });

  it('gives slates and tiles a slope, and takes a mapped shape at its word', () => {
    expect(mappedAppearance({ roofMaterial: 'slate' }, style, materials, 'a')?.roofType).toBe(
      'hip',
    );
    expect(
      mappedAppearance({ roofMaterial: 'slate', roofShape: 'gabled' }, style, materials, 'a')
        ?.roofType,
    ).toBe('gable');
    expect(mappedAppearance({ roofShape: 'half-hipped' }, style, materials, 'a')?.roofType).toBe(
      'half-hip',
    );
    expect(mappedAppearance({ roofMaterial: 'metal' }, style, materials, 'a')?.roofType).toBe(
      undefined,
    );
  });
});
