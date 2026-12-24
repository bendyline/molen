/**
 * What a map says a building looks like, in the generator's terms: its roof's form, what its walls
 * and roof are made of, and their colors (`TerrainBuildingFeature.appearance`: OpenStreetMap's
 * `roof:*` and `building:*` keys, Overture's roof and facade fields). Up to a fifth of a well mapped
 * city's buildings say something, and more of the ones a visitor looks at do.
 *
 * A mapped fact comes before the region's guess, but only where it can be drawn as what it means.
 * Colors are mostly names (`red`, `yellow`), which a source writes out as pure screen colors no
 * wall was ever painted: those become the pigment of that hue. A material the
 * building's own style also uses is drawn as that style builds it, so a mapped stone house in
 * Edinburgh is Edinburgh's stone.
 */
import type { TerrainBuildingAppearance } from '@bendyline/molen-terrain/kernel';
import {
  type ArchMaterialSpec,
  type ArchRoofType,
  type ArchStyleDoc,
  type BuildingAppearance,
  hashString,
  type KnownSurface,
  parseColor,
  type ResolvedStylePack,
  unit01,
} from '@bendyline/molen-worldgen/kernel';

/** Source roof shapes a generated roof can take. Domes, onions, waves and `saltbox` keep the style's. */
const ROOF_SHAPES: Readonly<Record<string, ArchRoofType>> = {
  flat: 'flat',
  gabled: 'gable',
  gable: 'gable',
  hipped: 'hip',
  hip: 'hip',
  half_hipped: 'half-hip',
  'half-hipped': 'half-hip',
  pyramidal: 'pyramid',
  skillion: 'shed',
  mansard: 'mansard',
  gambrel: 'gambrel',
};

interface Kind {
  /** Material graphs of a style that already are this. */
  own: RegExp;
  /** What to build it of where the style has none, meters to a repeat, and its colors. */
  graph: string;
  uvScale: [number, number];
  colors: readonly string[];
  /** Laid on slopes only: a roof of it is pitched whatever its style builds. */
  pitched?: true;
}

const BRICK: Kind = {
  own: /\.brick/,
  graph: 'brick',
  uvScale: [1.92, 0.9],
  colors: ['#83594d', '#744e43', '#906657', '#a4866e', '#684941'],
};
const STONE: Kind = {
  own: /\.(stone|masonry)/,
  graph: 'stone_limestone',
  uvScale: [2.4, 1.6],
  colors: ['#a99c84', '#9a8f7c', '#b3a78f', '#8f877a'],
};
const PLASTER: Kind = {
  own: /\.(stucco|plaster)/,
  graph: 'stucco',
  uvScale: [3, 2.5],
  colors: ['#cfc4ad', '#c4b8a0', '#d2ccbf', '#c9b48f'],
};
const CONCRETE: Kind = {
  own: /\.concrete/,
  graph: 'concrete_panel',
  uvScale: [3, 2.5],
  colors: ['#a8a59b', '#9a978e', '#b3b0a6'],
};
const SEAM = (colors: readonly string[]): Kind => ({
  own: /\.metal_(standing_seam|corrugated)/,
  graph: 'metal_standing_seam',
  uvScale: [2.5, 3],
  colors,
});
const TILES: Kind = {
  own: /\.tile_/,
  graph: 'tile_pantile',
  uvScale: [2.4, 2],
  colors: ['#aa775c', '#a26c53', '#b08368', '#93644f'],
  pitched: true,
};

/** Walls by the source's word. Glass is a facade, not a wall's covering: the style keeps it. */
const WALLS: Readonly<Record<string, Kind>> = {
  brick: BRICK,
  bricks: BRICK,
  stone: STONE,
  sandstone: { ...STONE, graph: 'stone_sandstone', uvScale: [1.8, 1.5] },
  limestone: STONE,
  marble: { ...STONE, graph: 'stone_marble', colors: ['#d6d3cb', '#cbc7bd'] },
  granite: { ...STONE, graph: 'stone_granite', colors: ['#96938e', '#a39f98'] },
  plaster: PLASTER,
  stucco: PLASTER,
  render: PLASTER,
  concrete: CONCRETE,
  cement_block: CONCRETE,
};

const ROOFS: Readonly<Record<string, Kind>> = {
  roof_tiles: TILES,
  tile: TILES,
  tiles: TILES,
  slate: {
    own: /\.slate/,
    graph: 'slate',
    uvScale: [1.5, 1.6],
    colors: ['#565d64', '#4d5359', '#62676b'],
    pitched: true,
  },
  thatch: {
    own: /\.thatch/,
    graph: 'thatch',
    uvScale: [1.6, 1.2],
    colors: ['#8d7a58', '#7c6c50'],
    pitched: true,
  },
  // Copper is green within a lifetime of being laid.
  copper: { ...SEAM(['#7ba491', '#86ab98', '#6f9a89']), own: /\.metal_copper/ },
  metal: SEAM(['#8d9499', '#7f868b', '#9ba0a2']),
  metal_sheet: SEAM(['#8d9499', '#7f868b', '#9ba0a2']),
  zinc: SEAM(['#868d92', '#7a8186']),
  tin: SEAM(['#8d9499', '#9ba0a2']),
  tar_paper: {
    own: /\.membrane/,
    graph: 'membrane',
    uvScale: [6, 6],
    colors: ['#6e6c68', '#5f5d5a', '#7b7974'],
  },
};

const pick = <T>(list: readonly T[], seed: string): T =>
  list[Math.min(list.length - 1, Math.floor(unit01(hashString(seed), 0) * list.length))] as T;

