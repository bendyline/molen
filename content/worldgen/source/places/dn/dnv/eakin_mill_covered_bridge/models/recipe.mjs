// Eakin Mill Covered Bridge: A one-lane covered bridge with gray vertical boards, a dull red metal roof and an open strip under the eaves. The ends of the side walls lean forward to the portals.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eakin_mill_covered_bridge',
  title: 'Eakin Mill Covered Bridge',
  anchor: [-82.3366856,39.1714728],
  heading: 27.255,
  description: 'A one-lane covered bridge with gray vertical boards, a dull red metal roof and an open strip under the eaves. The ends of the side walls lean forward to the portals.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: '8a8f90', trim: '8a8f90', roof: '9c3f42', base: '8f8676' },
  mat: { wall: 'wood_vertical', trim: 'wood_vertical', roof: 'metal_standing_seam', base: 'stone_sandstone' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 35.6,
      w: 4.8,
      h: 4.1,
      rise: 1.75,
      vent: 0.7,
      truss: 'x',
      bays: 12,
      portal: { shape: 'flat', w: 4.1, h: 3.5 },
      drop: 8,
      abut: 2.6,
      stone: '8f8676',
      timber: '5d5248',
      over: 0.6,
      gable: 1.12
    },
    {
      t: 'sheet',
      faces: [
        [[-18.8,4.159999999999999,-2.9],[-18.8,4.159999999999999,2.9],[-18.8,5.83,0]],
        [[-18.8,3.55,-2.4],[-18.8,3.55,2.4],[-18.8,4.159999999999999,2.4],[-18.8,4.159999999999999,-2.4]],
        [[18.8,5.83,0],[18.8,4.159999999999999,2.9],[18.8,4.159999999999999,-2.9]],
        [[18.8,4.159999999999999,-2.4],[18.8,4.159999999999999,2.4],[18.8,3.55,2.4],[18.8,3.55,-2.4]]
      ],
      color: '8a8f90',
      slot: 'wall'
    },
    {
      t: 'sheet',
      faces: [
        [[-18.75,4.1,-2.36],[-17.8,4.1,-2.36],[-17.8,0,-2.36]],
        [[-17.8,0,2.36],[-17.8,4.1,2.36],[-18.75,4.1,2.36]],
        [[17.8,0,-2.36],[17.8,4.1,-2.36],[18.75,4.1,-2.36]],
        [[18.75,4.1,2.36],[17.8,4.1,2.36],[17.8,0,2.36]]
      ],
      color: '8a8f90',
      slot: 'wall'
    },
    {
      t: 'sheet',
      near: 1,
      color: 'd9a520',
      slot: 'trim',
      faces: [
        [[-18.87,4.05,0],[-18.87,4.45,0.4],[-18.87,4.85,0],[-18.87,4.45,-0.4]],
        [[18.87,4.45,-0.4],[18.87,4.85,0],[18.87,4.45,0.4],[18.87,4.05,0]]
      ]
    },
    { t: 'boxes', color: '8a4b32', slot: 'trim', near: 1, at: [[-18.85,4.98,0,0.06,0.3,1],[18.85,4.98,0,0.06,0.3,1]] }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
