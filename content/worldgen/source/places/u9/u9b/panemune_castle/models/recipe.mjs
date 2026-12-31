// Panemunė Castle: Panemunė Castle above the Nemunas: cream plastered Renaissance wings under long red tiled roofs round a courtyard, two tall round towers banded grey and white with red conical caps, and a high blind outer wall of red brick.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panemune_castle',
  title: 'Panemunė Castle',
  anchor: [22.98668186,55.09910081],
  heading: 20.28255909,
  description: 'Panemunė Castle above the Nemunas: cream plastered Renaissance wings under long red tiled roofs round a courtyard, two tall round towers banded grey and white with red conical caps, and a high blind outer wall of red brick.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-31.86,15.38],[-31.9,-17.75],[-32.19,-23.48],[-32.55,-24.43],[-36.93,-24.46],[-37.76,-26.7],[-38.55,-25.86],[-39.6,-25.29],[-40.95,-24.97],[-43.34,-25.54],[-42.72,23.94],[-41.64,23.92],[-40.6,24.26],[-39.09,25.89],[26.46,18.96],[27.85,14.8],[39.84,16.21],[43.01,-12.65],[29.34,-14.16],[26.75,9.38]]
    },
    {
      ring: [[-19.54,-18.31],[13.54,-11.59],[13.13,-9.25],[15.9,-8.65],[16.33,-10.44],[28.74,-7.92],[29.34,-14.16],[-19.93,-25.27]]
    }
  ],
  parts: [],
  ground: {
    x: -49.7,
    z: -37.3,
    step: 6,
    nx: 18,
    h: [0.5,0.4,0.3,0.1,0,-0.2,-0.4,-0.6,-0.9,-1.1,-1.4,-1.7,-2.1,-2.7,-3.6,-4.8,-6.3,-7.9,0.7,0.6,0.4,0.3,0.2,0,-0.2,-0.4,-0.6,-0.9,-1.2,-1.6,-1.9,-2.6,-3.5,-4.9,-6.4,-7.9,0.9,0.8,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.7,-1,-1.4,-1.8,-2.5,-3.4,-4.9,-6.5,-8,1.1,1,0.9,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.6,-0.9,-1.2,-1.6,-2.2,-3.3,-4.7,-6.5,-8.1,1.2,1.1,1,0.9,0.7,0.5,0.3,0.1,-0.2,-0.5,-0.8,-1.1,-1.5,-1.9,-3.1,-4.4,-6.2,-8.1,1.4,1.3,1.1,1,0.8,0.6,0.4,0.2,-0.1,-0.4,-0.7,-1,-1.4,-1.8,-2.7,-4.1,-5.8,-7.7,1.5,1.3,1.2,1,0.9,0.7,0.5,0.3,0.1,-0.3,-0.6,-0.9,-1.3,-1.7,-2.3,-3.7,-5.3,-7.2,1.5,1.4,1.2,1.1,0.9,0.8,0.6,0.4,0.1,-0.2,-0.6,-0.9,-1.2,-1.7,-2.1,-3.4,-4.8,-6.7,1.6,1.4,1.3,1.1,1,0.7,0.5,0.3,0.1,-0.2,-0.5,-0.9,-1.2,-1.6,-2.1,-3,-4.4,-6,1.6,1.5,1.3,1.1,0.9,0.6,0.4,0.2,0,-0.2,-0.5,-0.8,-1.2,-1.6,-2.1,-2.7,-4,-5.4,1.5,1.3,1.2,1,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.6,-0.9,-1.3,-1.6,-2.1,-2.6,-3.7,-5,1.4,1.2,1,0.8,0.6,0.4,0.2,0,-0.3,-0.5,-0.8,-1.1,-1.4,-1.7,-2.1,-2.6,-3.4,-4.7,1.1,0.9,0.7,0.5,0.3,0.1,0,-0.3,-0.5,-0.7,-1,-1.3,-1.6,-1.9,-2.2,-2.7,-3.2,-4.4,0.8,0.6,0.4,0.2,0,-0.1,-0.3,-0.6,-0.7,-1,-1.2,-1.5,-1.8,-2.1,-2.4,-2.8,-3.2,-4.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ddd6c2', trim: '8a6a50', base: 'a89c86', roof: 'a85540', glass: '2e383c', door: '4a3226' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.6,
        w: 1.15,
        h: 0.52,
        head: 'flat',
        surround: 'lintel',
        trim: '8a6a50',
        frame: '5a4636',
        lights: [2,2],
        rows: { "0": { head: 'round', surround: 'arch', trim: 'c8bfa8' } }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.5 }
    },
    {
      of: 'plan:1',
      h: 8.6,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.6,
        w: 1.15,
        h: 0.52,
        head: 'flat',
        surround: 'lintel',
        trim: '8a6a50',
        frame: '5a4636',
        lights: [2,2],
        rows: { "0": { head: 'round', surround: 'arch', trim: 'c8bfa8' } }
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-41,-28.8],
      w: 8.8,
      h: 24,
      n: 'round',
      stages: [2.4,1.2,1.2,1.2],
      shrink: 0.99,
      belfry: { n: 4, w: 0.8, h: 0.45 },
      top: 'cone',
      topH: 6,
      topColor: 'a4523a',
      finial: 'vane',
      color: '6f6c66'
    },
    {
      t: 'turned',
      at: [-41,-28.8],
      color: 'd4d0c4',
      slot: 'trim',
      layers: [[11.12,4.532000000000001],[11.52,4.532000000000001]]
    },
    {
      t: 'turned',
      at: [-41,-28.8],
      color: 'd4d0c4',
      slot: 'trim',
      layers: [[14.959999999999999,4.532000000000001],[15.36,4.532000000000001]]
    },
    {
      t: 'turned',
      at: [-41,-28.8],
      color: 'd4d0c4',
      slot: 'trim',
      layers: [[18.800000000000004,4.532000000000001],[19.200000000000003,4.532000000000001]]
    },
    {
      t: 'turned',
      at: [-41,-28.8],
      color: 'd4d0c4',
      slot: 'trim',
      layers: [[23.36,4.532000000000001],[23.759999999999998,4.532000000000001]]
    },
    {
      t: 'tower',
      at: [-42,27.2],
      w: 7.2,
      h: 21,
      n: 'round',
      stages: [2.4,1.2,1.2,1.2],
      shrink: 0.99,
      belfry: { n: 4, w: 0.8, h: 0.45 },
      top: 'cone',
      topH: 6,
      topColor: 'a4523a',
      finial: 'vane',
      color: '6f6c66'
    },
    { t: 'turned', at: [-42,27.2], color: 'd4d0c4', slot: 'trim', layers: [[9.68,3.708],[10.08,3.708]] },
    { t: 'turned', at: [-42,27.2], color: 'd4d0c4', slot: 'trim', layers: [[13.04,3.708],[13.44,3.708]] },
    { t: 'turned', at: [-42,27.2], color: 'd4d0c4', slot: 'trim', layers: [[16.400000000000002,3.708],[16.8,3.708]] },
    { t: 'turned', at: [-42,27.2], color: 'd4d0c4', slot: 'trim', layers: [[20.39,3.708],[20.79,3.708]] },
    { t: 'wall', path: [[-39,26.6],[-12,23.8],[26.8,19.8]], h: 8.4, thick: 0.8, color: '93503c' },
    { t: 'box', at: [-32,1.6,26.25], size: [6,1.4,0.25], color: 'a06a50', deg: 5.9, near: 1 },
    { t: 'box', at: [-20,3.2,25], size: [6,1.4,0.25], color: '6a4034', deg: 5.9, near: 1 },
    { t: 'box', at: [-7,1.6,23.7], size: [6,1.4,0.25], color: 'a06a50', deg: 5.9, near: 1 },
    { t: 'box', at: [6,3.2,22.35], size: [6,1.4,0.25], color: '6a4034', deg: 5.9, near: 1 },
    { t: 'box', at: [18,1.6,21.1], size: [6,1.4,0.25], color: 'a06a50', deg: 5.9, near: 1 },
    {
      t: 'chimneys',
      at: [[-38,-12,15.4,1,1,0],[-38,8,15.4,1,1,0],[-20,19,14.6,1,1,0],[0,17,14.6,1,1,0],[18,16,14.6,1,1,0],[35,-4,14.8,1,1,0]]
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