/**
 * What a named color is on a building, by its hue in degrees: a "red" roof is fired clay or oxide
 * paint and a "yellow" wall is ochre wash. Walls are painted lighter than roofs weather. Clay is
 * duller than its name: the regional families' tile and brick, which these follow, were held to
 * Sentinel-2's reading of tiled towns (content/ecology/source/roof-tones.mjs).
 */
const PIGMENTS: readonly (readonly [hue: number, roof: string, wall: string])[] = [
  [0, '#8b554a', '#9f6659'],
  [30, '#a47054', '#bd936d'],
  [55, '#b9a06f', '#d4c391'],
  [120, '#5f7c60', '#93ac8d'],
  [180, '#6f9294', '#9db9b8'],
  [235, '#4f6584', '#839cbd'],
  [300, '#7a5863', '#c59aa6'],
  [360, '#8b554a', '#9f6659'],
];
/** Difference between a color's channels, of 1, that real walls reach, and where only a name does. */
const PIGMENT_FROM = 0.34;
const PIGMENT_FULL = 0.58;
/** Paint's lightest and soot's darkest, of 1 (sRGB). */
const LIGHTEST = 0.9;
const DARKEST = 0.16;

const hueOf = ([r, g, b]: readonly number[], most: number, chroma: number): number => {
  const [red, green, blue] = [r as number, g as number, b as number];
  const sixth =
    most === red
      ? (green - blue) / chroma
      : most === green
        ? 2 + (blue - red) / chroma
        : 4 + (red - green) / chroma;
  return (sixth * 60 + 360) % 360;
};

/**
 * A mapped color as a building shows it. A muted one is somebody's reading of the wall and stands;
 * a vivid one is the name of a color, and becomes the pigment of its hue. No surface is brighter
 * than fresh paint or darker than soot.
 */
export function mappedColor(color: string, part: 'wall' | 'roof'): string {
  const rgb = parseColor(color);
  const most = Math.max(...rgb);
  const chroma = most - Math.min(...rgb);
  const named = Math.min(1, Math.max(0, (chroma - PIGMENT_FROM) / (PIGMENT_FULL - PIGMENT_FROM)));
  let shown: readonly number[] = rgb;
  if (named > 0) {
    const hue = hueOf(rgb, most, chroma);
    const after = PIGMENTS.findIndex(([at]) => at > hue);
    const [low, high] = [PIGMENTS[after - 1], PIGMENTS[after]] as [
      (typeof PIGMENTS)[number],
      (typeof PIGMENTS)[number],
    ];
    const t = (hue - low[0]) / (high[0] - low[0]);
    const at = part === 'roof' ? 1 : 2;
    const [from, to] = [parseColor(low[at]), parseColor(high[at])];
    // `darkred` is a darker clay than `red`.
    const bright = 0.7 + 0.3 * most;
    shown = rgb.map((channel, i) => {
      const pigment = ((from[i] as number) * (1 - t) + (to[i] as number) * t) * bright;
      return channel * (1 - named) + pigment * named;
    });
  }
  // Into the range by one shift, so the hue holds at both ends.
  const over = Math.max(0, Math.max(...shown) - LIGHTEST);
  const under = Math.max(0, DARKEST - Math.max(...shown));
  return `#${shown
    .map((channel) =>
      Math.round(Math.max(0, Math.min(1, channel - over + under)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

function surface(
  kind: Kind | undefined,
  color: string | undefined,
  spec: ArchMaterialSpec | undefined,
  materials: ResolvedStylePack['materials'],
  seed: string,
  part: 'wall' | 'roof',
): KnownSurface | undefined {
  const shown = color !== undefined ? { color: mappedColor(color, part) } : undefined;
  if (kind === undefined) return shown;
  const own = spec?.choices.filter(({ ref, weight }) => weight > 0 && kind.own.test(ref)) ?? [];
  if (own.length > 0) return { material: pick(own, seed).ref, ...shown };
  // A pack without the material keeps its style's, in the color this one would be.
  const material = `molen.worldgen.material.${kind.graph}`;
  return {
    ...(materials[material] !== undefined
      ? { material: `matgraph:${material}`, uvScale: kind.uvScale }
      : {}),
    color: pick(kind.colors, seed),
    ...shown,
  };
}

/**
 * A mapped appearance for one building of `style` (undefined where no rule has chosen it yet).
 * `identity` picks among a material's ordinary colors, the same at every level of detail.
 */
export function mappedAppearance(
  mapped: TerrainBuildingAppearance | undefined,
  style: ArchStyleDoc | undefined,
  materials: ResolvedStylePack['materials'],
  identity: string,
): BuildingAppearance | undefined {
  if (mapped === undefined) return undefined;
  const roofKind = ROOFS[mapped.roofMaterial ?? ''];
  const wall = surface(
    WALLS[mapped.wallMaterial ?? ''],
    mapped.wallColor,
    style?.materials.wall,
    materials,
    `mapped:wall|${identity}`,
    'wall',
  );
  const roof = surface(
    roofKind,
    mapped.roofColor,
    style?.materials.roof,
    materials,
    `mapped:roof|${identity}`,
    'roof',
  );
  let roofType = ROOF_SHAPES[mapped.roofShape ?? ''];
  // Tiles and slates run water off a slope: a style of flat roofs gives such a building one.
  if (roofType === undefined && roofKind?.pitched === true) {
    const choices = style?.roof.choices ?? [];
    if (!choices.some(({ type, weight }) => type !== 'flat' && weight > 0)) roofType = 'hip';
  }
  if (wall === undefined && roof === undefined && roofType === undefined) return undefined;
  return {
    ...(roofType !== undefined ? { roofType } : {}),
    ...(wall !== undefined || roof !== undefined
      ? {
          known: {
            ...(wall !== undefined ? { wall } : {}),
            ...(roof !== undefined ? { roof } : {}),
          },
        }
      : {}),
  };
}
