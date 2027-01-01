// Fuerte San Miguel (Uruguay): Small colonial stone fort of the 1730s on a rocky hill in eastern Uruguay. Four pointed bastions with domed sentry boxes guard high walls stained orange by lichen, with low tiled barracks round the yard inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fuerte_san_miguel_uruguay',
  title: 'Fuerte San Miguel (Uruguay)',
  anchor: [-53.538848,-33.689401],
  heading: -14,
  description: 'Small colonial stone fort of the 1730s on a rocky hill in eastern Uruguay. Four pointed bastions with domed sentry boxes guard high walls stained orange by lichen, with low tiled barracks round the yard inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-23.22,-5.16],[-0.76,-20.3],[-3.23,-23.74],[-25.69,-8.59]] },
    { ring: [[18.06,1.8],[10.51,-12.12],[6.36,-9.82],[13.96,3.85]] },
    { ring: [[-0.55,15.86],[2.64,19.47],[12.63,11.21],[9.5,7.35]] },
    { ring: [[-19.43,-3.96],[-23.65,-0.4],[-16.59,7.25],[-12.55,3.38]] },
    { ring: [[-7.55,6.94],[-11.58,2.6],[-16.59,7.25],[-12.54,11.58]] },
    { ring: [[7.5,-16.44],[3.16,-25.72],[0.75,-19.16],[3.53,-13.86]] }
  ],
  parts: [],
  ground: {
    x: -48.8,
    z: -45.5,
    step: 6,
    nx: 16,
    h: [-7.2,-7.1,-6.9,-6.6,-6,-5.4,-4.8,-4.1,-3.5,-3.2,-3.2,-3.3,-3.5,-3.7,-3.9,-4.3,-6.5,-6.2,-6,-5.8,-5.3,-4.8,-4.2,-3.6,-2.9,-2.7,-2.6,-2.6,-2.9,-3.2,-3.6,-4,-5.6,-5.4,-5.2,-5,-4.7,-4.3,-3.7,-3,-2.4,-2.2,-1.9,-2,-2.4,-2.8,-3.3,-3.8,-4.8,-4.6,-4.4,-4.2,-4.1,-3.8,-3.2,-2.5,-2,-1.7,-1.5,-1.6,-1.9,-2.3,-2.9,-3.5,-4,-3.8,-3.6,-3.4,-3.3,-3,-2.5,-2,-1.6,-1.3,-1,-1.1,-1.3,-1.7,-2.5,-3.1,-3.3,-3,-2.8,-2.6,-2.4,-2.2,-1.8,-1.4,-1.1,-0.8,-0.6,-0.7,-0.7,-1.2,-2,-2.8,-2.8,-2.5,-2.3,-2,-1.8,-1.5,-1.2,-0.9,-0.6,-0.3,-0.2,-0.3,-0.4,-1,-1.8,-2.6,-2.4,-2.1,-1.8,-1.6,-1.3,-1,-0.7,-0.4,-0.2,0.1,0.2,0.1,0,-0.8,-1.6,-2.4,-1.9,-1.7,-1.4,-1.1,-0.8,-0.5,-0.2,-0.1,0.1,0.3,0.2,0.1,0,-0.7,-1.5,-2.1,-1.5,-1.2,-0.9,-0.6,-0.4,-0.1,0.2,0.2,0.2,0.2,0,-0.2,-0.5,-1,-1.6,-2.1,-1,-0.7,-0.4,-0.1,0,0.1,0.3,0.3,0.3,0.1,-0.3,-0.6,-0.9,-1.3,-1.8,-2.4,-0.8,-0.5,-0.1,0.3,0.3,0.2,0.3,0.3,0.3,-0.1,-0.6,-1.1,-1.5,-1.8,-2.1,-2.7,-0.8,-0.4,0,0.3,0.4,0.5,0.4,0.3,0.3,-0.4,-1,-1.6,-2.1,-2.5,-2.9,-3.4,-0.6,-0.3,0.1,0.4,0.7,0.8,0.6,0.4,0.2,-0.6,-1.4,-2.2,-2.8,-3.4,-3.7,-4,-0.1,0.2,0.4,0.7,0.9,1.1,0.8,0.4,0,-0.8,-1.6,-2.3,-3.1,-3.8,-4.2,-4.5,0.3,0.6,0.9,0.9,1.1,1.1,0.7,0.4,-0.2,-1,-1.8,-2.5,-3.2,-3.9,-4.5,-4.9,0.6,1,1.2,1.1,1.2,1,0.7,0.3,-0.4,-1.2,-2,-2.8,-3.5,-4.1,-4.8,-5.4]
  }
};

