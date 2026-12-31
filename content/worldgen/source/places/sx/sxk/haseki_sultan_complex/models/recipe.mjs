// Haseki Sultan Complex: The Haseki Sultan mosque and its complex in Istanbul: grey stone walls under lead roofs, two equal domes on windowed octagonal drums, an arched porch with small domes, one slender minaret and the tall octagonal chimneys of the side ranges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haseki_sultan_complex',
  title: 'Haseki Sultan Complex',
  anchor: [28.941919,41.008591],
  heading: 332,
  description: 'The Haseki Sultan mosque and its complex in Istanbul: grey stone walls under lead roofs, two equal domes on windowed octagonal drums, an arched porch with small domes, one slender minaret and the tall octagonal chimneys of the side ranges.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.28,-12.4],[-0.58,-9.22],[-1.79,-13.17],[-20.38,-7.49],[-14.49,11.2],[11.09,3.37],[10.06,12.52],[19.01,13.45],[20.74,0.59],[12.91,-0.51]]
    }
  ],
  parts: [],
  ground: {
    x: -33.7,
    z: -43,
    step: 6,
    nx: 11,
    h: [0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-1.1,-1.4,-1.7,0.3,0.2,0,-0.1,-0.2,-0.4,-0.6,-0.8,-1.1,-1.4,-1.7,0.5,0.4,0.2,0,-0.2,-0.3,-0.5,-0.8,-1.1,-1.4,-1.7,0.8,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.7,-1,-1.3,-1.6,0.9,0.7,0.5,0.2,0,-0.2,-0.4,-0.7,-1,-1.3,-1.6,1.1,0.9,0.6,0.4,0.2,-0.1,-0.3,-0.6,-0.9,-1.2,-1.5,1.2,1,0.7,0.5,0.3,0,-0.3,-0.5,-0.8,-1.1,-1.5,1.3,1.1,0.8,0.6,0.4,0.1,-0.1,-0.4,-0.7,-1,-1.3,1.4,1.2,0.9,0.7,0.5,0.3,0,-0.3,-0.6,-0.9,-1.2,1.5,1.2,1,0.8,0.6,0.4,0.1,-0.1,-0.4,-0.8,-1.1,1.5,1.3,1.1,0.9,0.7,0.5,0.2,-0.1,-0.4,-0.7,-1,1.5,1.3,1.1,0.9,0.8,0.5,0.3,0,-0.3,-0.6,-0.9,1.5,1.3,1.2,1,0.8,0.6,0.3,0,-0.3,-0.6,-0.9,1.4,1.3,1.1,1,0.8,0.6,0.3,0,-0.2,-0.5,-0.8]
  }
};

