// Sarvis Fork Covered Bridge: A one-lane covered bridge in faded red with vertical boards. The low roof reaches far over the side walls, and the wide flat portal shows the timber trusses inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sarvis_fork_covered_bridge',
  title: 'Sarvis Fork Covered Bridge',
  anchor: [-81.6446386,38.92145],
  heading: 43.727,
  description: 'A one-lane covered bridge in faded red with vertical boards. The low roof reaches far over the side walls, and the wide flat portal shows the timber trusses inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: 'a55e58', trim: 'a55e58', roof: '8f9698', base: '8f8676' },
  mat: { wall: 'wood_vertical', trim: 'wood_vertical', roof: 'metal_corrugated', base: 'stone_sandstone' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 32,
      w: 5,
      h: 4.15,
      rise: 1.35,
      vent: 0.45,
      truss: 'howe',
      bays: 10,
      portal: { shape: 'flat', w: 4.05, h: 3.45 },
      drop: 9,
      abut: 2.6,
      stone: '8f8676',
      timber: '8b7a68',
      over: 0.72,
      gable: 0.45
    },
    {
      t: 'boxes',
      color: 'e0b41f',
      slot: 'trim',
      near: 1,
      at: [[-16.06,1.1,-2.26,0.1,1.3,0.32],[-16.06,1.1,2.26,0.1,1.3,0.32],[16.06,1.1,-2.26,0.1,1.3,0.32],[16.06,1.1,2.26,0.1,1.3,0.32]]
    },
    {
      t: 'sheet',
      near: 2,
      color: '222222',
      slot: 'trim',
      faces: [
        [[-16.15,1.3,-2.1],[-16.15,1.58,-2.42],[-16.15,1.4,-2.42],[-16.15,1.12,-2.1]],
        [[-16.15,1.72,-2.1],[-16.15,2,-2.42],[-16.15,1.8199999999999998,-2.42],[-16.15,1.54,-2.1]],
        [[-16.15,2.14,-2.1],[-16.15,2.42,-2.42],[-16.15,2.2399999999999998,-2.42],[-16.15,1.96,-2.1]],
        [[-16.15,1.12,2.1],[-16.15,1.4,2.42],[-16.15,1.58,2.42],[-16.15,1.3,2.1]],
        [[-16.15,1.54,2.1],[-16.15,1.8199999999999998,2.42],[-16.15,2,2.42],[-16.15,1.72,2.1]],
        [[-16.15,1.96,2.1],[-16.15,2.2399999999999998,2.42],[-16.15,2.42,2.42],[-16.15,2.14,2.1]],
        [[16.15,1.12,-2.1],[16.15,1.4,-2.42],[16.15,1.58,-2.42],[16.15,1.3,-2.1]],
        [[16.15,1.54,-2.1],[16.15,1.8199999999999998,-2.42],[16.15,2,-2.42],[16.15,1.72,-2.1]],
        [[16.15,1.96,-2.1],[16.15,2.2399999999999998,-2.42],[16.15,2.42,-2.42],[16.15,2.14,-2.1]],
        [[16.15,1.3,2.1],[16.15,1.58,2.42],[16.15,1.4,2.42],[16.15,1.12,2.1]],
        [[16.15,1.72,2.1],[16.15,2,2.42],[16.15,1.8199999999999998,2.42],[16.15,1.54,2.1]],
        [[16.15,2.14,2.1],[16.15,2.42,2.42],[16.15,2.2399999999999998,2.42],[16.15,1.96,2.1]]
      ]
    },
    {
      t: 'boxes',
      color: '6e3a35',
      slot: 'trim',
      near: 1,
      at: [[-16.04,4.55,0,0.08,0.4,0.5],[16.04,4.55,0,0.08,0.4,0.5]]
    }
  ],
  bury: 2.5,
  raise: { by: [2.45, 0.028125, 0], foot: -9, top: -1 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
