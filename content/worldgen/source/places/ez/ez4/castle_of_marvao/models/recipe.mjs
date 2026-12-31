// Castle of Marvão: The Castle of Marvão on a quartzite crest above the Alentejo in Portugal: a long lower ward and a small upper ward enclosed by rough stone walls with a broad wall walk, a square battlemented keep, domed sentry boxes on the corners and two white houses with tiled roofs in the courtyard at the tip.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_marvao',
  title: 'Castle of Marvão',
  anchor: [-7.3800012,39.3971075],
  heading: 151,
  description: 'The Castle of Marvão on a quartzite crest above the Alentejo in Portugal: a long lower ward and a small upper ward enclosed by rough stone walls with a broad wall walk, a square battlemented keep, domed sentry boxes on the corners and two white houses with tiled roofs in the courtyard at the tip.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[17.17,-25.2],[6.31,-27.52],[4.79,-15.71],[15.27,-14.64]] },
    { ring: [[3.19,-26.62],[-10.08,-27.91],[-9.09,-22.09],[2,-20.68]] },
    { ring: [[6.83,11.54],[9,18.55],[15.42,16.04],[13.7,10.08]] },
    { ring: [[1.8,20.63],[7.75,18.91],[5.66,12.21],[-2.18,14.47]] }
  ],
  parts: [],
  ground: {
    x: -31.6,
    z: -170.3,
    step: 9,
    nx: 11,
    h: [-2.3,-2.2,-2.9,-4.2,-6.3,-9,-12.5,-16.6,-21.4,-26.6,-32.1,-1.2,-1,-1.7,-2.9,-5.2,-7.8,-11.3,-15.5,-20.2,-25.2,-30.5,-0.1,0.1,-0.6,-2,-3.9,-6.9,-10.3,-14.4,-18.9,-23.8,-29,0.8,0.8,0.4,-0.9,-2.9,-5.9,-9.3,-13.4,-17.7,-22.2,-27.4,1.3,1.5,0.9,-0.1,-2.1,-4.6,-8.2,-12.1,-16.3,-20.9,-25.9,1.9,2.1,1.6,0.5,-1.4,-3.9,-7,-10.8,-14.8,-19.5,-24.4,2.6,2.7,2.5,1.2,-0.5,-3,-6,-9.5,-13.4,-18.1,-22.9,3.2,3.4,3,2.2,0.4,-2,-4.9,-8.3,-12.5,-16.9,-21.4,3.7,4.2,3.7,2.9,1.2,-0.8,-3.7,-7.2,-11.3,-15.7,-20.2,4.5,4.7,4.5,3.5,2.1,-0.1,-2.5,-6.1,-10.1,-14.4,-19,4.9,5.3,5.2,4.2,2.7,0.8,-2,-5.3,-9,-13,-17.8,5.2,5.7,5.4,4.8,3.4,1.5,-1.4,-4.5,-8.3,-12.3,-16.7,5.1,5.7,5.6,4.8,3.7,1.8,-0.7,-4,-7.5,-11.8,-16.3,5.2,5.6,5.6,4.9,3.8,1.8,-0.6,-3.5,-7.2,-11.4,-16.1,4.8,5.4,5.4,4.9,3.5,1.8,-0.7,-3.6,-7.3,-11.2,-15.9,4.3,5.2,5.1,4.5,3.3,1.4,-1.1,-4,-7.6,-11.7,-16,3.8,4.4,4.7,3.9,2.7,0.8,-1.4,-4.6,-8.1,-12.1,-16.3,2.8,3.7,3.7,3,1.8,0.1,-2.3,-5.1,-8.6,-12.5,-16.6,1.4,2.4,2.4,2,0.7,-0.9,-3.1,-6,-9.4,-13,-16.8,-0.5,0.7,0.9,0.3,-0.6,-2.2,-4.3,-7.2,-10.2,-13.8,-17.5,-2.7,-1.8,-1.3,-1.3,-2.3,-3.8,-5.8,-8.5,-11.5,-14.7,-18.5,-5.5,-4.3,-3.9,-3.8,-4.4,-5.4,-7.6,-10.1,-12.7,-15.9,-19.7,-8.2,-7.1,-6.5,-6.4,-6.8,-8,-9.6,-11.7,-14.3,-17.5,-20.9,-11.4,-10.1,-9.2,-9.2,-9.5,-10.4,-12,-13.9,-16.2,-19.4,-22.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ab9b80', wall2: 'f0ece2', trim: 'b8a98d', roof: 'a8644c', base: '9d8d73', glass: '3a3631', door: '4c3a2c' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', trim: 'stone_drywall', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: [6,6.5],
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3 },
      base: { h: 1.4, out: 0.25 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.5, crenel: { w: 1.5, gap: 1, h: 0.9, t: 0.7 }, color: 'b8a98d' }
    },
    {
      of: 'plan:1',
      h: 5,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.4, h: 0.3 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, color: 'b8a98d' }
    },
    {
      of: 'plan:2',
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 0.9, h: 0.4, surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: 90, rise: 2, over: 0.25, color: 'a8644c' }
    },
    {
      of: 'plan:3',
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.35, surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', gables: [0,2], pitch: 24, over: 0.25, color: 'a8644c' }
    },
    {
      of: { rect: [14.3,-21.5,2.6,2.6,0] },
      y: 12.5,
      h: 2.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'pyramid', rise: 1, over: 0, color: 'b8a98d' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-10.4,-26.8],[-4.3,11.7],[-2.4,14.9],[0.2,22.1]],
      thick: 2.4,
      h: 6,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      near: 1,
      t: 'wall',
      path: [[-11.27,-26.66],[-5.16,11.87],[-3.21,15.25],[-0.63,22.4]],
      thick: 0.6,
      h: 7.05,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    { t: 'wall', path: [[0.2,22.1],[8.6,19.5],[17,16.6]], thick: 2.4, h: 8.4, color: 'ab9b80', top: 'b8a98d' },
    {
      near: 1,
      t: 'wall',
      path: [[0.46,22.94],[8.87,20.34],[17.29,17.43]],
      thick: 0.6,
      h: 9.450000000000001,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      t: 'wall',
      path: [[17,16.6],[15.7,15.1],[14.2,10.6],[15.4,8.4],[11.7,-7.3],[13.3,-14.5]],
      thick: 2.2,
      h: 5.4,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      near: 1,
      t: 'wall',
      path: [[17.59,16.09],[16.41,14.77],[14.98,10.57],[16.17,8.29],[12.48,-7.37],[14.06,-14.33]],
      thick: 0.6,
      h: 6.45,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      t: 'wall',
      path: [[-12.2,-27],[-11.3,-34.4],[-12,-40.6],[-13.2,-48.4],[-12.8,-68.7],[-9.2,-75.6],[-12.7,-91.1],[-17.7,-104.7],[-21.6,-109.5],[-22.9,-124.7],[-23.2,-138],[-26,-153.9],[-20.8,-161.3],[-13.3,-164],[4.6,-165.2]],
      thick: 2.2,
      h: 4.4,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      near: 1,
      t: 'wall',
      path: [[-12.97,-27.09],[-12.08,-34.41],[-12.77,-40.5],[-13.98,-48.38],[-13.57,-68.81],[-9.98,-75.6],[-13.45,-90.88],[-18.4,-104.36],[-22.35,-109.3],[-23.68,-124.66],[-23.98,-137.92],[-26.78,-153.98],[-21.29,-161.91],[-13.42,-164.77],[4.55,-165.98]],
      thick: 0.6,
      h: 5.45,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      t: 'wall',
      path: [[11,-160.4],[13.9,-159.7],[15.5,-156.4],[15.1,-153.2],[16.4,-145.6],[16.3,-134.9],[17.9,-126.9],[20.4,-118],[23.1,-105],[26.3,-96.3],[30.8,-89.4],[38.4,-83.9],[38.9,-74.4],[44.4,-66.3],[45.6,-59],[47.5,-50.4],[32.4,-41.8],[30.3,-15],[25.6,-18.2],[26.1,-30],[17,-29]],
      thick: 2.2,
      h: 4,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      near: 1,
      t: 'wall',
      path: [[11.18,-161.16],[14.42,-160.28],[16.27,-156.54],[15.88,-153.26],[17.18,-145.65],[17.08,-134.96],[18.66,-127.08],[21.16,-118.18],[23.85,-105.2],[27,-96.65],[31.36,-89.94],[39.09,-84.27],[39.64,-74.65],[45.12,-66.61],[46.37,-59.15],[48.12,-49.93],[33.1,-41.46],[31.05,-14.78],[24.85,-17.99],[25.49,-29.51],[17.09,-28.22]],
      thick: 0.6,
      h: 5.05,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    { t: 'wall', path: [[-12,-40.6],[-1.6,-40.9]], thick: 1.8, h: 5, color: 'ab9b80', top: 'b8a98d' },
    { near: 1, t: 'wall', path: [[-12.02,-41.18],[-1.62,-41.48]], thick: 0.6, h: 6.05, color: 'ab9b80', top: 'b8a98d' },
    { t: 'wall', path: [[5,-40.6],[12,-36.5],[13.4,-28.6]], thick: 1.8, h: 4.6, color: 'ab9b80', top: 'b8a98d' },
    {
      near: 1,
      t: 'wall',
      path: [[5.29,-41.1],[12.48,-36.83],[13.97,-28.7]],
      thick: 0.6,
      h: 5.6499999999999995,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      t: 'wall',
      path: [[-9.2,5],[-7,14],[-5.2,30.8],[2.7,30.1],[5,23.8]],
      thick: 1.4,
      h: 4.6,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      near: 1,
      t: 'wall',
      path: [[-9.57,5.09],[-7.38,14.06],[-5.53,31],[2.92,30.41],[5.36,23.93]],
      thick: 0.6,
      h: 5.6499999999999995,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      t: 'wall',
      path: [[15.4,19.6],[20.7,22.7],[30.7,28.4],[33.4,22],[19.4,13]],
      thick: 1.8,
      h: 5.2,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    {
      near: 1,
      t: 'wall',
      path: [[15.11,20.1],[20.41,23.2],[30.73,28.98],[33.87,21.66],[19.71,12.51]],
      thick: 0.6,
      h: 6.25,
      color: 'ab9b80',
      top: 'b8a98d'
    },
    { t: 'turned', at: [-23.6,-157.6], slot: 'wall', color: 'ab9b80', n0: 8, layers: [[-3,4.032000000000001],[5.4,3.6]] },
    {
      near: 1,
      t: 'turned',
      at: [-23.6,-157.6],
      slot: 'wall',
      color: '9d8d73',
      layers: [[5.380000000000001,3.55],[6.4,3.55],[6.4,2.9499999999999997],[5.45,2.9499999999999997]]
    },
    { t: 'turned', at: [38.6,-81], slot: 'wall', color: 'ab9b80', n0: 8, layers: [[-3,3.8080000000000003],[5,3.4]] },
    {
      near: 1,
      t: 'turned',
      at: [38.6,-81],
      slot: 'wall',
      color: '9d8d73',
      layers: [[4.98,3.35],[6,3.35],[6,2.75],[5.05,2.75]]
    },
    { t: 'turned', at: [46.4,-54.5], slot: 'wall', color: 'ab9b80', n0: 8, layers: [[-3,4.032000000000001],[5,3.6]] },
    {
      near: 1,
      t: 'turned',
      at: [46.4,-54.5],
      slot: 'wall',
      color: '9d8d73',
      layers: [[4.98,3.55],[6,3.55],[6,2.9499999999999997],[5.05,2.9499999999999997]]
    },
    { t: 'turned', at: [16.2,12.2], slot: 'wall', color: 'ab9b80', n0: 8, layers: [[-3,2.9120000000000004],[6.6,2.6]] },
    {
      near: 1,
      t: 'turned',
      at: [16.2,12.2],
      slot: 'wall',
      color: '9d8d73',
      layers: [[6.58,2.55],[7.6,2.55],[7.6,1.9499999999999997],[6.6499999999999995,1.9499999999999997]]
    },
    { t: 'turned', at: [18.1,13.2], slot: 'wall', color: 'ab9b80', n: 4, layers: [[5.7,0.68],[9.2,0.765],[10.4,0.06]] },
    {
      near: 1,
      t: 'turned',
      at: [18.1,13.2],
      slot: 'wall',
      color: 'ab9b80',
      n: 6,
      layers: [[5.6,0.25],[7.2,0.85],[9.2,0.8075],[10.1,0.4675],[10.5,0.06]]
    },
    {
      near: 2,
      t: 'turned',
      at: [18.1,13.2],
      slot: 'wall',
      color: 'ab9b80',
      n: 12,
      layers: [[5.4,0.2],[7.1000000000000005,0.9520000000000001],[7.32,0.9520000000000001],[7.34,0.867],[9.2,0.867],[9.22,1.02],[9.4,1.02],[9.8,0.8075],[10.2,0.425],[10.5,0.16],[10.75,0.16],[10.85,0.02]]
    },
    {
      t: 'turned',
      at: [-0.6,23],
      slot: 'wall',
      color: 'ab9b80',
      n: 4,
      layers: [[7.9,0.68],[11.4,0.765],[12.600000000000001,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-0.6,23],
      slot: 'wall',
      color: 'ab9b80',
      n: 6,
      layers: [[7.800000000000001,0.25],[9.4,0.85],[11.4,0.8075],[12.3,0.4675],[12.7,0.06]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-0.6,23],
      slot: 'wall',
      color: 'ab9b80',
      n: 12,
      layers: [[7.6000000000000005,0.2],[9.3,0.9520000000000001],[9.52,0.9520000000000001],[9.540000000000001,0.867],[11.4,0.867],[11.42,1.02],[11.600000000000001,1.02],[12,0.8075],[12.4,0.425],[12.7,0.16],[12.95,0.16],[13.05,0.02]]
    },
    { t: 'turned', at: [31.4,28.6], slot: 'wall', color: 'ab9b80', n: 4, layers: [[4.3,0.68],[7.8,0.765],[9,0.06]] },
    {
      near: 1,
      t: 'turned',
      at: [31.4,28.6],
      slot: 'wall',
      color: 'ab9b80',
      n: 6,
      layers: [[4.199999999999999,0.25],[5.8,0.85],[7.8,0.8075],[8.7,0.4675],[9.1,0.06]]
    },
    {
      near: 2,
      t: 'turned',
      at: [31.4,28.6],
      slot: 'wall',
      color: 'ab9b80',
      n: 12,
      layers: [[4,0.2],[5.7,0.9520000000000001],[5.92,0.9520000000000001],[5.9399999999999995,0.867],[7.8,0.867],[7.82,1.02],[8,1.02],[8.4,0.8075],[8.8,0.425],[9.1,0.16],[9.35,0.16],[9.45,0.02]]
    },
    { t: 'turned', at: [-6,31.4], slot: 'wall', color: 'ab9b80', n: 4, layers: [[3.7,0.68],[7.2,0.765],[8.4,0.06]] },
    {
      near: 1,
      t: 'turned',
      at: [-6,31.4],
      slot: 'wall',
      color: 'ab9b80',
      n: 6,
      layers: [[3.6,0.25],[5.2,0.85],[7.2,0.8075],[8.1,0.4675],[8.5,0.06]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-6,31.4],
      slot: 'wall',
      color: 'ab9b80',
      n: 12,
      layers: [[3.4000000000000004,0.2],[5.1000000000000005,0.9520000000000001],[5.32,0.9520000000000001],[5.34,0.867],[7.2,0.867],[7.220000000000001,1.02],[7.4,1.02],[7.800000000000001,0.8075],[8.2,0.425],[8.5,0.16],[8.75,0.16],[8.85,0.02]]
    },
    { t: 'turned', at: [33.9,21.6], slot: 'wall', color: 'ab9b80', n: 4, layers: [[4.3,0.68],[7.8,0.765],[9,0.06]] },
    {
      near: 1,
      t: 'turned',
      at: [33.9,21.6],
      slot: 'wall',
      color: 'ab9b80',
      n: 6,
      layers: [[4.199999999999999,0.25],[5.8,0.85],[7.8,0.8075],[8.7,0.4675],[9.1,0.06]]
    },
    {
      near: 2,
      t: 'turned',
      at: [33.9,21.6],
      slot: 'wall',
      color: 'ab9b80',
      n: 12,
      layers: [[4,0.2],[5.7,0.9520000000000001],[5.92,0.9520000000000001],[5.9399999999999995,0.867],[7.8,0.867],[7.82,1.02],[8,1.02],[8.4,0.8075],[8.8,0.425],[9.1,0.16],[9.35,0.16],[9.45,0.02]]
    },
    {
      t: 'turned',
      at: [48.2,-50.2],
      slot: 'wall',
      color: 'ab9b80',
      n: 4,
      layers: [[3.9000000000000004,0.68],[7.4,0.765],[8.600000000000001,0.06]]
    },
    {
      near: 1,
      t: 'turned',
      at: [48.2,-50.2],
      slot: 'wall',
      color: 'ab9b80',
      n: 6,
      layers: [[3.8000000000000003,0.25],[5.4,0.85],[7.4,0.8075],[8.3,0.4675],[8.7,0.06]]
    },
    {
      near: 2,
      t: 'turned',
      at: [48.2,-50.2],
      slot: 'wall',
      color: 'ab9b80',
      n: 12,
      layers: [[3.6000000000000005,0.2],[5.300000000000001,0.9520000000000001],[5.5200000000000005,0.9520000000000001],[5.54,0.867],[7.4,0.867],[7.42,1.02],[7.6000000000000005,1.02],[8,0.8075],[8.4,0.425],[8.7,0.16],[8.95,0.16],[9.05,0.02]]
    },
    { near: 2, t: 'boxes', slot: 'wall', color: '9d8d73', at: [[2.2,8.2,21.5,0.8,2.8,0.8]] },
    {
      t: 'gate',
      at: [7.8,-162.4],
      deg: 196,
      w: 7.6,
      h: 6.4,
      thick: 3.2,
      color: 'ab9b80',
      arches: [{"w":2.6,"h":3.9}],
      crenel: { w: 1.3, gap: 1, h: 0.8, t: 0.6 }
    },
    {
      near: 1,
      t: 'gate',
      at: [1.7,-41],
      deg: 180,
      w: 6.4,
      h: 6,
      thick: 2.6,
      color: 'ab9b80',
      arches: [{"w":2.2,"h":3.4}]
    },
    { t: 'flag', at: [7.5,-17.5], y: 12.6, h: 5.4, color: 'c22f2a' },
    { near: 2, t: 'door', mass: 2, edge: 3, w: 1.1, h: 2.1, color: '3f2f25', hood: false },
    { near: 2, t: 'door', mass: 3, edge: 2, w: 1.1, h: 2.1, color: '3f2f25', hood: false },
    { near: 2, t: 'steps', mass: 3, edge: 2, w: 2, n: 3 },
    { near: 1, t: 'rock', at: [21,-52], w: 9, d: 5, deg: 24, h: 4.6, shape: 'crag', seed: 1, color: 'a19c92' },
    { near: 1, t: 'rock', at: [-17.5,-62], w: 8, d: 5, deg: 80, h: 4, shape: 'crag', seed: 2, color: 'a19c92' },
    { near: 1, t: 'rock', at: [-12.6,2], w: 7, d: 4, deg: 78, h: 3.6, shape: 'crag', seed: 3, color: 'a19c92' },
    { near: 1, t: 'rock', at: [24,8], w: 9, d: 5, deg: 60, h: 3.4, shape: 'crag', seed: 4, color: 'a19c92' }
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
