// Yeni Mosque, Mytilene: Roofless Ottoman mosque of the 1820s in the old market of Mytilene. A raised porch of five brick arches on slim stone columns still stands before the ruined rubble-walled hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yeni_mosque_mytilene',
  title: 'Yeni Mosque, Mytilene',
  anchor: [26.55778833,39.11036564],
  heading: -32.00538321,
  description: 'Roofless Ottoman mosque of the 1820s in the old market of Mytilene. A raised porch of five brick arches on slim stone columns still stands before the ruined rubble-walled hall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-12.01,-7.06],[-7.25,-6.82],[-7.08,-16.28],[-8.82,-16.54]] },
    {
      ring: [[-11.5,-7.01],[-11.62,-2.44],[-7.89,-2.3],[-8.08,10.69],[11.46,10.89],[11.91,-11.24],[-7.01,-11.58],[-7.25,-6.82]]
    },
    { ring: [[12.03,-15.81],[-6.88,-16.15],[-7.01,-11.58],[11.91,-11.24]] }
  ],
  parts: [],
  ground: {
    x: -16.3,
    z: -22.8,
    step: 6,
    nx: 7,
    h: [-1.2,-1.1,-0.9,-0.7,-0.5,-0.2,0,-1.1,-1,-0.7,-0.5,-0.3,0,0.2,-1,-0.8,-0.6,-0.4,-0.1,0.2,0.5,-0.9,-0.6,-0.4,-0.1,0.2,0.4,0.8,-0.7,-0.4,-0.2,0.1,0.4,0.7,1.1,-0.5,-0.2,0.1,0.4,0.7,1,1.3,-0.3,0.1,0.3,0.6,0.9,1.3,1.6,-0.1,0.3,0.6,0.9,1.2,1.6,1.9]
  }
};

