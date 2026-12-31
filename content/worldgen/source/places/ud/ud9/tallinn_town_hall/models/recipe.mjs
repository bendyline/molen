// Tallinn Town Hall: A Gothic town hall of 1404 on Tallinn's main square, with a pointed arcade, a battlemented wall, a steep tiled roof and a slim octagonal tower with a Renaissance spire that carries the weather vane Old Thomas.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tallinn_town_hall',
  title: 'Tallinn Town Hall',
  anchor: [24.74531872,59.43700635],
  heading: 18.435,
  description: 'A Gothic town hall of 1404 on Tallinn\'s main square, with a pointed arcade, a battlemented wall, a steep tiled roof and a slim octagonal tower with a Renaissance spire that carries the weather vane Old Thomas.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.3,
    z: -13.2,
    step: 6,
    nx: 10,
    h: [0.8,0.5,0.3,0.1,-0.1,-0.3,-0.4,-0.5,-0.7,-0.8,0.9,0.6,0.3,0.1,0,-0.2,-0.4,-0.4,-0.6,-0.8,1,0.7,0.4,0.2,0,-0.2,-0.3,-0.4,-0.5,-0.7,1.1,0.8,0.5,0.3,0.1,-0.1,-0.3,-0.4,-0.5,-0.7,1.2,0.9,0.6,0.3,0.1,0,-0.2,-0.4,-0.4,-0.6,1.2,0.9,0.6,0.4,0.2,0,-0.2,-0.3,-0.4,-0.5]
  }
};

