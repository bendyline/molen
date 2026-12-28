import { buildTemple, surfaces } from '../../../../../structure-catalog/theban-temple-geometry.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export { surfaces };

// The magazines cross a 3.3 m depression. The first pylon and east walls span a 1 m drop.
const site = { ...controls, footingExtension: { wall: 1.5, gate: 1.5, magazine: 4 } };

// The traced plan (140 wall ways, 46 papyrus columns) is trimmed on the runtime levels to fit their
// triangle ceilings (skyline 1000, district 4000, street 16000); closeup and master keep it all.
// Skyline keeps the court floor and alternate magazine walls as ridges. The other walls join
// within 3 m, omitting open runs under 20 m. Every third papyrus column has a triangular shaft.
// District keeps all magazine walls, joins the other walls within 1 m and uses five-sided shafts.
// Street joins walls within 0.4 m and uses ten-sided district-profile shafts.
const economy = [
  {
    runs: { tolerance: 3, minRun: 20, ridge: true },
    columns: { sides: 3, stride: 3 },
    figures: false,
    slabs: true,
    magazines: 2,
    magazineRidges: true,
  },
  { runs: { tolerance: 1 }, columns: { sides: 5, profile: 0 }, figures: 1, magazines: 1 },
  { runs: { tolerance: 0.4 }, columns: { sides: 10, profile: 1 } },
];
export const buildSkyline = (out) => buildTemple(out, site, 0, economy[0]);
export const buildDistrict = (out) => buildTemple(out, site, 1, economy[1]);
export const buildStreet = (out) => buildTemple(out, site, 2, economy[2]);
export const buildCloseup = (out) => buildTemple(out, site, 3);
export const buildMaster = buildCloseup;
