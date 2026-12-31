// Báo Quốc Temple: A Buddhist temple on a low hill in Huế. The path climbs from the street through a weathered masonry gate with three arched doors and stacked tile roofs, to the wide main hall with its double tile roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bao_quoc_temple',
  title: 'Báo Quốc Temple',
  anchor: [107.579686,16.4541016],
  heading: 0.706614,
  description: 'A Buddhist temple on a low hill in Huế. The path climbs from the street through a weathered masonry gate with three arched doors and stacked tile roofs, to the wide main hall with its double tile roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.6,
    z: -25,
    step: 6,
    nx: 17,
    h: [-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-1,-1.3,-1.8,-2.2,-2.7,-3.1,-3.7,-4.5,-5.2,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-1,-1.3,-1.7,-2.2,-2.7,-3.2,-3.9,-4.5,-5.3,-0.7,-0.6,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-1.3,-1.7,-2.2,-2.7,-3.4,-4.1,-4.7,-5.4,-0.5,-0.4,-0.4,-0.5,-0.7,-0.7,-0.7,-0.7,-0.9,-1.2,-1.7,-2.1,-2.8,-3.6,-4.2,-4.9,-5.6,-0.1,0,0,-0.1,-0.4,-0.7,-0.7,-0.7,-0.9,-1.2,-1.6,-2.3,-3,-3.7,-4.4,-5.1,-5.8,0.4,0.4,0.4,0.3,0.1,-0.2,-0.6,-0.7,-0.9,-1.2,-1.7,-2.4,-3.1,-3.9,-4.6,-5.3,-6,0.9,0.8,0.9,0.9,0.7,0.3,-0.2,-0.6,-0.8,-1.2,-1.9,-2.6,-3.3,-4,-4.7,-5.5,-6.2,1.3,1.2,1.2,1.3,1.3,0.6,0.1,-0.3,-0.7,-1.4,-2.1,-2.8,-3.5,-4.2,-4.9,-5.6,-6.3,1.5,1.4,1.4,1.4,1.2,0.9,0.3,-0.1,-0.8,-1.5,-2.3,-3,-3.5,-4.2,-5,-5.7,-6.2]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'aca290',
    wall2: 'dbc391',
    trim: '958b78',
    roof: '7f7568',
    roof2: 'a65c3e',
    base: '8f8676',
    glass: '33302b',
    door: '8a2f2a'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stucco',
    trim: 'plaster_lime',
    roof: 'tile_ceramic',
    roof2: 'tile_ceramic',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: { rect: [-1.5750000000000002,0.10000000000000053,15.950000000000001,24.6,0] },
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.4, w: 2.2, h: 0.62, glass: '4a3426', frame: '6b2f22' },
      faces: { "1": 'blank' },
      base: { h: 0.6, out: 0.5, color: '9a9384' },
      cornice: 'eaves',
      roof: { type: 'flared', rise: 2.2, top: 2, over: 1.1, lift: 0.35, slot: 'roof2', color: 'a65c3e', trim: 'd8cdb4' }
    },
    {
      of: { rect: [-1.9000000000000001,0.09999999999999964,11,19.8,0] },
      y: 5.4,
      h: 1.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.45, glass: '5a4230', frame: '6b2f22' },
      cornice: 'none',
      roof: {
        type: 'irimoya',
        rise: 3.4,
        over: 1.1,
        lift: 0.45,
        gablet: 0.55,
        slot: 'roof2',
        color: 'a65c3e',
        trim: 'd8cdb4',
        gableColor: 'dbc391'
      }
    },
    { of: { rect: [73,-4,15,6,-90] }, h: 6.3, hidden: true },
    {
      of: { rect: [73,-4,5.6,2.5,-90] },
      y: 5.55,
      h: 1.05,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [73,-4,5,2.1,-90] },
      y: 6.55,
      h: 0.7,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flared', rise: 1.1, over: 0.5, lift: 0.35, top: 0.95, color: '7f7568' }
    },
    {
      of: { rect: [73,-4,3.9,1.8,-90] },
      y: 8.1,
      h: 0.75,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flared', rise: 1.5, over: 0.65, lift: 0.5, color: '7f7568' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [73,-4],
      deg: -90,
      w: 12.2,
      h: 5.6,
      thick: 2.4,
      arches: [{"u":0.2,"w":1.45,"h":2.75},{"u":0.5,"w":1.95,"h":3.25},{"u":0.8,"w":1.45,"h":2.75}],
      cornice: 'classical'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'b4aa97',
      at: [[74.28,0,1.5499999999999998,1.12,5.3,0.5,-90],[74.3,0,1.5499999999999998,1.32,0.7,0.66,-90],[74.3,4.05,1.5499999999999998,1.3,0.25,0.66,-90],[74.28,0,-2.05,1.12,5.3,0.5,-90],[74.3,0,-2.05,1.32,0.7,0.66,-90],[74.3,4.05,-2.05,1.3,0.25,0.66,-90],[74.28,0,-5.95,1.12,5.3,0.5,-90],[74.3,0,-5.95,1.32,0.7,0.66,-90],[74.3,4.05,-5.95,1.3,0.25,0.66,-90],[74.28,0,-9.55,1.12,5.3,0.5,-90],[74.3,0,-9.55,1.32,0.7,0.66,-90],[74.3,4.05,-9.55,1.3,0.25,0.66,-90],[74.22,4.35,-0.25,2.1,0.75,0.14,-90],[74.22,4.35,-7.75,2.1,0.75,0.14,-90],[74.22,4.35,-4,2.4,0.75,0.14,-90],[71.72,0,1.5499999999999998,1.12,5.3,0.5,-90],[71.7,0,1.5499999999999998,1.32,0.7,0.66,-90],[71.7,4.05,1.5499999999999998,1.3,0.25,0.66,-90],[71.72,0,-2.05,1.12,5.3,0.5,-90],[71.7,0,-2.05,1.32,0.7,0.66,-90],[71.7,4.05,-2.05,1.3,0.25,0.66,-90],[71.72,0,-5.95,1.12,5.3,0.5,-90],[71.7,0,-5.95,1.32,0.7,0.66,-90],[71.7,4.05,-5.95,1.3,0.25,0.66,-90],[71.72,0,-9.55,1.12,5.3,0.5,-90],[71.7,0,-9.55,1.32,0.7,0.66,-90],[71.7,4.05,-9.55,1.3,0.25,0.66,-90],[71.78,4.35,-0.25,2.1,0.75,0.14,-90],[71.78,4.35,-7.75,2.1,0.75,0.14,-90],[71.78,4.35,-4,2.4,0.75,0.14,-90]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8b816e',
      at: [[74.55,1.1,1.5499999999999998,0.72,2.6,0.08,-90],[74.55,1.1,-2.05,0.72,2.6,0.08,-90],[74.55,1.1,-5.95,0.72,2.6,0.08,-90],[74.55,1.1,-9.55,0.72,2.6,0.08,-90],[74.55,4.45,1.5499999999999998,0.72,0.6,0.08,-90],[74.55,4.45,-2.05,0.72,0.6,0.08,-90],[74.55,4.45,-5.95,0.72,0.6,0.08,-90],[74.55,4.45,-9.55,0.72,0.6,0.08,-90],[74.3,4.5,-0.25,1.7,0.45,0.06,-90],[74.3,4.5,-7.75,1.7,0.45,0.06,-90],[74.3,4.5,-4,2,0.45,0.06,-90],[71.45,1.1,1.5499999999999998,0.72,2.6,0.08,-90],[71.45,1.1,-2.05,0.72,2.6,0.08,-90],[71.45,1.1,-5.95,0.72,2.6,0.08,-90],[71.45,1.1,-9.55,0.72,2.6,0.08,-90],[71.45,4.45,1.5499999999999998,0.72,0.6,0.08,-90],[71.45,4.45,-2.05,0.72,0.6,0.08,-90],[71.45,4.45,-5.95,0.72,0.6,0.08,-90],[71.45,4.45,-9.55,0.72,0.6,0.08,-90],[71.7,4.5,-0.25,1.7,0.45,0.06,-90],[71.7,4.5,-7.75,1.7,0.45,0.06,-90],[71.7,4.5,-4,2,0.45,0.06,-90]]
    },
    {
      t: 'boxes',
      slot: 'door',
      color: '8a2f2a',
      at: [[72.7,0.02,-4,1.95,2.3,0.14,-90],[72,0.02,-0.33999999999999986,0.12,2,1,-90],[72,0.02,-7.66,0.12,2,1,-90]]
    },
    {
      t: 'turned',
      at: [73.9,-2.05],
      slot: 'trim',
      color: '8b816e',
      near: 1,
      layers: [[5.85,0.32],[6.15,0.42],[6.5,0.3],[6.95,0.04]]
    },
    {
      t: 'turned',
      at: [73.9,-5.95],
      slot: 'trim',
      color: '8b816e',
      near: 1,
      layers: [[5.85,0.32],[6.15,0.42],[6.5,0.3],[6.95,0.04]]
    },
    {
      t: 'boxes',
      slot: 'roof',
      color: '7f7568',
      at: [[73,9.95,-4,2.7,0.42,0.3,-90],[73,10.1,-2.6,0.34,0.62,0.26,-90],[73,10.1,-5.4,0.34,0.62,0.26,-90]]
    },
    { t: 'wall', path: [[73,-10.2],[73,-21]], h: 1.5, thick: 0.5 },
    { t: 'wall', path: [[73,13],[73,2.2]], h: 1.5, thick: 0.5 },
    { t: 'column', at: [7.6,-9.200000000000001], y: 0.55, h: 3.3, r: 0.17, order: 'square', color: '6b2f22' },
    { t: 'column', at: [7.6,-5.5], y: 0.55, h: 3.3, r: 0.17, order: 'square', color: '6b2f22' },
    { t: 'column', at: [7.6,-1.7999999999999998], y: 0.55, h: 3.3, r: 0.17, order: 'square', color: '6b2f22' },
    { t: 'column', at: [7.6,2], y: 0.55, h: 3.3, r: 0.17, order: 'square', color: '6b2f22' },
    { t: 'column', at: [7.6,5.699999999999999], y: 0.55, h: 3.3, r: 0.17, order: 'square', color: '6b2f22' },
    { t: 'column', at: [7.6,9.4], y: 0.55, h: 3.3, r: 0.17, order: 'square', color: '6b2f22' },
    { t: 'steps', mass: 0, edge: 1, n: 4, w: 7, h: 0.6, out: 1.1 },
    { t: 'boxes', slot: 'base', color: '9a9384', at: [[7.5,-0.45,0.1,2,1,24,0]] },
    { t: 'door', mass: 0, edge: 1, x: 4.9, y: 0.6, w: 2.3, h: 2.5, surround: 'none', lights: [4,3], color: '5a2a1f' },
    {
      t: 'door',
      mass: 0,
      edge: 1,
      x: 8.600000000000001,
      y: 0.6,
      w: 2.3,
      h: 2.5,
      surround: 'none',
      lights: [4,3],
      color: '5a2a1f'
    },
    { t: 'door', mass: 0, edge: 1, x: 12.3, y: 0.6, w: 2.3, h: 2.5, surround: 'none', lights: [4,3], color: '5a2a1f' },
    { t: 'door', mass: 0, edge: 1, x: 16, y: 0.6, w: 2.3, h: 2.5, surround: 'none', lights: [4,3], color: '5a2a1f' },
    {
      t: 'door',
      mass: 0,
      edge: 1,
      x: 19.700000000000003,
      y: 0.6,
      w: 2.3,
      h: 2.5,
      surround: 'none',
      lights: [4,3],
      color: '5a2a1f'
    }
  ],
  eastern: 'vn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
