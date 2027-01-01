// Kinloch Castle: Kinloch Castle: an Edwardian country house of red sandstone on the island of Rum. A battlemented arcade runs round the ground floor, round towers stand at the corners, and a square tower with a slim round stair turret rises beside the entrance on the front to the loch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kinloch_castle',
  title: 'Kinloch Castle',
  anchor: [-6.28209182,57.01356724],
  heading: 88.152,
  description: 'Kinloch Castle: an Edwardian country house of red sandstone on the island of Rum. A battlemented arcade runs round the ground floor, round towers stand at the corners, and a square tower with a slim round stair turret rises beside the entrance on the front to the loch.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.1,
    z: -28.7,
    step: 6,
    nx: 12,
    h: [-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.1,-1.1,-1.1,-1,-0.9,-0.9,-0.9,-1,-1,-1,-1,-1,-0.9,-0.9,-0.9,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.5,-0.5,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,0,0,0,0,0,0,0.1,0.1,0.1,0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.4,0.5,0.4,0.5,0.5,0.5,0.5,0.6,0.6,0.6,0.6,0.6,0.7,0.7,0.6,0.7,0.8,0.7,0.7,0.8,0.8,0.9,0.9,0.8,0.9,1,0.8,0.9,1,1,1,1,1,1.1,1.1,1.1,1.2,1.3]
  }
};

