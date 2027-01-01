// Gotland Museum: Gotland Museum (Fornsalen) on Strandgatan in Visby: ochre-yellow old houses with white window frames, red tiled roofs, dark upright MUSEUM banners and an arched gateway beside the street front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gotland_museum',
  title: 'Gotland Museum',
  anchor: [18.29253573,57.6397251],
  heading: -60.255,
  description: 'Gotland Museum (Fornsalen) on Strandgatan in Visby: ochre-yellow old houses with white window frames, red tiled roofs, dark upright MUSEUM banners and an arched gateway beside the street front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-17.32,4.26],[-7.09,4.12],[-7.05,7.41],[17,7.29],[16.98,-7.24],[-17.38,-7.11]]}],
  parts: [],
  ground: {
    x: -26,
    z: -11.7,
    step: 6,
    nx: 9,
    h: [0.4,0.2,0,-0.2,-0.4,-0.5,-0.6,-0.7,-0.7,0.7,0.4,0.2,0,-0.2,-0.3,-0.4,-0.4,-0.4,0.9,0.6,0.4,0.2,0.1,-0.1,-0.1,-0.1,-0.1,1,0.8,0.5,0.3,0.3,0.3,0.2,0.2,0.2,1.1,0.9,0.7,0.6,0.6,0.6,0.6,0.6,0.6]
  }
};

const design = {
  front: 4,
  tone: { wall: 'cd9845', trim: 'ece6d6', base: '8f887a', roof: 'a65a42', glass: '33414a', door: '3a3a30' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      base: { h: 0.7, out: 0.1 },
      courses: false,
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.1, w: 1.1, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'flat', frame: 'ece6d6' },
      roof: { type: 'gable', pitch: 40, over: 0.35, maxGable: 20 }
    },
    {
      of: { rect: [-12.7,-1.45,9.7,11.9,0] },
      h: 10.2,
      floors: 3,
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.1, w: 1.05, h: 0.5, sillAt: 0.24, lights: [2,3], surround: 'flat', frame: 'ece6d6' },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'sign',
      at: [-10,-7.5],
      deg: 180,
      y: 2.3,
      h: 0.48,
      gap: 0.25,
      text: 'M\nU\nS\nE\nU\nM',
      color: 'ece6d6',
      board: '2c2a26'
    },
    {
      t: 'sign',
      at: [5,-7.3],
      deg: 180,
      y: 2.3,
      h: 0.48,
      gap: 0.25,
      text: 'M\nU\nS\nE\nU\nM',
      color: 'ece6d6',
      board: '2c2a26'
    },
    {
      t: 'gate',
      at: [-19.6,-6.6],
      deg: 0,
      w: 4.4,
      h: 4.6,
      thick: 0.8,
      arches: [{"w":2.4,"h":3.4,"head":"round"}],
      color: 'cd9845'
    },
    { t: 'sign', at: [-19.6,-7.05], deg: 180, y: 3.75, h: 0.26, text: 'GOTLANDS FORNSAL', color: '4a3a22', w: 3.8 },
    { t: 'door', mass: 0, edge: 4, u: 0.45, w: 1.6, h: 2.7, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 2, u: 0.4, w: 1.4, h: 2.6, head: 'flat', surround: 'flat' },
    { t: 'dormers', mass: 0, edges: [2], n: 1, w: 1.5, h: 1.5, in: 1.2, roof: 'gable' },
    { t: 'chimneys', at: [[-3,0,14,0.9,1.1],[10,0,14,0.9,1.1]] }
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
