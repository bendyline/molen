// St Volodymyr's Cathedral: Yellow neo-Byzantine cathedral of 1862 to 1896 in Kyiv. Arched gables edged in white crown every bay, tall window groups stand under the big central arch, and seven blue domes with gold crosses rise above: one large, four at its corners and two on open bell towers at the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_volodymyr_s_cathedral',
  title: 'St Volodymyr\'s Cathedral',
  anchor: [30.5088298,50.444942],
  heading: 92,
  description: 'Yellow neo-Byzantine cathedral of 1862 to 1896 in Kyiv. Arched gables edged in white crown every bay, tall window groups stand under the big central arch, and seven blue domes with gold crosses rise above: one large, four at its corners and two on open bell towers at the front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 11 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[21.28,1.57],[-20.11,-6.68],[-22.51,6.15],[18.85,13.83]] },
    { ring: [[2.05,-9.75],[-10.59,-12.16],[-15.93,14.66],[-3.11,17.07]] },
    { ring: [[18.85,13.83],[-22.51,6.15],[-23.82,12.09],[17.93,19.96]] },
    { ring: [[22.4,-4.36],[-19.17,-12.43],[-20.11,-6.68],[21.28,1.57]] },
    { ring: [[-10.59,-12.16],[-17.49,-13.44],[-22.64,13.38],[-15.93,14.66]] },
    { ring: [[8.37,-8.44],[2.05,-9.75],[-3.11,17.07],[3.41,18.37]] },
    { ring: [[14.69,-7.33],[8.37,-8.44],[3.41,18.37],[9.73,19.48]] },
    { ring: [[21.01,-6.03],[14.69,-7.33],[9.73,19.48],[16.24,20.78]] },
    { ring: [[0.16,-15],[-1.46,-17.61],[-4.72,-18.26],[-7.14,-16.65],[-8.1,-11.67],[-0.63,-10.22]] },
    { ring: [[26.73,10.51],[27.39,7.45],[25.58,4.85],[20.79,4.07],[19.34,11.34],[24.51,12.3]] },
    { ring: [[-12.61,22.54],[-9.36,23],[-6.95,21.21],[-5.97,16.6],[-13.44,15.15],[-14.41,20.14]] }
  ],
  ground: {
    x: -32.4,
    z: -22.8,
    step: 6,
    nx: 12,
    h: [-1.7,-1.2,-0.7,-0.2,0,0,0,0,0,0,-0.3,-0.8,-1.7,-1.2,-0.7,-0.2,0,0,0,0,0,0,-0.2,-0.8,-1.7,-1.2,-0.7,-0.2,0,0,0,0,0,0,-0.2,-0.8,-1.7,-1.3,-0.8,-0.2,0,0,0,0,0,0,-0.2,-0.7,-1.7,-1.3,-0.8,-0.4,-0.2,-0.1,0,0,-0.1,-0.2,-0.6,-1.1,-1.7,-1.3,-1,-0.8,-0.6,-0.2,0,0,-0.2,-0.6,-1.1,-1.5,-1.8,-1.3,-1.1,-1.1,-0.9,-0.5,-0.3,-0.3,-0.5,-1,-1.5,-2,-1.8,-1.3,-1.1,-1.1,-1,-0.9,-0.8,-0.8,-1,-1.5,-2,-2.5,-1.8,-1.4,-1.2,-1.2,-1.3,-1.3,-1.3,-1.3,-1.5,-1.9,-2.4,-3,-1.9,-1.8,-1.7,-1.7,-1.7,-1.7,-1.7,-1.8,-1.9,-2.4,-2.9,-3.4]
  }
};

