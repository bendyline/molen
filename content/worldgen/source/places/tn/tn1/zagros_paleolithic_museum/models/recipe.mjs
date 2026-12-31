// Zagros Paleolithic Museum: A Qajar courtyard building in the old town: pale buff brick ranges with tall arched bays round a court, flat roofs and a tiled entrance arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zagros_paleolithic_museum',
  title: 'Zagros Paleolithic Museum',
  anchor: [47.0718878,34.31878289],
  heading: 16.39,
  description: 'A Qajar courtyard building in the old town: pale buff brick ranges with tall arched bays round a court, flat roofs and a tiled entrance arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[25.14,17.96],[12.93,16.67],[15.29,-7.68],[18.32,-22.7],[13.26,-23.28],[12.9,-21.88],[-8.52,-23.03],[-9.74,-14.97],[-12.27,-9.6],[-17.89,-9.49],[-21.44,-8.44],[-22.41,-7.39],[-24.25,-4.01],[-24.97,13.67],[-14.38,16.48],[-15.02,21.28],[-6.8,22.98],[-6.23,17.94],[11.61,20.91],[22.44,23.64]],
      holes: [[[-9.92,9.77],[7.74,11.25],[9.99,-12.55],[-7.73,-14.27]]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'c4a47c', trim: 'd8c3a0', roof: 'b49c7a', base: '9c8466', glass: '3a3530', door: '4a3222' },
  mat: { wall: 'brick', roof: 'earth_adobe' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 2.3, h: 0.7, sillAt: 0.14, surround: 'arch', frame: '6a4a32' },
      faces: {  },
      courtFace: { style: 'arched', bay: 2.9, w: 2.2, h: 0.78, sillAt: 0.04, surround: 'arch' },
      base: { h: 0.8, out: 0.12 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: 'd8c3a0' }
    },
    {
      of: { rect: [1.6,-19,13,7,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 3.6, h: 0.72, sillAt: 0.04, surround: 'arch', n: 1 },
      cornice: 'band',
      roof: { type: 'saucer', rise: 1.8 },
      y: 0.02
    },
    {
      of: { rect: [3,19,9,3.2,0] },
      h: 9,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'relief', mass: 2, edge: 0, w: 6.4, y: 0.1, h: 7.6, d: 0.12, color: '2f6f8c' },
    { t: 'relief', mass: 2, edge: 0, w: 5.2, y: 0.12, h: 7, d: 0.2, color: 'dcc8a2' },
    { t: 'door', mass: 2, edge: 0, w: 3, h: 5, head: 'pointed', color: '3f2c20' }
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
