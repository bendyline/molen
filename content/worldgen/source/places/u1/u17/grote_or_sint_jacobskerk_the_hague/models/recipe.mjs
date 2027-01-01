// Grote or Sint-Jacobskerk (The Hague): Brick hall church with a row of steep side gables, each holding a large pointed window, a polygonal choir, a small white turret on the roof and a tall six-sided tower with a green two-tier lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grote_or_sint_jacobskerk_the_hague',
  title: 'Grote or Sint-Jacobskerk (The Hague)',
  anchor: [4.3071812,52.0774091],
  heading: 80,
  description: 'Brick hall church with a row of steep side gables, each holding a large pointed window, a polygonal choir, a small white turret on the roof and a tall six-sided tower with a green two-tier lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: '8a5a48',
    trim: 'bfae92',
    roof: '4b5058',
    base: '6f5a50',
    glass: '303a45',
    door: '4a3428',
    metal: '5f8a78',
    gold: 'b89a52'
  },
  mat: { wall: 'brick', trim: 'stone_sandstone', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0,41.3,7.2,6,0] },
      y: 0.02,
      h: 53,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', color: '6a6c6a' }
    },
    {
      of: { circle: [0,41.3,4,8,22.5] },
      y: 60,
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 1.7, h: 0.72, sillAt: 0.12, glass: '171a1a' },
      slot: 'trim',
      color: '5f8a78',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: '5f8a78' }
    },
    {
      of: { circle: [0,41.3,1.9,8,22.5] },
      y: 80,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 99, n: 1, w: 0.8, h: 0.7, sillAt: 0.14, glass: '171a1a' },
      slot: 'trim',
      color: '5f8a78',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '5f8a78' }
    },
    {
      of: { rect: [1.5,9,13.4,56,0] },
      h: 16.5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 56, over: 0.2, color: '4b5058', maxGable: 18, gableColor: '8a5a48', verge: 'coped' }
    },
    {
      of: { rect: [15.4,-6.2,14.4,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [15.4,3.3999999999999995,14.4,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [15.4,13,14.4,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [15.4,22.599999999999998,14.4,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [15.4,32.199999999999996,14.4,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [-12.1,-6.2,13.8,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [-12.1,3.3999999999999995,13.8,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [-12.1,13,13.8,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [-12.1,22.599999999999998,13.8,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [-12.1,32.199999999999996,13.8,9.55,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 5, h: 0.76, sillAt: 0.18, lights: [4,2], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', dir: 0, pitch: 52, over: 0.25, color: '4b5058', verge: 'coped', gableColor: '8a5a48' }
    },
    {
      of: { rect: [1.5,-26,13.4,14,0] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 7, w: 3, h: 0.34, sillAt: 0.58, lights: [3,1] },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 55, color: '4b5058' }
    },
    {
      of: { apse: [1.5,-33,6.7,-90,5,1] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.4, h: 0.36, sillAt: 0.56, lights: [2,1] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 55, color: '4b5058' }
    },
    {
      of: {
        ring: [[-20.8,-11],[-20.8,-24],[-15,-32],[-13,-41.5],[-5,-46.8],[3.5,-47],[10,-42],[13,-33],[19,-24],[19,-15],[22.5,-11]]
      },
      h: 9.5,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 3, h: 0.68, sillAt: 0.18, lights: [3,1] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 40, top: 6, color: '4b5058' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [13,26,39], h: 0.55, out: 0.3, color: 'bfae92' },
    {
      t: 'turned',
      near: 1,
      at: [7.3,41.3],
      n: 6,
      slot: 'wall',
      color: '8a5a48',
      layers: [[0,1.15],[26,1],[26.2,0.85],[52,0.7],[52.3,1],[54,0.7],[57.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.650000000000001,47.6219854476264],
      n: 6,
      slot: 'wall',
      color: '8a5a48',
      layers: [[0,1.15],[26,1],[26.2,0.85],[52,0.7],[52.3,1],[54,0.7],[57.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.649999999999998,47.6219854476264],
      n: 6,
      slot: 'wall',
      color: '8a5a48',
      layers: [[0,1.15],[26,1],[26.2,0.85],[52,0.7],[52.3,1],[54,0.7],[57.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.3,41.3],
      n: 6,
      slot: 'wall',
      color: '8a5a48',
      layers: [[0,1.15],[26,1],[26.2,0.85],[52,0.7],[52.3,1],[54,0.7],[57.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.650000000000003,34.978014552373594],
      n: 6,
      slot: 'wall',
      color: '8a5a48',
      layers: [[0,1.15],[26,1],[26.2,0.85],[52,0.7],[52.3,1],[54,0.7],[57.5,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.650000000000001,34.978014552373594],
      n: 6,
      slot: 'wall',
      color: '8a5a48',
      layers: [[0,1.15],[26,1],[26.2,0.85],[52,0.7],[52.3,1],[54,0.7],[57.5,0.05]]
    },
    {
      t: 'window',
      at: [5.672466394788073,44.574999999999996],
      deg: -60,
      y: 39.6,
      w: 3,
      h: 10.5,
      head: 'pointed',
      lights: [2,3],
      glass: '1c1a18'
    },
    { t: 'clock', at: [5.672466394788073,44.574999999999996], deg: -60, y: 34.6, r: 1.7 },
    { t: 'window', at: [5.672466394788073,44.574999999999996], deg: -60, y: 16, w: 1.6, h: 6.5, head: 'pointed' },
    {
      t: 'window',
      at: [4.0107182672075816e-16,47.849999999999994],
      deg: 0,
      y: 39.6,
      w: 3,
      h: 10.5,
      head: 'pointed',
      lights: [2,3],
      glass: '1c1a18'
    },
    { t: 'clock', at: [4.0107182672075816e-16,47.849999999999994], deg: 0, y: 34.6, r: 1.7 },
    { t: 'window', at: [4.0107182672075816e-16,47.849999999999994], deg: 0, y: 16, w: 1.6, h: 6.5, head: 'pointed' },
    {
      t: 'window',
      at: [-5.672466394788073,44.574999999999996],
      deg: 60,
      y: 39.6,
      w: 3,
      h: 10.5,
      head: 'pointed',
      lights: [2,3],
      glass: '1c1a18'
    },
    { t: 'clock', at: [-5.672466394788073,44.574999999999996], deg: 60, y: 34.6, r: 1.7 },
    { t: 'window', at: [-5.672466394788073,44.574999999999996], deg: 60, y: 16, w: 1.6, h: 6.5, head: 'pointed' },
    {
      t: 'window',
      at: [-5.6724663947880725,38.025],
      deg: 120,
      y: 39.6,
      w: 3,
      h: 10.5,
      head: 'pointed',
      lights: [2,3],
      glass: '1c1a18'
    },
    { t: 'clock', at: [-5.6724663947880725,38.025], deg: 120, y: 34.6, r: 1.7 },
    { t: 'window', at: [-5.6724663947880725,38.025], deg: 120, y: 16, w: 1.6, h: 6.5, head: 'pointed' },
    {
      t: 'window',
      at: [-1.2032154801622745e-15,34.75],
      deg: 180,
      y: 39.6,
      w: 3,
      h: 10.5,
      head: 'pointed',
      lights: [2,3],
      glass: '1c1a18'
    },
    { t: 'clock', at: [-1.2032154801622745e-15,34.75], deg: 180, y: 34.6, r: 1.7 },
    { t: 'window', at: [-1.2032154801622745e-15,34.75], deg: 180, y: 16, w: 1.6, h: 6.5, head: 'pointed' },
    {
      t: 'window',
      at: [5.672466394788072,38.02499999999999],
      deg: 240,
      y: 39.6,
      w: 3,
      h: 10.5,
      head: 'pointed',
      lights: [2,3],
      glass: '1c1a18'
    },
    { t: 'clock', at: [5.672466394788072,38.02499999999999], deg: 240, y: 34.6, r: 1.7 },
    { t: 'window', at: [5.672466394788072,38.02499999999999], deg: 240, y: 16, w: 1.6, h: 6.5, head: 'pointed' },
    {
      t: 'turned',
      at: [0,41.3],
      n: 6,
      slot: 'trim',
      color: '5f8a78',
      layers: [[53,6.6],[54.2,6.8],[55,5.8],[57,4.6],[60,4.2]]
    },
    {
      t: 'turned',
      at: [5.6,41.3],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[54,0.35],[56.1,0.35],[56.35,0.4725],[56.65,0.2975],[59,0.05]],
      color: '5f8a78'
    },
    {
      t: 'turned',
      at: [2.8000000000000003,46.149742261192856],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[54,0.35],[56.1,0.35],[56.35,0.4725],[56.65,0.2975],[59,0.05]],
      color: '5f8a78'
    },
    {
      t: 'turned',
      at: [-2.7999999999999985,46.149742261192856],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[54,0.35],[56.1,0.35],[56.35,0.4725],[56.65,0.2975],[59,0.05]],
      color: '5f8a78'
    },
    {
      t: 'turned',
      at: [-5.6,41.3],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[54,0.35],[56.1,0.35],[56.35,0.4725],[56.65,0.2975],[59,0.05]],
      color: '5f8a78'
    },
    {
      t: 'turned',
      at: [-2.8000000000000025,36.45025773880714],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[54,0.35],[56.1,0.35],[56.35,0.4725],[56.65,0.2975],[59,0.05]],
      color: '5f8a78'
    },
    {
      t: 'turned',
      at: [2.8000000000000003,36.45025773880714],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[54,0.35],[56.1,0.35],[56.35,0.4725],[56.65,0.2975],[59,0.05]],
      color: '5f8a78'
    },
    {
      t: 'turned',
      at: [0,41.3],
      n: 8,
      slot: 'trim',
      color: '5f8a78',
      layers: [[71,4.2],[72,4.4],[73,3.2],[76,3.5],[79,2.4],[80,1.6]]
    },
    {
      t: 'turned',
      at: [0,41.3],
      n: 8,
      slot: 'trim',
      color: '5f8a78',
      layers: [[85,2.4],[86,2.5],[87,1.4],[89,1],[93,0.08]]
    },
    { t: 'finial', at: [0,41.3], y: 93, kind: 'vane', h: 2.2 },
    { t: 'door', at: [-0.5,47.57], deg: 0, w: 2.8, h: 5, head: 'pointed', surround: 'arch' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bfae92',
      near: 1,
      faces: [
        [[-3,3.4,47.85],[-0.5,7.4,47.85],[-0.5,6.699999999999999,47.85],[-2.44,3.4,47.85]],
        [[-3,3.4,47.35],[-0.5,7.4,47.35],[-0.5,7.4,47.85],[-3,3.4,47.85]],
        [[2,3.4,47.85],[-0.5,7.4,47.85],[-0.5,6.699999999999999,47.85],[1.44,3.4,47.85]],
        [[2,3.4,47.35],[-0.5,7.4,47.35],[-0.5,7.4,47.85],[2,3.4,47.85]]
      ]
    },
    {
      t: 'turned',
      at: [-0.5,47.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[7.1000000000000005,0.28],[7.604000000000001,0.28],[7.664000000000001,0.37800000000000006],[7.736000000000001,0.23800000000000002],[8.3,0.05]],
      color: 'bfae92'
    },
    {
      t: 'turned',
      at: [1.5,-13],
      n: 8,
      slot: 'trim',
      color: 'e2ddd0',
      layers: [[24,1.6],[28.6,1.6],[28.9,2],[29.3,1.4]]
    },
    { t: 'turned', at: [1.5,-13], n: 8, slot: 'trim', color: 'd8d2c2', near: 1, layers: [[29.3,1],[32,1]] },
    { t: 'turned', at: [1.5,-13], n: 8, slot: 'trim', color: '4b5058', layers: [[32,1.5],[33,1.2],[34,0.5],[37,0.05]] },
    { t: 'finial', at: [1.5,-13], y: 37, kind: 'cross', h: 1.4 },
    { t: 'window', at: [-13,37.7], deg: 0, y: 4, w: 5.2, h: 10, head: 'pointed', lights: [4,2], trim: 'bfae92' },
    { t: 'window', at: [15,37.7], deg: 0, y: 4, w: 5.2, h: 10, head: 'pointed', lights: [4,2], trim: 'bfae92' },
    { t: 'door', at: [12,40.1], deg: 0, w: 2, h: 3.4, head: 'pointed', surround: 'arch' },
    { t: 'window', at: [22.92,-6.2], deg: -90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [-19.32,-6.2], deg: 90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [22.92,3.3999999999999995], deg: -90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [-19.32,3.3999999999999995], deg: 90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [22.92,13], deg: -90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [-19.32,13], deg: 90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [22.92,22.599999999999998], deg: -90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [-19.32,22.599999999999998], deg: 90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [22.92,32.199999999999996], deg: -90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'window', at: [-19.32,32.199999999999996], deg: 90, y: 14, w: 1.1, h: 1.8, head: 'pointed' },
    { t: 'boxes', slot: 'wall', color: '8a5a48', at: [[23,0,-11,1.6,10.5,1.1,0],[-19.6,0,-11,1.6,10.5,1.1,0]] },
    {
      t: 'turned',
      at: [23,-11],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'turned',
      at: [-19.6,-11],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '8a5a48',
      at: [[23,0,-1.4000000000000004,1.6,10.5,1.1,0],[-19.6,0,-1.4000000000000004,1.6,10.5,1.1,0]]
    },
    {
      t: 'turned',
      at: [23,-1.4000000000000004],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'turned',
      at: [-19.6,-1.4000000000000004],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', slot: 'wall', color: '8a5a48', at: [[23,0,8.2,1.6,10.5,1.1,0],[-19.6,0,8.2,1.6,10.5,1.1,0]] },
    {
      t: 'turned',
      at: [23,8.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'turned',
      at: [-19.6,8.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '8a5a48',
      at: [[23,0,17.799999999999997,1.6,10.5,1.1,0],[-19.6,0,17.799999999999997,1.6,10.5,1.1,0]]
    },
    {
      t: 'turned',
      at: [23,17.799999999999997],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'turned',
      at: [-19.6,17.799999999999997],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', slot: 'wall', color: '8a5a48', at: [[23,0,27.4,1.6,10.5,1.1,0],[-19.6,0,27.4,1.6,10.5,1.1,0]] },
    {
      t: 'turned',
      at: [23,27.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'turned',
      at: [-19.6,27.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', slot: 'wall', color: '8a5a48', at: [[23,0,37,1.6,10.5,1.1,0],[-19.6,0,37,1.6,10.5,1.1,0]] },
    {
      t: 'turned',
      at: [23,37],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    {
      t: 'turned',
      at: [-19.6,37],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[10.5,0.55],[12.012,0.55],[12.192,0.7425000000000002],[12.408,0.4675],[14.1,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[-20.8,0,-24,1.5,9.4,1.5,169.83087166550933]] },
    {
      t: 'turned',
      at: [-20.8,-24],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[-15,0,-32,1.5,9.4,1.5,-166.37300514010846]] },
    {
      t: 'turned',
      at: [-15,-32],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[-13,0,-41.5,1.5,9.4,1.5,-137.0454084888872]] },
    {
      t: 'turned',
      at: [-13,-41.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[-5,0,-46.8,1.5,9.4,1.5,-109.07255438785538]] },
    {
      t: 'turned',
      at: [-5,-46.8],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[3.5,0,-47,1.5,9.4,1.5,-83.99099404250548]] },
    {
      t: 'turned',
      at: [3.5,-47],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[10,0,-42,1.5,9.4,1.5,-58.73626830562257]] },
    {
      t: 'turned',
      at: [10,-42],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[13,0,-33,1.5,9.4,1.5,-23.498565675952094]] },
    {
      t: 'turned',
      at: [13,-33],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
    },
    { t: 'boxes', near: 1, slot: 'wall', color: '8a5a48', at: [[19,0,-24,1.5,9.4,1.5,12.875001559612475]] },
    {
      t: 'turned',
      at: [19,-24],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[9.3,0.6],[11.064,0.6],[11.274000000000001,0.81],[11.526000000000002,0.51],[13.5,0.05]],
      color: 'bfae92'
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
