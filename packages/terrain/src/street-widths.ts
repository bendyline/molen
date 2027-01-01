/**
 * How wide a street is for the room its frontages leave it.
 *
 * A basemap rarely carries a street's width, and one width per class (`carriagewayWidth`: 6 m for
 * every residential street, 12 m for every primary road) is wrong most where people look most: in
 * a city. What the map does say is where the buildings stand, and the room between the walls
 * either side tells most of a street's width. street-fit.ts reads that room; this module turns it
 * into a width, by class, direction and part of the world.
 *
 * The tables are medians of 11,247 streets whose width is surveyed or tagged: New York's and
 * Washington's street inventories, and the OpenStreetMap `width` tags of 25 cities on six
 * continents, each matched to the footprints beside it (December 2026). Two-way residential
 * streets measured, by wall-to-wall room: 3 m under 8 m of room, 4 to 5 m under 11, 6 m under 14,
 * 7 m under 17, and from there 7 to 8 m whatever the room (Paris 7, London 7.9, Berlin 11). North
 * American streets are a third wider at every room (New York 11, Washington 9.8; one way 9.1 to
 * 9.4) and their main roads more so (secondary 14 to 15, primary 17 to 18), so they have a table
 * of their own. The first table is what the rest of the world has in common, not any one city's.
 *
 * A width includes the parking lanes along the curbs (curb-parking.ts), which is why a street of
 * two lanes measures 10 m. A row applies from its room up; under a class's first row, and for a
 * class with none, a street keeps its class width.
 *
 * Outside a city a main road is narrower than its class width, which is a city arterial's: two
 * lanes, whatever its class. `surroundings` says so, by how much of the country for a kilometer or
 * so round the road is built (`TerrainBuiltUpCoverage.surroundings`, GHSL BUILT-S 2020). Measured
 * in December 2026 on 19,800 stretches of road: the surveyed widths of France's BD TOPO, and
 * OpenStreetMap `width` tags in Germany, Poland, Italy, Sweden, the United Kingdom, Argentina,
 * Kenya, India, Japan and the United States. Median widths of two-way roads, meters:
 *
 * | Built round the road | under 5% | 5 to 15% | 15 to 25% | 25 to 35% | over 35% |
 * | --- | --- | --- | --- | --- | --- |
 * | trunk | 7 to 11 | 8 | 7 to 11 | - | - |
 * | primary | 7 | 7 | 7 | 7 | 12 |
 * | secondary | 6 | 6 | 6 | 8 to 9 | 9 |
 * | tertiary | 5 | 5 | 6 to 7 | 8 | 8 |
 * | unclassified | 4 | 4 | 5 | 5 | 5 |
 * | primary, United States | 7 to 10 | - | 12 to 16 | 18 | - |
 * | secondary, United States | 7 to 9 | 8 to 9 | 10 to 14 | 20 | - |
 *
 * How closely built the ground right beside a road is hardly matters outside North America: a
 * main road goes through a village as wide as it came. Nor do cities agree where the wide roads
 * begin. Tagged lanes in fifteen of them put the third and fourth lane of a two-way primary road
 * at 15 to 20% built in Sydney, Melbourne, Santiago, Johannesburg and Madrid, at 30% in Auckland
 * and São Paulo, and nowhere in Milan or Jakarta; under 10% they have two in every one. So a
 * primary road opens out in two steps, at 15% and 25%. A carriageway of a divided road has two
 * lanes, seven meters, until well into a city. Lanes in the United States' federal inventory agree
 * (HPMS 2018, six states): 92 to 100% of the rural minor arterials with both directions on one
 * carriageway have two.
 *
 * An unclassified road measures 4 m and is drawn 5, so that two cars of a simulated traffic pass,
 * and a country lane with houses on it (residential) never stands wider than the main road.
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel`.
 *
 * Related: street-fit.ts (measures and applies), curb-parking.ts, semantic-widths.ts,
 * docs-src/guide/surface-rendering.md ("Street widths").
 */

/** Least wall-to-wall room, and the carriageway a street with that room has. World units (m). */
export type TerrainStreetWidthRow = readonly [room: number, width: number];

