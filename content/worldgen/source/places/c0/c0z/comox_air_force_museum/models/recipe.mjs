// Comox Air Force Museum: The Comox Air Force Museum at the gate of CFB Comox: a white metal-clad hall with red lettering, a red stripe and a roundel on its wall, a low flat-roofed entrance wing with a canopy in front, and a CF-101 Voodoo interceptor mounted on a pylon beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'comox_air_force_museum',
  title: 'Comox Air Force Museum',
  anchor: [-124.90843763,49.71469551],
  heading: -90,
  description: 'The Comox Air Force Museum at the gate of CFB Comox: a white metal-clad hall with red lettering, a red stripe and a roundel on its wall, a low flat-roofed entrance wing with a canopy in front, and a CF-101 Voodoo interceptor mounted on a pylon beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd6d6d0', trim: '9a9c98', roof: 'a4a8a6', base: '8a8a84', glass: '3a4a52', door: '4a6478' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-19.2,14.6],[13,14.7],[13,-9],[-19.1,-9]] },
      h: 8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 8, gables: [0,2], over: 0.15 }
    },
    {
      of: { rect: [16.2,2.8499999999999996,6.399999999999999,23.7,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 1.2, h: 1.2, sillAt: 0.35 },
      cornice: 'band',
      corniceColor: '8f928e',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [10.2,-11.7,18.4,5.4,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'modern', bay: 2.8, w: 1.4, h: 1.2, sillAt: 0.32 },
      cornice: 'band',
      corniceColor: '8f928e',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [10.2,2.75,-15.1], size: [18.4,0.22,1.5], color: 'c6c8c2' },
    { t: 'door', at: [12,-14.45], deg: 180, w: 1.8, h: 2.4, lights: [2,1] },
    { t: 'door', at: [-6,-9.05], deg: 180, w: 1.1, h: 2.3 },
    {
      t: 'sign',
      at: [1,-9.1],
      deg: 180,
      y: 5.95,
      h: 1.12,
      text: 'COMOX AIR FORCE MUSEUM',
      color: 'a82c30',
      w: 19,
      weight: 0.19
    },
    { t: 'box', at: [-0.5,5.55,-9.08], size: [17.5,0.2,0.08], color: 'a82c30' },
    { t: 'box', at: [-3,5.15,-9.08], size: [13,0.14,0.08], color: 'a82c30' },
    { t: 'rods', lines: [[[9.6,4.7,-9.02],[9.6,4.7,-9.1],1.05]], color: 'a82c30' },
    { t: 'rods', lines: [[[9.6,4.7,-9.08],[9.6,4.7,-9.14],0.7]], color: 'e4e4de' },
    { t: 'rods', lines: [[[9.6,4.7,-9.12],[9.6,4.7,-9.18],0.42]], color: '2c3c78' },
    { t: 'rods', lines: [[[9.6,4.7,-9.16],[9.6,4.7,-9.22],0.2]], color: 'a82c30' },
    { t: 'box', at: [25.4,0,-20], size: [0.25,2.6,0.25], color: '6a4632' },
    { t: 'box', at: [28.6,0,-20], size: [0.25,2.6,0.25], color: '6a4632' },
    { t: 'box', at: [27,0.8,-20], size: [3,1.7,0.15], color: '7a4e36' },
    { t: 'box', at: [27,2.6,-20], size: [3.6,0.3,0.5], color: '6a4632' },
    { t: 'sign', at: [27,-20.1], deg: 180, y: 1.3, h: 0.3, text: 'AIR FORCE\nMUSEUM', color: 'e8e2d0', w: 2.6 },
    {
      t: 'sculpt',
      at: [50,-13],
      y: -0.55,
      h: 4.95,
      color: '8c9094',
      detail: 0.5,
      shapes: [{"limb":[[0,0,0.6,0.55],[0,4,0,0.4]]}]
    },
    {
      t: 'sculpt',
      at: [50,-13],
      y: 3.95,
      h: 2.2,
      color: '3a4656',
      shapes: [
        { limb: [[0,0.9,-9.5,0.1],[0,1,-6.5,0.65],[0,1.1,-2,1],[0,1,4,0.95],[0,1.1,7,0.6]] },
        { ball: [0,1.85,-5.2], r: [0.45,0.45,1.4], color: '2a343c' }
      ]
    },
    {
      t: 'sheet',
      color: '3a4656',
      faces: [
        [[0.8,4.8,-1],[6,4.8,3],[6,4.8,4.6],[0.8,4.8,4]],
        [[0.8,4.8,4],[6,4.8,4.6],[6,4.8,3],[0.8,4.8,-1]],
        [[-0.8,4.8,-1],[-0.8,4.8,4],[-6,4.8,4.6],[-6,4.8,3]],
        [[-6,4.8,3],[-6,4.8,4.6],[-0.8,4.8,4],[-0.8,4.8,-1]],
        [[0,5.6,3.5],[0,9,7.4],[0,9,8.8],[0,5.6,7]],
        [[0,5.6,7],[0,9,8.8],[0,9,7.4],[0,5.6,3.5]],
        [[0,8.9,7.4],[2.9,8.9,8.8],[2.9,8.9,9.6],[0,8.9,8.8]],
        [[0,8.9,8.8],[2.9,8.9,9.6],[2.9,8.9,8.8],[0,8.9,7.4]],
        [[0,8.9,7.4],[0,8.9,8.8],[-2.9,8.9,9.6],[-2.9,8.9,8.8]],
        [[-2.9,8.9,8.8],[-2.9,8.9,9.6],[0,8.9,8.8],[0,8.9,7.4]]
      ]
    }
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
