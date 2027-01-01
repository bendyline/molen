// Mountain View Adobe: The Mountain View Adobe on Moffett Boulevard: a low plastered house under a long red clay tile gable roof, with a porch on square plaster piers over the right part of the front and a stepped chimney on the end wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mountain_view_adobe',
  title: 'Mountain View Adobe',
  anchor: [-122.0771867,37.3959892],
  heading: -0.46748,
  description: 'The Mountain View Adobe on Moffett Boulevard: a low plastered house under a long red clay tile gable roof, with a porch on square plaster piers over the right part of the front and a stepped chimney on the end wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 5,
  tone: { wall: 'c4b9a2', trim: 'cfc4ae', roof: '93513c', base: 'a9977e', glass: '333a3e', door: '6e3326' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: {
        ring: [[-6.6,8.5],[8.5,8.5],[8.5,-2],[6.4,-2],[6.4,-7],[8.5,-7],[8.5,-10.2],[2,-10.3],[2,-8],[-9.3,-8],[-9.3,-0.4],[-6.6,-0.4]]
      },
      h: 3.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.25, out: 0.05 },
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-9.4,8.6],[8.6,8.6],[8.6,-8.1],[-9.4,-8.1]] },
      y: 3.05,
      h: 0.25,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 3.1, dir: 90, over: 0.45, verge: 'board' }
    },
    {
      of: { rect: [5.25,-9.15,6.4,2.2,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      y: 0.02,
      roof: { type: 'shed', down: 270, pitch: 14, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-9.05,0,0.9], size: [0.7,3.05,0.7], color: 'c4b9a2', deg: 0, slot: 'wall' },
    { t: 'box', at: [-9.05,0,3.4], size: [0.7,3.05,0.7], color: 'c4b9a2', deg: 0, slot: 'wall' },
    { t: 'box', at: [-9.05,0,5.9], size: [0.7,3.05,0.7], color: 'c4b9a2', deg: 0, slot: 'wall' },
    { t: 'box', at: [-9.05,0,8.2], size: [0.7,3.05,0.7], color: 'c4b9a2', deg: 0, slot: 'wall' },
    { t: 'box', at: [-7.9,-0.02,4.2], size: [2.8,0.12,8.8], color: '8d5a45', deg: 0 },
    { t: 'door', at: [-6.66,1.9], deg: 90, w: 1.1, h: 2.3, color: '6e3326' },
    { t: 'door', at: [-6.66,5.4], deg: 90, w: 1.1, h: 2.3, color: '6e3326' },
    { t: 'window', at: [-6.64,7.2], deg: 90, y: 0.95, w: 0.8, h: 1.2, head: 'flat', lights: [2,3], frame: '5a3428' },
    { t: 'window', y: 0.95, w: 1, h: 1.2, head: 'flat', lights: [2,3], frame: '5a3428', at: [-9.34,-6.4], deg: 90 },
    { t: 'window', y: 0.95, w: 1, h: 1.2, head: 'flat', lights: [2,3], frame: '5a3428', at: [-9.34,-4.2], deg: 90 },
    { t: 'window', y: 0.95, w: 1, h: 1.2, head: 'flat', lights: [2,3], frame: '5a3428', at: [-9.34,-2], deg: 90 },
    { t: 'window', at: [2.5,8.54], deg: 0, y: 0.95, w: 1, h: 1.2, head: 'flat', lights: [2,3], frame: '5a3428' },
    { t: 'door', at: [6.46,-4.5], deg: -90, w: 1.1, h: 2.3, color: '6e3326' },
    { t: 'window', at: [8.54,1], deg: -90, y: 0.95, w: 1, h: 1.2, head: 'flat', lights: [2,3], frame: '5a3428' },
    { t: 'window', at: [8.54,4.5], deg: -90, y: 0.95, w: 1, h: 1.2, head: 'flat', lights: [2,3], frame: '5a3428' },
    { t: 'box', at: [8.35,0,-4.5], size: [0.35,3.05,0.35], color: 'c4b9a2', deg: 0, slot: 'wall' },
    { t: 'box', at: [-3.6,0,8.95], size: [2.3,3.2,0.9], color: 'c0b49c', deg: 0, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'c0b49c',
      faces: [
        [[-4.75,3.2,9.4],[-2.45,3.2,9.4],[-2.95,4.1,9.4],[-4.25,4.1,9.4]],
        [[-4.75,3.2,8.5],[-4.25,4.1,8.5],[-2.95,4.1,8.5],[-2.45,3.2,8.5]],
        [[-4.75,3.2,9.4],[-4.25,4.1,9.4],[-4.25,4.1,8.5],[-4.75,3.2,8.5]],
        [[-2.95,4.1,9.4],[-2.45,3.2,9.4],[-2.45,3.2,8.5],[-2.95,4.1,8.5]]
      ]
    },
    { t: 'box', at: [-3.6,4.1,8.95], size: [1.3,3.6,0.9], color: 'c0b49c', deg: 0, slot: 'wall' },
    { t: 'box', at: [-3.6,7.7,8.95], size: [1.5,0.18,1.1], color: 'b0a48e', deg: 0 },
    { t: 'box', at: [-4,7.85,8.7], size: [0.08,0.45,0.08], color: '2e2a26', deg: 0 },
    { t: 'box', at: [-3.2,7.85,8.7], size: [0.08,0.45,0.08], color: '2e2a26', deg: 0 },
    { t: 'box', at: [-4,7.85,9.2], size: [0.08,0.45,0.08], color: '2e2a26', deg: 0 },
    { t: 'box', at: [-3.2,7.85,9.2], size: [0.08,0.45,0.08], color: '2e2a26', deg: 0 },
    { t: 'box', at: [-3.6,8.28,8.95], size: [1.15,0.12,0.8], color: '2e2a26', deg: 0 },
    { t: 'box', at: [-2.15,0.9,9.42], size: [0.7,0.9,0.06], color: '5c4a34', deg: 0 },
    { t: 'box', at: [-0.6,0,9.6], size: [2.4,2.1,0.14], color: '74432f', deg: 0 }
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
