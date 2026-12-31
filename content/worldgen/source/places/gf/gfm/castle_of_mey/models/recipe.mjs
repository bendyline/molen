// Castle of Mey: The Castle of Mey in Caithness: a sandstone castle with a tall square yellow-brown tower with round corner turrets, a slate-roofed middle block with dormers, a crenellated entrance porch and a low crenellated west wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_mey',
  title: 'Castle of Mey',
  anchor: [-3.2247762,58.6471707],
  heading: 0,
  description: 'The Castle of Mey in Caithness: a sandstone castle with a tall square yellow-brown tower with round corner turrets, a slate-roofed middle block with dormers, a crenellated entrance porch and a low crenellated west wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a98a72', wall2: 'b08a5c', trim: 'c4a68a', roof: '4d525c', base: '8d7a68', glass: '343c44', door: '4a3426' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [2,5.8,13,13,0] },
      h: 12.2,
      floors: [3.4,3.2,3,2.6],
      face: { style: 'classical', bay: 3, w: 1.1, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c4a68a', frame: 'ece8de' },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 36, dir: 0, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [13.3,11.8,9.6,8,0] },
      y: 0.02,
      h: 18.6,
      floors: [3.4,3.2,3.2,3.2,3,2.6],
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 4,
        w: 1.1,
        h: 0.55,
        lights: [2,3],
        surround: 'flat',
        trim: 'c4a68a',
        frame: 'ece8de',
        n: 2
      },
      base: { h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [-11.2,7.4,14.4,7.2,0] },
      h: 7.2,
      floors: [3.6,3.6],
      face: { style: 'classical', bay: 3, w: 1.1, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c4a68a', frame: 'ece8de' },
      base: { h: 0.6 },
      courses: [1],
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [2.3,14.6,7.2,5.2,0] },
      y: 0.02,
      h: 7.6,
      floors: [3.9,3.7],
      face: { style: 'classical', bay: 2.2, w: 0.9, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c4a68a', frame: 'ece8de' },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [8.3,-8.6,5.4,19,0] },
      h: 7,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.1, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c4a68a', frame: 'ece8de' },
      roof: { type: 'gable', pitch: 36, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-9.8,-8.4,7,18.4,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.1, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c4a68a', frame: 'ece8de' },
      roof: { type: 'gable', pitch: 36, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 0, w: 2.2, h: 3.2, head: 'round', surround: 'arch' },
    { t: 'window', mass: 3, edge: 0, x: 2.325, y: 4.8, w: 0.7, h: 1.7, head: 'flat' },
    { t: 'window', mass: 3, edge: 0, x: 3.1750000000000003, y: 4.8, w: 0.7, h: 1.7, head: 'flat' },
    { t: 'window', mass: 3, edge: 0, x: 4.025, y: 4.8, w: 0.7, h: 1.7, head: 'flat' },
    { t: 'window', mass: 3, edge: 0, x: 4.875, y: 4.8, w: 0.7, h: 1.7, head: 'flat' },
    { t: 'dormers', mass: 0, edge: 0, n: 3, w: 1.4, h: 1.6, in: 0, roof: 'gable' },
    {
      t: 'turned',
      at: [8.5,15.8],
      slot: 'wall',
      color: 'b08a5c',
      layers: [[13.4,0.15],[14.8,1.3],[20.200000000000003,1.3],[20.35,1.5],[20.750000000000004,1.5]]
    },
    { t: 'box', at: [9.8,20.750000000000004,15.8], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    {
      t: 'box',
      at: [9.15,20.750000000000004,16.925833024919772],
      size: [0.5,0.55,0.5],
      color: 'b08a5c',
      deg: 0,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [7.8500000000000005,20.750000000000004,16.925833024919772],
      size: [0.5,0.55,0.5],
      color: 'b08a5c',
      deg: 0,
      slot: 'trim'
    },
    { t: 'box', at: [7.2,20.750000000000004,15.8], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    {
      t: 'box',
      at: [7.85,20.750000000000004,14.674166975080231],
      size: [0.5,0.55,0.5],
      color: 'b08a5c',
      deg: 0,
      slot: 'trim'
    },
    {
      t: 'box',
      at: [9.15,20.750000000000004,14.674166975080231],
      size: [0.5,0.55,0.5],
      color: 'b08a5c',
      deg: 0,
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [18.1,15.8],
      slot: 'wall',
      color: 'b08a5c',
      layers: [[14.799999999999999,0.15],[16.2,1.3],[20.2,1.3],[20.349999999999998,1.5],[20.75,1.5]]
    },
    { t: 'box', at: [19.400000000000002,20.75,15.8], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    { t: 'box', at: [18.75,20.75,16.925833024919772], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    {
      t: 'box',
      at: [17.450000000000003,20.75,16.925833024919772],
      size: [0.5,0.55,0.5],
      color: 'b08a5c',
      deg: 0,
      slot: 'trim'
    },
    { t: 'box', at: [16.8,20.75,15.8], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    { t: 'box', at: [17.45,20.75,14.674166975080231], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    { t: 'box', at: [18.75,20.75,14.674166975080231], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    {
      t: 'turned',
      at: [18.1,7.8],
      slot: 'wall',
      color: 'b08a5c',
      layers: [[14.799999999999999,0.15],[16.2,1.2],[20.2,1.2],[20.349999999999998,1.4],[20.75,1.4]]
    },
    { t: 'box', at: [19.3,20.75,7.8], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    {
      t: 'box',
      at: [18.700000000000003,20.75,8.839230484541327],
      size: [0.5,0.55,0.5],
      color: 'b08a5c',
      deg: 0,
      slot: 'trim'
    },
    { t: 'box', at: [17.5,20.75,8.839230484541327], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    { t: 'box', at: [16.900000000000002,20.75,7.8], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    { t: 'box', at: [17.5,20.75,6.760769515458674], size: [0.5,0.55,0.5], color: 'b08a5c', deg: 0, slot: 'trim' },
    {
      t: 'box',
      at: [18.700000000000003,20.75,6.760769515458674],
      size: [0.5,0.55,0.5],
      color: 'b08a5c',
      deg: 0,
      slot: 'trim'
    },
    { t: 'prism', of: { rect: [9.8,8.9,3,3,0] }, y: 18.6, h: 3.4, color: 'b08a5c', slot: 'wall' },
    {
      t: 'turned',
      at: [-4.4,12.3],
      slot: 'wall',
      color: 'a98a72',
      layers: [[9.2,0.15],[10.6,1.1],[14.6,1.1],[14.75,1.3],[15.15,1.3]]
    },
    { t: 'box', at: [-3.3000000000000003,15.15,12.3], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.85,15.15,13.252627944162883], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.95,15.15,13.252627944162883], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.5,15.15,12.3], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    {
      t: 'box',
      at: [-4.950000000000001,15.15,11.347372055837118],
      size: [0.5,0.55,0.5],
      color: 'a98a72',
      deg: 0,
      slot: 'trim'
    },
    { t: 'box', at: [-3.85,15.15,11.347372055837118], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    {
      t: 'turned',
      at: [-18,10.9],
      slot: 'wall',
      color: 'a98a72',
      layers: [[5.199999999999999,0.15],[6.6,0.8],[8,0.8],[8.15,1],[8.55,1]]
    },
    { t: 'box', at: [-17.2,8.55,10.9], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-17.6,8.55,11.592820323027551], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-18.4,8.55,11.592820323027551], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-18.8,8.55,10.9], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-18.4,8.55,10.20717967697245], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-17.6,8.55,10.20717967697245], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    {
      t: 'turned',
      at: [-15.6,-17],
      slot: 'wall',
      color: 'a98a72',
      layers: [[5.6,0.15],[7,1],[9.6,1],[9.75,1.2],[10.15,1.2]]
    },
    { t: 'box', at: [-14.6,10.15,-17], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-15.1,10.15,-16.133974596215563], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    {
      t: 'box',
      at: [-16.099999999999998,10.15,-16.133974596215563],
      size: [0.5,0.55,0.5],
      color: 'a98a72',
      deg: 0,
      slot: 'trim'
    },
    { t: 'box', at: [-16.6,10.15,-17], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-16.1,10.15,-17.866025403784437], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    { t: 'box', at: [-15.1,10.15,-17.866025403784437], size: [0.5,0.55,0.5], color: 'a98a72', deg: 0, slot: 'trim' },
    {
      t: 'chimneys',
      at: [[-4,5.8,18.4,0.9,2],[8.2,3,17,0.9,1.6],[-9.8,-16,12.6,1.6,0.9],[8.3,-15,12,1.4,0.9]],
      color: 'a98a72'
    },
    { t: 'flag', at: [13.3,11.8], y: 18.6, h: 6, color: 'b02a2a' },
    { t: 'wall', path: [[18.3,12],[27,12]], h: 3.6, thick: 0.8, crenel: true, color: '8a7a6a' }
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
