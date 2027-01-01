// Minkiö railway station: Minkio station on the Jokioinen Museum Railway: a small red boarded wooden station with white trim, a red sheet-metal gable roof with two chimneys, and the door under the station name in the gable facing the narrow-gauge track.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'minkio_railway_station',
  title: 'Minkiö railway station',
  anchor: [23.43796845,60.86278497],
  heading: -14,
  description: 'Minkio station on the Jokioinen Museum Railway: a small red boarded wooden station with white trim, a red sheet-metal gable roof with two chimneys, and the door under the station name in the gable facing the narrow-gauge track.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[5.69,4.23],[6.04,-4.37],[1.45,-4.62],[1.49,-2.96],[-6.23,-3.23],[-6.48,3.74]]}], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'a5473a', trim: 'eeeae0', roof: 'a83e38', base: '8a857c', glass: '333d44', door: '6a4634' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 3.5,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1, h: 0.62, head: 'flat', lights: [2,3], surround: 'flat', frame: 'eeeae0' },
      faces: { "4": 'blank' },
      base: { h: 0.45 },
      quoins: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, gables: [4,0], over: 0.55 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 4, u: 0.5, w: 1.4, h: 2.5, color: '5a3c2e', surround: 'flat', hood: false, head: 'flat' },
    { t: 'window', mass: 0, edge: 4, u: 0.16, y: 1, w: 0.8, h: 1.5, head: 'flat' },
    { t: 'window', mass: 0, edge: 4, u: 0.84, y: 1, w: 0.8, h: 1.5, head: 'flat' },
    { t: 'window', mass: 0, edge: 4, y: 4.1, w: 0.8, h: 0.8, head: 'round' },
    { t: 'sign', mass: 0, edge: 4, y: 2.8, h: 0.4, text: 'MINKIO', color: '222222', board: 'eeeae0' },
    { t: 'bands', mass: 0, ys: [0.55,3.3], h: 0.16, out: 0.05, color: 'eeeae0' },
    { t: 'chimneys', at: [[-2.6,0.2,7,0.6,0.6],[2.8,0.2,7,0.6,0.6]] },
    { t: 'flag', at: [-7.3,3], h: 7 },
    { t: 'box', at: [-9,0,0.2], size: [2.6,0.3,11], color: '8e8a82', slot: 'base' },
    { t: 'rods', near: 2, color: '3a3c3e', lines: [[[-7.6,0,-2.4],[-7.6,3.1,-2.4],0.07]] },
    { t: 'box', near: 2, at: [-7.6,3.1,-2.4], size: [0.34,0.45,0.34], color: 'e8d9a0', slot: 'glass' }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
