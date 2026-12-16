import { buildTemple, surfaces } from '../../../../../structure-catalog/theban-temple-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

// The traced plan (140 wall ways, 46 papyrus columns) is trimmed on the runtime levels to fit their
// triangle ceilings (skyline 1000, district 4000, street 16000); closeup and master keep it all.
// Skyline: walls joined and simplified within 3 m as ridges, open runs under 20 m and the low
// magazine walls left out, every other papyrus column as a three-sided shaft, osiride pillars
// without figures. District: walls joined within 1 m, five-sided plain shafts, one-band figures,
// every third magazine wall. Street: walls joined within 0.4 m, ten-sided district-profile shafts.
const economy = [
  {
    runs: { tolerance: 3, minRun: 20, ridge: true },
    columns: { sides: 3, stride: 2 },
    figures: false,
    magazines: 0,
  },
  { runs: { tolerance: 1 }, columns: { sides: 5, profile: 0 }, figures: 1, magazines: 3 },
  { runs: { tolerance: 0.4 }, columns: { sides: 10, profile: 1 } },
];
export const buildSkyline = (out) => buildTemple(out, site, 0, economy[0]);
export const buildDistrict = (out) => buildTemple(out, site, 1, economy[1]);
export const buildStreet = (out) => buildTemple(out, site, 2, economy[2]);
export const buildCloseup = (out) => buildTemple(out, site, 3);
export const buildMaster = buildCloseup;
