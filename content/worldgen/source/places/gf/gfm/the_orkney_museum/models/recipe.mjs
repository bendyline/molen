// The Orkney Museum: Tankerness House on Broad Street in Kirkwall: grey harled ranges round a court, a long two-storey wing, an arched stone gateway and a tall crow-stepped gable with chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_orkney_museum',
  title: 'The Orkney Museum',
  anchor: [-2.96124759,58.98132589],
  heading: -66.038,
  description: 'Tankerness House on Broad Street in Kirkwall: grey harled ranges round a court, a long two-storey wing, an arched stone gateway and a tall crow-stepped gable with chimney.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.1,
    z: -18.4,
    step: 6,
    nx: 9,
    h: [-1,-1,-0.9,-0.9,-0.9,-0.9,-0.8,-0.8,-0.8,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,-0.3,-0.3,-0.2,-0.1,0,0,0,0.1,0.1,0.1,0,0.1,0.2,0.3,0.3,0.3,0.3,0.4,0.4,0.4,0.5,0.6,0.6,0.6,0.6,0.7,0.7,0.7,0.8,0.9,0.9,1,1,1,1,1.1,1.1,1.2,1.2,1.3,1.3,1.3,1.4,1.4,1.4,1.4]
  }
};

const design = {
  front: 2,
  tone: { wall: 'a5a29a', trim: 'b2aa98', roof: '635d52', base: '8d897f', glass: '39444a', door: '24282a' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-8.3,6.9],[-17,7.9],[-16.3,13.3],[4.4,13.6],[4.3,7]] },
      h: 6.3,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.55, lights: [3,4], surround: 'none' },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.1, verge: 'stepped' }
    },
    {
      of: { ring: [[7.4,7],[7.2,13.8],[16.3,13.8],[16.8,-13.5],[10.1,-14.2],[9.9,-8.9],[8.6,-2.4],[8.4,7.1]] },
      h: 7.3,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 0.9, h: 0.5, lights: [3,3], surround: 'none' },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.1, verge: 'stepped', maxGable: 11 }
    },
    {
      of: { ring: [[-1.2,7],[-1.1,-2.5],[8.6,-2.4],[9.9,-8.9],[-9.7,-9.3],[-8.3,6.9]] },
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.5, lights: [3,4], surround: 'none' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.15 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, u: 0.09, y: 3.75, w: 1.15, h: 1.9, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.27, y: 3.75, w: 1.15, h: 1.9, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.46, y: 3.75, w: 1.15, h: 1.9, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.66, y: 3.75, w: 1.15, h: 1.9, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.87, y: 3.75, w: 1.15, h: 1.9, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.13, y: 0.75, w: 1.4, h: 2.1, head: 'flat', surround: 'flat', lights: [4,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.66, y: 0.75, w: 1.4, h: 2.1, head: 'flat', surround: 'flat', lights: [4,4] },
    { t: 'window', mass: 0, edge: 2, u: 0.87, y: 0.75, w: 1.4, h: 2.1, head: 'flat', surround: 'flat', lights: [4,4] },
    { t: 'door', mass: 0, edge: 2, u: 0.38, w: 1.3, h: 2.4, steps: 0 },
    { t: 'window', mass: 1, edge: 1, u: 0.46, y: 7.4, w: 0.95, h: 1.6, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 1, edge: 1, u: 0.15, y: 3.9, w: 0.95, h: 1.6, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 1, edge: 1, u: 0.46, y: 3.9, w: 0.95, h: 1.6, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 1, edge: 1, u: 0.83, y: 3.9, w: 0.95, h: 1.6, head: 'flat', surround: 'flat', lights: [3,4] },
    { t: 'window', mass: 1, edge: 1, u: 0.62, y: 0.8, w: 0.8, h: 1.1, head: 'flat', surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 1, edge: 1, u: 0.84, y: 0.8, w: 1.3, h: 1.4, head: 'flat', surround: 'flat', lights: [4,3] },
    { t: 'door', mass: 1, edge: 1, u: 0.14, w: 1, h: 2.2, steps: 0, color: 'd9d6cb' },
    {
      t: 'gate',
      at: [5.82,13.15],
      deg: 0,
      w: 3.05,
      h: 4.7,
      thick: 0.9,
      arches: [{"w":2.1,"h":3.5,"head":"round"}],
      color: '9d957f'
    },
    { t: 'box', at: [5.82,4.7,13.25], size: [3.5,0.25,1.15], color: 'aaa18a' },
    { t: 'box', at: [5.82,4.95,13.15], size: [3,0.95,0.7], color: '948d7c' },
    { t: 'box', at: [5.82,5.15,13.53], size: [1.2,0.6,0.06], color: '6f685a' },
    { t: 'box', at: [5.82,5.9,13.15], size: [3.3,0.2,0.95], color: 'aaa18a' },
    {
      t: 'chimneys',
      at: [[-15.9,10.6,11.6,0.9,1.8,0],[-6.5,10.4,10.9,0.9,1.6,0],[3.7,10.4,11.4,0.9,1.7,0],[11.75,13.1,13.9,1.9,0.9,0],[13.2,-13.5,12.6,1.8,0.9,0],[-9,-8.4,10.4,1.4,0.8,0]]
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
