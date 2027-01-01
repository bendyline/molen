// Hikawa Shrine (Kawagoe): Kawagoe Hikawa Shrine: timber shrine halls under dark curved roofs, the red and white dance stage with its hip-and-gable roof, a pale stone torii and fence at the road and the very tall vermilion wooden torii.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hikawa_shrine_kawagoe',
  title: 'Hikawa Shrine (Kawagoe)',
  anchor: [139.48855862,35.92755636],
  heading: 18.43494882,
  description: 'Kawagoe Hikawa Shrine: timber shrine halls under dark curved roofs, the red and white dance stage with its hip-and-gable roof, a pale stone torii and fence at the road and the very tall vermilion wooden torii.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15,
    z: -51,
    step: 6,
    nx: 6,
    h: [-3,-2.5,-2,-1.5,-1,-0.5,-2.7,-2.2,-1.7,-1.3,-0.8,-0.3,-2.3,-2,-1.5,-1,-0.5,0,-1.9,-1.7,-1.3,-0.7,0,0.5,-1.5,-1.3,-1,-0.3,0.5,1.2,-1.4,-1.1,-0.8,0,0.9,1.7,-1.4,-1,-0.5,0.2,1.1,1.9,-1.5,-1,-0.4,0.3,1.2,2,-1.6,-1.1,-0.4,0.4,1.2,1.9,-1.7,-1.2,-0.4,0.3,1,1.7,-1.6,-1,-0.4,0.2,0.7,1.4,-1.6,-0.9,-0.3,0.1,0.5,1.1,-1.6,-0.9,-0.3,0,0.4,0.8,-1.9,-1.1,-0.4,-0.1,0.3,0.6]
  }
};

const design = {
  front: 0,
  eastern: 'jp',
  tone: { wall: '8a6a4a', trim: '6a4e36', roof: '5e6660', base: '9a968d', glass: '4a3c2c', door: '4a3424' },
  mat: { wall: 'wood_vertical', roof: 'metal_copper', base: 'stone_granite', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,-1.6,12.6,8.6,0] },
      y: 1,
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.8, h: 0.7, frame: '3c2a1c', trim: '3c2a1c', glass: '7a6448' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.8, over: 1.7, lift: 0.7, gableColor: '8a6a4a' }
    },
    {
      of: { rect: [0,-1,14.6,11.6,0] },
      h: 1,
      floors: 1,
      face: 'blank',
      color: '9a968d',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.5,-18.6,6.4,6.4,0] },
      h: 1.4,
      floors: 1,
      face: 'blank',
      color: 'e6e0d2',
      base: false,
      cornice: 'band',
      corniceColor: 'b4503a',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.5,-18.6,6.2,6.2,0] },
      y: 4.6,
      h: 0.7,
      floors: 1,
      face: 'blank',
      color: 'b4503a',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.6, over: 1.5, lift: 0.7, dir: 90, gableColor: 'e6e0d2' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-2.3,1.4,-15.9,0.3,3.3,0.3,0],[2.8,1.4,-15.9,0.3,3.3,0.3,0],[-2.3,1.4,-21.3,0.3,3.3,0.3,0],[2.8,1.4,-21.3,0.3,3.3,0.3,0]],
      color: 'b4503a'
    },
    { t: 'boxes', at: [[0.5,4,-15.85,1.7,0.65,0.15,0]], color: '241e18' },
    {
      t: 'karahafu',
      mass: 0,
      edge: 0,
      w: 5.2,
      depth: 3,
      y: 3.6,
      rise: 1,
      post: 3.6,
      posts: 2,
      color: '5e6660',
      trim: '6a4e36',
      wood: '8a6a4a'
    },
    { t: 'steps', mass: 1, edge: 0, w: 5, h: 1, n: 6, out: 0.27 },
    { t: 'torii', at: [0,17], w: 4.6, h: 5, r: 0.28, color: 'bdb8ac', top: 'bdb8ac', style: 'myojin' },
    { t: 'wall', path: [[-11,17],[-3.6,17]], h: 1, thick: 0.5, color: '8d897f' },
    { t: 'wall', path: [[3.6,17],[11,17]], h: 1, thick: 0.5, color: '8d897f' },
    {
      t: 'boxes',
      at: [[-10.8,1,17,0.18,1.1,0.18,0],[-10,1,17,0.18,1.1,0.18,0],[-9.200000000000001,1,17,0.18,1.1,0.18,0],[-8.4,1,17,0.18,1.1,0.18,0],[-7.6000000000000005,1,17,0.18,1.1,0.18,0],[-6.800000000000001,1,17,0.18,1.1,0.18,0],[-6,1,17,0.18,1.1,0.18,0],[-5.2,1,17,0.18,1.1,0.18,0],[-4.4,1,17,0.18,1.1,0.18,0],[-3.6000000000000005,1,17,0.18,1.1,0.18,0],[4.4,1,17,0.18,1.1,0.18,0],[5.199999999999999,1,17,0.18,1.1,0.18,0],[6,1,17,0.18,1.1,0.18,0],[6.800000000000001,1,17,0.18,1.1,0.18,0],[7.600000000000001,1,17,0.18,1.1,0.18,0],[8.400000000000002,1,17,0.18,1.1,0.18,0],[9.2,1,17,0.18,1.1,0.18,0],[10,1,17,0.18,1.1,0.18,0],[10.8,1,17,0.18,1.1,0.18,0]],
      color: 'bdb8ac',
      near: 2
    },
    { t: 'boxes', at: [[-7.3,1.9,17,7.4,0.14,0.24,0],[7.3,1.9,17,7.4,0.14,0.24,0]], color: 'bdb8ac', near: 1 },
    { t: 'torii', at: [-1,-46], w: 10, h: 15, r: 0.6, color: 'd2702c', top: '262422', style: 'myojin' }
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