const design = {
  deg: 11.3,
  front: 3,
  tone: {
    wall: 'e0a83a',
    wall2: 'e6b650',
    roof: '8c9499',
    roof2: '34558f',
    trim: 'f1ede0',
    base: 'b98a3a',
    glass: '3b444b',
    door: '5b3a24',
    gold: 'e2b23c'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stucco',
    roof: 'metal_painted',
    roof2: 'metal_painted',
    trim: 'plaster_lime',
    base: 'stucco'
  },
  masses: [
    {
      of: 'part:0',
      h: 17.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 6.5, dir: 11.3, over: 0.1, verge: 'none' }
    },
    {
      of: 'part:1',
      grow: 0.03,
      h: 17.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 6.5, dir: 101.3, over: 0.1, verge: 'none' }
    },
    {
      of: 'part:2',
      h: 16.6,
      floors: [11,5.6],
      courses: [1],
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 3.1, dir: 11.3, over: 0.1, verge: 'none' }
    },
    {
      of: 'part:3',
      h: 16.6,
      floors: [11,5.6],
      courses: [1],
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 3.1, dir: 11.3, over: 0.1, verge: 'none' }
    },
    {
      of: 'part:4',
      grow: 0.05,
      h: 16.6,
      floors: [11,5.6],
      courses: [1],
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 3.2, dir: 101.3, over: 0.1, verge: 'none' }
    },
    {
      of: 'part:5',
      grow: 0.05,
      h: 16.6,
      floors: [11,5.6],
      courses: [1],
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 3.2, dir: 101.3, over: 0.1, verge: 'none' }
    },
    {
      of: 'part:6',
      grow: 0.05,
      h: 16.6,
      floors: [11,5.6],
      courses: [1],
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 3.2, dir: 101.3, over: 0.1, verge: 'none' }
    },
    {
      of: 'part:7',
      grow: 0.05,
      h: 16.6,
      floors: [11,5.6],
      courses: [1],
      face: 'blank',
      base: { h: 1.6, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 3.2, dir: 101.3, over: 0.1, verge: 'none' }
    },
    {
      of: { circle: [-21.4,-0.4,6.5] },
      h: 17.6,
      floors: [9.6,8],
      face: { style: 'arched', bay: 4.6, w: 1.2, h: 0.56 },
      base: { h: 1.6, out: 0.16 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'dome', rise: 5.6, slot: 'roof2', color: '34558f', finial: 'cross' }
    },
    {
      of: 'part:8',
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.4, sillAt: 0.34 },
      base: { h: 1.6, out: 0.16 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', rise: 2.6, color: '9aa2a6', over: 0.15 }
    },
    {
      of: 'part:9',
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.4, sillAt: 0.34 },
      base: { h: 1.6, out: 0.16 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', rise: 2.6, color: '9aa2a6', over: 0.15 }
    },
    {
      of: 'part:10',
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.4, sillAt: 0.34 },
      base: { h: 1.6, out: 0.16 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', rise: 2.6, color: '9aa2a6', over: 0.15 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 3, shape: 'arch', h: 7.1, w: 13, thick: 0.9, out: 0.12, color: 'e0a83a' },
    { t: 'window', mass: 0, edge: 3, y: 12.2, w: 1.7, h: 7.6, head: 'round', lights: [2,5], d: 0.3 },
    { t: 'window', mass: 0, edge: 3, x: 3.7, y: 12.2, w: 1.45, h: 6.1, head: 'round', lights: [2,4], d: 0.3 },
    { t: 'window', mass: 0, edge: 3, x: 8.7, y: 12.2, w: 1.45, h: 6.1, head: 'round', lights: [2,4], d: 0.3 },
    { t: 'relief', mass: 0, edge: 3, y: 10.9, h: 1, w: 12.4, d: 0.26, color: 'f1ede0' },
    { t: 'window', mass: 1, edge: 0, y: 12.2, w: 1.7, h: 7.6, head: 'round', lights: [2,5], d: 0.12 },
    { t: 'window', mass: 1, edge: 0, x: 4, y: 12.2, w: 1.45, h: 6.1, head: 'round', lights: [2,4], d: 0.12 },
    { t: 'window', mass: 1, edge: 0, x: 9, y: 12.2, w: 1.45, h: 6.1, head: 'round', lights: [2,4], d: 0.12 },
    { t: 'window', mass: 1, edge: 2, y: 12.2, w: 1.7, h: 7.6, head: 'round', lights: [2,5], d: 0.12 },
    { t: 'window', mass: 1, edge: 2, x: 4, y: 12.2, w: 1.45, h: 6.1, head: 'round', lights: [2,4], d: 0.12 },
    { t: 'window', mass: 1, edge: 2, x: 9, y: 12.2, w: 1.45, h: 6.1, head: 'round', lights: [2,4], d: 0.12 },
    { t: 'window', mass: 2, edge: 3, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 2, edge: 3, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 2, edge: 3, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 2, edge: 3, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 3, edge: 3, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 3, edge: 3, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 3, edge: 3, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 3, edge: 3, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 4, edge: 0, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 4, edge: 0, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 4, edge: 0, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 4, edge: 2, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 4, edge: 2, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 4, edge: 2, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 4, edge: 2, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 5, edge: 0, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 5, edge: 0, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 5, edge: 2, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 5, edge: 2, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 5, edge: 2, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 5, edge: 2, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 6, edge: 0, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 6, edge: 0, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 6, edge: 0, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 6, edge: 0, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 6, edge: 2, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 6, edge: 2, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 6, edge: 2, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 6, edge: 2, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 7, edge: 0, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 7, edge: 0, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 7, edge: 0, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 7, edge: 0, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 7, edge: 2, x: 2.25, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 7, edge: 2, x: 2.25, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'window', mass: 7, edge: 2, x: 3.95, y: 4.4, w: 1.15, h: 4.9, head: 'round', lights: [2,4] },
    { t: 'window', mass: 7, edge: 2, x: 3.95, y: 12.6, w: 1.1, h: 3.7, head: 'round', lights: [2,3] },
    { t: 'turned', at: [21.4,1.4], n: 4, deg: 56.3, capBottom: false, layers: [[-1,1.2],[10.8,1.2],[16.8,1.05]] },
    {
      t: 'turned',
      at: [21.4,1.4],
      n: 4,
      deg: 56.3,
      capBottom: false,
      layers: [[16.7,1.35],[18.6,0.05]],
      color: '59636e',
      slot: 'roof'
    },
    { t: 'turned', at: [18.8,14.1], n: 4, deg: 56.3, capBottom: false, layers: [[-1,1.2],[10.8,1.2],[16.8,1.05]] },
    {
      t: 'turned',
      at: [18.8,14.1],
      n: 4,
      deg: 56.3,
      capBottom: false,
      layers: [[16.7,1.35],[18.6,0.05]],
      color: '59636e',
      slot: 'roof'
    },
    { t: 'turned', at: [22.3,-4.5], n: 4, deg: 56.3, capBottom: false, layers: [[-1,1.2],[10.8,1.2],[16.8,1.05]] },
    {
      t: 'turned',
      at: [22.3,-4.5],
      n: 4,
      deg: 56.3,
      capBottom: false,
      layers: [[16.7,1.35],[18.6,0.05]],
      color: '59636e',
      slot: 'roof'
    },
    { t: 'turned', at: [17.8,20.1], n: 4, deg: 56.3, capBottom: false, layers: [[-1,1.2],[10.8,1.2],[16.8,1.05]] },
    {
      t: 'turned',
      at: [17.8,20.1],
      n: 4,
      deg: 56.3,
      capBottom: false,
      layers: [[16.7,1.35],[18.6,0.05]],
      color: '59636e',
      slot: 'roof'
    },
    { t: 'turned', near: 1, at: [-22.8,9.1], capBottom: false, layers: [[-1,2.8],[14.6,2.8]] },
    { t: 'turned', near: 1, at: [-19.6,-9.6], capBottom: false, layers: [[-1,2.8],[14.6,2.8]] },
    { t: 'turned', at: [-22.8,9.1], slot: 'roof2', color: '34558f', layers: [[14.5,3],[16.8,2.1],[18,0.1]] },
    { t: 'turned', at: [-19.6,-9.6], slot: 'roof2', color: '34558f', layers: [[14.5,3],[16.8,2.1],[18,0.1]] },
    {
      t: 'dome',
      at: [-6.9,2.7],
      y: 22,
      r: 6.2,
      drum: 12.4,
      wins: 12,
      rise: 7.2,
      shape: 'dome',
      color: 'e0a83a',
      dome: '34558f',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 4
    },
    {
      t: 'dome',
      at: [0.3,12.4],
      y: 19.4,
      r: 3.65,
      drum: 8.6,
      wins: 8,
      rise: 4.7,
      color: 'e0a83a',
      dome: '34558f',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 2.8
    },
    {
      t: 'dome',
      at: [-17.7,9.1],
      y: 19.4,
      r: 3.65,
      drum: 8.6,
      wins: 8,
      rise: 4.7,
      color: 'e0a83a',
      dome: '34558f',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 2.8
    },
    {
      t: 'dome',
      at: [3.3,-3.9],
      y: 19.4,
      r: 3.65,
      drum: 8.6,
      wins: 8,
      rise: 4.7,
      color: 'e0a83a',
      dome: '34558f',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 2.8
    },
    {
      t: 'dome',
      at: [-14.4,-7.3],
      y: 19.4,
      r: 3.65,
      drum: 8.6,
      wins: 8,
      rise: 4.7,
      color: 'e0a83a',
      dome: '34558f',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 2.8
    },
    {
      t: 'dome',
      at: [16.2,-1.7],
      y: 18.4,
      r: 3.95,
      n: 8,
      drum: 8,
      wins: 8,
      rise: 4,
      color: 'e0a83a',
      dome: '34558f',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 3.2
    },
    {
      t: 'dome',
      at: [13.5,15.1],
      y: 18.4,
      r: 3.95,
      n: 8,
      drum: 8,
      wins: 8,
      rise: 4,
      color: 'e0a83a',
      dome: '34558f',
      roofSlot: 'roof2',
      finial: 'cross',
      finialH: 3.2
    },
    {
      t: 'portal',
      mass: 10,
      edge: 0,
      w: 3.6,
      h: 6.4,
      d: 0.7,
      rise: 1.7,
      doorW: 2,
      doorH: 4.6,
      color: 'f1ede0',
      roofColor: 'c9ccca'
    },
    { t: 'finial', near: 1, at: [27.8,9.2,9.1], h: 1.6, kind: 'cross' }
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
