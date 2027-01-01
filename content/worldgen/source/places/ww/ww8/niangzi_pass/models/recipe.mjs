// Niangzi Pass: The gate of Niangzi Pass in the Taihang mountains: a tall narrow bastion of grey stone with a single arched way and a tablet, a small double-eaved timber tower on top, a stone-paved climb with a crenellated wall beside it and the fortress wall running up the slope.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'niangzi_pass',
  title: 'Niangzi Pass',
  anchor: [113.8775638,37.9670129],
  heading: 0.236259,
  description: 'The gate of Niangzi Pass in the Taihang mountains: a tall narrow bastion of grey stone with a single arched way and a tablet, a small double-eaved timber tower on top, a stone-paved climb with a crenellated wall beside it and the fortress wall running up the slope.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.1,
    z: -32.1,
    step: 6,
    nx: 12,
    h: [-8.6,-6.4,-4.4,-2.4,-1,0,1,2,2.9,4.4,6.4,8.3,-9.2,-7,-4.9,-2.8,-1.4,-0.2,0.9,2,3,4.7,6.6,8.5,-9.5,-7.3,-5.2,-3.1,-1.7,-0.3,0.9,2.1,3.3,5.1,7,9.1,-9.8,-7.6,-5.5,-3.5,-1.7,-0.1,1.4,2.8,4.1,5.8,7.5,9.9,-10.3,-7.9,-5.7,-3.6,-1.6,0.3,2.1,3.7,5.4,7.3,9.1,11.5,-10.8,-8.1,-5.6,-3.2,-1,1,2.9,4.7,6.8,8.8,10.9,13.3,-11.1,-8.1,-5.4,-2.7,-0.3,1.8,3.7,5.6,8,10.4,12.7,15.2,-11.5,-8.4,-5.4,-2.5,0.3,2.6,4.5,6.6,9.4,12.1,14.7,17.2,-11.8,-8.6,-5.6,-2.7,0.2,2.6,4.9,7.6,10.8,13.8,16.7,19.4,-12.1,-8.8,-5.8,-2.8,0,2.8,5.4,8.6,12.1,15.4,18.4,21.3,-12.4,-9.3,-6.3,-3.3,-0.2,2.8,5.8,9.7,13.5,17,20.1,23.2,-12.7,-9.7,-6.7,-3.7,-0.6,2.6,5.8,10.1,14.2,18,21.6,25.2]
  }
};

const design = {
  front: 3,
  bury: 3,
  eastern: 'cn',
  tone: {
    wall: 'a49c8c',
    wall2: '6e3428',
    trim: 'b0a896',
    roof: '5f6264',
    base: '968e7e',
    glass: '3a2e26',
    door: '6b3527',
    gold: 'b08a48'
  },
  mat: {
    wall: 'stone_ashlar',
    wall2: 'wood_painted_lap',
    trim: 'stone_ashlar',
    base: 'stone_ashlar',
    roof: 'tile_ceramic',
    door: 'wood_painted_lap'
  },
  masses: [
    {
      of: { rect: [0,0,6.6,4.2,0] },
      y: 10.4,
      h: 3,
      slot: 'wall2',
      color: '7e3a2c',
      face: { style: 'shoji', bay: 1.6, w: 1.1, h: 0.66 },
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0,8.2,5.8,0] },
      y: 13.3,
      h: 0.3,
      slot: 'door',
      color: '6b4030',
      face: 'blank',
      roof: { type: 'flared', rise: 1.3, top: 1, over: 1, lift: 0.5 }
    },
    {
      of: { rect: [0,0,6,3.6,0] },
      y: 14.4,
      h: 2,
      slot: 'wall2',
      color: '7e3a2c',
      face: { style: 'shoji', bay: 1.5, w: 1, h: 0.55 },
      roof: { type: 'irimoya', rise: 2.3, over: 1.35, lift: 0.65, gablet: 0.55, gableColor: '7c4a36' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,0],
      deg: 0,
      w: 9.6,
      thick: 8.4,
      h: 10.4,
      arches: [{"w":2.8,"h":4.3}],
      crenel: { w: 0.85, gap: 0.5, h: 0.9 },
      cornice: 'none'
    },
    { t: 'box', at: [0,6,4.24], size: [3,1.2,0.12], color: '6f6c64', slot: 'trim' },
    { t: 'box', at: [0,6.15,4.3], size: [2.6,0.9,0.06], color: '8d897e', slot: 'trim', near: 2 },
    { t: 'box', at: [0,8.5,4.22], size: [8.8,0.22,0.1], color: 'b8b09e', slot: 'trim', near: 1 },
    { t: 'box', at: [-2.2,12,2.55], size: [0.45,0.6,0.45], color: 'c0302a', slot: 'paint', near: 2 },
    { t: 'box', at: [0,12,2.55], size: [0.45,0.6,0.45], color: 'c0302a', slot: 'paint', near: 2 },
    { t: 'box', at: [2.2,12,2.55], size: [0.45,0.6,0.45], color: 'c0302a', slot: 'paint', near: 2 },
    { t: 'box', at: [0,12.5,2.18], size: [2.2,0.7,0.1], color: '2a5a8c', slot: 'paint', near: 1 },
    {
      t: 'tower',
      at: [28.6,8.7],
      w: 5.6,
      d: 5.6,
      h: 7.2,
      stages: [1],
      belfry: false,
      face: { style: 'slits', bay: 2.4, w: 0.6, h: 0.14, sillAt: 0.72, head: 'round' },
      crenel: { w: 1, gap: 0.55, h: 0.9 },
      top: 'crenel',
      deg: -24
    },
    {
      t: 'wall',
      path: [[4.6,0.5],[14,3],[27.4,8.2]],
      thick: 2.4,
      h: 4.6,
      crenel: { w: 1.1, gap: 0.6, h: 0.95, t: 0.45 }
    },
    {
      t: 'wall',
      path: [[-21,-28],[-20,-14],[-14,-4],[-4.6,-0.6]],
      thick: 2.2,
      h: 4.2,
      crenel: { w: 1.1, gap: 0.6, h: 0.95, t: 0.45 }
    },
    {
      t: 'wall',
      path: [[-5.2,4.6],[-6.2,14],[-6.6,26]],
      thick: 0.8,
      h: 0.9,
      crenel: { w: 0.9, gap: 0.7, h: 0.6, t: 0.5 }
    },
    { t: 'wall', path: [[0,4.4],[0.2,14],[-0.4,27]], thick: 5, h: 0.12, color: '8c867a' },
    {
      t: 'rock',
      at: [6.4,13.5],
      w: 3.2,
      d: 1.6,
      h: 3.8,
      shape: [[0,0.9],[0.3,1],[0.65,0.85],[0.9,0.55],[1,0.25]],
      color: 'b0aa9e',
      seed: 4,
      rough: 0.11
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
