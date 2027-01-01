// Dalwhinnie distillery: Dalwhinnie Distillery in the Highlands: whitewashed stone ranges with black-framed windows and black-edged slate gables, the tall gable with the distillery name, a small timbered porch and two pagoda kiln vents with copper brims.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dalwhinnie_distillery',
  title: 'Dalwhinnie distillery',
  anchor: [-4.2392522,56.9400729],
  heading: -42.138,
  description: 'Dalwhinnie Distillery in the Highlands: whitewashed stone ranges with black-framed windows and black-edged slate gables, the tall gable with the distillery name, a small timbered porch and two pagoda kiln vents with copper brims.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-50.59,8.28],[-56.7,8.24],[-56.96,-40.76],[-76.8,-40.69],[-76.55,28.71],[-19.37,28.4],[-19.35,17.2],[-50.59,17.5]]
    },
    { ring: [[-45.87,-21.71],[-17.15,-21.88],[-17.32,-32.13],[-45.91,-31.86]] },
    { ring: [[3.9,-27.43],[12.21,-27.39],[12.02,-45.13],[-2.52,-45.09],[-2.28,-35.89],[3.94,-35.96]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8d8d4', trim: '1e2022', roof: '4a4e55', base: 'a4a49e', glass: '222a32', door: '22303a' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-18.2,-9.3,56.4,21.4,0] },
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.35, verge: 'board', color: '4a4e55' }
    },
    {
      of: { rect: [3.5000000000000004,7.6,13.600000000000001,23.2,0] },
      h: 7.4,
      floors: 2,
      y: 0.02,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      faces: { "0": { style: 'cottage', bay: 3.8, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3], n: 3 } },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.35, verge: 'board', color: '4a4e55' }
    },
    {
      of: { rect: [-7.949999999999999,6,9.3,16,0] },
      h: 4,
      floors: 1,
      y: 0.04,
      face: { style: 'cottage', bay: 3.4, w: 1.3, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.35, verge: 'board', color: '4a4e55' }
    },
    {
      of: { rect: [20,-3.85,20,22.1,0] },
      h: 5.6,
      floors: 2,
      y: 0.06,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.35, verge: 'board', color: '4a4e55' }
    },
    {
      of: { rect: [37.65,1.4500000000000002,17.299999999999997,11.5,0] },
      h: 4.4,
      floors: 1,
      y: 0.08,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.35, verge: 'board', color: '4a4e55' }
    },
    {
      of: { rect: [-17,-6,19.200000000000003,10,0] },
      h: 9,
      floors: 2,
      y: 0.1,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.35, frame: '1e2022' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.3, color: '4a4e55' }
    },
    {
      of: 'plan:1',
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.35, verge: 'board', color: '4a4e55' }
    },
    {
      of: 'plan:2',
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.15, h: 0.52, sillAt: 0.26, frame: '1e2022', lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.35, verge: 'board', color: '4a4e55' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-22,-6],
      layers: [[9,6.222539674441619],[12.6,4.188971282427228],[17,2.4041630560342617]],
      color: '4a4e55',
      slot: 'roof',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [-22,-6],
      layers: [[17,2.211830011551521],[19.7,2.211830011551521]],
      color: '2c2e30',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'rods',
      color: '6a6c6c',
      lines: [
        [[-23.615,17.63,-7.615],[-20.385,17.63,-7.615],0.05],
        [[-20.385,17.63,-7.615],[-20.385,17.63,-4.385],0.05],
        [[-20.385,17.63,-4.385],[-23.615,17.63,-4.385],0.05],
        [[-23.615,17.63,-4.385],[-23.615,17.63,-7.615],0.05],
        [[-23.615,18.35,-7.615],[-20.385,18.35,-7.615],0.05],
        [[-20.385,18.35,-7.615],[-20.385,18.35,-4.385],0.05],
        [[-20.385,18.35,-4.385],[-23.615,18.35,-4.385],0.05],
        [[-23.615,18.35,-4.385],[-23.615,18.35,-7.615],0.05],
        [[-23.615,19.07,-7.615],[-20.385,19.07,-7.615],0.05],
        [[-20.385,19.07,-7.615],[-20.385,19.07,-4.385],0.05],
        [[-20.385,19.07,-4.385],[-23.615,19.07,-4.385],0.05],
        [[-23.615,19.07,-4.385],[-23.615,19.07,-7.615],0.05]
      ],
      near: 2
    },
    {
      t: 'turned',
      at: [-22,-6],
      layers: [[19.7,3.846660889654819],[20.024,3.846660889654819]],
      color: 'a8684a',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [-22,-6],
      layers: [[20.06,3.7264527368531053],[20.87,1.9233304448274096],[22.04,0.6731656556895933],[22.4,0.1]],
      color: '2c2e30',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    { t: 'rods', color: '2c2e30', lines: [[[-22,22.22,-6],[-22,24.38,-6],0.07]] },
    {
      t: 'turned',
      at: [-22,-6],
      layers: [[23.12,0.06],[23.48,0.2],[23.84,0.06]],
      color: '2c2e30',
      slot: 'trim',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-6],
      layers: [[9,6.222539674441619],[12.6,4.188971282427228],[17,2.4041630560342617]],
      color: '4a4e55',
      slot: 'roof',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [-12,-6],
      layers: [[17,2.211830011551521],[19.7,2.211830011551521]],
      color: '2c2e30',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'rods',
      color: '6a6c6c',
      lines: [
        [[-13.615,17.63,-7.615],[-10.385,17.63,-7.615],0.05],
        [[-10.385,17.63,-7.615],[-10.385,17.63,-4.385],0.05],
        [[-10.385,17.63,-4.385],[-13.615,17.63,-4.385],0.05],
        [[-13.615,17.63,-4.385],[-13.615,17.63,-7.615],0.05],
        [[-13.615,18.35,-7.615],[-10.385,18.35,-7.615],0.05],
        [[-10.385,18.35,-7.615],[-10.385,18.35,-4.385],0.05],
        [[-10.385,18.35,-4.385],[-13.615,18.35,-4.385],0.05],
        [[-13.615,18.35,-4.385],[-13.615,18.35,-7.615],0.05],
        [[-13.615,19.07,-7.615],[-10.385,19.07,-7.615],0.05],
        [[-10.385,19.07,-7.615],[-10.385,19.07,-4.385],0.05],
        [[-10.385,19.07,-4.385],[-13.615,19.07,-4.385],0.05],
        [[-13.615,19.07,-4.385],[-13.615,19.07,-7.615],0.05]
      ],
      near: 2
    },
    {
      t: 'turned',
      at: [-12,-6],
      layers: [[19.7,3.846660889654819],[20.024,3.846660889654819]],
      color: 'a8684a',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [-12,-6],
      layers: [[20.06,3.7264527368531053],[20.87,1.9233304448274096],[22.04,0.6731656556895933],[22.4,0.1]],
      color: '2c2e30',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    { t: 'rods', color: '2c2e30', lines: [[[-12,22.22,-6],[-12,24.38,-6],0.07]] },
    {
      t: 'turned',
      at: [-12,-6],
      layers: [[23.12,0.06],[23.48,0.2],[23.84,0.06]],
      color: '2c2e30',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'sign', mass: 1, edge: 0, text: 'DALWHINNIE\nDISTILLERY', h: 0.6, y: 3.3, color: '24405a', board: 'eceae2' },
    {
      t: 'portal',
      mass: 2,
      edge: 0,
      w: 4.4,
      h: 2.9,
      d: 1.6,
      rise: 1.7,
      doorW: 1.4,
      doorH: 2.2,
      roofColor: '4a4e55',
      color: 'd8d8d4'
    },
    {
      t: 'rods',
      color: '1e2022',
      lines: [
        [[-7.95,3,15.72],[-7.95,4.45,15.72],0.09],
        [[-9.3,3.02,15.72],[-7.95,3.9,15.72],0.07],
        [[-6.6,3.02,15.72],[-7.95,3.9,15.72],0.07]
      ],
      near: 1
    },
    { t: 'turned', at: [1.2,19.45], layers: [[0,0.05],[0.8,0.05]], color: '1e2022', slot: 'trim', n: 4 },
    { t: 'turned', at: [17,13.5], layers: [[0,3.3],[4.6,3.3]], color: '383430', slot: 'trim', n: 12 },
    { t: 'turned', at: [17,13.5], layers: [[1,3.42],[1.25,3.42]], color: '1c1c1c', slot: 'trim', n: 12, near: 1 },
    { t: 'turned', at: [17,13.5], layers: [[3.4,3.42],[3.65,3.42]], color: '1c1c1c', slot: 'trim', n: 12, near: 1 },
    { t: 'turned', at: [24.5,12.6], layers: [[0,3.3],[4.6,3.3]], color: '383430', slot: 'trim', n: 12 },
    { t: 'turned', at: [24.5,12.6], layers: [[1,3.42],[1.25,3.42]], color: '1c1c1c', slot: 'trim', n: 12, near: 1 },
    { t: 'turned', at: [24.5,12.6], layers: [[3.4,3.42],[3.65,3.42]], color: '1c1c1c', slot: 'trim', n: 12, near: 1 },
    { t: 'wall', path: [[11,19],[30,17]], thick: 0.4, h: 1.6, color: 'd8d8d4' },
    { t: 'rods', color: '1e2022', lines: [[[8.6,0,22],[8.6,4,22],0.09],[[8.1,3.8,22],[9.1,3.8,22],0.05]] },
    { t: 'box', at: [8.1,3.85,22], size: [0.34,0.5,0.34], color: 'c8a860', deg: 0 },
    { t: 'box', at: [9.1,3.85,22], size: [0.34,0.5,0.34], color: 'c8a860', deg: 0 },
    { t: 'rods', color: '1e2022', lines: [[[-16,0,8],[-16,4,8],0.09],[[-16.5,3.8,8],[-15.5,3.8,8],0.05]] },
    { t: 'box', at: [-16.5,3.85,8], size: [0.34,0.5,0.34], color: 'c8a860', deg: 0 },
    { t: 'box', at: [-15.5,3.85,8], size: [0.34,0.5,0.34], color: 'c8a860', deg: 0 }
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
