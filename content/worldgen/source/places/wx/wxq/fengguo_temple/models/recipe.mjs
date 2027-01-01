// Fengguo Temple: The Great Hall of Fengguo Temple at Yixian, built under the Liao: a very long low hall of nine bays on a stone terrace, red walls, lattice windows and doors, deep brown bracket sets and one wide grey hip roof with tall ridge-end ornaments.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fengguo_temple',
  title: 'Fengguo Temple',
  anchor: [121.242716,41.5431461],
  heading: 0,
  description: 'The Great Hall of Fengguo Temple at Yixian, built under the Liao: a very long low hall of nine bays on a stone terrace, red walls, lattice windows and doors, deep brown bracket sets and one wide grey hip roof with tall ridge-end ornaments.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-26.54,14.77],[25.97,14.54],[25.75,-14.73],[-26.54,-14.51]]}], parts: [] };

const design = {
  front: 0,
  eastern: 'cn',
  ground: false,
  tone: { wall: 'a04433', roof: '6f6f6c', trim: '5b4636', base: '9d998e', glass: '3a1e18', door: '2b1d18' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 2.6,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'band',
      corniceColor: 'b4b0a4',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.25,-1.3,48,22.6,0] },
      y: 2.6,
      h: 6.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '5b4636',
      corniceScale: 3,
      roof: { type: 'flared', rise: 9, over: 3.6, lift: 1.3, brackets: '6a5140', rafters: '6a5140' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 8.133333333333333,
      y: 1.1,
      w: 4,
      h: 3.6,
      lights: [6,3],
      frame: '8c2e22',
      trim: '8c2e22',
      glass: '3a1e18'
    },
    { t: 'door', mass: 1, edge: 0, x: 13.42222222222222, w: 3.6, h: 4.8, color: '2b1d18', surround: 'flat' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 18.71111111111111,
      y: 1.1,
      w: 4,
      h: 3.6,
      lights: [6,3],
      frame: '8c2e22',
      trim: '8c2e22',
      glass: '3a1e18'
    },
    { t: 'door', mass: 1, edge: 0, x: 24, w: 3.6, h: 4.8, color: '2b1d18', surround: 'flat' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 29.288888888888888,
      y: 1.1,
      w: 4,
      h: 3.6,
      lights: [6,3],
      frame: '8c2e22',
      trim: '8c2e22',
      glass: '3a1e18'
    },
    { t: 'door', mass: 1, edge: 0, x: 34.57777777777778, w: 3.6, h: 4.8, color: '2b1d18', surround: 'flat' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 39.86666666666666,
      y: 1.1,
      w: 4,
      h: 3.6,
      lights: [6,3],
      frame: '8c2e22',
      trim: '8c2e22',
      glass: '3a1e18'
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: [0],
      y: 0,
      h: 5.6,
      depth: 0.45,
      bay: 5.288888888888889,
      r: 0.32,
      beam: 0.45,
      color: 'a04433',
      roof: 0
    },
    { t: 'box', at: [-0.25,7.9,10.6], size: [2.6,1.3,0.25], color: '23342c' },
    { t: 'box', at: [-0.25,8.15,10.77], size: [2,0.8,0.08], color: 'a8904a' },
    { t: 'balustrade', mass: 0, edges: 'all', y: 2.6, h: 0.9, out: -0.4, color: 'b4b0a4' },
    { t: 'steps', mass: 0, edge: 0, u: 0.32, n: 14, w: 5.5, h: 2.6, out: 0.8 },
    { t: 'steps', mass: 0, edge: 0, u: 0.68, n: 14, w: 5.5, h: 2.6, out: 0.8 },
    {
      t: 'sculpt',
      at: [-12.8,-1.3],
      y: 17.8,
      h: 2.4,
      color: '55585a',
      shapes: [{"limb":[[0,0,0,0.35],[0,0.55,0,0.28],[0.35,1,0,0.12]]},{"ball":[0,0.15,0],"r":[0.5,0.25,0.3]}]
    },
    {
      t: 'sculpt',
      at: [12.3,-1.3],
      y: 17.8,
      h: 2.4,
      color: '55585a',
      shapes: [{"limb":[[0,0,0,0.35],[0,0.55,0,0.28],[-0.35,1,0,0.12]]},{"ball":[0,0.15,0],"r":[0.5,0.25,0.3]}]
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
