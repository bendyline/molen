// Tung Po Tor Monastery: Tung Po Tor Monastery in Tsuen Wan: a cream prayer hall with deep red pillars and an orange glazed tile roof, and the white entrance gate with a green tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tung_po_tor_monastery',
  title: 'Tung Po Tor Monastery',
  anchor: [114.12697231,22.37927746],
  heading: 28.07248694,
  description: 'Tung Po Tor Monastery in Tsuen Wan: a cream prayer hall with deep red pillars and an orange glazed tile roof, and the white entrance gate with a green tiled roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.1,
    z: -13.3,
    step: 6,
    nx: 7,
    h: [1.7,2,2.3,2.5,2.6,2.6,2.2,0.5,0.7,1.1,1.7,1.7,1.5,1.2,-1.2,-0.8,-0.2,0.5,0.4,0,-0.3,-2.9,-2.5,-1.9,-1.5,-1.3,-1.6,-1.8,-4.4,-4,-3.5,-3.2,-3.2,-3.3,-3.5,-5.6,-5.2,-5,-4.8,-4.8,-4.9,-5,-6.6,-6.4,-6.2,-6.2,-6.2,-6.3,-6.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e8dcc0', trim: 'a52a26', roof: 'b5622f', roof2: '3f7a58', base: 'b4aea4', door: '5a2a1c', glass: '2e2620' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', roof2: 'tile_glazed', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.3,-1.6,24,12.6,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 4, w: 2, h: 0.55, sillAt: 0.2, frame: '7a2a20' },
      faces: { "0": 'blank' },
      base: { h: 0.9, out: 0.4 },
      cornice: 'eaves',
      corniceColor: '8a2a24',
      roof: { type: 'irimoya', rise: 3.6, over: 1.4, lift: 0.7, gableColor: 'a52a26' }
    },
    { of: { rect: [0.3,5.7,22,2.4,0] }, y: 0.02, h: 0.9, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [-8.9,12.5,4,1.3,0] }, h: 0.12, slot: 'base', face: 'blank', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'door', u: 0.5, w: 4.2, h: 3.8, y: 0.9, color: '4a2418', lights: [4,1] },
    { t: 'turned', at: [-9.2,5.9], layers: [[0,0.32],[5.2,0.32]], n: 8, color: 'b0231f' },
    { t: 'turned', at: [-5.7,5.9], layers: [[0,0.32],[5.2,0.32]], n: 8, color: 'b0231f' },
    { t: 'turned', at: [-2.5,5.9], layers: [[0,0.32],[5.2,0.32]], n: 8, color: 'b0231f' },
    { t: 'turned', at: [3.0999999999999996,5.9], layers: [[0,0.32],[5.2,0.32]], n: 8, color: 'b0231f' },
    { t: 'turned', at: [6.3,5.9], layers: [[0,0.32],[5.2,0.32]], n: 8, color: 'b0231f' },
    { t: 'turned', at: [9.8,5.9], layers: [[0,0.32],[5.2,0.32]], n: 8, color: 'b0231f' },
    { t: 'box', at: [0.3,4.6,5.5], size: [20.5,0.75,0.5], color: '2f8f8a', deg: 0 },
    { t: 'box', at: [0.3,3.6,4.85], size: [4.8,0.8,0.15], color: '201a14', deg: 0 },
    { t: 'box', at: [0.3,3.8,4.95], size: [3.4,0.4,0.1], color: 'd8b04a', deg: 0 },
    { t: 'steps', edge: 0, u: 0.5, w: 7, h: 0.9, n: 4, color: 'b4aea4' },
    { t: 'ridge', at: [0.3,-1.6], deg: 0, w: 13, y: 8.45, h: 0.5, tail: 1.1, color: 'c8782f' },
    { t: 'turned', at: [0.3,10], layers: [[0,0.3],[0.7,0.8],[1.6,0.75],[1.9,0.35],[2.3,0.15]], color: '8a8a86' },
    { t: 'box', at: [-10.4,0,12.5], size: [0.6,4.4,0.6], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-7.4,0,12.5], size: [0.6,4.4,0.6], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-8.9,3.3,12.5], size: [2.5,0.9,0.4], color: 'e6e0d0', deg: 0 },
    { t: 'box', at: [-8.9,4.4,12.5], size: [3.8,0.4,0.9], color: 'a52a26', deg: 0 },
    { t: 'box', at: [-8.9,4.8,12.5], size: [4.2,0.25,1.1], color: 'eeeae0', deg: 0 },
    {
      t: 'sheet',
      color: '3f7a58',
      faces: [
        [[-11.6,5.3,13.6],[-6.2,5.3,13.6],[-7,6.1,12.5],[-10.8,6.1,12.5]],
        [[-6.2,5.3,11.4],[-11.6,5.3,11.4],[-10.8,6.1,12.5],[-7,6.1,12.5]],
        [[-11.6,5.3,11.4],[-11.6,5.3,13.6],[-10.8,6.1,12.5]],
        [[-6.2,5.3,13.6],[-6.2,5.3,11.4],[-7,6.1,12.5]]
      ]
    },
    { t: 'ridge', at: [-8.9,12.5], deg: 0, w: 3.6, y: 6.05, h: 0.3, tail: 0.7, color: '2f6346' },
    { t: 'wall', path: [[-12.5,12.5],[-10.7,12.5]], h: 3, thick: 0.35, color: 'e8d9b4' },
    { t: 'wall', path: [[-7.1,12.5],[-3.5,12.5]], h: 3, thick: 0.35, color: 'e8d9b4' },
    { t: 'box', at: [-11.6,3,12.5], size: [1.8,0.3,0.6], color: 'b5622f', deg: 0 },
    { t: 'box', at: [-5.3,3,12.5], size: [3.6,0.3,0.6], color: 'b5622f', deg: 0 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
