// Inverness Cathedral: Inverness Cathedral (St Andrew's): a red sandstone Gothic church with two flat-topped west towers, slate roofs and an octagonal chapter house with a pointed roof. The planned spires were never built.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'inverness_cathedral',
  title: 'Inverness Cathedral',
  anchor: [-4.22912154,57.47448581],
  heading: 13.39249775,
  description: 'Inverness Cathedral (St Andrew\'s): a red sandstone Gothic church with two flat-topped west towers, slate roofs and an octagonal chapter house with a pointed roof. The planned spires were never built.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 21,
  tone: { wall: '9d6e62', trim: 'b8968a', roof: '565c66', base: '80584e', glass: '39424e', door: '4e3322' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.95,-2,10.4,38,0] },
      h: 13,
      floors: [7.6,5.4],
      face: { style: 'lancet', bay: 4.2, w: 1.1, h: 0.6, rows: { "0": 'blank' } },
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-8.4,-1,4.5,31,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.9, h: 0.62, lights: [2,3] },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 26 }
    },
    {
      of: { rect: [6.5,-1,4.5,31,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.9, h: 0.62, lights: [2,3] },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 26 }
    },
    {
      of: { rect: [-1.1,8,21.6,10.4,0] },
      h: 10.5,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.4, h: 0.62, lights: [3,3] },
      base: { h: 1, out: 0.15 },
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'coped', maxGable: 14 },
      y: 0.02
    },
    {
      of: { ring: [[-6.7,13],[5.7,13],[5.7,20.6],[2.4,23.4],[-3.6,23.4],[-6.7,19.8]] },
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 1, h: 0.6 },
      base: { h: 1, out: 0.15 },
      roof: { type: 'hip', pitch: 45 }
    },
    {
      of: { circle: [9,20.8,3.5,8,22.5] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 2, w: 1, h: 0.62 },
      base: { h: 0.9, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.4, finial: 'cross' }
    },
    {
      of: { rect: [-0.95,-21.5,6,5,0] },
      h: 15,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-7.8,-20.6],
      w: 7.6,
      h: 29.5,
      stages: [1.35,0.75,1.05],
      shrink: 0.99,
      belfry: { n: 2, w: 1.5, h: 0.74, head: 'pointed' },
      buttress: 1,
      pinnacles: 1.6,
      top: 'flat',
      deg: 0
    },
    {
      t: 'tower',
      at: [5.9,-20.6],
      w: 7.6,
      h: 29.5,
      stages: [1.35,0.75,1.05],
      shrink: 0.99,
      belfry: { n: 2, w: 1.5, h: 0.74, head: 'pointed' },
      buttress: 1,
      pinnacles: 1.6,
      top: 'flat',
      deg: 0
    },
    { t: 'window', at: [-7.8,-24.5], deg: 180, y: 5, w: 2.2, h: 5.6, head: 'pointed', lights: [2,4] },
    { t: 'door', at: [-7.8,-24.5], deg: 180, w: 1.6, h: 3, head: 'pointed', surround: 'arch' },
    { t: 'window', at: [-7.8,-24.5], deg: 180, y: 12.6, w: 2, h: 3.8, head: 'pointed', lights: [2,2] },
    { t: 'window', at: [5.9,-24.5], deg: 180, y: 5, w: 2.2, h: 5.6, head: 'pointed', lights: [2,4] },
    { t: 'door', at: [5.9,-24.5], deg: 180, w: 1.6, h: 3, head: 'pointed', surround: 'arch' },
    { t: 'window', at: [5.9,-24.5], deg: 180, y: 12.6, w: 2, h: 3.8, head: 'pointed', lights: [2,2] },
    { t: 'door', at: [-0.95,-24.15], deg: 180, w: 2.8, h: 4.6, head: 'pointed', surround: 'arch', steps: 3 },
    { t: 'window', at: [-0.95,-24.1], deg: 180, y: 6.6, w: 4.2, h: 7.8, head: 'pointed', lights: [4,5] },
    { t: 'rose', at: [-0.95,-24.1], deg: 180, y: 17, r: 0.9, petals: 6 },
    { t: 'buttresses', mass: 1, edges: 'all', bay: 4.4, w: 0.8, d: 0.8, h: 6.4 },
    { t: 'buttresses', mass: 2, edges: 'all', bay: 4.4, w: 0.8, d: 0.8, h: 6.4 },
    { t: 'finial', at: [-0.95,13], y: 19.6, h: 1.4, kind: 'cross' }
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
