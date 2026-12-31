// East Azerbaijan Governance Palace: The governor’s palace of East Azerbaijan in Tabriz: long cream two-storey wings with tall windows between pilasters, a tall rectangular entrance frame faced in blue patterned tile with a carved wooden door and balcony, and a slender cream tower at the right.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'east_azerbaijan_governance_palace',
  title: 'East Azerbaijan Governance Palace',
  anchor: [46.297561,38.0787279],
  heading: 4,
  description: 'The governor’s palace of East Azerbaijan in Tabriz: long cream two-storey wings with tall windows between pilasters, a tall rectangular entrance frame faced in blue patterned tile with a carved wooden door and balcony, and a slender cream tower at the right.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.42,-10.93],[18.84,-10.84],[18.9,-0.01],[0.06,0.14],[-0.38,-9.5],[-19.69,-9.32],[-19.26,-3.22],[-31.97,-3.05],[-31.9,4.73],[-18.64,5.68],[-16.95,9.57],[-14.41,12.22],[-9.95,15.44],[8.69,15.78],[9.15,19.05],[12.37,17.88],[15.44,17.91],[19.77,19.25],[19.72,15.25],[27.34,16.36],[27.13,13.32],[30.92,13.53],[32.65,11.28],[31.77,8.99],[30.75,7.88],[27.69,7.86],[28.17,-19.03],[13.28,-19.64]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'dccfae', trim: 'ece2c4', roof: '8d877a', base: 'b3a78d', glass: '384550', door: '5a3424' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.2,
      floors: 2,
      face: { bay: 3.3, w: 1.35, h: 0.66, lights: [2,3], surround: 'flat', trim: 'efe6cc', rows: { "0": { h: 0.6 } } },
      pilasters: { bay: 3.3, w: 0.55, d: 0.22, color: 'e8dcbc' },
      base: { h: 1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-0.6,14.4,15,4.6,0] },
      h: 14.4,
      floors: 1,
      face: 'blank',
      color: '6c93a6',
      cornice: 'band',
      corniceColor: 'e8dfc6',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-7.8999999999999995,0,16.85], size: [0.55,14.6,0.4], color: 'e8dfc6', deg: 0 },
    { t: 'box', at: [6.7,0,16.85], size: [0.55,14.6,0.4], color: 'e8dfc6', deg: 0 },
    { t: 'box', at: [-0.6,14.15,16.85], size: [15.1,0.55,0.4], color: 'e8dfc6', deg: 0 },
    { t: 'box', at: [-0.6,1,16.8], size: [8,10.6,0.14], color: '55809a', deg: 0 },
    { t: 'box', at: [-5.3,2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.1000000000000005,2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-6.1499999999999995,3.2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.95,3.2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-7,2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [5.800000000000001,2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-5.3,4.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.1000000000000005,4.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-6.1499999999999995,5.7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.95,5.7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-7,4.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [5.800000000000001,4.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-5.3,7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.1000000000000005,7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-6.1499999999999995,8.2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.95,8.2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-7,7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [5.800000000000001,7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-5.3,9.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.1000000000000005,9.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-6.1499999999999995,10.7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.95,10.7,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-7,9.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [5.800000000000001,9.5,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-5.3,12,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.1000000000000005,12,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-6.1499999999999995,13.2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [4.95,13.2,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-7,12,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [5.800000000000001,12,16.76], size: [0.42,0.42,0.1], color: 'bcd3d8', deg: 0, near: 2 },
    { t: 'box', at: [-0.6,1,16.92], size: [5.6,4.4,0.16], color: '5a3424', deg: 0 },
    { t: 'box', at: [-0.6,1,17.02], size: [0.14,4.2,0.1], color: '2e1c14', deg: 0, near: 1 },
    { t: 'box', at: [-0.6,5.8,17.35], size: [7.4,0.4,1.2], color: '8b7a5c', deg: 0 },
    { t: 'box', at: [-0.6,6.3,16.95], size: [4.4,1.1,0.14], color: '2c3a46', deg: 0 },
    { t: 'box', at: [-0.6,7.9,16.95], size: [2.2,2.6,0.18], color: '6a4430', deg: 0 },
    { t: 'box', at: [-0.6,7.7,17.25], size: [3.6,0.9,0.5], color: 'd8d0ba', deg: 0 },
    { t: 'box', at: [-0.6,0,16.92], size: [10,1,0.46], deg: 0, color: 'cfc6b0' },
    { t: 'box', at: [-0.6,0,17.36], size: [10,0.8,0.46], deg: 0, color: 'cfc6b0' },
    { t: 'box', at: [-0.6,0,17.8], size: [10,0.6,0.46], deg: 0, color: 'cfc6b0' },
    { t: 'box', at: [-0.6,0,18.24], size: [10,0.4,0.46], deg: 0, color: 'cfc6b0' },
    { t: 'box', at: [-0.6,0,18.68], size: [10,0.2,0.46], deg: 0, color: 'cfc6b0' },
    { t: 'flag', at: [-0.6,14], y: 14.4, h: 7 },
    {
      t: 'tower',
      at: [27.4,10.5],
      w: 6,
      h: 24,
      stages: [1,1,1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.9, h: 0.5, surround: 'none' },
      top: 'flat',
      y: 0.02,
      color: 'd9cba8'
    },
    { t: 'box', at: [27.4,24,10.5], size: [6.8,0.5,6.8], color: 'ece2c4', deg: 0 },
    { t: 'box', at: [27.4,24.5,10.5], size: [3.6,2.4,3.6], color: 'dccfae', deg: 0 },
    { t: 'box', at: [27.4,12.5,13.8], size: [3,0.9,0.9], color: 'ece2c4', deg: 0 },
    { t: 'box', at: [27.4,16.5,13.8], size: [3,0.9,0.9], color: 'ece2c4', deg: 0 },
    { t: 'box', at: [27.4,20.5,13.8], size: [3,0.9,0.9], color: 'ece2c4', deg: 0 },
    { t: 'rods', color: '55554f', lines: [[[27.4,26.9,10.5],[27.4,31,10.5],0.08]] }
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
