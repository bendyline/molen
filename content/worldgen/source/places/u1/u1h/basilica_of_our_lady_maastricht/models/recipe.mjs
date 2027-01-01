// Basilica of Our Lady, Maastricht: Basilica of Our Lady in Maastricht: a Romanesque church of dark sandstone and yellow marlstone whose west end is a tall, almost blank wall like a fortress between two slim round stair towers, with rows of arched openings only at the top; at the east a half-round choir with two arcaded galleries between two square towers, slate roofs, and a cloister on the north side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'basilica_of_our_lady_maastricht',
  title: 'Basilica of Our Lady, Maastricht',
  anchor: [5.69370823,50.84749344],
  heading: 14.03624347,
  description: 'Basilica of Our Lady in Maastricht: a Romanesque church of dark sandstone and yellow marlstone whose west end is a tall, almost blank wall like a fortress between two slim round stair towers, with rows of arched openings only at the top; at the east a half-round choir with two arcaded galleries between two square towers, slate roofs, and a cloister on the north side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -45.7,
    z: -39.3,
    step: 6,
    nx: 16,
    h: [1.1,1.1,0.8,0.5,0.2,-0.2,-0.7,-1.2,-1.7,-2.3,-2.9,-3.6,-4.2,-4.9,-5.7,-6.4,1.2,1.1,0.9,0.7,0.4,0,-0.4,-0.9,-1.5,-2.1,-2.6,-3.3,-4,-4.7,-5.4,-6.1,1.2,1.1,1,0.8,0.6,0.2,-0.2,-0.7,-1.2,-1.8,-2.3,-3,-3.7,-4.4,-5.1,-5.9,1.2,1.1,1.1,0.9,0.7,0.4,0,-0.4,-0.9,-1.5,-2.1,-2.7,-3.4,-4.2,-4.9,-5.6,1.2,1.1,1.1,0.9,0.8,0.5,0.2,-0.2,-0.7,-1.3,-1.8,-2.5,-3.2,-3.9,-4.6,-5.3,1.2,1.2,1.1,1,0.8,0.6,0.3,0,-0.5,-1,-1.6,-2.2,-2.9,-3.7,-4.4,-5.1,1.1,1.2,1.1,1,0.9,0.7,0.5,0.2,-0.3,-0.7,-1.3,-2,-2.7,-3.4,-4.1,-4.8,1.1,1.2,1.1,1,0.9,0.9,0.6,0.3,-0.1,-0.5,-1.1,-1.7,-2.4,-3.1,-3.8,-4.5,1.1,1.1,1.1,1,1,0.9,0.7,0.4,0,-0.4,-0.9,-1.5,-2.2,-2.9,-3.6,-4.2,1,1,1,1,1,0.9,0.7,0.4,0.1,-0.3,-0.8,-1.4,-2,-2.7,-3.3,-4,1,1,1,1,1,0.9,0.7,0.4,0.2,-0.2,-0.6,-1.2,-1.8,-2.5,-3.1,-3.8,0.9,1,1,1,1,0.8,0.7,0.4,0.2,-0.2,-0.6,-1.1,-1.7,-2.3,-3,-3.6,0.8,0.9,0.9,0.9,0.9,0.8,0.6,0.4,0.2,-0.2,-0.6,-1.1,-1.7,-2.2,-2.9,-3.5,0.7,0.8,0.8,0.8,0.8,0.7,0.6,0.4,0.1,-0.2,-0.6,-1.1,-1.7,-2.2,-2.8,-3.4,0.6,0.7,0.7,0.7,0.6,0.6,0.5,0.3,0,-0.3,-0.7,-1.2,-1.7,-2.3,-2.8,-3.4]
  }
};

