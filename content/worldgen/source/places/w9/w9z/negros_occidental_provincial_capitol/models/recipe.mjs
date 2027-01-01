// Negros Occidental Provincial Capitol: The white neoclassical capitol of Negros Occidental: a colonnade of tall columns above a broad flight of red-brown steps, the province’s name on the entablature, an attic storey with statues at the corners, and lower arcaded wings ending in pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'negros_occidental_provincial_capitol',
  title: 'Negros Occidental Provincial Capitol',
  anchor: [122.95093086,10.67647203],
  heading: -68.962,
  description: 'The white neoclassical capitol of Negros Occidental: a colonnade of tall columns above a broad flight of red-brown steps, the province’s name on the entablature, an attic storey with statues at the corners, and lower arcaded wings ending in pavilions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd9d5c6', trim: 'e8e4d6', roof: '8e4f42', base: '8a5a4c', glass: '303a40', door: '4a3528' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.25,-1.6,27.7,18.2,0] },
      h: 12,
      floors: [2.2,5,4.8],
      face: { style: 'classical', bay: 2.8, w: 1.2, h: 0.58, glass: '303a40', rows: { "0": 'blank' } },
      base: { h: 2.2, out: 0.1, color: 'bdb8a8' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.25,-0.6,26.4,15.6,0] },
      y: 12,
      h: 3.6,
      floors: 1,
      face: { bay: 2.2, w: 0.9, h: 0.55, surround: 'flat' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-0.25,-3,22,11,0] },
      y: 15.6,
      h: 0.9,
      face: 'blank',
      base: false,
      roof: { type: 'hip', rise: 2.4, over: 0.3 }
    },
    {
      of: { ring: [[13.7,-7.3],[20.9,-7.2],[20.9,-4.7],[52.2,-4.5],[52.1,5.3],[21.2,4.9],[21,7.8],[13.5,7.9]] },
      h: 9,
      floors: [4.6,4.4],
      face: { bay: 3.1, w: 1.4, h: 0.66, head: 'round', surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-14.3,-8.8],[-14.2,7.8],[-21.8,7.6],[-21.7,4.5],[-53.6,4.1],[-53.2,-6.4],[-21.8,-6.2],[-21.8,-8.7]] },
      h: 9,
      floors: [4.6,4.4],
      face: { bay: 3.1, w: 1.4, h: 0.66, head: 'round', surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-53.6,4.1],[-54.1,21.6],[-74.1,21.1],[-73,-18.6],[-53,-18.1]] },
      h: 10,
      floors: [5,5],
      face: { bay: 3.1, w: 1.4, h: 0.66, head: 'round', surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: {
        ring: [[73.6,-14.9],[73.5,21.6],[54,21.5],[54.3,9.2],[57.2,9.3],[57.2,5.2],[52.1,5.3],[52.2,-4.5],[57.6,-4.4],[57.5,-15]]
      },
      h: 10,
      floors: [5,5],
      face: { bay: 3.1, w: 1.4, h: 0.66, head: 'round', surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 16 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 0, w: 24, depth: 3.6, h: 8, n: 8, r: 0.55, order: 'corinthian', ped: 0, y: 2.2 },
    { t: 'sign', at: [-0.25,11.17], y: 10.42, h: 0.55, text: 'PROVINCIAL CAPITOL . NEGROS OCCIDENTAL', color: '4a463c' },
    { t: 'steps', at: [-0.25,11.1], n: 7, w: 22, h: 2.2, out: 0.4 },
    { t: 'door', mass: 0, edge: 0, y: 2.2, w: 2.2, h: 3.8, head: 'round' },
    {
      t: 'statue',
      at: [-11.4,7.5],
      y: 12,
      h: 2.6,
      pose: 'stand',
      wear: 'robe',
      woman: true,
      pedestal: [0.7,0.5],
      stone: 'd9d5c6',
      color: 'ece8dc',
      detail: 0.6
    },
    {
      t: 'statue',
      at: [-8.6,7.5],
      y: 12,
      h: 2.6,
      pose: 'stand',
      wear: 'robe',
      woman: true,
      pedestal: [0.7,0.5],
      stone: 'd9d5c6',
      color: 'ece8dc',
      detail: 0.6
    },
    {
      t: 'statue',
      at: [8.1,7.5],
      y: 12,
      h: 2.6,
      pose: 'stand',
      wear: 'robe',
      woman: true,
      pedestal: [0.7,0.5],
      stone: 'd9d5c6',
      color: 'ece8dc',
      detail: 0.6
    },
    {
      t: 'statue',
      at: [10.9,7.5],
      y: 12,
      h: 2.6,
      pose: 'stand',
      wear: 'robe',
      woman: true,
      pedestal: [0.7,0.5],
      stone: 'd9d5c6',
      color: 'ece8dc',
      detail: 0.6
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
