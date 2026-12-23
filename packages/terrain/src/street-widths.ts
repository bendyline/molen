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
 * class with none, a street keeps its class width. Only frontages widen a street: a country road
 * has no walls, and stays as its class.
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel`.
 *
 * Related: street-fit.ts (measures and applies), curb-parking.ts, semantic-widths.ts,
 * docs-src/guide/surface-rendering.md ("Street widths").
 */

/** Least wall-to-wall room, and the carriageway a street with that room has. World units (m). */
export type TerrainStreetWidthRow = readonly [room: number, width: number];

/** Carriageway widths by road class (`subclass ?? class`), narrowest room first. */
export interface TerrainStreetWidths {
  /** Names the table in a tile's content hash: change it with the numbers. */
  readonly id: string;
  readonly twoWay: Readonly<Record<string, readonly TerrainStreetWidthRow[]>>;
  readonly oneWay: Readonly<Record<string, readonly TerrainStreetWidthRow[]>>;
}

/** The widths most of the world has in common: the default. */
export const TERRAIN_STREET_WIDTHS: TerrainStreetWidths = {
  id: 'common@1',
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
};

/** The United States and Canada: wider lots, wider streets, and more lanes on the main roads. */
export const TERRAIN_STREET_WIDTHS_NORTH_AMERICA: TerrainStreetWidths = {
  id: 'north-america@1',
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
