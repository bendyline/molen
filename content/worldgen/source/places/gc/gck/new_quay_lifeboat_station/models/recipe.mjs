// New Quay Lifeboat Station: New Quay Lifeboat Station: a grey-brown stone coloured boathouse with a tall central gable, a wide open boat door, lower side wings and a long concrete slipway running down to the beach.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_quay_lifeboat_station',
  title: 'New Quay Lifeboat Station',
  anchor: [-4.3576643,52.2135325],
  heading: -0.417488,
  description: 'New Quay Lifeboat Station: a grey-brown stone coloured boathouse with a tall central gable, a wide open boat door, lower side wings and a long concrete slipway running down to the beach.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: '9d9585', trim: 'e4e2da', roof: '5f6167', base: '87847b', glass: '35424a', door: '33363b' },
  mat: { wall: 'stucco', roof: 'slate', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-2.15,-0.4,22.9,8.2,0] },
      h: 6.3,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 1, h: 1.1, sillAt: 0.38, frame: 'e4e2da', lights: [2,2] },
      faces: { "1": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 35, dir: 0, over: 0.4, gableColor: '9d9585', verge: 'board', trim: 'e4e2da' }
    },
    {
      of: { rect: [5.4,-6.565,7.2,4.17,0] },
      h: 4.2,
      floors: 1,
      y: 0.01,
      face: { style: 'modern', bay: 3.4, w: 1, h: 1.1, sillAt: 0.38, frame: 'e4e2da', lights: [2,2] },
      faces: { "1": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'none',
      roof: { type: 'shed', down: -90, pitch: 22, over: 0.3, color: '5f6167' }
    },
    {
      of: { rect: [1,5.69,15.4,4.02,0] },
      h: 4.2,
      floors: 1,
      y: 0.02,
      face: { style: 'modern', bay: 3.4, w: 1, h: 1.1, sillAt: 0.38, frame: 'e4e2da', lights: [2,2] },
      faces: { "1": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 22, over: 0.3, color: '5f6167' }
    },
    {
      of: { rect: [-4.99,-5.18,13.62,1.44,0] },
      h: 3.2,
      floors: 1,
      y: 0.03,
      face: { style: 'modern', bay: 3.4, w: 1, h: 1.1, sillAt: 0.38, frame: 'e4e2da', lights: [2,2] },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2, color: '5f6167' }
    }
  ],
  parts: [
    { t: 'box', at: [9.34,0.9,-0.4], size: [0.12,4.5,5.6], color: '15171a', deg: 0 },
    { t: 'box', at: [9.55,0.9,-3.4], size: [0.5,4.5,0.25], color: '5a2c28', deg: 0, near: 1 },
    { t: 'box', at: [9.55,0.9,2.6], size: [0.5,4.5,0.25], color: '5a2c28', deg: 0, near: 1 },
    { t: 'box', at: [9.42,5.4,-0.4], size: [0.3,0.35,6.3], color: 'e4e2da', deg: 0 },
    { t: 'window', at: [9.33,-1.6], deg: -90, y: 7.1, w: 1, h: 1, lights: [2,2], frame: 'e4e2da' },
    { t: 'window', at: [9.33,0.7999999999999999], deg: -90, y: 7.1, w: 1, h: 1, lights: [2,2], frame: 'e4e2da' },
    {
      t: 'sign',
      at: [9.34,-0.4],
      deg: -90,
      y: 6.15,
      h: 0.42,
      w: 5.6,
      text: 'LIFEBOAT STATION',
      color: 'f0efe8',
      board: '1f3050'
    },
    { t: 'door', at: [9.02,5.6], deg: -90, w: 2.6, h: 3, color: '33363b' },
    { t: 'door', at: [9.02,-6.5], deg: -90, w: 1.1, h: 2.3, color: '5a2c28' },
    { t: 'wall', slot: 'base', color: '9b978c', path: [[9.3,-0.4],[20,-0.4],[33,-0.4]], thick: 5.6, h: [0.95,0.75,0.45] },
    { t: 'wall', slot: 'base', color: '6f6b63', path: [[9.3,-3],[33,-3]], thick: 0.6, h: [1.25,0.6] },
    {
      t: 'rods',
      lines: [
        [[9.3,1,-1.2000000000000002],[20,0.82,-1.2000000000000002],0.09],
        [[20,0.82,-1.2000000000000002],[33,0.52,-1.2000000000000002],0.09],
        [[9.3,1,0.4],[20,0.82,0.4],0.09],
        [[20,0.82,0.4],[33,0.52,0.4],0.09]
      ],
      color: '4a4540',
      slot: 'paint',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[9.6,2.2,3],[20,2,2.3],0.05],
        [[9.6,2.2,-3.6],[20,2,-3.1],0.05],
        [[9.8,0.8,2.8],[9.8,2.1,2.8],0.04],
        [[9.8,0.8,-3.4],[9.8,2.1,-3.4],0.04],
        [[11.8,0.8,2.7],[11.8,2.1,2.7],0.04],
        [[11.8,0.8,-3.3],[11.8,2.1,-3.3],0.04],
        [[13.8,0.8,2.6],[13.8,2.1,2.6],0.04],
        [[13.8,0.8,-3.2],[13.8,2.1,-3.2],0.04],
        [[15.8,0.8,2.5],[15.8,2.1,2.5],0.04],
        [[15.8,0.8,-3.1],[15.8,2.1,-3.1],0.04],
        [[17.8,0.8,2.4],[17.8,2.1,2.4],0.04],
        [[17.8,0.8,-3],[17.8,2.1,-3],0.04],
        [[19.8,0.8,2.3],[19.8,2.1,2.3],0.04],
        [[19.8,0.8,-2.9],[19.8,2.1,-2.9],0.04]
      ],
      color: 'b8bcc0',
      slot: 'paint',
      near: 1
    },
    { t: 'flag', at: [2,-5.2], y: 4, h: 7, near: 1 },
    { t: 'chimneys', at: [[-9,0,11,0.8,0.8]], color: '7f7a70' }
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