const design = {
  front: 0,
  bury: 1.4,
  tone: { wall: '9d8d78', wall2: 'cbb68e', trim: 'c2ae88', base: '877a68', roof: '5c6168', glass: '36393b', door: '4a3a2c' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_limestone', trim: 'stone_limestone', base: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { rect: [-27.86,24.67,8.4,14.2,-19.1] },
      h: 32,
      floors: [8,8,6.6,4.7,4.7],
      face: {
        bay: 2.05,
        w: 1.15,
        h: 0.66,
        sillAt: 0.14,
        head: 'round',
        lights: [1,1],
        surround: 'arch',
        trim: 'cbb68e',
        glass: '6e6354',
        rows: {
          "0": null,
          "1": { style: 'slits', bay: 4.6, w: 0.4, h: 0.16 },
          "2": { style: 'slits', bay: 4.6, w: 0.4, h: 0.18 },
          "4": {
            bay: 2.3,
            w: 1.15,
            h: 0.66,
            sillAt: 0.14,
            head: 'round',
            lights: [1,1],
            surround: 'arch',
            trim: 'cbb68e',
            glass: '2f2f2e'
          }
        }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [3,4],
      cornice: 'corbel',
      roof: { type: 'gable', dir: 70.9, pitch: 46, verge: 'coped' }
    },
    {
      of: { rect: [-7.64,17.67,35.6,10.8,-19.1] },
      h: 17.4,
      floors: [11.8,5.6],
      slot: 'wall2',
      face: {
        style: 'romanesque',
        bay: 5,
        w: 1.4,
        h: 0.56,
        sillAt: 0.22,
        lights: [1,2],
        surround: 'arch',
        trim: 'cbb68e',
        rows: { "0": null }
      },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 44, over: 0.2 }
    },
    {
      of: { rect: [-7.83,17.74,35.2,25,-19.1] },
      h: 7.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.8, h: 0.52, sillAt: 0.3, lights: [2,3], surround: 'arch', trim: 'cbb68e' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 0.5,
      roof: { type: 'gable', pitch: 24, over: 0.2, maxGable: 30 }
    },
    {
      of: { rect: [16.74,9.23,13,43.4,-19.1] },
      h: 16.6,
      floors: [6,5,5.6],
      face: {
        style: 'romanesque',
        bay: 4.6,
        w: 1.1,
        h: 0.5,
        sillAt: 0.3,
        lights: [1,2],
        surround: 'arch',
        trim: 'cbb68e',
        rows: {
          "0": { style: 'romanesque', bay: 3.4, w: 0.9, h: 0.3, sillAt: 0.3, lights: [1,2], surround: 'arch', trim: 'cbb68e', n: 1 }
        }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'gable', dir: 70.9, pitch: 46, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [24.02,6.71,6,12.4,-19.1] },
      h: 17.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', dir: -19.1, pitch: 44, verge: 'coped' }
    },
    {
      of: { circle: [26,6.02,6.6,16,-19.1] },
      y: 0.02,
      h: 15.8,
      floors: [6.6,5,4.2],
      slot: 'wall2',
      face: {
        bay: 2.4,
        w: 1.5,
        h: 0.66,
        sillAt: 0.14,
        head: 'round',
        lights: [1,1],
        surround: 'arch',
        trim: 'cbb68e',
        glass: '4a443a',
        rows: {
          "0": { style: 'romanesque', bay: 2.55, w: 0.9, h: 0.5, sillAt: 0.3, lights: [1,2], surround: 'arch', trim: 'cbb68e' }
        }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.4, over: 0.3 }
    },
    {
      of: { circle: [24.4,6.58,10.1,14,-19.1] },
      y: 0.02,
      h: 6.4,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.3, lights: [1,2], surround: 'arch', trim: 'cbb68e' },
      base: { h: 1, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 0.5,
      roof: { type: 'cone', rise: 4.2 }
    },
    {
      of: { circle: [30.13,24.06,3.6,10,-19.1] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 2, w: 0.7, h: 0.5, sillAt: 0.3, lights: [1,2], surround: 'arch', trim: 'cbb68e' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 0.5,
      roof: { type: 'cone', rise: 3 }
    },
    {
      of: { circle: [18.47,-10.84,3.6,10,-19.1] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 2, w: 0.7, h: 0.5, sillAt: 0.3, lights: [1,2], surround: 'arch', trim: 'cbb68e' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'corbel',
      corniceScale: 0.5,
      roof: { type: 'cone', rise: 3 }
    },
    {
      of: { ring: [[-9,-21],[-6.4,-22.4],[-8.4,-31.6],[-9.3,-34.4],[-28.9,-24.3],[-33.2,-19],[-31.4,-13.3],[-25,-15.4]] },
      h: 7.2,
      floors: [4.4,2.8],
      slot: 'wall2',
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.6,
        h: 0.62,
        sillAt: 0.24,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { style: 'cottage', bay: 3.6, w: 0.8, h: 0.42 } }
      },
      base: { h: 0.5, out: 0.12 },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'hip', pitch: 42, over: 0.25 }
    },
    {
      of: { ring: [[-25.4,2.8],[-19.5,0.4],[-25,-15.2],[-31.2,-13.2]] },
      h: 7.2,
      floors: [4.4,2.8],
      slot: 'wall2',
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.6,
        h: 0.62,
        sillAt: 0.24,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { style: 'cottage', bay: 3.6, w: 0.8, h: 0.42 } }
      },
      base: { h: 0.5, out: 0.12 },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'hip', pitch: 42, over: 0.25 }
    },
    {
      of: { ring: [[-1.1,0.6],[4.4,-1],[2.6,-12],[4,-16.6],[3.8,-23.6],[-8.8,-21]] },
      h: 7.2,
      floors: [4.4,2.8],
      slot: 'wall2',
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.6,
        h: 0.62,
        sillAt: 0.24,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { style: 'cottage', bay: 3.6, w: 0.8, h: 0.42 } }
      },
      base: { h: 0.5, out: 0.12 },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'hip', pitch: 42, over: 0.25 }
    },
    {
      of: { ring: [[-34.3,6.2],[-25.8,2.8],[-31.4,-13.6],[-40.6,-11.6]] },
      h: 8.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.52, surround: 'flat' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, verge: 'coped' }
    },
    {
      of: { rect: [-28.2,9.02,10,7.8,-19.1] },
      h: 9.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'gothic', bay: 4.6, w: 2, h: 0.52, sillAt: 0.34, lights: [3,3], surround: 'arch' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', dir: -19.1, pitch: 46, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-31.56,16.43],
      n: 12,
      w: 5.5,
      deg: -19.1,
      h: 36,
      stages: [2.6,1,1,1],
      shrink: 1,
      face: { bay: 99, n: 1, w: 0.34, h: 0.1, lights: [1,1], surround: 'none' },
      faces: { "2": { bay: 99, n: 1, w: 0.8, h: 0.6, sillAt: 0.2, head: 'round', lights: [1,1], surround: 'none' } },
      belfry: { n: 1, w: 0.8, h: 0.6, sillAt: 0.2, lights: [1,1], surround: 'none' },
      color: 'a08f79',
      cornice: 'corbel',
      top: 'cone',
      topH: 5.4,
      topColor: 'b9a582',
      topSlot: 'wall2',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'tower',
      at: [-25.67,33.44],
      n: 12,
      w: 5.5,
      deg: -19.1,
      h: 36,
      stages: [2.6,1,1,1],
      shrink: 1,
      face: { bay: 99, n: 1, w: 0.34, h: 0.1, lights: [1,1], surround: 'none' },
      faces: { "2": { bay: 99, n: 1, w: 0.8, h: 0.6, sillAt: 0.2, head: 'round', lights: [1,1], surround: 'none' } },
      belfry: { n: 1, w: 0.8, h: 0.6, sillAt: 0.2, lights: [1,1], surround: 'none' },
      color: '9d8d78',
      cornice: 'corbel',
      top: 'cone',
      topH: 5.4,
      topColor: 'b9a582',
      topSlot: 'wall2',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'tower',
      at: [21.04,-2.2],
      w: 6,
      d: 6,
      deg: -19.1,
      y: 0.02,
      h: 21,
      stages: 3,
      shrink: 1,
      face: { bay: 99, n: 1, w: 0.7, h: 0.4, head: 'round', lights: [1,1], surround: 'arch' },
      belfry: { n: 2, w: 0.95, h: 0.6, sillAt: 0.2, lights: [1,1] },
      cornice: 'corbel',
      top: 'pyramid',
      topH: 5.6,
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'tower',
      at: [27.19,15.56],
      w: 6,
      d: 6,
      deg: -19.1,
      y: 0.02,
      h: 24,
      stages: 3,
      shrink: 1,
      face: { bay: 99, n: 1, w: 0.7, h: 0.4, head: 'round', lights: [1,1], surround: 'arch' },
      belfry: { n: 2, w: 0.95, h: 0.6, sillAt: 0.2, lights: [1,1] },
      cornice: 'corbel',
      top: 'pyramid',
      topH: 5.6,
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'cupola',
      near: 1,
      at: [16.74,9.23],
      y: 23.4,
      r: 1.2,
      n: 8,
      drum: 2,
      rise: 4.4,
      shape: 'spire',
      slot: 'roof',
      dome: '5c6168',
      finial: 'cross',
      finialH: 1.4
    },
    { t: 'portal', mass: 2, edge: 0, u: 0.72, w: 5.4, h: 6.4, d: 1.6, rise: 2.4, doorW: 2.2, doorH: 4, slot: 'wall2' },
    { t: 'door', mass: 13, edge: 3, w: 2.2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'buttresses', near: 1, mass: 2, edges: [0], bay: 5, w: 0.8, d: 0.5, h: 7 },
    { t: 'buttresses', near: 1, mass: 0, edges: [3], bay: 3.6, w: 0.9, d: 0.25, h: 21.4 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
