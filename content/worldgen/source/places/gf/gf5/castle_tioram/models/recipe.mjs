// Castle Tioram: Ruined grey stone curtain-wall castle on a rocky tidal island: a many-sided high enclosure with the tower house and its ranges against the south side, corbelled round turrets at the parapet and no roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_tioram',
  title: 'Castle Tioram',
  anchor: [-5.8290063,56.7845432],
  heading: 39,
  description: 'Ruined grey stone curtain-wall castle on a rocky tidal island: a many-sided high enclosure with the tower house and its ranges against the south side, corbelled round turrets at the parapet and no roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[7.94,13.95],[13.97,-2.51],[1.59,-14.16],[-0.35,-14.48],[-2.44,-14.47],[-12.25,-10.73],[-13.55,-9.47],[-13.95,-7.89],[-14.28,14.06],[-12.74,14.91],[-0.11,14.15],[1.02,14.5],[2.1,15.31],[7.05,14.67]],
      holes: [
        [[12.49,-2.78],[0.78,-13.09],[-0.68,-13.58],[-2.29,-13.76],[-12.25,-9.69],[-12.78,-9.04],[-13.16,-7.68],[-13.27,7.76],[-11.41,7.73],[-11.04,4.29],[-10.31,3.89],[-7.75,3.93],[-7.11,4.46],[-7.25,5.84],[-0.23,5.41],[0.53,4.8],[2.27,-1.88],[2.71,-2.64],[4.43,-2.35],[4.97,-0.9],[7.6,-0.51],[8.38,-2.4],[10.53,-1.82],[11.54,-0.32]],
        [[-6.22,8.16],[-6.52,13.24],[0.15,12.9],[-0.09,7.41],[-0.5,6.9],[-5.58,7.65]],
        [[-7.67,13.12],[-7.43,11.87],[-8.3,11.31],[-8,5.18],[-8.87,4.62],[-10.3,4.94],[-10.41,8.18],[-13.34,9.5],[-13.6,13.08],[-13.06,13.49]],
        [[6.88,7.45],[7.57,6.47],[9.52,0.05],[8.88,-0.49],[8.64,0.77],[6.82,1.39],[4.62,1.28],[4.01,0.51],[3.99,-0.53],[3.23,-0.97],[2.47,-0.35],[3.83,1.08],[2.99,5.75],[3.48,6.62]],
        [[2.68,14.21],[5.79,13.38],[6.53,12.99],[7.05,11.3],[5.93,10.95],[6.28,9.83],[1.09,8.35],[1.1,9.39]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -29.1,
    z: -27.8,
    step: 6,
    nx: 11,
    h: [0.8,0.3,-0.3,-0.2,-0.1,0.1,0.3,0.5,0.8,1,1.1,0.7,1.1,0.4,-0.2,-0.1,0.1,0.3,0.5,0.8,1,1.2,0.4,1,0.3,-0.2,-0.1,0.1,0.3,0.5,0.8,1.1,1.3,-0.4,-0.2,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.8,1.1,1.3,-0.7,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.5,0.8,1.1,1.3,-0.9,-0.8,-0.7,-0.4,-0.2,0,0.2,0.4,0.7,1,1.2,-0.9,-0.8,-0.7,-0.5,-0.2,0,0.2,0.4,0.7,0.9,1.1,-0.6,-0.9,-0.8,-0.1,1,0.6,0.2,0.4,0.6,0.8,1,0,-0.4,-0.1,1.6,3.4,2.1,0.7,0.4,0.6,0.7,1.3,5,0.8,1.5,2.9,3.3,3.4,2,0.5,0.4,1.3,3,14.7,3.4,2.1,2.6,3,3.4,3.2,1.7,1.3,2.8,4.7]
  }
};

const design = {
  front: 0,
  tone: { wall: '8e897c', wall2: '857f72', trim: 'a29c8c', roof: '6d685d', base: '716d63', glass: '232220', door: '2e2620' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    base: 'stone_drywall',
    roof: 'stone_drywall',
    trim: 'stone_drywall'
  },
  masses: [
    {
      of: 'plan',
      h: 9.5,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 0.45 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.8, gap: 1.2, h: 0.7 } }
    },
    {
      of: { rect: [-7,9.2,13,9.6,0] },
      h: 15.5,
      floors: 4,
      face: { style: 'slits', bay: 4.2, w: 0.6 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.4, gap: 1, h: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [7,6,6,12,-12] },
      h: 11.5,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-13.5,4.4], n: 10, slot: 'wall', color: '8e897c', layers: [[11.5,0.35],[13.6,1.3],[17.6,1.3]] },
    { t: 'turned', at: [-0.5,4.4], n: 10, slot: 'wall', color: '8e897c', layers: [[11.5,0.35],[13.6,1.3],[17.6,1.3]] },
    { t: 'turned', at: [-0.5,14], n: 10, slot: 'wall', color: '8e897c', layers: [[11.5,0.35],[13.6,1.3],[17.6,1.3]] },
    { t: 'turned', at: [-13.5,14], n: 10, slot: 'wall', color: '8e897c', layers: [[11.5,0.35],[13.6,1.3],[17.6,1.3]] },
    { t: 'turned', at: [13.6,-2.4], n: 10, slot: 'wall', color: '8e897c', layers: [[7,0.35],[8.4,1.3],[11.4,1.3]] },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.8, head: 'round' },
    {
      t: 'rock',
      at: [-17,-6],
      w: 9,
      d: 16,
      h: 4,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 2,
      deg: 74,
      color: '6b685e',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-12,-14],
      w: 13,
      d: 9,
      h: 3.4,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 5,
      deg: 185,
      color: '77746a',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [0,-17],
      w: 16,
      d: 8,
      h: 3,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 8,
      deg: 296,
      color: '6b685e',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [11,-11],
      w: 11,
      d: 12,
      h: 3.6,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 11,
      deg: 407,
      color: '77746a',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [16,2],
      w: 8,
      d: 15,
      h: 3,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 14,
      deg: 518,
      color: '6b685e',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [13,13],
      w: 13,
      d: 10,
      h: 2.6,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 17,
      deg: 629,
      color: '77746a',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [0,18],
      w: 18,
      d: 8,
      h: 3,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 20,
      deg: 740,
      color: '6b685e',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-13,17],
      w: 12,
      d: 10,
      h: 3.6,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 23,
      deg: 851,
      color: '77746a',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-18,6],
      w: 8,
      d: 14,
      h: 3.2,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 26,
      deg: 962,
      color: '6b685e',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [-20,-13],
      w: 7,
      d: 7,
      h: 2,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 29,
      deg: 1073,
      color: '77746a',
      slot: 'base'
    },
    {
      t: 'rock',
      at: [20,-7],
      w: 6,
      d: 8,
      h: 1.8,
      shape: [[0,1],[0.45,0.9],[0.8,0.68],[1,0.3]],
      rough: 0.12,
      seed: 32,
      deg: 1184,
      color: '6b685e',
      slot: 'base'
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
