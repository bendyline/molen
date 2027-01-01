// Nubian Museum: The Nubian Museum in Aswan: broad windowless blocks of pale sandstone stepping up and back over darker stone plinths, narrow slit windows, a deep entrance passage and an obelisk in the garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nubian_museum',
  title: 'Nubian Museum',
  anchor: [32.88920847,24.07947666],
  heading: 78.198,
  description: 'The Nubian Museum in Aswan: broad windowless blocks of pale sandstone stepping up and back over darker stone plinths, narrow slit windows, a deep entrance passage and an obelisk in the garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-39.31,22.05],[-43.69,28.37],[-27.04,37.97],[-21.39,40.28],[-1.7,44.67],[-1.01,38.68],[22.44,41.08],[62.45,38.85],[61.86,-28.94],[23.25,-28.1],[11.07,-29.81],[0.42,-34.82],[-8.98,-41.8],[-14.25,-44.57],[-19.02,-43.06],[-21.74,-38.06],[-19.48,-32.85],[-24.72,-26.42],[-32.47,-33.34],[-45.47,-20.45],[-48,-24.33],[-62.39,-10.06],[-46.17,5.58],[-51.79,12.47]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'c3a27e', wall2: '8a6a55', trim: 'd1b795', roof: 'a89479', base: '80634f', glass: '30343a', door: '2b211b' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'gravel', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: 'blank',
      faces: { "7": { style: 'slits', bay: 6, w: 0.6, h: 0.5 }, "8": { style: 'slits', bay: 5, w: 0.6, h: 0.5 } },
      base: { h: 1.8, out: 0.2, color: '80634f' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: { rect: [36,3,40,52,0] },
      y: 0.02,
      h: 12.5,
      floors: 2,
      face: 'blank',
      faces: {
        "0": { style: 'slits', bay: 3.4, w: 0.55, h: 0.55, rows: { "0": 'blank' } },
        "2": { style: 'slits', bay: 3.4, w: 0.55, h: 0.55, rows: { "0": 'blank' } }
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [6,8,26,34,0] },
      y: 0.02,
      h: 10,
      floors: 2,
      face: { style: 'slits', bay: 3.6, w: 0.6, h: 0.5, rows: { "0": 'blank' } },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [42,-4,20,22,0] },
      y: 12.5,
      h: 3.6,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [-9,4,10,20] },
      y: 0.02,
      h: 13.2,
      face: 'blank',
      slot: 'wall',
      color: 'c99f74',
      base: false,
      cornice: 'band',
      roof: { type: 'saucer', rise: 1.4 }
    },
    {
      of: { rect: [-31,17,22,13,0] },
      y: 0.02,
      h: 9.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'slits', bay: 2.6, w: 0.5, h: 0.65 }, "3": { style: 'slits', bay: 2.6, w: 0.5, h: 0.65 } },
      base: { h: 1.4, out: 0.15, color: '80634f' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [-14,33,6,13,0] },
      y: 0.02,
      h: 11,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-1,33,6,13,0] },
      y: 0.02,
      h: 11,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-7.5,31,7.2,9,0] },
      y: 7.2,
      h: 2.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, w: 5.2, h: 5.2, head: 'round', surround: 'arch' },
    { t: 'obelisk', at: [-30,39], h: 9, w: 1.1, color: 'c9ab85' },
    { t: 'bands', mass: 1, ys: [2.2], h: 1, out: 0.1, color: '8a6a55' }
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
