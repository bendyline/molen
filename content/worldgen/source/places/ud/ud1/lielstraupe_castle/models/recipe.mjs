// Lielstraupe Castle: Lielstraupe Castle: ochre-yellow wings under red tile roofs, a square tower with a dark domed cap, clock and open lantern, a white-trimmed baroque gable and a timbered porch with arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lielstraupe_castle',
  title: 'Lielstraupe Castle',
  anchor: [24.94767236,57.34730362],
  heading: 41.63353934,
  description: 'Lielstraupe Castle: ochre-yellow wings under red tile roofs, a square tower with a dark domed cap, clock and open lantern, a white-trimmed baroque gable and a timbered porch with arches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.2,
    z: -22.2,
    step: 6,
    nx: 10,
    h: [0.4,0.5,0.7,0.9,1,1.1,1.2,1.2,1.2,1.2,0.1,0.2,0.4,0.6,0.7,0.8,0.9,1,1,1,-0.2,0,0.1,0.3,0.4,0.5,0.7,0.7,0.7,0.7,-0.4,-0.3,-0.1,0,0.2,0.3,0.4,0.5,0.5,0.4,-0.7,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.2,0.1,-0.9,-0.7,-0.6,-0.5,-0.3,-0.2,-0.2,-0.1,-0.1,-0.2,-1.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.4,-0.5,-1.3,-1.1,-1,-0.9,-0.8,-0.7,-0.7,-0.7,-0.7,-0.8,-1.5,-1.3,-1.2,-1.1,-1,-0.9,-0.9,-0.9,-0.9,-0.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'c29550', trim: 'e4dac0', roof: 'a0563c', base: '8d7a62', glass: '39424a', door: '4a3020' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-17,-17.8],[21,-17.8],[20,-6.2],[-7.5,-7],[-17,-7]] },
      h: 9.4,
      floors: [4.6,4.8],
      face: { style: 'classical', bay: 3.6, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd9c9a4', frame: 'e8e2d2' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 46, over: 0.4 }
    },
    {
      of: { rect: [-10.6,7,18.6,28,0] },
      y: 0.01,
      h: 9,
      floors: [4.4,4.6],
      face: { style: 'classical', bay: 3.6, w: 1.2, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd9c9a4', frame: 'e8e2d2' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 46, over: 0.3, gableColor: 'c29550' }
    },
    {
      of: { rect: [-11.9,-12.4,9.6,9.6,0] },
      y: 0.02,
      h: 18.5,
      floors: [4.6,4.8,4.6,4.5],
      face: { style: 'classical', n: 1, w: 1.3, h: 0.42, surround: 'none', frame: 'e8e2d2' },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceColor: '6a5a48',
      roof: { type: 'bell', rise: 4.2, over: 0.4, color: '3b3e40' }
    }
  ],
  parts: [
    { t: 'turned', at: [-11.9,-12.4], slot: 'trim', color: '4a3a30', layers: [[21.7,2.2],[22.3,2.2]] },
    { t: 'column', at: [-10.283210818105248,-11.730303993361094], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    { t: 'column', at: [-11.230303993361094,-10.783210818105248], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    { t: 'column', at: [-12.569696006638907,-10.783210818105248], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    { t: 'column', at: [-13.516789181894753,-11.730303993361094], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    { t: 'column', at: [-13.516789181894753,-13.069696006638907], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    { t: 'column', at: [-12.569696006638909,-14.016789181894751], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    { t: 'column', at: [-11.230303993361092,-14.016789181894751], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    { t: 'column', at: [-10.28321081810525,-13.069696006638909], y: 22.3, h: 2.6, r: 0.18, color: '7a5040' },
    {
      t: 'turned',
      at: [-11.9,-12.4],
      slot: 'roof',
      color: '3b3e40',
      layers: [[24.9,2.3],[25.3,2.1],[26.2,1.6],[26.9,0.7],[27.8,0.15]]
    },
    { t: 'finial', at: [-11.9,-12.4], y: 27.6, h: 3.2, kind: 'vane' },
    { t: 'clock', mass: 2, edge: 0, y: 17, r: 1 },
    { t: 'clock', mass: 2, edge: 1, y: 17, r: 1 },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: [[0,1],[0.12,0.99],[0.22,0.9],[0.24,0.74],[0.4,0.66],[0.46,0.46],[0.62,0.4],[0.68,0.18],[0.86,0.14],[1,0]],
      w: 17.6,
      h: 10,
      thick: 0.6,
      finial: 'ball',
      color: 'c29550'
    },
    { t: 'relief', mass: 1, edge: 0, y: 9.9, w: 11, h: 0.35, d: 0.7, color: 'e4dac0' },
    { t: 'relief', mass: 1, edge: 0, y: 13.2, w: 4.4, h: 0.35, d: 0.7, color: 'e4dac0' },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 6.300000000000001,
      y: 10.6,
      w: 1.1,
      h: 1.7,
      d: 0.66,
      color: '39424a',
      slot: 'trim'
    },
    { t: 'relief', mass: 1, edge: 0, x: 9.3, y: 10.6, w: 1.1, h: 1.7, d: 0.66, color: '39424a', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 0, x: 12.3, y: 10.6, w: 1.1, h: 1.7, d: 0.66, color: '39424a', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 0, x: 9.3, y: 14, w: 1.1, h: 1.7, d: 0.66, color: '39424a', slot: 'trim' },
    { t: 'box', at: [2,0,-4.6], size: [6,1.6,4.6], color: 'c29550', deg: 0 },
    { t: 'column', at: [-0.7,-2.5], y: 1.6, h: 2.6, r: 0.28, color: 'e4dac0' },
    { t: 'column', at: [2,-2.5], y: 1.6, h: 2.6, r: 0.28, color: 'e4dac0' },
    { t: 'column', at: [4.7,-2.5], y: 1.6, h: 2.6, r: 0.28, color: 'e4dac0' },
    { t: 'column', at: [4.7,-4.6], y: 1.6, h: 2.6, r: 0.28, color: 'e4dac0' },
    { t: 'box', at: [2,4.2,-4.6], size: [6.2,0.9,4.8], color: 'c29550', deg: 0 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a0563c',
      faces: [[[-1.4,5,-1.9],[2,8.4,-1.9],[2,8.4,-7],[-1.4,5,-7]],[[2,8.4,-1.9],[5.4,5,-1.9],[5.4,5,-7],[2,8.4,-7]]]
    },
    { t: 'sheet', slot: 'trim', color: 'e4dac0', faces: [[[-1,5.1,-2.2],[5,5.1,-2.2],[2,8.1,-2.2]]] },
    { t: 'box', at: [2,5.1,-2.14], size: [0.2,2.9,0.1], color: '5a3a28', deg: 0 },
    { t: 'box', at: [0.6,5.1,-2.14], size: [0.18,1.6,0.1], color: '5a3a28', deg: 0 },
    { t: 'box', at: [3.4,5.1,-2.14], size: [0.18,1.6,0.1], color: '5a3a28', deg: 0 },
    { t: 'box', at: [2,6.4,-2.12], size: [3.4,0.18,0.1], color: '5a3a28', deg: 0 },
    { t: 'gate', at: [1.4,19.4], w: 6, h: 4.4, thick: 0.9, arches: [{"x":0,"w":2.8,"h":3.4}], crenel: false },
    { t: 'wall', path: [[4.4,19.4],[8.5,19.4]], h: 3.6, thick: 0.9 },
    {
      t: 'chimneys',
      at: [[-7,-12,16.6,0.9,0.9],[6,-12,16.6,0.9,0.9],[15,-12,16.4,0.9,0.9],[-10.6,8,20,0.9,0.9]],
      color: 'b88a50'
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
