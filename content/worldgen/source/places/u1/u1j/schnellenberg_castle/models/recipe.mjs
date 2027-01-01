// Schnellenberg Castle: Burg Schnellenberg: brown rubble-stone ranges with steep slate roofs round a court, square towers with bell-shaped slate domes at the corners and red creeper on the walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schnellenberg_castle',
  title: 'Schnellenberg Castle',
  anchor: [7.92608809,51.12410923],
  heading: 33.69006753,
  description: 'Burg Schnellenberg: brown rubble-stone ranges with steep slate roofs round a court, square towers with bell-shaped slate domes at the corners and red creeper on the walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32,
    z: -27.7,
    step: 6,
    nx: 12,
    h: [-6.8,-5.5,-4.3,-3.2,-2,-1,0,0.9,1.7,2.4,3,3.4,-6.4,-5.2,-4.1,-2.9,-1.8,-0.9,0.1,1,1.8,2.4,3,3.5,-6.1,-4.9,-3.7,-2.7,-1.7,-0.7,0.2,1.1,1.8,2.5,3.1,3.6,-5.7,-4.6,-3.5,-2.5,-1.5,-0.6,0.3,1.1,1.9,2.5,3.1,3.5,-5.2,-4.2,-3.2,-2.2,-1.3,-0.4,0.4,1.2,1.9,2.5,3.1,3.5,-4.7,-3.7,-2.8,-1.9,-1,-0.2,0.5,1.2,1.9,2.5,3,3.4,-4.2,-3.3,-2.4,-1.6,-0.8,-0.1,0.6,1.3,1.9,2.4,2.9,3.3,-3.8,-2.9,-2.1,-1.3,-0.6,0.1,0.8,1.3,1.9,2.4,2.8,3.2,-3.3,-2.5,-1.7,-1,-0.3,0.3,0.9,1.5,2,2.4,2.8,3.1,-2.7,-2,-1.2,-0.6,0,0.5,1.1,1.6,2,2.4,2.7,3,-2.2,-1.4,-0.8,-0.3,0.3,0.8,1.2,1.7,2.1,2.4,2.7,3]
  }
};

const design = {
  front: 2,
  tone: { wall: 'a4806a', trim: 'd9d4c8', roof: '4a4f56', base: '827468', glass: '2e343a', door: '5a2a22' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [1,-16,27,8,0] },
      h: 14.5,
      floors: 4,
      y: 0,
      face: { style: 'georgian', bay: 3.1, w: 1.05, h: 0.6, trim: 'd9d4c8', frame: 'e8e6de', surround: 'flat' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, color: '4a4f56' }
    },
    {
      of: { rect: [-13.5,-3,9.5,33,0] },
      h: 9.6,
      floors: 3,
      y: 0.02,
      face: { style: 'georgian', bay: 3.1, w: 1.05, h: 0.6, trim: 'd9d4c8', frame: 'e8e6de', surround: 'flat' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, color: '4a4f56' }
    },
    {
      of: { rect: [16,-1,9.5,31,0] },
      h: 10.4,
      floors: 3,
      y: 0.03,
      face: { style: 'georgian', bay: 3.1, w: 1.05, h: 0.6, trim: 'd9d4c8', frame: 'e8e6de', surround: 'flat' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, color: '4a4f56' }
    },
    {
      of: { rect: [3.5,13.5,33,7,0] },
      h: 6,
      floors: 2,
      y: 0.04,
      face: { style: 'georgian', bay: 3.1, w: 1.05, h: 0.6, trim: 'd9d4c8', frame: 'e8e6de', surround: 'flat' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 42, over: 0.35, color: '4a4f56' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-17,16.5],
      w: 7.2,
      h: 17,
      stages: [2,1.3,1],
      shrink: 0.97,
      belfry: { n: 1, w: 1.1, h: 0.45 },
      cornice: 'classical',
      top: 'baroque',
      topH: 6.84,
      topColor: '4a4f56',
      finial: 'vane',
      y: 0.02
    },
    {
      t: 'tower',
      at: [19.5,17],
      w: 6.4,
      h: 21,
      stages: [2,1.3,1],
      shrink: 0.97,
      belfry: { n: 1, w: 1.1, h: 0.45 },
      cornice: 'classical',
      top: 'baroque',
      topH: 6.08,
      topColor: '4a4f56',
      finial: 'vane',
      y: 0.02
    },
    {
      t: 'tower',
      at: [3.2,-21],
      w: 4.6,
      h: 20,
      stages: [2,1.3,1],
      shrink: 0.97,
      belfry: { n: 1, w: 1.1, h: 0.45 },
      cornice: 'classical',
      top: 'baroque',
      topH: 4.369999999999999,
      topColor: '4a4f56',
      finial: 'vane',
      y: 0.02
    },
    { t: 'cupola', at: [1,-16], y: 19, r: 1.3, drum: 2, rise: 1.6, shape: 'onion', roofSlot: 'roof', finialH: 2 },
    { t: 'dormers', mass: 0, edge: 0, n: 5, w: 1.1, h: 1.1, roof: 'hip' },
    { t: 'door', mass: 3, edge: 0, u: 0.42, w: 2.6, h: 3.6, steps: 0, head: 'round', surround: 'arch', color: '3a2a20' },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '7e2e2a',
      at: [[-7.5,0,17.1,8,4.4,0.1],[11,0,17.1,9,3.6,0.1],[17.5,0,17.1,4,5,0.1],[-4,0,-11.9,6,7,0.1],[8,0,-11.9,5,9,0.1]]
    },
    { t: 'wall', path: [[-28,26],[-4,27],[24,25.5]], h: 3.4, thick: 0.8, color: '8a7c6c' },
    { t: 'chimneys', at: [[-13.5,-10,16.6,0.9,0.8],[-13.5,6,16.6,0.9,0.8],[16,-6,17.4,0.9,0.8],[16,8,17.4,0.9,0.8]] }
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
