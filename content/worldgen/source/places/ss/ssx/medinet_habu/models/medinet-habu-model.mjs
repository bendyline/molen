import { buildTemple, surfaces } from '../../../../../structure-catalog/theban-temple-geometry.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export { surfaces };

// Earth terrain can fall 5.1 m below the enclosure foot and 2.6 m below the first pylon.
const site = { ...controls, footingExtension: { wall: 5.5, gate: 3 } };

// Skyline economy (1000-triangle ceiling): the traced walls are joined and simplified within 2 m
// as ridges, and the osiride pillars stand without figures. The other levels draw everything.
export const buildSkyline = (out) =>
  buildTemple(out, site, 0, { runs: { tolerance: 2, ridge: true }, figures: false });
export const buildDistrict = (out) => buildTemple(out, site, 1);
export const buildStreet = (out) => buildTemple(out, site, 2);
export const buildCloseup = (out) => buildTemple(out, site, 3);
export const buildMaster = buildCloseup;
