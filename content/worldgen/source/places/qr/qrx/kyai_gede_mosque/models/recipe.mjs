// Kyai Gede Mosque: Ironwood mosque raised on posts: a broad weathered shingle roof over an open veranda, a second low tier and a square lantern with a pointed cap; a smaller hall with its own lantern stands beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kyai_gede_mosque',
  title: 'Kyai Gede Mosque',
  anchor: [111.444346,-2.4858],
  heading: 73,
  description: 'Ironwood mosque raised on posts: a broad weathered shingle roof over an open veranda, a second low tier and a square lantern with a pointed cap; a smaller hall with its own lantern stands beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.3,
    z: -13.3,
    step: 6,
    nx: 7,
    h: [-0.1,-0.5,-0.9,-1,-0.9,-0.7,-0.6,0.3,0,-0.4,-0.6,-0.8,-1,-1.2,0.7,0.4,0.1,-0.2,-0.4,-0.7,-1,1.2,1,0.6,0.2,-0.1,-0.4,-0.6,1.8,1.6,1.2,0.7,0.2,0,-0.2,2.4,2.2,1.8,1.5,1,0.7,0.4]
  }
};

const design = {
  tone: { wall: '6b594a', trim: '544539', roof: '625a52', base: '7a6a58', glass: '26221e', door: '3c2f26', wall2: '75614f' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-3,0,12.6,12.6,0] },
      y: 1.2,
      h: 3.4,
      face: { style: 'slits', bay: 2.6, w: 0.8, h: 0.5, sillAt: 0.25 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 25, over: 3, top: 6.9 }
    },
    {
      of: { rect: [-3,0,9,9,0] },
      y: 6,
      h: 2,
      face: { style: 'slits', bay: 1.1, w: 0.45, h: 0.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 1.5, top: 9.2 }
    },
    {
      of: { rect: [-3,0,4.2,4.2,0] },
      y: 8.6,
      h: 2.3,
      face: { style: 'slits', bay: 1.3, w: 0.55 },
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 2.6, over: 1 }
    },
    {
      of: { rect: [10.2,-1,7.6,8.4,0] },
      y: 1.2,
      h: 3.6,
      face: { style: 'slits', bay: 3, w: 0.8, h: 0.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 1.3, top: 6.6 }
    },
    {
      of: { rect: [10.2,-1,3.9,3.9,0] },
      y: 6,
      h: 2.5,
      face: { style: 'slits', bay: 1.2, w: 0.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 2.2, over: 0.8 }
    },
    {
      of: { rect: [-3,0,13.8,13.8,0] },
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      color: '3e342c',
      y: 0
    },
    {
      of: { rect: [10.2,-1,6.6,7.4,0] },
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      color: '3e342c',
      y: 0
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0,1,3],
      depth: 2.7,
      h: 3.4,
      bay: 2.7,
      r: 0.17,
      roof: 0,
      order: 'square',
      rail: true
    },
    {
      t: 'boxes',
      at: [[-11.7,0,-8.7,0.34,1.25,0.34],[-11.7,0,-5.799999999999999,0.34,1.25,0.34],[-11.7,0,-2.8999999999999995,0.34,1.25,0.34],[-11.7,0,0,0.34,1.25,0.34],[-11.7,0,2.9000000000000004,0.34,1.25,0.34],[-11.7,0,5.800000000000001,0.34,1.25,0.34],[-11.7,0,8.7,0.34,1.25,0.34],[-8.799999999999999,0,-8.7,0.34,1.25,0.34],[-8.799999999999999,0,-5.799999999999999,0.34,1.25,0.34],[-8.799999999999999,0,-2.8999999999999995,0.34,1.25,0.34],[-8.799999999999999,0,0,0.34,1.25,0.34],[-8.799999999999999,0,2.9000000000000004,0.34,1.25,0.34],[-8.799999999999999,0,5.800000000000001,0.34,1.25,0.34],[-8.799999999999999,0,8.7,0.34,1.25,0.34],[-5.8999999999999995,0,-8.7,0.34,1.25,0.34],[-5.8999999999999995,0,-5.799999999999999,0.34,1.25,0.34],[-5.8999999999999995,0,-2.8999999999999995,0.34,1.25,0.34],[-5.8999999999999995,0,0,0.34,1.25,0.34],[-5.8999999999999995,0,2.9000000000000004,0.34,1.25,0.34],[-5.8999999999999995,0,5.800000000000001,0.34,1.25,0.34],[-5.8999999999999995,0,8.7,0.34,1.25,0.34],[-3,0,-8.7,0.34,1.25,0.34],[-3,0,-5.799999999999999,0.34,1.25,0.34],[-3,0,-2.8999999999999995,0.34,1.25,0.34],[-3,0,0,0.34,1.25,0.34],[-3,0,2.9000000000000004,0.34,1.25,0.34],[-3,0,5.800000000000001,0.34,1.25,0.34],[-3,0,8.7,0.34,1.25,0.34],[-0.09999999999999964,0,-8.7,0.34,1.25,0.34],[-0.09999999999999964,0,-5.799999999999999,0.34,1.25,0.34],[-0.09999999999999964,0,-2.8999999999999995,0.34,1.25,0.34],[-0.09999999999999964,0,0,0.34,1.25,0.34],[-0.09999999999999964,0,2.9000000000000004,0.34,1.25,0.34],[-0.09999999999999964,0,5.800000000000001,0.34,1.25,0.34],[-0.09999999999999964,0,8.7,0.34,1.25,0.34],[2.8000000000000007,0,-8.7,0.34,1.25,0.34],[2.8000000000000007,0,-5.799999999999999,0.34,1.25,0.34],[2.8000000000000007,0,-2.8999999999999995,0.34,1.25,0.34],[2.8000000000000007,0,0,0.34,1.25,0.34],[2.8000000000000007,0,2.9000000000000004,0.34,1.25,0.34],[2.8000000000000007,0,5.800000000000001,0.34,1.25,0.34],[2.8000000000000007,0,8.7,0.34,1.25,0.34],[5.699999999999999,0,-8.7,0.34,1.25,0.34],[5.699999999999999,0,-5.799999999999999,0.34,1.25,0.34],[5.699999999999999,0,-2.8999999999999995,0.34,1.25,0.34],[5.699999999999999,0,0,0.34,1.25,0.34],[5.699999999999999,0,2.9000000000000004,0.34,1.25,0.34],[5.699999999999999,0,5.800000000000001,0.34,1.25,0.34],[5.699999999999999,0,8.7,0.34,1.25,0.34]],
      color: '54463a'
    },
    {
      t: 'boxes',
      at: [[6.8,0,-4.8,0.34,1.25,0.34],[6.8,0,-2.2666666666666666,0.34,1.25,0.34],[6.8,0,0.2666666666666666,0.34,1.25,0.34],[6.8,0,2.799999999999999,0.34,1.25,0.34],[9.066666666666666,0,-4.8,0.34,1.25,0.34],[9.066666666666666,0,-2.2666666666666666,0.34,1.25,0.34],[9.066666666666666,0,0.2666666666666666,0.34,1.25,0.34],[9.066666666666666,0,2.799999999999999,0.34,1.25,0.34],[11.333333333333332,0,-4.8,0.34,1.25,0.34],[11.333333333333332,0,-2.2666666666666666,0.34,1.25,0.34],[11.333333333333332,0,0.2666666666666666,0.34,1.25,0.34],[11.333333333333332,0,2.799999999999999,0.34,1.25,0.34],[13.6,0,-4.8,0.34,1.25,0.34],[13.6,0,-2.2666666666666666,0.34,1.25,0.34],[13.6,0,0.2666666666666666,0.34,1.25,0.34],[13.6,0,2.799999999999999,0.34,1.25,0.34]],
      color: '54463a'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 2.5 },
    { t: 'finial', at: [-3,0], y: 13.4, kind: 'spire', h: 1 },
    { t: 'finial', at: [10.2,-1], y: 10.6, kind: 'spire', h: 0.8 },
    { t: 'steps', mass: 0, edge: 0, w: 3, h: 1.2, n: 4, out: 0.4 }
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
