import { buildTemple, surfaces } from '../../../../../structure-catalog/theban-temple-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

// Skyline economy (1000-triangle ceiling): the traced walls are joined and simplified within 2 m
// as ridges, and the osiride pillars stand without figures. The other levels draw everything.
export const buildSkyline = (out) =>
  buildTemple(out, site, 0, { runs: { tolerance: 2, ridge: true }, figures: false });
export const buildDistrict = (out) => buildTemple(out, site, 1);
export const buildStreet = (out) => buildTemple(out, site, 2);
export const buildCloseup = (out) => buildTemple(out, site, 3);
export const buildMaster = buildCloseup;