const design = {
  tone: {
    wall: 'b9ac94',
    trim: 'cfc6b2',
    roof: '874c3a',
    base: 'a89b84',
    glass: '343b40',
    door: '4a3a2d',
    wall2: '4d4a45',
    roof2: '4d4a45',
    metal: '8d8a82'
  },
  mat: {
    wall: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'tile_ceramic',
    base: 'stone_limestone',
    wall2: 'metal_painted',
    roof2: 'metal_copper'
  },
  masses: [
    { of: { rect: [0.4,0.1,37.6,15.2,0] }, hidden: true, h: 5.3, floors: 1, face: 'blank', roof: { type: 'none' } },
    { of: { rect: [0.4,2,37.6,11.4,0] }, h: 5.3, floors: 1, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0.4,0.1,37.6,15.2,0] },
      y: 5.3,
      h: 9.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 8.2, over: 0, verge: 'coped', maxGable: 20, trim: 'cfc6b2' }
    },
    { of: { rect: [-13.6,-2.4,9.6,9.8,0] }, h: 5.32, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat' } },
    {
      of: { rect: [0.4,-7.3,37.7,0.6,0] },
      y: 14.2,
      h: 0.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.02 }
    },
    {
      of: { circle: [16.6,1.1,2.75,8,22.5] },
      y: 14,
      h: 18.4,
      floors: 1,
      face: 'blank',
      color: 'c9bea6',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [16.6,1.1,2.95,8,22.5] },
      y: 32.4,
      h: 4.4,
      floors: 1,
      color: 'c9bea6',
      face: { style: 'lancet', bay: 99, n: 1, w: 1.05, h: 0.7, sillAt: 0.12, lights: [1,1], surround: 'arch', trim: 'e3dcc9' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-19,5.2,2,8,22.5] },
      h: 3.4,
      floors: 1,
      color: 'dcc988',
      face: { style: 'cottage', bay: 99, n: 1, w: 0.8, h: 0.4 },
      roof: { type: 'cone', rise: 1.6, slot: 'roof2', color: '6d6a62' }
    },
    {
      of: { circle: [-19,-3.8,2,8,22.5] },
      h: 3.4,
      floors: 1,
      color: 'dcc988',
      face: { style: 'cottage', bay: 99, n: 1, w: 0.8, h: 0.4 },
      roof: { type: 'cone', rise: 1.6, slot: 'roof2', color: '6d6a62' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 2,
      depth: 0,
      u0: 0.4,
      u1: 28.2,
      h: 5.2,
      bay: 3.45,
      w: 2.5,
      open: 4.3,
      head: 'pointed',
      thick: 0.95,
      roof: 0,
      color: 'b9ac94'
    },
    { t: 'relief', mass: 1, edge: 2, x: 14.4, y: 0, w: 27, h: 5.2, d: 0.04, color: 'ddd6c5' },
    { t: 'relief', mass: 1, edge: 2, x: 5.6, y: 1.5, w: 1, h: 1.3, d: 0.09, slot: 'glass', color: '343b40', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 12.4, y: 1.5, w: 1, h: 1.3, d: 0.09, slot: 'glass', color: '343b40', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 19.2, y: 0, w: 1.7, h: 2.9, d: 0.09, slot: 'glass', color: '3d3128', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 26, y: 0, w: 1.7, h: 2.9, d: 0.09, slot: 'glass', color: '3d3128', near: 1 },
    { t: 'door', mass: 3, edge: 2, x: 7.2, w: 2.2, h: 3.9, head: 'pointed', surround: 'arch', steps: 3 },
    { t: 'door', mass: 3, edge: 2, x: 2.2, w: 1.2, h: 2.6, head: 'pointed', surround: 'arch' },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 3.3,
      y: 1.9000000000000004,
      w: 0.75,
      h: 1.9,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 6,
      y: 1.9000000000000004,
      w: 0.8,
      h: 1.9,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 10.7,
      y: 1.9000000000000004,
      w: 0.85,
      h: 2,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 13.1,
      y: 1.9000000000000004,
      w: 1,
      h: 2.8,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 15.4,
      y: 1.9000000000000004,
      w: 0.95,
      h: 2,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 19.3,
      y: 1.9000000000000004,
      w: 1.4,
      h: 3,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 21.4,
      y: 1.9000000000000004,
      w: 1.4,
      h: 3,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 24.4,
      y: 1.9000000000000004,
      w: 1.55,
      h: 3.3,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 26.6,
      y: 1.9000000000000004,
      w: 1.55,
      h: 3.3,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 30.2,
      y: 1.9000000000000004,
      w: 1.7,
      h: 3.6,
      head: 'flat',
      lights: [2,4],
      surround: 'flat',
      trim: 'cfc6b2'
    },
    { t: 'relief', mass: 2, edge: 2, x: 33.8, y: 1.6, w: 0.9, h: 1, d: 0.12, near: 2 },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 6,
      y: 2,
      w: 1.3,
      h: 2.6,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      trim: 'cfc6b2',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 12,
      y: 2,
      w: 1.3,
      h: 2.6,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      trim: 'cfc6b2',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 18,
      y: 2,
      w: 1.3,
      h: 2.6,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      trim: 'cfc6b2',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 24,
      y: 2,
      w: 1.3,
      h: 2.6,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      trim: 'cfc6b2',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 30,
      y: 2,
      w: 1.3,
      h: 2.6,
      head: 'flat',
      lights: [2,3],
      surround: 'flat',
      trim: 'cfc6b2',
      near: 1
    },
    { t: 'window', mass: 2, edge: 1, x: 4.4, y: 3.4, w: 0.9, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 2, edge: 3, y: 9.4, w: 0.7, h: 2, head: 'pointed', lights: [1,2] },
    { t: 'window', mass: 2, edge: 3, x: 4.6, y: 2.4, w: 1.1, h: 2.4, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 2, edge: 3, x: 10.6, y: 2.4, w: 1.1, h: 2.4, head: 'flat', lights: [2,3] },
    { t: 'clock', mass: 2, edge: 2, x: 15.6, y: 6.9, r: 0.62 },
    { t: 'relief', mass: 2, edge: 2, x: 17.3, y: 0.2, w: 1, h: 1.8, d: 0.12, slot: 'trim', color: '7a4038', near: 2 },
    { t: 'box', at: [-17.4,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [-15.179999999999998,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [-12.959999999999997,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [-10.739999999999998,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [-8.519999999999998,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [-6.299999999999997,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [-4.079999999999998,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [-1.8599999999999977,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [0.360000000000003,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [2.580000000000002,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [4.800000000000004,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [7.020000000000003,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [9.240000000000002,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [11.460000000000004,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [13.680000000000003,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [15.900000000000006,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    { t: 'box', at: [18.120000000000005,15.1,-7.3], size: [1.35,0.95,0.62], slot: 'trim', color: 'cfc6b2' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc6b2',
      near: 1,
      at: [[-17.9,14.5,-6.9,1.1,3,1.3,0],[18.7,14.5,-6.9,1.1,3,1.3,0],[-17.9,14.5,7.2,1.1,2.4,1,0],[18.7,14.5,7.2,1.1,2.4,1,0]]
    },
    { t: 'rods', slot: 'wall2', color: '5a5a50', near: 2, lines: [[[14.2,14.1,-7.5],[14.2,14.5,-9.6],0.13]] },
    {
      t: 'rods',
      slot: 'wall2',
      color: '5a5a50',
      near: 2,
      lines: [[[5.199999999999999,14.1,-7.5],[5.199999999999999,14.5,-9.6],0.13]]
    },
    {
      t: 'rods',
      slot: 'wall2',
      color: '5a5a50',
      near: 2,
      lines: [[[-4.800000000000001,14.1,-7.5],[-4.800000000000001,14.5,-9.6],0.13]]
    },
    { t: 'rods', slot: 'wall2', color: '5a5a50', near: 2, lines: [[[-13.8,14.1,-7.5],[-13.8,14.5,-9.6],0.13]] },
    { t: 'chimneys', color: 'e6e0d2', at: [[3,1.2,24.2,0.8,0.8],[-6,1.2,24.2,0.8,0.8]], pots: 0 },
    {
      t: 'turned',
      at: [16.6,1.1],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'cfc6b2',
      layers: [[31.6,2.75],[32.4,3.15],[32.8,3.15],[32.8,2.9]]
    },
    {
      t: 'turned',
      at: [16.6,1.1],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '4d4a45',
      layers: [[36.6,2.95],[37.2,3.7],[37.8,3.75],[38.6,3.2],[39.8,2.9],[41.4,2.15],[42.6,1.75],[43,1.95],[43.3,1.95]]
    },
    { t: 'turned', at: [16.6,1.1], n: 8, deg: 22.5, slot: 'wall2', color: '2f2e2b', layers: [[43.3,1.05],[47.2,1.05]] },
    {
      t: 'box',
      near: 1,
      at: [18.032013275392497,43.3,1.6931593201658892],
      size: [0.34,3.9,0.34],
      deg: 22.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'box',
      near: 1,
      at: [17.19315932016589,43.3,2.5320132753924947],
      size: [0.34,3.9,0.34],
      deg: 67.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'box',
      near: 1,
      at: [16.006840679834113,43.3,2.5320132753924947],
      size: [0.34,3.9,0.34],
      deg: 112.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'box',
      near: 1,
      at: [15.167986724607507,43.3,1.6931593201658894],
      size: [0.34,3.9,0.34],
      deg: 157.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'box',
      near: 1,
      at: [15.167986724607507,43.3,0.5068406798341117],
      size: [0.34,3.9,0.34],
      deg: 202.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'box',
      near: 1,
      at: [16.006840679834113,43.3,-0.3320132753924945],
      size: [0.34,3.9,0.34],
      deg: 247.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'box',
      near: 1,
      at: [17.19315932016589,43.3,-0.33201327539249426],
      size: [0.34,3.9,0.34],
      deg: 292.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'box',
      near: 1,
      at: [18.032013275392497,43.3,0.5068406798341113],
      size: [0.34,3.9,0.34],
      deg: 337.5,
      slot: 'wall2',
      color: '4d4a45'
    },
    {
      t: 'turned',
      at: [16.6,1.1],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '4d4a45',
      layers: [[47.2,1.8],[47.6,2.2],[48.2,2.2],[49.2,1.95],[50.4,1.1],[51,0.95],[51.2,1.15]]
    },
    { t: 'turned', at: [16.6,1.1], n: 8, deg: 22.5, slot: 'wall2', color: '3a3834', layers: [[51.2,0.75],[53.6,0.75]] },
    {
      t: 'turned',
      at: [16.6,1.1],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '4d4a45',
      layers: [[53.6,1],[53.9,1.25],[54.6,1.2],[55.6,0.7],[56.4,0.4],[61.4,0.09]]
    },
    { t: 'box', at: [16.6,61.3,1.1], size: [0.1,1.6,0.1], slot: 'wall2', color: '8d7a3e', near: 1 },
    { t: 'box', at: [16.8,62.9,1.1], size: [1.2,1.3,0.12], slot: 'wall2', color: '8d7a3e', near: 1 },
    { t: 'box', at: [-18,22.6,0.1], size: [0.12,3.2,0.12], slot: 'wall2', color: '5a5a50', near: 1 },
    { t: 'box', at: [-17.6,24.8,0.1], size: [1,0.7,0.1], slot: 'wall2', color: '5a5a50', near: 1 }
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
