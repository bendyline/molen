// Haji Ali Dargah: The Haji Ali Dargah on a rocky islet off Worli in Mumbai, reached by a causeway at low tide. A tall gate with small domes stands in the long low front; behind it are the white tomb with its ribbed dome and the slender minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haji_ali_dargah',
  title: 'Haji Ali Dargah',
  anchor: [72.80899,18.9828144],
  heading: 348,
  description: 'The Haji Ali Dargah on a rocky islet off Worli in Mumbai, reached by a causeway at low tide. A tall gate with small domes stands in the long low front; behind it are the white tomb with its ribbed dome and the slender minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-41.2,35.02],[-11.88,46.45],[8.25,53.61],[27.17,-31.28],[-10.08,-38.04],[-11.53,-32.57],[-31.59,-35.97],[-51.57,32.23]]
    },
    { ring: [[8.52,-10.13],[12.13,-24.37],[0.86,-27.05],[-2.69,-13.08]] },
    { ring: [[-20.83,22.03],[-8.59,-19.25],[-17.8,-22.07],[-18.79,-18.82],[-20.72,-19.23],[-31.92,18.52]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'eeebe2',
    wall2: 'd9c9ab',
    trim: 'f4f1e9',
    roof: 'dcd8cd',
    roof2: 'c9c2b2',
    base: 'a08f74',
    glass: '4b5256',
    door: '4a3a2c',
    gold: 'c9a24a'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    trim: 'stone_marble',
    roof: 'plaster_lime',
    roof2: 'membrane',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: 'plan',
      h: 1.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0, slot: 'roof2' }
    },
    {
      of: { rect: [0,0,14.4,14.4] },
      y: 1.8,
      h: 7.2,
      floors: 1,
      face: { style: 'islamic', n: 5, bay: 2.7, w: 1.8, h: 0.62, sillAt: 0.16, lights: [4,5], glass: '8a8f8d' },
      base: { h: 0.5, out: 0.2 },
      pilasters: { bay: 2.8, w: 0.4, d: 0.15 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'plan:1',
      y: 1.8,
      h: 5.4,
      floors: 1,
      face: { style: 'islamic', bay: 3, w: 1.6, h: 0.62 },
      base: { h: 0.4 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: 'plan:2',
      y: 1.8,
      h: 5,
      floors: 1,
      face: { style: 'islamic', bay: 3.6, w: 2.4, h: 0.72 },
      base: { h: 0.4 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[-41.2177997663796,35.04672438674645],[-28.6177997663796,39.846724386746445],[-25.930035043060094,32.791341988032734],[-38.530035043060096,27.991341988032737]]
      },
      h: 9.4,
      floors: [2,3.7,3.7],
      face: { style: 'arched', bay: 3.2, w: 1.6, h: 0.52, rows: { "0": { none: true, n: 0 } } },
      base: { h: 1.9, out: 0.2 },
      courses: true,
      cornice: 'modern',
      corniceScale: 2,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: {
        ring: [[-20.417466693392637,42.94684991592231],[8.282533306607363,53.64684991592231],[10.920004008895763,46.57251261165343],[-17.779995991104236,35.87251261165343]]
      },
      h: 6.6,
      floors: [2,4],
      face: { style: 'arched', bay: 3.4, w: 1.7, h: 0.5, rows: { "0": { none: true, n: 0 } } },
      base: { h: 1.9, out: 0.2 },
      cornice: 'modern',
      corniceScale: 2.4,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: {
        ring: [[8.348806604097327,53.6108588856006],[17.648806604097327,11.810858885600602],[11.743207508320957,10.496933727927868],[2.4432075083209552,52.29693372792787]]
      },
      h: 6,
      floors: [2,4],
      face: { style: 'arched', bay: 3.6, w: 1.7, h: 0.5, rows: { "0": { none: true, n: 0 } } },
      base: { h: 1.9, out: 0.2 },
      cornice: 'modern',
      corniceScale: 2.4,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: {
        ring: [[-51.612998673672394,32.248280787926035],[-41.212998673672395,35.04828078792603],[-39.380185685864895,28.240689690355314],[-49.78018568586489,25.440689690355317]]
      },
      h: 6.4,
      floors: [2,4],
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.5, rows: { "0": { none: true, n: 0 } } },
      base: { h: 1.9, out: 0.2 },
      cornice: 'modern',
      corniceScale: 2,
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,0],
      y: 9.6,
      r: 4.7,
      n: 16,
      drum: 1.9,
      rise: 6.4,
      shape: 'onion',
      ribs: 16,
      ribColor: 'f6f4ee',
      color: 'eeebe2',
      dome: 'f0ede5',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 2.6
    },
    { t: 'minaret', at: [-7,7], y: 1.8, r: 0.75, h: 9.6, balconies: 0, top: 'onion', topColor: 'f0ede5', near: 1 },
    { t: 'minaret', at: [7,7], y: 1.8, r: 0.75, h: 9.6, balconies: 0, top: 'onion', topColor: 'f0ede5', near: 1 },
    { t: 'minaret', at: [7,-7], y: 1.8, r: 0.75, h: 9.6, balconies: 0, top: 'onion', topColor: 'f0ede5', near: 1 },
    { t: 'minaret', at: [-7,-7], y: 1.8, r: 0.75, h: 9.6, balconies: 0, top: 'onion', topColor: 'f0ede5', near: 1 },
    {
      near: 2,
      t: 'turned',
      at: [-4.2,7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-4.2,-7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [7.05,-4.2],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-7.05,-4.2],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.4,7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.4,-7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [7.05,-1.4],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-7.05,-1.4],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [1.4,7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [1.4,-7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [7.05,1.4],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-7.05,1.4],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [4.2,7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [4.2,-7.05],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [7.05,4.2],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    {
      near: 2,
      t: 'turned',
      at: [-7.05,4.2],
      slot: 'trim',
      n: 8,
      layers: [[9,0.3],[10.4,0.3],[10.6,0.46],[11,0.42],[11.5,0.05]]
    },
    { t: 'door', mass: 1, edge: 0, u: 0.7, y: 0.2, w: 2.2, h: 4.2, head: 'pointed', color: '3a2f28' },
    {
      t: 'tower',
      at: [8.6,-8.6],
      n: 8,
      r: 1.75,
      y: 1.8,
      h: 17.6,
      stages: [6,5,5],
      shrink: 0.94,
      belfry: false,
      face: 'slits',
      cornice: 'corbel',
      top: 'none'
    },
    { near: 1, t: 'turned', at: [8.6,-8.6], slot: 'trim', n: 12, layers: [[13.4,1.6],[14.2,2.5],[15.1,2.5],[15.1,1.6]] },
    { near: 1, t: 'turned', at: [8.6,-8.6], slot: 'trim', n: 12, layers: [[18.6,1.5],[19.4,2.5],[20.3,2.5],[20.3,1.4]] },
    {
      t: 'cupola',
      at: [8.6,-8.6],
      y: 19.4,
      r: 1.5,
      n: 8,
      columns: 8,
      drum: 3.2,
      rise: 2.6,
      shape: 'onion',
      color: 'eeebe2',
      dome: 'f0ede5',
      roofSlot: 'wall',
      finial: 'spire'
    },
    {
      t: 'dome',
      at: [4.7,-18.7],
      y: 7.4,
      r: 2.6,
      n: 16,
      drum: 0.8,
      rise: 2.8,
      shape: 'onion',
      color: 'eeebe2',
      dome: 'f0ede5',
      roofSlot: 'wall',
      finial: 'spire',
      near: 1
    },
    {
      t: 'gate',
      at: [-24,40],
      deg: 20.5,
      w: 8.6,
      h: 13,
      thick: 5,
      arches: [{"w":4,"h":9,"head":"pointed"}],
      cornice: 'classical',
      slot: 'wall2',
      color: 'e6dcc6'
    },
    {
      t: 'minaret',
      at: [-28.423000000000002,40.695],
      r: 0.85,
      h: 15.4,
      balconies: 0,
      top: 'onion',
      topColor: 'e6dcc6',
      near: 1
    },
    { t: 'minaret', at: [-21.117,43.426], r: 0.85, h: 15.4, balconies: 0, top: 'onion', topColor: 'e6dcc6', near: 1 },
    {
      t: 'cupola',
      at: [-24,40],
      y: 13.1,
      r: 1.7,
      n: 8,
      columns: 8,
      drum: 2,
      rise: 2,
      shape: 'onion',
      color: 'e6dcc6',
      dome: 'e6dcc6',
      roofSlot: 'wall',
      finial: 'spire'
    },
    { t: 'steps', mass: 0, edge: 0, x: 17.8, w: 7, n: 8, y: 1.9 },
    { t: 'canopy', mass: 5, edge: 0, w: 28, depth: 1.8, y: 2.1, near: 2 }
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
