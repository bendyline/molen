/**
 * Metadata for the material graphs that only generated buildings draw.
 *
 * The shared library's own table (`standard-materials.mjs`) is imported by every landmark model
 * generator, so a row added there reruns two thousand asset jobs for a graph none of them uses.
 * A graph a regional building style wants and no authored model binds is listed here instead:
 * the same catalog, pack and README, without touching what the landmark builds read. The kernel
 * keeps their mean colors apart for the same reason (`BUILDING_MATERIAL_MEANS` in
 * `src/kernel/distant-look.ts`, beside `SHARED_MATERIAL_MEANS`, which the landmark detail levels
 * hash). A model that comes to bind one of these moves its rows to the shared tables, and pays
 * for that rebuild once.
 *
 * Related files: generate-pack.mjs (the graphs themselves), architectural-material-catalog.mjs
 * (the authoring catalog), generate-structures.mjs (registers them in the style pack),
 * content/ecology/source/architecture-families.mjs (the regional families that use them).
 */

/** Meters per repeat, as `MATERIAL_REPEAT_METERS` gives the shared graphs'. */
export const BUILDING_MATERIAL_REPEAT_METERS = {
  masonry_rubble: [1.8, 1.4],
  membrane_coated: [6, 6],
  timber_frame: [3.6, 2.8],
  tile_barrel: [2, 2.4],
  tile_pantile: [2.4, 2],
  // Glazing uses cell UVs: one repeat per window, as the shared window graphs do.
  window_sash: [1, 1],
  window_casement: [1, 1],
  window_louvre: [1, 1],
};

/** Catalog family of each graph (see `families` in architectural-material-catalog.mjs). */
export const BUILDING_MATERIAL_FAMILIES = {
  masonry: ['masonry_rubble'],
  wood: ['timber_frame'],
  roofing: ['membrane_coated', 'tile_barrel', 'tile_pantile'],
  glazing: ['window_sash', 'window_casement', 'window_louvre'],
};

/** Those that cover roofs. */
export const BUILDING_ROOF_MATERIALS = ['membrane_coated', 'tile_barrel', 'tile_pantile'];

/** A representative tint for swatches and the catalog's `defaultTint`. */
export const BUILDING_MATERIAL_PREVIEW_TINTS = {
  masonry_rubble: '#d6d0c4',
  membrane_coated: '#dadbd7',
  timber_frame: '#ece5d2',
  tile_barrel: '#c06c48',
  tile_pantile: '#a85f48',
};

export const BUILDING_MATERIAL_KEYS = Object.keys(BUILDING_MATERIAL_REPEAT_METERS);
