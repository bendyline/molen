// Calton Hill: The monuments on Calton Hill in Edinburgh: the unfinished National Monument with its twelve Doric columns, the domed City Observatory and the green City Dome in one yard, Playfair's monument, and the round temple for Dugald Stewart. The Nelson Monument beside them has its own model.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'calton_hill',
  title: 'Calton Hill',
  anchor: [-3.1817704,55.9547488],
  heading: -0.001336,
  description: 'The monuments on Calton Hill in Edinburgh: the unfinished National Monument with its twelve Doric columns, the domed City Observatory and the green City Dome in one yard, Playfair\'s monument, and the round temple for Dugald Stewart. The Nelson Monument beside them has its own model.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-8.51,16.73],[8.54,16.71],[8.54,13.37],[-4.66,13.22],[-4.7,-13.19],[8.5,-13.21],[8.5,-16.72],[-8.55,-16.7]]
    },
    {
      ring: [[-84.82,-54.38],[-85.99,-53.88],[-85.83,-53.54],[-88.5,-51.02],[-88.83,-51.02],[-89.34,-49.85],[-89.17,-49.69],[-89.16,-46.18],[-89.49,-46.01],[-88.82,-44.5],[-88.49,-44.67],[-85.98,-42.01],[-86.15,-41.66],[-84.98,-41.17],[-84.81,-41.51],[-81.14,-41.51],[-80.97,-41.17],[-79.63,-41.67],[-79.8,-42.01],[-77.12,-44.52],[-76.79,-44.52],[-76.29,-45.69],[-76.62,-45.86],[-76.3,-49.71],[-76.8,-51.04],[-76.97,-50.88],[-79.64,-53.54],[-79.47,-53.71],[-80.81,-54.38],[-80.81,-54.04],[-84.66,-54.04]]
    }
  ],
  parts: [],
  ground: {
    x: -174,
    z: -61.5,
    step: 8,
    nx: 25,
    h: [-20,-18.3,-16.6,-15,-13.4,-12,-10.6,-9.3,-8.2,-7.2,-6.3,-5.6,-5,-4.5,-4.1,-3.9,-3.7,-3.6,-3.7,-3.9,-4.2,-4.5,-4.8,-5.2,-5.5,-18.8,-17,-15.2,-13.6,-12.1,-10.6,-9.2,-7.9,-6.8,-5.8,-4.8,-4,-3.4,-2.9,-2.6,-2.4,-2.3,-2.3,-2.4,-2.6,-2.9,-3.3,-3.6,-4.1,-4.4,-17.7,-15.9,-14.2,-12.5,-10.9,-9.4,-8,-6.7,-5.6,-4.5,-3.5,-2.7,-2,-1.5,-1.2,-1.1,-1.1,-1.1,-1.2,-1.5,-1.8,-2.2,-2.6,-3.1,-3.4,-16.8,-15.1,-13.4,-11.7,-10.1,-8.6,-7.2,-5.8,-4.6,-3.4,-2.4,-1.6,-1,-0.5,-0.2,-0.1,-0.1,-0.2,-0.3,-0.6,-1,-1.4,-1.8,-2.2,-2.6,-16.1,-14.4,-12.7,-11,-9.4,-7.9,-6.5,-5.2,-3.9,-2.7,-1.6,-0.8,-0.2,0.3,0.5,0.6,0.6,0.5,0.4,0,-0.3,-0.7,-1.1,-1.5,-1.9,-15.6,-14,-12.3,-10.6,-9,-7.5,-6.1,-4.7,-3.4,-2.2,-1.1,-0.3,0.4,0.8,1,1.1,1.1,1,0.8,0.5,0.2,-0.2,-0.5,-1,-1.4,-15.2,-13.7,-12,-10.3,-8.8,-7.3,-5.8,-4.5,-3.1,-1.8,-0.7,0.1,0.7,1.1,1.4,1.5,1.4,1.3,1,0.8,0.5,0.2,-0.2,-0.6,-1,-15,-13.5,-11.9,-10.3,-8.8,-7.4,-5.9,-4.5,-3.2,-1.9,-0.7,0.2,0.8,1.2,1.5,1.5,1.4,1.3,1,0.8,0.5,0.2,-0.1,-0.4,-0.8,-15,-13.5,-12,-10.4,-9,-7.6,-6.1,-4.7,-3.4,-2.1,-0.9,0,0.6,1,1.4,1.4,1.4,1.2,1,0.7,0.5,0.2,-0.1,-0.4,-0.7,-15,-13.6,-12.2,-10.7,-9.3,-7.9,-6.4,-5.1,-3.7,-2.4,-1.3,-0.4,0.2,0.7,1.1,1.2,1.2,1,0.8,0.6,0.4,0.1,-0.2,-0.4,-0.7,-15.2,-13.9,-12.5,-11.2,-9.8,-8.4,-6.9,-5.5,-4.2,-2.9,-1.8,-1,-0.3,0.3,0.6,0.7,0.8,0.7,0.6,0.4,0.2,0,-0.3,-0.6,-0.8,-15.6,-14.4,-13.1,-11.7,-10.4,-9,-7.6,-6.2,-4.8,-3.6,-2.5,-1.7,-1,-0.5,-0.1,0.1,0.2,0.3,0.3,0.1,-0.1,-0.3,-0.6,-0.8,-1,-16,-14.9,-13.7,-12.4,-11.1,-9.7,-8.3,-7,-5.6,-4.4,-3.4,-2.6,-1.9,-1.3,-0.9,-0.6,-0.4,-0.4,-0.3,-0.3,-0.5,-0.7,-0.9,-1.2,-1.4]
  }
};