const design = {
  front: 2,
  tone: { wall: 'a29785', trim: 'bdb3a0', roof: '7c848a', base: '857b6c', glass: '2c3236', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: [4.6,4.8],
      face: { style: 'islamic', bay: 3.6, w: 1.1, h: 0.5, sillAt: 0.3, rows: { "0": { head: 'flat', h: 0.56 } } },
      base: { h: 0.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[1.5,-32.9],[-14.1,-38.6],[-18.3,-27.3],[-11.8,-24.6],[-11,-26.5],[-2.8,-25.2],[-4,-21.5],[-3,-21]] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'islamic', bay: 3.6, w: 1.1, h: 0.4, sillAt: 0.3, rows: {  } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-26.4,4.8,6,11,0] },
      y: 0.04,
      h: 5.8,
      floors: 1,
      face: { style: 'islamic', bay: 3.6, w: 1.1, h: 0.4, sillAt: 0.3, rows: {  } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-22.5,18.5,11,8,-28] },
      y: 0.06,
      h: 5.2,
      floors: 1,
      face: { style: 'islamic', bay: 3.6, w: 1.1, h: 0.4, sillAt: 0.3, rows: {  } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 14 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-10.8,0.6],
      r: 5.7,
      y: 9.4,
      drum: 2.2,
      rise: 4.104,
      shape: 'dome',
      n: 8,
      wins: 8,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [1.2,-3],
      r: 5.7,
      y: 9.4,
      drum: 2.2,
      rise: 4.104,
      shape: 'dome',
      n: 8,
      wins: 8,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      finial: 'spire'
    },
    { t: 'arcade', mass: 0, edge: 2, depth: 3.6, h: 6, bay: 3.9, w: 2.9, open: 4.4, thick: 0.5, roofColor: '7c848a' },
    {
      t: 'dome',
      at: [-18.27,-9.975000000000001],
      r: 1.7,
      y: 6.2,
      drum: 0.3,
      rise: 1.2,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-13.489999999999998,-11.425],
      r: 1.7,
      y: 6.2,
      drum: 0.3,
      rise: 1.2,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-8.71,-12.875],
      r: 1.7,
      y: 6.2,
      drum: 0.3,
      rise: 1.2,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-3.9299999999999997,-14.325],
      r: 1.7,
      y: 6.2,
      drum: 0.3,
      rise: 1.2,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      near: 1
    },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 3.6, head: 'pointed', surround: 'bdb3a0', hood: true },
    { t: 'minaret', at: [13,9.2], r: 1.25, h: 30, balconies: 1, top: 'cone', topColor: '7c848a', color: 'b4ab98' },
    {
      t: 'turned',
      at: [-12,-35.5],
      n: 6,
      near: 1,
      color: '9b9283',
      layers: [[0,0.75],[9.2,0.62],[9.2,0.82],[9.45,0.82],[9.45,0.6],[10.3,0.55],[10.3,0.8],[10.9,0.1]]
    },
    {
      t: 'turned',
      at: [-8.4,-34.2],
      n: 6,
      near: 1,
      color: '9b9283',
      layers: [[0,0.75],[9.2,0.62],[9.2,0.82],[9.45,0.82],[9.45,0.6],[10.3,0.55],[10.3,0.8],[10.9,0.1]]
    },
    {
      t: 'turned',
      at: [-4.8,-32.9],
      n: 6,
      near: 1,
      color: '9b9283',
      layers: [[0,0.75],[9.2,0.62],[9.2,0.82],[9.45,0.82],[9.45,0.6],[10.3,0.55],[10.3,0.8],[10.9,0.1]]
    },
    {
      t: 'turned',
      at: [-1.2,-31.6],
      n: 6,
      near: 1,
      color: '9b9283',
      layers: [[0,0.75],[9.2,0.62],[9.2,0.82],[9.45,0.82],[9.45,0.6],[10.3,0.55],[10.3,0.8],[10.9,0.1]]
    },
    {
      t: 'turned',
      at: [-27,2],
      n: 6,
      near: 1,
      color: '9b9283',
      layers: [[0,0.75],[8.7,0.62],[8.7,0.82],[8.95,0.82],[8.95,0.6],[9.8,0.55],[9.8,0.8],[10.4,0.1]]
    },
    {
      t: 'turned',
      at: [-27,7],
      n: 6,
      near: 1,
      color: '9b9283',
      layers: [[0,0.75],[8.7,0.62],[8.7,0.82],[8.95,0.82],[8.95,0.6],[9.8,0.55],[9.8,0.8],[10.4,0.1]]
    },
    {
      t: 'turned',
      at: [-24.5,0.6],
      n: 6,
      near: 1,
      color: '9b9283',
      layers: [[0,0.75],[8.7,0.62],[8.7,0.82],[8.95,0.82],[8.95,0.6],[9.8,0.55],[9.8,0.8],[10.4,0.1]]
    },
    {
      t: 'dome',
      at: [-12.5,-30.5],
      r: 2.4,
      y: 5.8,
      drum: 0.6,
      rise: 1.6,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-6,-28.5],
      r: 2.4,
      y: 5.8,
      drum: 0.6,
      rise: 1.6,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-26,4.5],
      r: 2.4,
      y: 5.8,
      drum: 0.6,
      rise: 1.6,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '7c848a',
      color: 'a29785',
      lantern: false,
      near: 1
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
