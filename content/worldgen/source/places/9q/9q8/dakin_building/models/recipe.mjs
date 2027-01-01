// Dakin Building: White porcelain-panel office block on the bay: stacked floors with long ribbon windows that step in and out, a round penthouse drum on the roof and a sloping glass atrium on the water side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dakin_building',
  title: 'Dakin Building',
  anchor: [-122.38420997,37.67682127],
  heading: 45,
  description: 'White porcelain-panel office block on the bay: stacked floors with long ribbon windows that step in and out, a round penthouse drum on the roof and a sloping glass atrium on the water side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.99,28.3],[-24.82,29.8],[29.32,29.8],[29.66,23.79],[29.32,23.78],[29.32,22.11],[29.99,20.1],[29.49,18.27],[29.49,-24.51],[27.99,-24.34],[28.15,-26.18],[28.81,-26.85],[28.82,-30.19],[12.61,-14.32],[-14.46,-14.64],[-14.8,13.09],[-29.83,28.46]]
    }
  ],
  parts: [],
  ground: {
    x: -36.1,
    z: -36.6,
    step: 6,
    nx: 13,
    h: [-2.5,-2.2,-1.8,-1.3,-1.1,-0.9,-0.7,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-2.1,-1.7,-1.3,-1.1,-0.8,-0.6,-0.4,-0.4,-0.5,-0.6,-0.7,-0.9,-1,-1.7,-1.3,-1.1,-0.8,-0.5,-0.4,-0.3,-0.3,-0.2,-0.4,-0.6,-0.7,-0.9,-1.3,-1,-0.8,-0.5,-0.3,-0.2,-0.2,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-1,-0.8,-0.5,-0.3,-0.2,-0.2,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.7,-0.5,-0.3,-0.2,-0.2,-0.1,0,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.5,-0.3,-0.2,-0.1,0,0,0,0,0,-0.1,-0.2,-0.4,-0.5,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,0.1,0.1,0,-0.1,-0.2,-0.4,-0.2,-0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0,-0.1,-0.2,-0.1,0.1,0.1,0.2,0.3,0.4,0.4,0.4,0.5,0.4,0.3,0.1,0,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.6,0.6,0.5,0.3,0.2,0,0,0.1,0.3,0.3,0.5,0.6,0.7,0.7,0.7,0.7,0.5,0.4,-0.2,-0.1,0,0.2,0.3,0.4,0.5,0.7,0.7,0.7,0.7,0.6,0.5]
  }
};

const design = {
  front: 1,
  tone: { wall: 'e9eae8', trim: 'f4f4f2', roof: '9a9c9c', base: '8a8884', glass: '4a6272', door: '3a4248' },
  mat: { wall: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      grow: -0.6,
      y: 0,
      h: 3.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.46, sillAt: 0.34 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'plan',
      grow: -1.4,
      y: 3.7,
      h: 3.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.46, sillAt: 0.34 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'plan',
      grow: 0.4,
      y: 7.4,
      h: 3.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.46, sillAt: 0.34 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'plan',
      grow: -0.9,
      y: 11.100000000000001,
      h: 3.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.46, sillAt: 0.34 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'plan',
      grow: 1.1,
      y: 14.8,
      h: 3.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.46, sillAt: 0.34 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'plan',
      grow: -1.8,
      y: 18.5,
      h: 3.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.46, sillAt: 0.34 },
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [4,2],
      layers: [[22.2,13],[25.4,13],[25.4,13.6],[26,13.6],[26,11],[26.6,11]],
      color: 'e9eae8',
      near: 1,
      n: 24
    },
    { t: 'turned', at: [4,2], layers: [[23,13.15],[24.4,13.15]], color: '4a6272', near: 1, n: 24, slot: 'glass' },
    {
      t: 'sheet',
      slot: 'glass',
      color: '7b99aa',
      faces: [
        [[-12,14.8,-15.6],[11,14.8,-15.6],[11,2,-27],[-12,2,-27]],
        [[-12,0,-27],[11,0,-27],[11,2,-27],[-12,2,-27]],
        [[-12,0,-15.6],[-12,14.8,-15.6],[-12,2,-27],[-12,0,-27]],
        [[11,0,-15.6],[11,14.8,-15.6],[11,2,-27],[11,0,-27]]
      ]
    },
    {
      t: 'rods',
      lines: [
        [[-12,14.9,-15.65],[-12,2.1,-27.1],0.09],
        [[-9.125,14.9,-15.65],[-9.125,2.1,-27.1],0.09],
        [[-6.25,14.9,-15.65],[-6.25,2.1,-27.1],0.09],
        [[-3.375,14.9,-15.65],[-3.375,2.1,-27.1],0.09],
        [[-0.5,14.9,-15.65],[-0.5,2.1,-27.1],0.09],
        [[2.375,14.9,-15.65],[2.375,2.1,-27.1],0.09],
        [[5.25,14.9,-15.65],[5.25,2.1,-27.1],0.09],
        [[8.125,14.9,-15.65],[8.125,2.1,-27.1],0.09],
        [[11,14.9,-15.65],[11,2.1,-27.1],0.09]
      ],
      color: 'f4f4f2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-12,2.1,-27.08],[11,2.1,-27.08],0.08],
        [[-12,5.3,-24.229999999999997],[11,5.3,-24.229999999999997],0.08],
        [[-12,8.5,-21.38],[11,8.5,-21.38],0.08],
        [[-12,11.7,-18.53],[11,11.7,-18.53],0.08]
      ],
      color: 'f4f4f2',
      near: 1
    },
    { t: 'door', edge: 1, w: 4, h: 3.2 }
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
