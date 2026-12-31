// Iga Idunganran: Iga Idunganran, the palace of the Oba of Lagos on Lagos Island: a cream block of three storeys with small brown windows in thick frames under a wide low khaki roof, behind a white wall with small openings, a white gatehouse and an arched gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iga_idunganran',
  title: 'Iga Idunganran',
  anchor: [3.39016772,6.46540242],
  heading: 17.65,
  description: 'Iga Idunganran, the palace of the Oba of Lagos on Lagos Island: a cream block of three storeys with small brown windows in thick frames under a wide low khaki roof, behind a white wall with small openings, a white gatehouse and an arched gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[11.22,11.9],[11.97,-2.35],[6.91,-2.61],[6.94,-11.34],[-11.64,-11.97],[-11.95,11.48]] },
    { ring: [[-12.37,21.9],[1.5,22.46],[1.83,11.77],[-11.95,11.48]] },
    { ring: [[6.91,-2.61],[12.91,-2.33],[13.69,-10.68],[6.94,-11.34]] },
    { ring: [[12.91,-2.33],[22.1,-1.84],[22.87,-10.17],[13.69,-10.68]] }
  ],
  parts: [],
  ground: {
    x: -17.9,
    z: -24.9,
    step: 6,
    nx: 9,
    h: [-0.3,-0.1,-0.1,-0.2,-0.3,-0.2,0.1,0.2,0.2,-0.7,-0.5,-0.3,-0.3,-0.2,0,0.1,0.1,0,-0.8,-0.5,-0.3,-0.2,0,0.3,0.2,0.1,-0.2,-0.7,-0.5,-0.3,-0.1,0.1,0.4,0.4,0.1,-0.1,-0.5,-0.4,-0.3,-0.1,0.3,0.5,0.5,0.2,0,-0.2,-0.1,0.1,0.4,0.6,0.6,0.6,0.3,0,0.1,0.3,0.6,1,1,0.9,0.7,0.5,0.3,0.3,0.6,1,1.5,1.5,1.3,1.1,0.9,0.7,0.6,0.9,1.4,1.7,1.9,1.7,1.5,1.3,1.1,1.2,1.4,1.8,2,2.3,2.1,1.9,1.7,1.5]
  }
};