const design = {
  bury: 1.2,
  tone: { wall: 'a59484', wall2: 'c4968a', roof: 'b5714f', trim: 'ece4d6', base: '8f8070', glass: '2c2b29', door: '54402f' },
  mat: { wall: 'stone_drywall', wall2: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-7.9,10.7],[11.5,10.9],[11.86,-11.2],[13.18,-12.48],[12.78,12.21],[-9.23,11.99]] },
      h: 9.6,
      floors: [1.9,4.1,3.6],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.45,
        h: 0.56,
        lights: [4,5],
        glass: '2c2b29',
        rows: {
          "0": { h: 0.01, w: 0.01, surround: 'none', sill: false, skip: [0,1,2,3,4,5,6] },
          "2": { head: 'flat', w: 1, h: 0.36, surround: 'none', lights: [3,3] }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: '9d8f80' }
    },
    {
      of: { ring: [[11.86,-11.2],[-7.4,-11.5],[-7.9,10.7],[-9.23,11.99],[-8.67,-12.82],[13.18,-12.48]] },
      h: 9.6,
      floors: [1.9,4.1,3.6],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.45,
        h: 0.56,
        lights: [4,5],
        glass: '2c2b29',
        rows: {
          "0": { h: 0.01, w: 0.01, surround: 'none', sill: false, skip: [0,1,2,3,4,5,6] },
          "2": { head: 'flat', w: 1, h: 0.36, surround: 'none', lights: [3,3] }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: '9d8f80' }
    },
    {
      of: { rect: [2.3,-13.85,19,4.7,-0.6] },
      h: 1.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall', color: 'a89a88' }
    },
    { of: { rect: [2.3,-13.85,19,4.7,-0.6] }, y: 1.9, h: 6.5, hidden: true },
    {
      of: { rect: [2.3,-13.85,19.1,4.8,-0.6] },
      y: 8.3,
      h: 0.7,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'shed', down: 269.4, rise: 0.8, over: 0.5 }
    },
    { of: 'plan', h: 4.6, floors: 1, face: 'blank', base: false, roof: { type: 'flat', slot: 'wall', color: '9d8f80' } },
    {
      of: { ring: [[-6.4,9.3],[10.1,9.4],[10.4,-9.8],[-6,-10]] },
      h: 1.3,
      floors: 1,
      slot: 'base',
      color: '9a8d74',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'wall', color: 'a79c7c' }
    },
    { of: 'plan:1', h: 1, hidden: true },
    { of: 'plan:2', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 3,
      edge: 2,
      depth: -0.02,
      thick: 0.5,
      h: 6.5,
      n: 5,
      w: 3.16,
      open: 4.75,
      color: 'c69788',
      slot: 'wall2',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 3,
      edges: [1,3],
      depth: -0.03,
      thick: 0.5,
      h: 6.5,
      n: 1,
      w: 3.2,
      open: 4.75,
      color: 'c69788',
      slot: 'wall2',
      roof: 0
    },
    { t: 'relief', mass: 3, edge: 2, w: 18.9, y: 0, h: 0.75, d: 0.1, color: 'ddd2c4' },
    { t: 'relief', mass: 3, edge: 2, w: 19, y: 5.55, h: 0.95, d: 0.09, color: 'e8dfd2' },
    { t: 'column', at: [11.55,-16.42], h: 5.1, r: 0.22, color: 'c3beb4', order: 'doric' },
    { t: 'box', at: [11.55,5.1,-16.42], size: [0.42,3.2,0.34], color: 'ddd4c6', slot: 'trim', deg: -0.6 },
    { t: 'column', at: [7.91,-16.38], h: 5.1, r: 0.22, color: 'c3beb4', order: 'doric' },
    { t: 'box', at: [7.91,5.1,-16.38], size: [0.42,3.2,0.34], color: 'ddd4c6', slot: 'trim', deg: -0.6 },
    { t: 'column', at: [4.27,-16.34], h: 5.1, r: 0.22, color: 'c3beb4', order: 'doric' },
    { t: 'box', at: [4.27,5.1,-16.34], size: [0.42,3.2,0.34], color: 'ddd4c6', slot: 'trim', deg: -0.6 },
    { t: 'column', at: [0.63,-16.31], h: 5.1, r: 0.22, color: 'c3beb4', order: 'doric' },
    { t: 'box', at: [0.63,5.1,-16.31], size: [0.42,3.2,0.34], color: 'ddd4c6', slot: 'trim', deg: -0.6 },
    { t: 'column', at: [-3.01,-16.27], h: 5.1, r: 0.22, color: 'c3beb4', order: 'doric' },
    { t: 'box', at: [-3.01,5.1,-16.27], size: [0.42,3.2,0.34], color: 'ddd4c6', slot: 'trim', deg: -0.6 },
    { t: 'column', at: [-6.65,-16.23], h: 5.1, r: 0.22, color: 'c3beb4', order: 'doric' },
    { t: 'box', at: [-6.65,5.1,-16.23], size: [0.42,3.2,0.34], color: 'ddd4c6', slot: 'trim', deg: -0.6 },
    { t: 'box', at: [2.3,-1,-17.6], size: [4.2,2.86,2.3], slot: 'base', color: 'a08f7c', deg: -0.6 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9d2c4',
      at: [[-0.05,-1,-17.62,0.38,2.62,1.7,-0.6],[-0.43,-1,-17.62,0.38,2.39,1.7,-0.6],[-0.81,-1,-17.62,0.38,2.15,1.7,-0.6],[-1.19,-1,-17.62,0.38,1.92,1.7,-0.6],[-1.57,-1,-17.62,0.38,1.68,1.7,-0.6],[-1.95,-1,-17.62,0.38,1.45,1.7,-0.6],[-2.33,-1,-17.62,0.38,1.21,1.7,-0.6],[-2.71,-1,-17.62,0.38,0.98,1.7,-0.6]]
    },
    {
      t: 'rods',
      color: '3c3a38',
      lines: [
        [[0.3,2.75,-18.6],[4.3,2.75,-18.6],0.035],
        [[0.4,1.85,-18.6],[0.4,2.75,-18.6],0.018],
        [[0.7,1.85,-18.6],[0.7,2.75,-18.6],0.018],
        [[1,1.85,-18.6],[1,2.75,-18.6],0.018],
        [[1.3,1.85,-18.6],[1.3,2.75,-18.6],0.018],
        [[1.6,1.85,-18.6],[1.6,2.75,-18.6],0.018],
        [[1.9,1.85,-18.6],[1.9,2.75,-18.6],0.018],
        [[2.2,1.85,-18.6],[2.2,2.75,-18.6],0.018],
        [[2.5,1.85,-18.6],[2.5,2.75,-18.6],0.018],
        [[2.8,1.85,-18.6],[2.8,2.75,-18.6],0.018],
        [[3.1,1.85,-18.6],[3.1,2.75,-18.6],0.018],
        [[3.4,1.85,-18.6],[3.4,2.75,-18.6],0.018],
        [[3.7,1.85,-18.6],[3.7,2.75,-18.6],0.018],
        [[4,1.85,-18.6],[4,2.75,-18.6],0.018],
        [[4.3,1.85,-18.6],[4.3,2.75,-18.6],0.018]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9d2c4',
      at: [[0.3,1.85,-18.6,0.26,1.2,0.26,0],[4.35,1.85,-18.6,0.26,1.2,0.26,0]]
    },
    { t: 'turned', at: [-9.4,-12.6], layers: [[4.5,1.7],[5.6,1.35],[9.2,1.32],[9.7,1.1]], color: 'b39a86' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
