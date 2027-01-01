// Tamworth Castle: Tamworth Castle: a round red-brown shell wall with battlements on its mound, a square Norman tower and gabled brick house ranges inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tamworth_castle',
  title: 'Tamworth Castle',
  anchor: [-1.69674963,52.63260331],
  heading: 90,
  description: 'Tamworth Castle: a round red-brown shell wall with battlements on its mound, a square Norman tower and gabled brick house ranges inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22,
    z: -22.8,
    step: 6,
    nx: 9,
    h: [-2.7,-2.5,-2.7,-2.9,-3.5,-4.1,-4.9,-5.7,-6.6,-1.8,-1.5,-1.6,-1.9,-2.6,-3.4,-4.4,-5.3,-6.3,-0.9,-0.5,-0.6,-0.9,-1.7,-2.7,-3.8,-4.9,-6,0.1,0.6,0.4,0.1,-0.8,-1.9,-3.2,-4.5,-5.7,0.7,1.2,1.1,0.8,-0.2,-1.4,-2.8,-4.2,-5.6,1.1,1.8,1.6,1.4,0.3,-0.9,-2.5,-4,-5.5,1,1.6,1.5,1.2,0.1,-1.1,-2.7,-4.2,-5.7,0.7,1.3,1.2,0.9,-0.2,-1.4,-3,-4.5,-6,-0.2,0.4,0.2,0,-1.1,-2.2,-3.7,-5.1,-6.4]
  }
};

const design = {
  tone: { wall: 'a55a42', wall2: 'a08a74', trim: 'cbb79a', roof: '7a4e3e', base: '85604e', glass: '323a42', door: '3a281e' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'tile_flat', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-5,-6,14,8,0] },
      y: 0.02,
      h: 10,
      floors: 3,
      face: { bay: 3, w: 1.8, h: 0.5, lights: [4,3], surround: 'hood', head: 'flat', trim: 'cbb79a', frame: 'cbb79a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, verge: 'coped', gableColor: 'a55a42' }
    },
    {
      of: { rect: [-8,4,8,14,0] },
      y: 0.02,
      h: 10,
      floors: 3,
      face: { bay: 3, w: 1.8, h: 0.5, lights: [4,3], surround: 'hood', head: 'flat', trim: 'cbb79a', frame: 'cbb79a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.2, verge: 'coped', gableColor: 'a55a42' }
    },
    {
      of: { rect: [1.5,9.75,15,7.5,0] },
      y: 0.02,
      h: 10,
      floors: 3,
      face: { bay: 3, w: 1.8, h: 0.5, lights: [4,3], surround: 'hood', head: 'flat', trim: 'cbb79a', frame: 'cbb79a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, verge: 'coped', gableColor: 'a55a42' }
    },
    {
      of: { rect: [13.6,-5,7.199999999999999,7,0] },
      y: 0.02,
      h: 13.2,
      floors: 3,
      face: { bay: 3, w: 1.8, h: 0.5, lights: [4,3], surround: 'hood', head: 'flat', trim: 'cbb79a', frame: 'cbb79a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, verge: 'coped', gableColor: 'a55a42' }
    },
    {
      of: { rect: [10,-13.5,10,10,0] },
      y: 0.04,
      h: 18,
      floors: 4,
      slot: 'wall2',
      face: { style: 'romanesque', bay: 5, w: 1.3, h: 0.42, rows: { "0": 'blank', "1": 'slits' } },
      base: { h: 2, out: 0.5 },
      quoins: '8a6654',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1.3, gap: 1, h: 1 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[14.6,-8.2],[16.4,-2.2],[16.3,3.4],[13.9,10.7],[8.3,15.2],[4.7,16.6],[-1.9,17],[-8.4,15.4],[-14,12.1],[-16.7,6.3],[-16.9,-1.5],[-15.5,-7.5],[-11.7,-12.7],[-8.4,-15.2],[-2.8,-17.2],[2.8,-17.4],[8.1,-15.8]],
      h: 10,
      thick: 2,
      crenel: { w: 1.3, gap: 1, h: 1 },
      color: '8f5c4c'
    },
    { t: 'bands', mass: 4, edges: 'all', ys: [6,12], h: 0.3, d: 0.1, color: 'cbb79a' },
    { t: 'flag', at: [10,19,-13.5], h: 6, color: 'f0ece4' },
    { t: 'chimneys', at: [[-9,-6,15.5,1,1.4],[-8,7,15.5,1.4,1],[4,10,15.5,1,1.4]], color: '8e4a38', pots: 2 },
    { t: 'door', mass: 4, edge: 1, w: 1.8, h: 3.4, head: 'round', surround: 'arch' }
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