const design = {
  front: 3,
  tone: { wall: 'd9cfae', trim: 'd9cba0', roof: 'b39a68', base: '8d7f68', glass: '5c4630', door: '4d3322', gold: 'c9a33c' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      color: 'd9cfae',
      face: {
        style: 'modern',
        bay: 3.6,
        w: 1.7,
        h: 0.44,
        sillAt: 0.32,
        lights: [2,2],
        frame: '6b4f30',
        surround: 'flat',
        trim: 'c8b273',
        glass: '5c4630'
      },
      courses: false,
      cornice: 'none',
      base: { h: 0.8, out: 0.06, color: '8d7f68' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.4,0.2,18.8,23.2,180] },
      y: 11,
      h: 0.4,
      floors: 1,
      color: 'd9cba0',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', rise: 3, over: 1.3, cap: 'd9cba0' }
    },
    {
      of: { rect: [6.5,-4.4,12,14.4,180] },
      y: 11,
      h: 0.4,
      floors: 1,
      color: 'd9cba0',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', rise: 2.3, over: 1.3, cap: 'd9cba0' }
    },
    {
      of: { rect: [-2.4,-1,8.4,9,180] },
      y: 12.6,
      h: 1.1,
      floors: 1,
      color: 'd9cba0',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', rise: 1.6, over: 0.8, cap: 'd9cba0' }
    },
    {
      of: 'plan:1',
      h: 10.2,
      floors: 3,
      color: 'd9cfae',
      face: {
        style: 'modern',
        bay: 3.4,
        w: 1.7,
        h: 0.44,
        sillAt: 0.32,
        lights: [2,2],
        frame: '6b4f30',
        surround: 'flat',
        trim: 'c8b273',
        glass: '5c4630'
      },
      courses: false,
      cornice: 'none',
      base: { h: 0.8, out: 0.06, color: '8d7f68' },
      roof: { type: 'hip', rise: 2, over: 1.3, cap: 'd9cba0' }
    },
    {
      of: 'plan:2',
      h: 6.4,
      floors: 2,
      color: 'd9d8d0',
      face: {
        style: 'modern',
        bay: 3,
        w: 1.3,
        h: 0.44,
        sillAt: 0.32,
        lights: [2,2],
        frame: '6b4f30',
        surround: 'flat',
        trim: 'c8b273',
        glass: '5c4630'
      },
      cornice: 'simple',
      corniceColor: 'd9cba0',
      base: false,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'plan:3',
      h: 3.7,
      floors: 1,
      color: 'd9d8d0',
      face: {
        style: 'modern',
        bay: 3,
        w: 1.3,
        h: 0.44,
        sillAt: 0.32,
        lights: [2,2],
        frame: '6b4f30',
        surround: 'flat',
        trim: 'c8b273',
        glass: '5c4630'
      },
      cornice: 'simple',
      corniceColor: 'd9cba0',
      base: false,
      roof: { type: 'hip', rise: 1.2, over: 0.7, cap: 'b76156', color: 'a5483f' }
    }
  ],
  parts: [
    { t: 'box', at: [0.4,0.8,-11.95], size: [0.75,10.1,0.12], color: '3a3630', deg: 180, near: 1 },
    { t: 'box', at: [-9.6,0.8,-11.95], size: [0.75,10.1,0.12], color: '3a3630', deg: 180, near: 1 },
    {
      t: 'boxes',
      color: 'c4c4bf',
      at: [[-1.6,3.95,-12.1,0.85,0.6,0.4,180],[-3.2,3.95,-12.1,0.85,0.6,0.4,180],[-6.6,3.95,-12.1,0.85,0.6,0.4,180],[-8.2,3.95,-12.1,0.85,0.6,0.4,180]],
      near: 2
    },
    { t: 'box', at: [-4.6,10.55,-12], size: [9.4,0.3,0.16], color: 'c8b273', deg: 180, near: 1 },
    { t: 'box', at: [-4.6,3.3,-13.3], size: [5,0.45,2.8], color: 'd9cba0', deg: 180, near: 1 },
    { t: 'boxes', color: 'd9d8d0', at: [[-2.4,0,-14.4,0.5,3.35,0.5,180],[-6.8,0,-14.4,0.5,3.35,0.5,180]], near: 1 },
    { t: 'box', at: [-4.6,0,-11.95], size: [2.2,2.9,0.16], color: '4d3322', deg: 180, near: 1 },
    { t: 'box', at: [-2.4,0,-15.6], size: [22,2.7,0.32], color: 'd9d8d0', deg: 180 },
    { t: 'box', at: [-2.4,2.7,-15.6], size: [22.1,0.16,0.5], color: 'c9c7bc', deg: 180, near: 1 },
    { t: 'box', at: [-2.4,0,-15.6], size: [22,0.5,0.4], color: '8d7f68', deg: 180, near: 1 },
    {
      t: 'boxes',
      color: '77736a',
      at: [[7.9,1.15,-15.78,0.24,0.42,0.05,180],[6.756,1.7,-15.78,0.24,0.42,0.05,180],[5.611,1.15,-15.78,0.24,0.42,0.05,180],[4.467,1.7,-15.78,0.24,0.42,0.05,180],[3.322,1.15,-15.78,0.24,0.42,0.05,180],[2.178,1.7,-15.78,0.24,0.42,0.05,180],[1.033,1.15,-15.78,0.24,0.42,0.05,180],[-0.111,1.7,-15.78,0.24,0.42,0.05,180],[-1.256,1.15,-15.78,0.24,0.42,0.05,180],[-2.4,1.7,-15.78,0.24,0.42,0.05,180],[-3.544,1.15,-15.78,0.24,0.42,0.05,180],[-4.689,1.7,-15.78,0.24,0.42,0.05,180],[-5.833,1.15,-15.78,0.24,0.42,0.05,180],[-6.978,1.7,-15.78,0.24,0.42,0.05,180],[-8.122,1.15,-15.78,0.24,0.42,0.05,180],[-9.267,1.7,-15.78,0.24,0.42,0.05,180],[-10.411,1.15,-15.78,0.24,0.42,0.05,180],[-11.556,1.7,-15.78,0.24,0.42,0.05,180],[-12.7,1.15,-15.78,0.24,0.42,0.05,180]],
      near: 2
    },
    { t: 'box', at: [19.7,0,-15.6], size: [4.600000000000001,2.7,0.32], color: 'd9d8d0', deg: 180 },
    { t: 'box', at: [19.7,2.7,-15.6], size: [4.700000000000001,0.16,0.5], color: 'c9c7bc', deg: 180, near: 1 },
    { t: 'box', at: [19.7,0,-15.6], size: [4.600000000000001,0.5,0.4], color: '8d7f68', deg: 180, near: 1 },
    {
      t: 'boxes',
      color: '77736a',
      at: [[21.3,1.15,-15.78,0.24,0.42,0.05,180],[20.5,1.7,-15.78,0.24,0.42,0.05,180],[19.7,1.15,-15.78,0.24,0.42,0.05,180],[18.9,1.7,-15.78,0.24,0.42,0.05,180],[18.1,1.15,-15.78,0.24,0.42,0.05,180]],
      near: 2
    },
    {
      t: 'boxes',
      color: 'd9d8d0',
      at: [[8.6,0,-15.6,0.5,3,0.5,180],[2,0,-15.6,0.5,3,0.5,180],[-5,0,-15.6,0.5,3,0.5,180],[-13.4,0,-15.6,0.5,3,0.5,180]],
      near: 1
    },
    { t: 'box', at: [9.5,0,-15.2], size: [2.4,3.6,3], color: 'd9d8d0', deg: 180 },
    { t: 'box', at: [9.5,3.6,-15.2], size: [2.9,0.25,3.5], color: 'c9c7bc', deg: 180, near: 1 },
    { t: 'box', at: [9.5,1.3,-16.73], size: [1.1,1.2,0.08], color: '3a3630', deg: 180, near: 1 },
    { t: 'box', at: [9.5,2.8,-16.75], size: [1.7,0.45,0.08], color: '3d5f8c', deg: 180, near: 2 },
    { t: 'box', at: [17,0,-15.8], size: [0.8,4.2,1.2], color: 'd9d8d0', deg: 180 },
    { t: 'box', at: [11.05,0,-15.8], size: [0.8,4.2,1.2], color: 'd9d8d0', deg: 180 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2b2b2c',
      faces: [
        [[17,4.2,-16.46],[11.05,4.2,-16.46],[11.4,5.2,-16.46],[12.6,5.9,-16.46],[14,6.15,-16.46],[15.45,5.9,-16.46],[16.65,5.2,-16.46]],
        [[17,4.2,-15.14],[11.05,4.2,-15.14],[11.4,5.2,-15.14],[12.6,5.9,-15.14],[14,6.15,-15.14],[15.45,5.9,-15.14],[16.65,5.2,-15.14]]
      ]
    },
    { t: 'box', at: [14.02,4.1,-15.8], size: [6.7,0.35,1.5], color: 'd9cba0', deg: 180, near: 1 },
    {
      t: 'boxes',
      color: '26282a',
      at: [[16.32,0.15,-15.9,0.07,3.6,0.07,180],[16.032,0.15,-15.9,0.07,3.6,0.07,180],[15.745,0.15,-15.9,0.07,3.6,0.07,180],[15.457,0.15,-15.9,0.07,3.6,0.07,180],[15.17,0.15,-15.9,0.07,3.6,0.07,180],[14.883,0.15,-15.9,0.07,3.6,0.07,180],[14.595,0.15,-15.9,0.07,3.6,0.07,180],[14.307,0.15,-15.9,0.07,3.6,0.07,180],[14.02,0.15,-15.9,0.07,3.6,0.07,180],[13.732,0.15,-15.9,0.07,3.6,0.07,180],[13.445,0.15,-15.9,0.07,3.6,0.07,180],[13.157,0.15,-15.9,0.07,3.6,0.07,180],[12.87,0.15,-15.9,0.07,3.6,0.07,180],[12.582,0.15,-15.9,0.07,3.6,0.07,180],[12.295,0.15,-15.9,0.07,3.6,0.07,180],[12.008,0.15,-15.9,0.07,3.6,0.07,180],[11.72,0.15,-15.9,0.07,3.6,0.07,180]],
      near: 2
    },
    {
      t: 'boxes',
      color: '26282a',
      at: [[14.02,0.4,-15.9,5,0.12,0.1,180],[14.02,2,-15.9,5,0.12,0.1,180],[14.02,3.6,-15.9,5,0.12,0.1,180]],
      near: 1
    },
    { t: 'turned', at: [14.02,-16.52], layers: [[4.75,0.05],[4.76,0.5]], color: 'b8923a', n: 8, near: 2 },
    {
      t: 'boxes',
      color: '6d675c',
      at: [[-9.4,0,-18,0.18,2.3,0.18,180],[-13,0,-18,0.18,2.3,0.18,180],[-9.4,0,-20.2,0.18,2,0.18,180],[-13,0,-20.2,0.18,2,0.18,180]],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a5483f',
      near: 1,
      faces: [[[-8.7,2.7,-17.2],[-13.7,2.7,-17.2],[-13.7,2,-20.9],[-8.7,2,-20.9]]]
    },
    { t: 'flag', at: [4.5,-13.6], y: 0, h: 10, color: '2f7a52', near: 1 }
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