const design = {
  bury: 2.5,
  tone: { wall: 'c9944e', wall2: 'cfc4ac', roof: 'a9603f', trim: 'b79a6c', base: 'a88652', glass: '39434d', door: '4b3626' },
  mat: {
    wall: 'stone_granite',
    wall2: 'stone_drywall',
    roof: 'tile_ceramic',
    roof2: 'gravel',
    trim: 'stone_granite',
    base: 'stone_granite'
  },
  masses: [
    {
      of: {
        ring: [[12.61,-13.26],[20.6,1.32],[23.23,-0.13],[32.82,7.57],[21.08,11.2],[19.16,8.9],[2.92,22.41],[5.22,25.17],[-2.85,39.47],[-8.99,24.25],[-6.35,21.8],[-28.73,-2.4],[-31.08,-0.22],[-43.72,-8.08],[-29.6,-12.8],[-27.82,-10.14],[-1.49,-27.79],[-3.16,-30.28],[5.37,-40.51],[8.23,-27.51],[5.59,-26.06],[10.59,-16.94],[8.49,-15.79],[2.16,-27.35],[-29.13,-6.37],[-1.78,23.2],[19.95,5.12],[10.5,-12.11]]
      },
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.3, out: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: 'a39472' }
    },
    {
      of: {
        ring: [[12.61,-13.26],[20.6,1.32],[23.23,-0.13],[32.82,7.57],[21.08,11.2],[19.16,8.9],[2.92,22.41],[5.22,25.17],[-2.85,39.47],[-8.99,24.25],[-6.35,21.8],[-28.73,-2.4],[-31.08,-0.22],[-43.72,-8.08],[-29.6,-12.8],[-27.82,-10.14],[-1.49,-27.79],[-3.16,-30.28],[5.37,-40.51],[8.23,-27.51],[5.59,-26.06],[10.59,-16.94],[9.98,-16.6],[4.64,-26.34],[7.43,-27.87],[5.08,-39.31],[-2.29,-30.23],[-0.52,-27.6],[-28.01,-9.17],[-29.88,-11.97],[-42.54,-7.94],[-31.16,-1.1],[-28.69,-3.39],[-5.36,21.84],[-8.16,24.44],[-2.77,38.26],[4.37,25.25],[1.93,22.32],[19.25,7.91],[21.32,10.39],[31.53,7.32],[23.16,0.71],[20.32,2.27],[12,-12.92]]
      },
      y: 6.6,
      h: 1.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall', color: 'bd9a63' }
    },
    {
      of: 'plan',
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, over: 0.3 }
    },
    {
      of: 'plan:1',
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, over: 0.3 }
    },
    {
      of: 'plan:2',
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, over: 0.3 }
    },
    {
      of: 'plan:3',
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, over: 0.3 }
    },
    {
      of: 'plan:4',
      grow: -0.05,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4, head: 'round' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.3 }
    },
    { of: 'plan:5', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'gate',
      at: [9.59,-13.99],
      deg: 61.28,
      w: 4.5,
      h: 7.2,
      thick: 0.6,
      arches: [{"w":2.3,"h":3.2}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [11.51,-15.05],
      deg: 241.28,
      w: 4.5,
      h: 7.2,
      thick: 0.6,
      arches: [{"w":2.3,"h":3.2}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[11.4,-2,-12.98,0.9400000000000001,9.16,1.6,61.28],[9.7,-2,-16.06,0.9400000000000001,9.16,1.6,61.28],[10.55,3.26,-14.52,2.5,3.88,1.6,61.28]]
    },
    {
      t: 'turret',
      at: [32.28,7.46],
      w: 2.1,
      y: 6.4,
      h: 3,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.15,
      color: 'b98a50',
      topColor: 'a98455',
      topSlot: 'wall',
      finial: false,
      n: 8,
      slits: false
    },
    {
      t: 'turret',
      at: [-2.86,38.88],
      w: 2.1,
      y: 6.4,
      h: 3,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.15,
      color: 'b98a50',
      topColor: 'a98455',
      topSlot: 'wall',
      finial: false,
      n: 8,
      slits: false
    },
    {
      t: 'turret',
      at: [-43.11,-7.96],
      w: 2.1,
      y: 6.4,
      h: 3,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.15,
      color: 'b98a50',
      topColor: 'a98455',
      topSlot: 'wall',
      finial: false,
      n: 8,
      slits: false
    },
    {
      t: 'turret',
      at: [5.24,-39.9],
      w: 2.1,
      y: 6.4,
      h: 3,
      corbel: true,
      stages: 1,
      top: 'dome',
      topH: 1.15,
      color: 'b98a50',
      topColor: 'a98455',
      topSlot: 'wall',
      finial: false,
      n: 8,
      slits: false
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
