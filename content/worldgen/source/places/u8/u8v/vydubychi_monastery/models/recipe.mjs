// Vydubychi Monastery: St George's Cathedral of the Vydubychi Monastery in Kyiv: a tall white Ukrainian Baroque church of five cells in a cross, each crowned by a white drum, a green dome and a gilded onion with a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vydubychi_monastery',
  title: 'Vydubychi Monastery',
  anchor: [30.5675621,50.4167385],
  heading: 71,
  description: 'St George\'s Cathedral of the Vydubychi Monastery in Kyiv: a tall white Ukrainian Baroque church of five cells in a cross, each crowned by a white drum, a green dome and a gilded onion with a cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e9e7dd', trim: 'f6f4ec', roof: '4f7a4a', base: 'b9b4a6', glass: '2f3438', door: '5a4630' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: { circle: [0,0,6.6,8,22.5] },
      h: 17.4,
      floors: [1,1,1],
      face: {
        style: 'arched',
        bay: 3,
        w: 1,
        h: 0.55,
        sillAt: 0.22,
        lights: [2,3],
        surround: 'arch',
        rows: { "0": 'blank', "1": 'blank' }
      },
      cornice: 'classical',
      roof: { type: 'kicked', rise: 3.8, color: '4f7a4a' }
    },
    {
      of: { circle: [7.4,0,4.5,6,0] },
      h: 12.6,
      floors: [1,1],
      face: { style: 'arched', bay: 3, w: 1, h: 0.55, sillAt: 0.22, lights: [2,3], surround: 'arch', rows: { "0": { h: 0.4 } } },
      base: false,
      courses: [1],
      cornice: 'classical',
      roof: { type: 'kicked', rise: 3.2, color: '4f7a4a' }
    },
    {
      of: { circle: [-7.4,0,4.5,6,0] },
      h: 12.6,
      floors: [1,1],
      face: { style: 'arched', bay: 3, w: 1, h: 0.55, sillAt: 0.22, lights: [2,3], surround: 'arch', rows: { "0": { h: 0.4 } } },
      base: false,
      courses: [1],
      cornice: 'classical',
      roof: { type: 'kicked', rise: 3.2, color: '4f7a4a' }
    },
    {
      of: { circle: [0,7.8,4.5,6,0] },
      h: 12.6,
      floors: [1,1],
      face: { style: 'arched', bay: 3, w: 1, h: 0.55, sillAt: 0.22, lights: [2,3], surround: 'arch', rows: { "0": { h: 0.4 } } },
      base: false,
      courses: [1],
      cornice: 'classical',
      roof: { type: 'kicked', rise: 3.2, color: '4f7a4a' }
    },
    {
      of: { circle: [0,-7.8,4.5,6,0] },
      h: 12.6,
      floors: [1,1],
      face: { style: 'arched', bay: 3, w: 1, h: 0.55, sillAt: 0.22, lights: [2,3], surround: 'arch', rows: { "0": { h: 0.4 } } },
      base: false,
      courses: [1],
      cornice: 'classical',
      roof: { type: 'kicked', rise: 3.2, color: '4f7a4a' }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 4, w: 2, h: 3.4, head: 'round', hood: 'pediment' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[20.6,2.9],[25.8,2.9],[26.25,3.4219999999999997]],
      n: 8,
      deg: 22.5,
      color: 'e9e7dd'
    },
    { t: 'box', at: [0,21.900000000000002,2.697], size: [0.87,2.8600000000000003,0.14], deg: 0, near: 1, slot: 'glass' },
    {
      t: 'box',
      at: [1.9070669888601186,21.900000000000002,1.9070669888601188],
      size: [0.87,2.8600000000000003,0.14],
      deg: -45,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [2.697,21.900000000000002,1.651436208650206e-16],
      size: [0.87,2.8600000000000003,0.14],
      deg: -90,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [1.9070669888601188,21.900000000000002,-1.9070669888601186],
      size: [0.87,2.8600000000000003,0.14],
      deg: -135,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [3.302872417300412e-16,21.900000000000002,-2.697],
      size: [0.87,2.8600000000000003,0.14],
      deg: -180,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.9070669888601186,21.900000000000002,-1.907066988860119],
      size: [0.87,2.8600000000000003,0.14],
      deg: -225,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-2.697,21.900000000000002,-4.954308625950617e-16],
      size: [0.87,2.8600000000000003,0.14],
      deg: -270,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.907066988860119,21.900000000000002,1.9070669888601182],
      size: [0.87,2.8600000000000003,0.14],
      deg: -315,
      near: 1,
      slot: 'glass'
    },
    { t: 'turned', at: [0,0], layers: [[26.25,3.19],[27.99,3.48],[30.745,1.044]], n: 8, deg: 22.5, color: '4f7a4a' },
    { t: 'turned', near: 1, at: [0,0], layers: [[30.745,0.16],[32.63,0.16]], n: 4, color: 'd2a640' },
    { t: 'turned', near: 1, at: [0,0], layers: [[30.745,0.87],[32.485,0.87]], n: 8, color: 'd2a640' },
    { t: 'turned', at: [0,0], layers: [[32.485,0.638],[33.79,1.566],[35.965,0.06]], n: 6, color: 'd2a640' },
    {
      t: 'rods',
      near: 1,
      color: 'd2a640',
      lines: [[[0,35.82,0],[0,37.815,0],0.09],[[-0.55,37.215,0],[0.55,37.215,0],0.08]]
    },
    { t: 'turned', at: [7.4,0], layers: [[15,1.85],[18.2,1.85],[18.65,2.183]], n: 8, deg: 22.5, color: 'e9e7dd' },
    {
      t: 'box',
      at: [7.4,15.8,1.7205000000000001],
      size: [0.555,1.7600000000000002,0.14],
      deg: 0,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [8.616577217031455,15.8,1.2165772170314553],
      size: [0.555,1.7600000000000002,0.14],
      deg: -45,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [9.1205,15.8,1.0535024089665106e-16],
      size: [0.555,1.7600000000000002,0.14],
      deg: -90,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [8.616577217031455,15.8,-1.216577217031455],
      size: [0.555,1.7600000000000002,0.14],
      deg: -135,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [7.4,15.8,-1.7205000000000001],
      size: [0.555,1.7600000000000002,0.14],
      deg: -180,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [6.183422782968545,15.8,-1.2165772170314555],
      size: [0.555,1.7600000000000002,0.14],
      deg: -225,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [5.6795,15.8,-3.1605072268995317e-16],
      size: [0.555,1.7600000000000002,0.14],
      deg: -270,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [6.183422782968545,15.8,1.2165772170314548],
      size: [0.555,1.7600000000000002,0.14],
      deg: -315,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'turned',
      at: [7.4,0],
      layers: [[18.65,2.035],[19.759999999999998,2.22],[21.5175,0.666]],
      n: 8,
      deg: 22.5,
      color: '4f7a4a'
    },
    { t: 'turned', near: 1, at: [7.4,0], layers: [[21.5175,0.16],[22.72,0.16]], n: 4, color: 'd2a640' },
    { t: 'turned', near: 1, at: [7.4,0], layers: [[21.5175,0.555],[22.627499999999998,0.555]], n: 8, color: 'd2a640' },
    {
      t: 'turned',
      at: [7.4,0],
      layers: [[22.627499999999998,0.40700000000000003],[23.46,0.9990000000000001],[24.8475,0.06]],
      n: 6,
      color: 'd2a640'
    },
    {
      t: 'rods',
      near: 1,
      color: 'd2a640',
      lines: [[[7.4,24.755,0],[7.4,26.6975,0],0.09],[[6.8500000000000005,26.0975,0],[7.95,26.0975,0],0.08]]
    },
    { t: 'turned', at: [-7.4,0], layers: [[15,1.85],[18.2,1.85],[18.65,2.183]], n: 8, deg: 22.5, color: 'e9e7dd' },
    {
      t: 'box',
      at: [-7.4,15.8,1.7205000000000001],
      size: [0.555,1.7600000000000002,0.14],
      deg: 0,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-6.183422782968545,15.8,1.2165772170314553],
      size: [0.555,1.7600000000000002,0.14],
      deg: -45,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-5.6795,15.8,1.0535024089665106e-16],
      size: [0.555,1.7600000000000002,0.14],
      deg: -90,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-6.183422782968545,15.8,-1.216577217031455],
      size: [0.555,1.7600000000000002,0.14],
      deg: -135,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-7.4,15.8,-1.7205000000000001],
      size: [0.555,1.7600000000000002,0.14],
      deg: -180,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-8.616577217031455,15.8,-1.2165772170314555],
      size: [0.555,1.7600000000000002,0.14],
      deg: -225,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-9.1205,15.8,-3.1605072268995317e-16],
      size: [0.555,1.7600000000000002,0.14],
      deg: -270,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-8.616577217031455,15.8,1.2165772170314548],
      size: [0.555,1.7600000000000002,0.14],
      deg: -315,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'turned',
      at: [-7.4,0],
      layers: [[18.65,2.035],[19.759999999999998,2.22],[21.5175,0.666]],
      n: 8,
      deg: 22.5,
      color: '4f7a4a'
    },
    { t: 'turned', near: 1, at: [-7.4,0], layers: [[21.5175,0.16],[22.72,0.16]], n: 4, color: 'd2a640' },
    { t: 'turned', near: 1, at: [-7.4,0], layers: [[21.5175,0.555],[22.627499999999998,0.555]], n: 8, color: 'd2a640' },
    {
      t: 'turned',
      at: [-7.4,0],
      layers: [[22.627499999999998,0.40700000000000003],[23.46,0.9990000000000001],[24.8475,0.06]],
      n: 6,
      color: 'd2a640'
    },
    {
      t: 'rods',
      near: 1,
      color: 'd2a640',
      lines: [[[-7.4,24.755,0],[-7.4,26.6975,0],0.09],[[-7.95,26.0975,0],[-6.8500000000000005,26.0975,0],0.08]]
    },
    { t: 'turned', at: [0,7.8], layers: [[15,1.85],[18.2,1.85],[18.65,2.183]], n: 8, deg: 22.5, color: 'e9e7dd' },
    { t: 'box', at: [0,15.8,9.5205], size: [0.555,1.7600000000000002,0.14], deg: 0, near: 1, slot: 'glass' },
    {
      t: 'box',
      at: [1.216577217031455,15.8,9.016577217031456],
      size: [0.555,1.7600000000000002,0.14],
      deg: -45,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [1.7205000000000001,15.8,7.8],
      size: [0.555,1.7600000000000002,0.14],
      deg: -90,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [1.2165772170314553,15.8,6.583422782968545],
      size: [0.555,1.7600000000000002,0.14],
      deg: -135,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [2.1070048179330213e-16,15.8,6.0794999999999995],
      size: [0.555,1.7600000000000002,0.14],
      deg: -180,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.216577217031455,15.8,6.583422782968544],
      size: [0.555,1.7600000000000002,0.14],
      deg: -225,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.7205000000000001,15.8,7.8],
      size: [0.555,1.7600000000000002,0.14],
      deg: -270,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.2165772170314555,15.8,9.016577217031454],
      size: [0.555,1.7600000000000002,0.14],
      deg: -315,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'turned',
      at: [0,7.8],
      layers: [[18.65,2.035],[19.759999999999998,2.22],[21.5175,0.666]],
      n: 8,
      deg: 22.5,
      color: '4f7a4a'
    },
    { t: 'turned', near: 1, at: [0,7.8], layers: [[21.5175,0.16],[22.72,0.16]], n: 4, color: 'd2a640' },
    { t: 'turned', near: 1, at: [0,7.8], layers: [[21.5175,0.555],[22.627499999999998,0.555]], n: 8, color: 'd2a640' },
    {
      t: 'turned',
      at: [0,7.8],
      layers: [[22.627499999999998,0.40700000000000003],[23.46,0.9990000000000001],[24.8475,0.06]],
      n: 6,
      color: 'd2a640'
    },
    {
      t: 'rods',
      near: 1,
      color: 'd2a640',
      lines: [[[0,24.755,7.8],[0,26.6975,7.8],0.09],[[-0.55,26.0975,7.8],[0.55,26.0975,7.8],0.08]]
    },
    { t: 'turned', at: [0,-7.8], layers: [[15,1.85],[18.2,1.85],[18.65,2.183]], n: 8, deg: 22.5, color: 'e9e7dd' },
    { t: 'box', at: [0,15.8,-6.0794999999999995], size: [0.555,1.7600000000000002,0.14], deg: 0, near: 1, slot: 'glass' },
    {
      t: 'box',
      at: [1.216577217031455,15.8,-6.583422782968545],
      size: [0.555,1.7600000000000002,0.14],
      deg: -45,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [1.7205000000000001,15.8,-7.8],
      size: [0.555,1.7600000000000002,0.14],
      deg: -90,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [1.2165772170314553,15.8,-9.016577217031454],
      size: [0.555,1.7600000000000002,0.14],
      deg: -135,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [2.1070048179330213e-16,15.8,-9.5205],
      size: [0.555,1.7600000000000002,0.14],
      deg: -180,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.216577217031455,15.8,-9.016577217031456],
      size: [0.555,1.7600000000000002,0.14],
      deg: -225,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.7205000000000001,15.8,-7.8],
      size: [0.555,1.7600000000000002,0.14],
      deg: -270,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [-1.2165772170314555,15.8,-6.583422782968545],
      size: [0.555,1.7600000000000002,0.14],
      deg: -315,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'turned',
      at: [0,-7.8],
      layers: [[18.65,2.035],[19.759999999999998,2.22],[21.5175,0.666]],
      n: 8,
      deg: 22.5,
      color: '4f7a4a'
    },
    { t: 'turned', near: 1, at: [0,-7.8], layers: [[21.5175,0.16],[22.72,0.16]], n: 4, color: 'd2a640' },
    { t: 'turned', near: 1, at: [0,-7.8], layers: [[21.5175,0.555],[22.627499999999998,0.555]], n: 8, color: 'd2a640' },
    {
      t: 'turned',
      at: [0,-7.8],
      layers: [[22.627499999999998,0.40700000000000003],[23.46,0.9990000000000001],[24.8475,0.06]],
      n: 6,
      color: 'd2a640'
    },
    {
      t: 'rods',
      near: 1,
      color: 'd2a640',
      lines: [[[0,24.755,-7.8],[0,26.6975,-7.8],0.09],[[-0.55,26.0975,-7.8],[0.55,26.0975,-7.8],0.08]]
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