/**
 * A share of the country round a road that is built, and the widest the road is drawn where less
 * than that is. World units (m).
 */
export type TerrainRoadSettingRow = readonly [below: number, width: number];

/** Carriageway widths by road class (`subclass ?? class`), narrowest room first. */
export interface TerrainStreetWidths {
  /** Names the table in a tile's content hash: change it with the numbers. */
  readonly id: string;
  readonly twoWay: Readonly<Record<string, readonly TerrainStreetWidthRow[]>>;
  readonly oneWay: Readonly<Record<string, readonly TerrainStreetWidthRow[]>>;
  /**
   * The widest a road is drawn by how built up the country round it is (road-setting.ts), the
   * least built first: the first row whose share it is under. It holds over the rows above, and
   * only ever narrows a road. Default: every road keeps its class width out of town.
   */
  readonly surroundings?: {
    readonly twoWay: Readonly<Record<string, readonly TerrainRoadSettingRow[]>>;
    readonly oneWay: Readonly<Record<string, readonly TerrainRoadSettingRow[]>>;
  };
}

/** The widths most of the world has in common: the default. */
export const TERRAIN_STREET_WIDTHS: TerrainStreetWidths = {
  id: 'common@2',
  twoWay: {
    residential: [
      [14, 7],
      [17, 8],
    ],
    unclassified: [
      [14, 7],
      [17, 8],
    ],
    tertiary: [
      [14, 8],
      [17, 10],
    ],
    secondary: [[24, 12]],
    primary: [[30, 14]],
    trunk: [[30, 14]],
  },
  oneWay: {
    residential: [[17, 7]],
    tertiary: [[17, 7]],
  },
  surroundings: {
    twoWay: {
      trunk: [[0.15, 8]],
      primary: [
        [0.15, 7],
        [0.25, 9],
      ],
      secondary: [[0.15, 6]],
      tertiary: [[0.15, 5]],
      unclassified: [[0.15, 5]],
      residential: [[0.05, 5]],
    },
    oneWay: {
      trunk: [
        [0.1, 7],
        [0.25, 10],
      ],
      primary: [
        [0.25, 7],
        [0.35, 9],
      ],
      secondary: [[0.25, 7]],
    },
  },
};

/** The United States and Canada: wider lots, wider streets, and more lanes on the main roads. */
export const TERRAIN_STREET_WIDTHS_NORTH_AMERICA: TerrainStreetWidths = {
  id: 'north-america@2',
  twoWay: {
    residential: [
      [13, 8],
      [17, 10],
    ],
    unclassified: [
      [13, 8],
      [17, 10],
    ],
    tertiary: [
      [15, 10],
      [22, 12],
    ],
    secondary: [
      [20, 12],
      [24, 14],
    ],
    primary: [[26, 17]],
    trunk: [[28, 17]],
  },
  oneWay: {
    residential: [[15, 9]],
    unclassified: [[15, 9]],
    tertiary: [[17, 10]],
    secondary: [[24, 11]],
  },
  surroundings: {
    twoWay: {
      trunk: [
        [0.03, 7],
        [0.1, 10],
      ],
      primary: [
        [0.03, 7],
        [0.1, 10],
      ],
      secondary: [[0.02, 7]],
    },
    oneWay: {
      trunk: [[0.15, 7]],
      primary: [
        [0.2, 7],
        [0.3, 10],
      ],
    },
  },
};

/** The rows of a class, or undefined when the table leaves it at its class width. */
export function terrainStreetWidthRows(
  widths: TerrainStreetWidths,
  category: string,
  oneway: boolean,
): readonly TerrainStreetWidthRow[] | undefined {
  const table = oneway ? widths.oneWay : widths.twoWay;
  return Object.hasOwn(table, category) ? table[category] : undefined;
}

/** A class's widths by its surroundings, or undefined when the table leaves it as it is. */
export function terrainRoadSettingRows(
  widths: TerrainStreetWidths,
  category: string,
  oneway: boolean,
): readonly TerrainRoadSettingRow[] | undefined {
  const table = oneway ? widths.surroundings?.oneWay : widths.surroundings?.twoWay;
  return table !== undefined && Object.hasOwn(table, category) ? table[category] : undefined;
}