const design = {
  tone: {
    wall: '93614f',
    wall2: '845647',
    trim: 'a87a63',
    base: '8a5a47',
    roof: '6b7174',
    glass: '3b4146',
    door: '5a3f30',
    gold: '5a5650'
  },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: {
        ring: [[-23,17.1],[21.7,18.3],[21.8,-18.2],[-22.6,-18.7]],
        holes: [[[5.74,-3.65],[-12.63,-3.92],[-12.74,9.25],[5.64,9.52]]]
      },
      h: 8,
      floors: [4.4,3.6],
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.62,
        lights: [3,2],
        surround: 'flat',
        frame: 'e8e0d0',
        trim: 'a87a63',
        glass: '3b4146',
        stoneBars: false,
        rows: { "0": { w: 1.7, h: 0.66, lights: [2,2], surround: 'none' } }
      },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 0.75, gap: 0.6, h: 0.5 }, thick: 0.45 }
    },
    {
      of: {
        ring: [[26.9,15.6],[26.9,-17.9],[26.57,-19.55],[25.64,-20.94],[24.25,-21.87],[22.6,-22.2],[-22.7,-22.2],[-24.35,-21.87],[-25.74,-20.94],[-26.67,-19.55],[-27,-17.9],[-27,15.6]]
      },
      h: 4.6,
      hidden: true
    },
    {
      of: {
        ring: [[26.9,15.6],[26.9,-17.9],[26.57,-19.55],[25.64,-20.94],[24.25,-21.87],[22.6,-22.2],[-22.7,-22.2],[-24.35,-21.87],[-25.74,-20.94],[-26.67,-19.55],[-27,-17.9],[-27,15.6]]
      },
      y: 4.55,
      h: 0.35,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'a87a63',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.75, gap: 0.6, h: 0.4 }, thick: 0.35, color: '8d8478' }
    },
    {
      of: { rect: [-0.4,-13.4,43,9.2,1] },
      y: 8.05,
      h: 0.12,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0 }
    },
    {
      of: { rect: [-0.6,13.6,43,7.4,1] },
      y: 8.05,
      h: 0.12,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0 }
    },
    {
      of: { rect: [-17.6,0,8.6,21,1] },
      y: 8.05,
      h: 0.12,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0 }
    },
    {
      of: { rect: [14.6,0,13.4,20,1] },
      y: 8.05,
      h: 0.12,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0 }
    },
    {
      of: { rect: [8.8,-18.6,5.6,5.4,1] },
      y: 0.02,
      h: 16.4,
      floors: [4.6,3.8,4,4],
      face: {
        style: 'tudor',
        bay: 99,
        w: 1.7,
        h: 0.56,
        lights: [3,2],
        surround: 'flat',
        frame: 'e8e0d0',
        trim: 'a87a63',
        glass: '3b4146',
        stoneBars: false,
        n: 1,
        rows: { "0": 'blank' }
      },
      courses: [2],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.6 }, thick: 0.4 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edges: [0,1,2,3,4,5,6,7,8,9,10],
      depth: 0,
      thick: 0.6,
      h: 4.6,
      bay: 3.35,
      w: 2.65,
      open: 3.8,
      head: 'round',
      roof: 0
    },
    {
      t: 'tower',
      at: [-22.8,-17.9],
      w: 4.9,
      n: 12,
      h: 12.4,
      stages: [4.3,3.8,4.300000000000001],
      shrink: 1,
      belfry: false,
      face: { bay: 99, n: 1, w: 0.8, h: 0.4, lights: [1,2], surround: 'none' },
      cornice: 'corbel',
      top: 'crenel',
      parapet: 0.5,
      crenel: { w: 0.75, gap: 0.6, h: 0.5 }
    },
    {
      t: 'tower',
      at: [22.6,-17.9],
      w: 4.9,
      n: 12,
      h: 12.4,
      stages: [4.3,3.8,4.300000000000001],
      shrink: 1,
      belfry: false,
      face: { bay: 99, n: 1, w: 0.8, h: 0.4, lights: [1,2], surround: 'none' },
      cornice: 'corbel',
      top: 'crenel',
      parapet: 0.5,
      crenel: { w: 0.75, gap: 0.6, h: 0.5 }
    },
    {
      t: 'tower',
      at: [-21.7,17.7],
      w: 4.9,
      n: 12,
      h: 11.4,
      stages: [4.3,3.8,3.3000000000000007],
      shrink: 1,
      belfry: false,
      face: { bay: 99, n: 1, w: 0.8, h: 0.4, lights: [1,2], surround: 'none' },
      cornice: 'corbel',
      top: 'crenel',
      parapet: 0.5,
      crenel: { w: 0.75, gap: 0.6, h: 0.5 }
    },
    {
      t: 'tower',
      at: [22,18.2],
      w: 4.9,
      n: 12,
      h: 11.4,
      stages: [4.3,3.8,3.3000000000000007],
      shrink: 1,
      belfry: false,
      face: { bay: 99, n: 1, w: 0.8, h: 0.4, lights: [1,2], surround: 'none' },
      cornice: 'corbel',
      top: 'crenel',
      parapet: 0.5,
      crenel: { w: 0.75, gap: 0.6, h: 0.5 }
    },
    {
      t: 'turret',
      at: [11.6,-21.2],
      y: 5.4,
      w: 2.8,
      h: 16.2,
      corbel: true,
      stages: 3,
      belfry: false,
      top: 'crenel',
      parapet: 0.4,
      crenel: { w: 0.55, gap: 0.4, h: 0.5 },
      cornice: 'corbel'
    },
    {
      t: 'turret',
      near: 1,
      at: [6.1,-21.3],
      y: 14.9,
      w: 1.7,
      h: 3.2,
      corbel: true,
      stages: 1,
      belfry: false,
      slits: false,
      top: 'crenel',
      parapet: 0.2,
      crenel: { w: 0.4, gap: 0.3, h: 0.4 },
      cornice: 'none'
    },
    {
      t: 'turret',
      near: 1,
      at: [6.1,-15.9],
      y: 14.9,
      w: 1.7,
      h: 3.2,
      corbel: true,
      stages: 1,
      belfry: false,
      slits: false,
      top: 'crenel',
      parapet: 0.2,
      crenel: { w: 0.4, gap: 0.3, h: 0.4 },
      cornice: 'none'
    },
    {
      t: 'turret',
      near: 1,
      at: [11.5,-15.9],
      y: 14.9,
      w: 1.7,
      h: 3.2,
      corbel: true,
      stages: 1,
      belfry: false,
      slits: false,
      top: 'crenel',
      parapet: 0.2,
      crenel: { w: 0.4, gap: 0.3, h: 0.4 },
      cornice: 'none'
    },
    {
      t: 'chimneys',
      at: [[-9,-14,11.6,2,1],[-15,-14,11.6,2,1],[0,-14.4,11.6,2,1],[17.4,-14,11.6,2,1],[-17.6,3,11.6,1,2],[14.6,6,12,1,2]],
      color: '845647',
      pots: 3
    },
    {
      t: 'boxes',
      slot: 'base',
      at: [[8.6,0,-22.9,6,0.8,0.52,1],[8.6,0,-23.4,6,0.6,0.52,1],[8.6,0,-23.9,6,0.4,0.52,1],[8.6,0,-24.4,6,0.2,0.52,1]]
    },
    { t: 'boxes', slot: 'trim', at: [[5.4,0,-23,0.8,5.8,0.8,1],[11.8,0,-23,0.8,5.8,0.8,1]], near: 1 },
    { t: 'door', mass: 0, edge: 2, x: 17.6, w: 2.2, h: 3, head: 'round', surround: 'arch' },
    { t: 'flag', at: [11.6,22.2,-21.2], h: 3.2 }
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
