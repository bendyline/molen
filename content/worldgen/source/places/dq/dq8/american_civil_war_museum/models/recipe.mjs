// American Civil War Museum: The American Civil War Museum at Historic Tredegar in Richmond: a new dark pavilion with a flat pale roof and a tall glass wall carrying its name, behind the brick arch left standing from the old ironworks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'american_civil_war_museum',
  title: 'American Civil War Museum',
  anchor: [-77.4454835,37.5356224],
  heading: 0.097197,
  description: 'The American Civil War Museum at Historic Tredegar in Richmond: a new dark pavilion with a flat pale roof and a tall glass wall carrying its name, behind the brick arch left standing from the old ironworks.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-20.1,20.76],[20.11,20.63],[20.1,-20.77],[-20.09,-20.88]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '5c5854', trim: 'e4e2dc', roof: 'd4d2cc', base: '4a4642', glass: '50646e', door: '2a2e30', wall2: '8f4c38' },
  mat: { wall: 'wood_vertical', wall2: 'brick', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    { of: 'plan', h: 9.4, floors: 1, face: 'blank', base: false, cornice: 'none', roof: { type: 'none' } },
    {
      of: 'plan',
      grow: 1.4,
      y: 9.4,
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, y: 0.2, w: 37, h: 9, d: 0.1, slot: 'glass' },
    {
      t: 'rods',
      color: '262a2c',
      lines: [
        [[-18.2,0.2,21.02],[-18.2,9.2,21.02],0.09],
        [[-15.6,0.2,21.02],[-15.6,9.2,21.02],0.09],
        [[-13,0.2,21.02],[-13,9.2,21.02],0.09],
        [[-10.399999999999999,0.2,21.02],[-10.399999999999999,9.2,21.02],0.09],
        [[-7.799999999999999,0.2,21.02],[-7.799999999999999,9.2,21.02],0.09],
        [[-5.199999999999999,0.2,21.02],[-5.199999999999999,9.2,21.02],0.09],
        [[-2.599999999999998,0.2,21.02],[-2.599999999999998,9.2,21.02],0.09],
        [[0,0.2,21.02],[0,9.2,21.02],0.09],
        [[2.6000000000000014,0.2,21.02],[2.6000000000000014,9.2,21.02],0.09],
        [[5.200000000000003,0.2,21.02],[5.200000000000003,9.2,21.02],0.09],
        [[7.800000000000001,0.2,21.02],[7.800000000000001,9.2,21.02],0.09],
        [[10.400000000000002,0.2,21.02],[10.400000000000002,9.2,21.02],0.09],
        [[13.000000000000004,0.2,21.02],[13.000000000000004,9.2,21.02],0.09],
        [[15.600000000000005,0.2,21.02],[15.600000000000005,9.2,21.02],0.09],
        [[18.2,0.2,21.02],[18.2,9.2,21.02],0.09],
        [[-18.4,3.2,21.02],[18.4,3.2,21.02],0.09],
        [[-18.4,5.4,21.02],[18.4,5.4,21.02],0.09],
        [[-18.4,7.4,21.02],[18.4,7.4,21.02],0.09]
      ]
    },
    { t: 'relief', mass: 0, edge: 0, y: 3.6, w: 34, h: 1.2, d: 0.25, color: '2c2e30' },
    {
      t: 'rods',
      color: 'f0eee8',
      lines: [
        [[-13,3.85,21.2],[-13,4.55,21.2],0.16],
        [[-11.96,3.85,21.2],[-11.96,4.55,21.2],0.16],
        [[-10.92,3.85,21.2],[-10.92,4.55,21.2],0.16],
        [[-9.879999999999999,3.85,21.2],[-9.879999999999999,4.55,21.2],0.16],
        [[-8.84,3.85,21.2],[-8.84,4.55,21.2],0.16],
        [[-7.8,3.85,21.2],[-7.8,4.55,21.2],0.16],
        [[-6.76,3.85,21.2],[-6.76,4.55,21.2],0.16],
        [[-5.72,3.85,21.2],[-5.72,4.55,21.2],0.16],
        [[-3.6400000000000006,3.85,21.2],[-3.6400000000000006,4.55,21.2],0.16],
        [[-2.5999999999999996,3.85,21.2],[-2.5999999999999996,4.55,21.2],0.16],
        [[-1.5599999999999987,3.85,21.2],[-1.5599999999999987,4.55,21.2],0.16],
        [[-0.5199999999999996,3.85,21.2],[-0.5199999999999996,4.55,21.2],0.16],
        [[0.5199999999999996,3.85,21.2],[0.5199999999999996,4.55,21.2],0.16],
        [[2.6000000000000014,3.85,21.2],[2.6000000000000014,4.55,21.2],0.16],
        [[3.6400000000000006,3.85,21.2],[3.6400000000000006,4.55,21.2],0.16],
        [[4.68,3.85,21.2],[4.68,4.55,21.2],0.16],
        [[6.760000000000002,3.85,21.2],[6.760000000000002,4.55,21.2],0.16],
        [[7.800000000000001,3.85,21.2],[7.800000000000001,4.55,21.2],0.16],
        [[8.84,3.85,21.2],[8.84,4.55,21.2],0.16],
        [[9.880000000000003,3.85,21.2],[9.880000000000003,4.55,21.2],0.16],
        [[10.920000000000002,3.85,21.2],[10.920000000000002,4.55,21.2],0.16],
        [[11.96,3.85,21.2],[11.96,4.55,21.2],0.16],
        [[13,3.85,21.2],[13,4.55,21.2],0.16]
      ]
    },
    { t: 'gate', at: [2,29], w: 8, h: 6.4, thick: 1.4, color: '8f4c38' },
    { t: 'door', mass: 0, edge: 0, w: 5, h: 3.2 }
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