const design = {
  front: 7,
  tone: { wall: 'a59a86', wall2: 'b3a78f', trim: 'a89c86', roof: '9c917d', base: '968b78', glass: '30373a', door: '4a3d30' },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    base: 'stone_sandstone',
    roof: 'stone_sandstone',
    roof2: 'metal_copper'
  },
  masses: [
    { of: 'plan', h: 1.5, floors: 1, slot: 'base', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { ring: [[-8,16.1],[7.4,16.1],[7.4,13.3],[-4.3,13.2],[-4.3,-13.2],[7.4,-13.2],[7.4,-16.1],[-8,-16.1]] },
      y: 1.5,
      h: 0.55,
      near: 1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-7.45,15.65],[6.4,15.65],[6.4,13.3],[-4.2,13.2],[-4.2,-13.2],[6.4,-13.2],[6.4,-15.65],[-7.45,-15.65]] },
      y: 2.05,
      h: 0.5,
      near: 1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-6.95,15.4],[4,15.4],[4,13.25],[-4.6,13.15],[-4.6,-13.15],[4,-13.15],[4,-15.4],[-6.95,-15.4]] },
      y: 2.55,
      h: 0.45,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-6.75,15.3],[3.2,15.3],[3.2,13.4],[-4.7,13.4],[-4.7,-13.4],[3.2,-13.4],[3.2,-15.3],[-6.75,-15.3]] },
      y: 13.1,
      h: 1.7,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-106.5,-25.5,13.6,8.6,0] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.1, h: 0.5 },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 0, rise: 1.6, maxGable: 12, over: 0.2, color: '87867e' }
    },
    {
      of: { rect: [-106.5,-25.5,8.7,13.6,0] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.1, h: 0.5 },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', dir: 90, rise: 1.6, maxGable: 12, over: 0.2, color: '87867e' }
    },
    {
      of: 'plan:1',
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 1.2, h: 0.5, n: 1 },
      base: { h: 0.8 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-142.2,-8,6.6,12,0] },
      h: 9.4,
      floors: 3,
      face: { style: 'gothic', bay: 3.4, w: 1, h: 0.5, lights: [2,2] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 0.7 } }
    },
    {
      of: { circle: [-147.6,-4,3.5,14] },
      h: 10.6,
      floors: 3,
      face: { style: 'gothic', bay: 3.4, w: 0.9, h: 0.5, lights: [1,2] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'column', at: [-5.72,-14.35], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    { t: 'column', at: [-5.72,-10.25], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    { t: 'column', at: [-5.72,-6.15], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    {
      t: 'column',
      at: [-5.72,-2.0500000000000007],
      y: 3,
      h: 10.1,
      r: 0.86,
      order: 'doric',
      slot: 'trim',
      color: 'a89c86'
    },
    { t: 'column', at: [-5.72,2.049999999999999], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    { t: 'column', at: [-5.72,6.15], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    {
      t: 'column',
      at: [-5.72,10.249999999999998],
      y: 3,
      h: 10.1,
      r: 0.86,
      order: 'doric',
      slot: 'trim',
      color: 'a89c86'
    },
    { t: 'column', at: [-5.72,14.35], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    { t: 'column', at: [-1.72,-14.35], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    { t: 'column', at: [2.12,-14.35], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    { t: 'column', at: [-1.72,14.35], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    { t: 'column', at: [2.12,14.35], y: 3, h: 10.1, r: 0.86, order: 'doric', slot: 'trim', color: 'a89c86' },
    {
      t: 'portico',
      near: 1,
      mass: 5,
      edge: 1,
      w: 8.2,
      depth: 1.9,
      y: 0.7,
      h: 5.7,
      n: 6,
      r: 0.32,
      order: 'doric',
      ped: 1.5,
      back: 0.6,
      roofColor: '87867e'
    },
    {
      t: 'portico',
      near: 1,
      mass: 5,
      edge: 3,
      w: 8.2,
      depth: 1.9,
      y: 0.7,
      h: 5.7,
      n: 6,
      r: 0.32,
      order: 'doric',
      ped: 1.5,
      back: 0.6,
      roofColor: '87867e'
    },
    {
      t: 'portico',
      near: 1,
      mass: 6,
      edge: 0,
      w: 8.2,
      depth: 1.9,
      y: 0.7,
      h: 5.7,
      n: 6,
      r: 0.32,
      order: 'doric',
      ped: 1.5,
      back: 0.6,
      roofColor: '87867e'
    },
    {
      t: 'portico',
      near: 1,
      mass: 6,
      edge: 2,
      w: 8.2,
      depth: 1.9,
      y: 0.7,
      h: 5.7,
      n: 6,
      r: 0.32,
      order: 'doric',
      ped: 1.5,
      back: 0.6,
      roofColor: '87867e'
    },
    {
      t: 'dome',
      at: [-106.5,-25.5],
      y: 7.2,
      r: 2.5,
      n: 'round',
      drum: 1.4,
      rise: 2.1,
      wins: 0,
      finial: 'ball',
      finialH: 0.6,
      dome: '7f9288',
      roofSlot: 'roof2'
    },
    {
      t: 'dome',
      at: [-82.8,-48],
      y: 6.6,
      r: 5.9,
      n: 'round',
      drum: 1.7,
      rise: 5.9,
      wins: 0,
      ribs: 16,
      ribColor: '86ad9a',
      finial: 'ball',
      finialH: 0.8,
      dome: '93b7a5',
      roofSlot: 'roof2'
    },
    { t: 'boxes', at: [[-78.15,0,-5.4,6.2,1,6.2,0]], slot: 'base', color: '968b78' },
    { t: 'box', at: [-78.15,1,-5.4], size: [4.5,4,4.5], slot: 'wall2', color: 'b3a78f' },
    {
      t: 'column',
      at: [-79.77000000000001,-7.0200000000000005],
      y: 5,
      h: 3.1,
      r: 0.36,
      order: 'doric',
      slot: 'trim',
      near: 1
    },
    {
      t: 'column',
      at: [-79.77000000000001,-3.7800000000000002],
      y: 5,
      h: 3.1,
      r: 0.36,
      order: 'doric',
      slot: 'trim',
      near: 1
    },
    { t: 'column', at: [-76.53,-7.0200000000000005], y: 5, h: 3.1, r: 0.36, order: 'doric', slot: 'trim', near: 1 },
    { t: 'column', at: [-76.53,-3.7800000000000002], y: 5, h: 3.1, r: 0.36, order: 'doric', slot: 'trim', near: 1 },
    { t: 'box', at: [-78.15,5,-5.4], size: [2.3,3.1,2.3], slot: 'wall2', color: 'b3a78f' },
    { t: 'box', at: [-78.15,8.1,-5.4], size: [4.5,1.1,4.5], slot: 'trim', color: 'a89c86' },
    {
      t: 'turned',
      at: [-165.8,26],
      slot: 'base',
      color: '968b78',
      layers: [[-1.5,4],[3.4,4],[3.4,4.2],[4,4.2],[4.02,3.75],[4.5,3.75]]
    },
    {
      t: 'column',
      at: [-163.21584529283876,26.94055539414559],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    {
      t: 'column',
      at: [-164.425,28.381569860407208],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    {
      t: 'column',
      at: [-166.27753248858406,28.708221320783572],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    {
      t: 'column',
      at: [-167.9066222185772,27.767665926637985],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    { t: 'column', at: [-168.55,26], y: 4.5, h: 4.6, r: 0.3, order: 'corinthian', slot: 'trim', near: 1 },
    {
      t: 'column',
      at: [-167.9066222185772,24.23233407336202],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    {
      t: 'column',
      at: [-166.27753248858406,23.291778679216428],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    {
      t: 'column',
      at: [-164.425,23.618430139592792],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    {
      t: 'column',
      at: [-163.21584529283876,25.05944460585441],
      y: 4.5,
      h: 4.6,
      r: 0.3,
      order: 'corinthian',
      slot: 'trim',
      near: 1
    },
    {
      t: 'turned',
      at: [-165.8,26],
      slot: 'trim',
      color: 'a89c86',
      layers: [[9.1,3.1],[9.9,3.1],[9.95,3.45],[10.2,3.45],[10.25,2.9],[10.9,1.5],[11.1,0.5],[11.7,0.42],[12,0.05]]
    },
    {
      t: 'turned',
      at: [-165.8,26],
      slot: 'wall2',
      color: 'b3a78f',
      layers: [[4.5,0.7],[5.4,0.62],[5.5,0.32],[6,0.75],[6.8,0.82],[7.1,0.4],[7.5,0.12]]
    },
    { t: 'wall', path: [[-124,-56],[-124,1],[-74,1]], h: 2.2, thick: 0.6, color: '9c917e' },
    { t: 'wall', path: [[-122,-57.2],[-91,-57.2]], h: 2.2, thick: 0.6, color: '9c917e' },
    { t: 'wall', path: [[-74.2,-0.6],[-74.2,-40]], h: 2.2, thick: 0.62, color: '9c917e' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
