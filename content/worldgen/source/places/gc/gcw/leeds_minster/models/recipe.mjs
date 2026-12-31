// Leeds Minster: Leeds Minster: the 1841 Gothic Revival parish church in weathered sandstone with its tall pinnacled clock tower on the north side, a nave with clerestory between battlemented aisles and a large traceried east window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leeds_minster',
  title: 'Leeds Minster',
  anchor: [-1.5360804,53.79513976],
  heading: 92.1210964,
  description: 'Leeds Minster: the 1841 Gothic Revival parish church in weathered sandstone with its tall pinnacled clock tower on the north side, a nave with clerestory between battlemented aisles and a large traceried east window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8d7b60', roof: '596068', trim: 'a39274', base: '675a47', glass: '232a30', door: '3f342a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-1.298,-0.2,12,57.6,0.6] },
      h: 15,
      roof: { type: 'gable', pitch: 32, dir: 90.6, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.4, w: 2.2, h: 0.24, sillAt: 0.68, lights: [3,1], trim: 'a39274', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-11.197,-0.304,7.8,57.2,0.6] },
      h: 9,
      roof: { type: 'shed', down: 180.6, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.6, h: 0.64, sillAt: 0.2, lights: [3,2], trim: 'a39274', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [8.501,0.003,7.6,57.4,0.6] },
      h: 9,
      roof: { type: 'shed', down: 0.6, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 4.6, w: 2.6, h: 0.64, sillAt: 0.2, lights: [3,2], trim: 'a39274', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.264,3.521,11.6,10,0.6] },
      h: 13,
      roof: { type: 'gable', pitch: 38, dir: 0.6, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.6, w: 2.6, h: 0.5, sillAt: 0.2, lights: [3,2], trim: 'a39274', frame: '40392f' }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 1, y: 2.5, w: 5, h: 8, head: 'pointed', lights: [5,3], trim: 'a39274', rows: 3 },
    { t: 'window', mass: 0, edge: 2, y: 3.6, w: 8, h: 10, head: 'pointed', lights: [7,3], trim: 'a39274', rows: 3 },
    { t: 'window', mass: 0, edge: 0, y: 4, w: 6.2, h: 9, head: 'pointed', lights: [5,3], trim: 'a39274', rows: 3 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 1, edge: 2, y: 2, w: 3.4, h: 5.4, head: 'pointed', lights: [3,2], trim: 'a39274' },
    { t: 'window', mass: 2, edge: 2, y: 2, w: 3.4, h: 5.4, head: 'pointed', lights: [3,2], trim: 'a39274' },
    { t: 'window', mass: 1, edge: 0, y: 2, w: 3.4, h: 5.4, head: 'pointed', lights: [3,2], trim: 'a39274' },
    { t: 'window', mass: 2, edge: 0, y: 2, w: 3.4, h: 5.4, head: 'pointed', lights: [3,2], trim: 'a39274' },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.8, d: 1, h: 9, pinnacle: 2.8 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.8, d: 1, h: 9, pinnacle: 2.8 },
    {
      t: 'turned',
      at: [-6.996,-29.061],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.003,-28.936],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.046,-24.262],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.953,-24.136],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.097,-19.462],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.903,-19.336],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.147,-14.662],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.853,-14.536],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.197,-9.862],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.802,-9.737],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.247,-5.063],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.752,-4.937],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.298,-0.263],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.702,-0.137],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.348,4.537],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.652,4.663],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.398,9.337],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.601,9.462],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.448,14.136],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.551,14.262],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.499,18.936],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.501,19.062],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.549,23.736],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.45,23.862],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.599,28.536],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.4,28.661],
      layers: [[14.8,0.3],[15.97,0.3],[16.1,0.405],[16.308,0.255],[17.400000000000002,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-14.796,-29.143],
      layers: [[9,0.45],[10.620000000000001,0.45],[10.8,0.6075],[11.088000000000001,0.3825],[12.6,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.996,-29.061],
      layers: [[15,0.45],[16.62,0.45],[16.8,0.6075],[17.088,0.3825],[18.6,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.996,-28.998],
      layers: [[18.6,0.45],[20.220000000000002,0.45],[20.400000000000002,0.6075],[20.688000000000002,0.3825],[22.200000000000003,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.003,-28.936],
      layers: [[15,0.45],[16.62,0.45],[16.8,0.6075],[17.088,0.3825],[18.6,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.603,-28.856],
      layers: [[9,0.45],[10.620000000000001,0.45],[10.8,0.6075],[11.088000000000001,0.3825],[12.6,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [-11.834,3.19],
      w: 9.8,
      d: 9.8,
      h: 40,
      deg: 0.6,
      stages: [1.6,1.1,1.2],
      shrink: 0.97,
      belfry: { n: 2, w: 1.7, h: 0.74, head: 'pointed' },
      buttress: { w: 1.5, d: 0.9 },
      pinnacles: 7.5,
      top: 'crenel'
    },
    {
      t: 'turned',
      at: [-11.785,-1.51],
      layers: [[40,0.35],[41.89,0.35],[42.1,0.4725],[42.436,0.2975],[44.2,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-11.883,7.89],
      layers: [[40,0.35],[41.89,0.35],[42.1,0.4725],[42.436,0.2975],[44.2,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-16.534,3.141],
      layers: [[40,0.35],[41.89,0.35],[42.1,0.4725],[42.436,0.2975],[44.2,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.134,3.239],
      layers: [[40,0.35],[41.89,0.35],[42.1,0.4725],[42.436,0.2975],[44.2,0.03]],
      color: '8d7b60',
      n: 4,
      near: 1
    },
    { t: 'window', at: [-16.784,3.138], y: 6.5, w: 3.6, h: 9, head: 'pointed', lights: [3,4], deg: 90.6, trim: 'a39274' },
    { t: 'door', at: [-16.784,3.138], w: 2.4, h: 4, head: 'pointed', deg: 90.6 },
    { t: 'clock', at: [-16.834,3.138], y: 24.2, r: 1.6, deg: 90.6 },
    { t: 'clock', at: [-6.884,3.242], y: 24.2, r: 1.6, deg: -89.4 },
    { t: 'clock', at: [-11.886,8.14], y: 24.2, r: 1.6, deg: 0.6 },
    { t: 'clock', at: [-11.782,-1.76], y: 24.2, r: 1.6, deg: 180.6 }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
