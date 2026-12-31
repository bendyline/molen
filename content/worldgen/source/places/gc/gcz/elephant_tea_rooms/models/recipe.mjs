// Elephant Tea Rooms: Elephant Tea Rooms, built from 1873 to 1877 by Frank Caws on the corner of Fawcett Street and High Street West in Sunderland: red brick striped with cream terracotta, pointed first-floor arches, a row of steep gables and a ringed corner spire. The plain neighbors on the same mapped outline are included.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'elephant_tea_rooms',
  title: 'Elephant Tea Rooms',
  anchor: [-1.3822991,54.9073605],
  heading: 0.205858,
  description: 'Elephant Tea Rooms, built from 1873 to 1877 by Frank Caws on the corner of Fawcett Street and High Street West in Sunderland: red brick striped with cream terracotta, pointed first-floor arches, a row of steep gables and a ringed corner spire. The plain neighbors on the same mapped outline are included.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'a34b38', wall2: '8a5746', trim: 'd8c6a2', roof: '59626c', base: '9c4636', glass: '39424a', door: '2f4157' },
  mat: { wall: 'brick', wall2: 'brick', trim: 'stone_sandstone', roof: 'slate', base: 'brick', door: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-1.8,0.8],[12.7,0.8],[12.7,-9],[11.5,-10.2],[-1.8,-10.2]] },
      h: 8.6,
      floors: [4.4,4.2],
      face: {
        bay: 2.35,
        w: 1.25,
        h: 0.62,
        head: 'segment',
        lights: [1,2],
        surround: 'arch',
        trim: 'b2614c',
        sillAt: 0.08,
        edge: 0.5,
        frame: '3d5068',
        rows: {
          "1": { style: 'gothic', bay: 2.35, w: 1.15, h: 0.66, sillAt: 0.12, lights: [1,2], frame: 'e8e2d2', trim: 'd8c6a2' }
        }
      },
      faces: { "0": 'blank', "4": 'blank' },
      base: { h: 0.5 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 42, over: 0.1 }
    },
    {
      of: { rect: [5.8,5.4,13.8,9.2,0] },
      y: 0.02,
      h: 8.2,
      floors: [3.6,2.6,2],
      slot: 'wall2',
      face: { bay: 2.9, w: 1.05, h: 0.62, lights: [2,2], surround: 'lintel', rows: { "0": { style: 'shop' } } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.2 }
    },
    {
      of: { rect: [-7.4,-0.1,11.2,20.4,0] },
      y: 0.02,
      h: 9.6,
      floors: [3.8,3,2.8],
      color: 'dfe0e0',
      face: { bay: 2.5, w: 1, h: 0.6, lights: [2,2], surround: 'flat', trim: 'e9e9e6', rows: { "0": { style: 'shop' } } },
      cornice: 'classical',
      corniceColor: 'e4e4e2',
      roof: { type: 'flat', parapet: 0.5, color: '80868a' }
    },
    { of: { rect: [0.2,5.4,3.6,9.2,0] }, y: 0.02, h: 6, floors: 2, slot: 'wall2', face: 'blank', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 1, x: 2.45, w: 4.7, h: 1.4, rise: 4.25, out: 0.05 },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 2.45,
      w: 4.8,
      h: 6,
      thick: 0.4,
      out: 0.12,
      shape: [[0,1],[0.82,0.27],[0.82,0.16],[1,0.13],[1,0]],
      trim: 'd8c6a2',
      holes: [{"x":-0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"},{"x":0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"}]
    },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 2.45, w: 2.6320000000000006, y: 10.95, h: 0.3, d: 0.2, color: 'd8c6a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 2.45, w: 1.41, y: 11.899999999999999, h: 0.16, d: 0.2, color: 'd8c6a2' },
    { t: 'gable', mass: 0, edge: 1, x: 7.25, w: 4.7, h: 1.4, rise: 4.25, out: 0.05 },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 7.25,
      w: 4.8,
      h: 6,
      thick: 0.4,
      out: 0.12,
      shape: [[0,1],[0.82,0.27],[0.82,0.16],[1,0.13],[1,0]],
      trim: 'd8c6a2',
      holes: [{"x":-0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"},{"x":0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"}]
    },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 7.25, w: 2.6320000000000006, y: 10.95, h: 0.3, d: 0.2, color: 'd8c6a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 7.25, w: 1.41, y: 11.899999999999999, h: 0.16, d: 0.2, color: 'd8c6a2' },
    { t: 'gable', mass: 0, edge: 3, x: 2.5, w: 4.2, h: 1.4, rise: 3.6500000000000004, out: 0.05 },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 2.5,
      w: 4.3,
      h: 5.4,
      thick: 0.4,
      out: 0.12,
      shape: [[0,1],[0.82,0.27],[0.82,0.16],[1,0.13],[1,0]],
      trim: 'd8c6a2',
      holes: [{"x":-0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"},{"x":0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"}]
    },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 2.5, w: 2.3520000000000003, y: 10.95, h: 0.3, d: 0.2, color: 'd8c6a2' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 2.5, w: 1.26, y: 11.899999999999999, h: 0.16, d: 0.2, color: 'd8c6a2' },
    { t: 'gable', mass: 0, edge: 3, x: 6.75, w: 4.2, h: 1.4, rise: 3.6500000000000004, out: 0.05 },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 6.75,
      w: 4.3,
      h: 5.4,
      thick: 0.4,
      out: 0.12,
      shape: [[0,1],[0.82,0.27],[0.82,0.16],[1,0.13],[1,0]],
      trim: 'd8c6a2',
      holes: [{"x":-0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"},{"x":0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"}]
    },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 6.75, w: 2.3520000000000003, y: 10.95, h: 0.3, d: 0.2, color: 'd8c6a2' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 6.75, w: 1.26, y: 11.899999999999999, h: 0.16, d: 0.2, color: 'd8c6a2' },
    { t: 'gable', mass: 0, edge: 3, x: 11, w: 4.2, h: 1.4, rise: 3.6500000000000004, out: 0.05 },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 11,
      w: 4.3,
      h: 5.4,
      thick: 0.4,
      out: 0.12,
      shape: [[0,1],[0.82,0.27],[0.82,0.16],[1,0.13],[1,0]],
      trim: 'd8c6a2',
      holes: [{"x":-0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"},{"x":0.45,"y":0.55,"w":0.72,"h":1.5,"head":"round"}]
    },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 11, w: 2.3520000000000003, y: 10.95, h: 0.3, d: 0.2, color: 'd8c6a2' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 11, w: 1.26, y: 11.899999999999999, h: 0.16, d: 0.2, color: 'd8c6a2' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd8c6a2',
      at: [[12.84,4.7,0.45000000000000007,0.3,2.6,0.34,0],[12.84,4.7,-1.7499999999999998,0.3,2.6,0.34,0],[12.84,4.7,-4.1000000000000005,0.3,2.6,0.34,0],[12.84,4.7,-6.45,0.3,2.6,0.34,0],[12.84,4.7,-8.6,0.3,2.6,0.34,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd8c6a2',
      at: [[11.15,4.7,-10.36,0.34,2.6,0.3,0],[8.95,4.7,-10.36,0.34,2.6,0.3,0],[6.75,4.7,-10.36,0.34,2.6,0.3,0],[4.55,4.7,-10.36,0.34,2.6,0.3,0],[2.4000000000000004,4.7,-10.36,0.34,2.6,0.3,0],[0.1999999999999993,4.7,-10.36,0.34,2.6,0.3,0],[-1.5,4.7,-10.36,0.34,2.6,0.3,0]]
    },
    {
      t: 'turned',
      at: [11.9,-9.4],
      slot: 'trim',
      color: 'd8c6a2',
      layers: [[3.5,0.4],[4.4,1.15],[4.7,1.3],[7.6,1.3],[8.2,1.55],[8.9,1.6],[9.1,1.05]]
    },
    { t: 'box', near: 1, at: [11.9,5.2,-10.64], size: [0.62,2,0.2], slot: 'glass', color: '39424a', deg: 0 },
    {
      t: 'box',
      near: 1,
      at: [12.776812408671319,5.2,-10.276812408671319],
      size: [0.62,2,0.2],
      slot: 'glass',
      color: '39424a',
      deg: 45
    },
    { t: 'box', near: 1, at: [13.14,5.2,-9.4], size: [0.62,2,0.2], slot: 'glass', color: '39424a', deg: 90 },
    {
      t: 'turned',
      at: [11.9,-9.4],
      slot: 'wall',
      color: 'a34b38',
      layers: [[9,1],[9.5,0.95],[9.55,1.05],[9.75,1.05],[9.8,0.9],[10.4,0.9]]
    },
    {
      t: 'turned',
      at: [11.9,-9.4],
      slot: 'trim',
      color: 'd8c6a2',
      layers: [[10.35,1],[10.6,1.05],[11.2,1],[11.25,0.8],[11.9,0.74],[11.95,0.82],[12.1,0.8],[12.15,0.62],[12.8,0.55],[12.85,0.64],[13,0.62],[13.05,0.45],[13.8,0.38],[13.85,0.46],[14,0.44],[14.05,0.26],[15.4,0.06]]
    },
    { t: 'turned', near: 1, at: [12.3,-4.15], slot: 'wall', color: 'a34b38', layers: [[8.6,0.36],[13,0.32]] },
    {
      t: 'turned',
      near: 1,
      at: [12.3,-4.15],
      slot: 'trim',
      color: 'd8c6a2',
      layers: [[12.95,0.46],[13.4,0.46],[13.9,0.22],[14.1,0.02]]
    },
    { t: 'turned', near: 1, at: [7.05,-9.8], slot: 'wall', color: 'a34b38', layers: [[8.6,0.36],[13,0.32]] },
    {
      t: 'turned',
      near: 1,
      at: [7.05,-9.8],
      slot: 'trim',
      color: 'd8c6a2',
      layers: [[12.95,0.46],[13.4,0.46],[13.9,0.22],[14.1,0.02]]
    },
    { t: 'turned', near: 1, at: [2.8,-9.8], slot: 'wall', color: 'a34b38', layers: [[8.6,0.36],[13,0.32]] },
    {
      t: 'turned',
      near: 1,
      at: [2.8,-9.8],
      slot: 'trim',
      color: 'd8c6a2',
      layers: [[12.95,0.46],[13.4,0.46],[13.9,0.22],[14.1,0.02]]
    },
    { t: 'box', near: 1, at: [12.75,8.62,-4.15], size: [0.75,1.7,0.75], slot: 'trim', color: 'd8c6a2', deg: 90 },
    { t: 'box', near: 1, at: [7.05,8.62,-10.25], size: [0.75,1.7,0.75], slot: 'trim', color: 'd8c6a2', deg: 0 },
    { t: 'box', near: 1, at: [2.8,8.62,-10.25], size: [0.75,1.7,0.75], slot: 'trim', color: 'd8c6a2', deg: 0 },
    { t: 'turned', near: 1, at: [12.5,0.6], slot: 'wall', color: 'a34b38', layers: [[8.5,0.42],[10,0.42],[12,0.03]] },
    { t: 'turned', near: 1, at: [-1.6,-10], slot: 'wall', color: 'a34b38', layers: [[8.5,0.42],[10,0.42],[12,0.03]] },
    { t: 'door', mass: 0, edge: 1, x: 1.35, w: 1.2, h: 2.9, head: 'segment', surround: 'none', color: '2f4157' }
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
