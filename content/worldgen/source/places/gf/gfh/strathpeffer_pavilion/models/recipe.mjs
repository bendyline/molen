// Strathpeffer Pavilion: The Victorian spa pavilion of Strathpeffer: a white timber hall with a slate roof and glazed ridge lantern, a great half-round window in the gable, a green-posted verandah and an octagonal bandstand beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'strathpeffer_pavilion',
  title: 'Strathpeffer Pavilion',
  anchor: [-4.5374984,57.5874038],
  heading: 143.13,
  description: 'The Victorian spa pavilion of Strathpeffer: a white timber hall with a slate roof and glazed ridge lantern, a great half-round window in the gable, a green-posted verandah and an octagonal bandstand beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'edebe2', trim: '2f5a46', base: '9a9284', roof: '626a72', glass: '34424a', door: '2f5a46' },
  mat: { wall: 'wood_painted_lap', roof: 'slate', base: 'stone_drywall', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[12.3,-22.7],[-6,-22.7],[-6,25.3],[12.3,25.3]] },
      h: 6.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 2, h: 0.62, sillAt: 0.1, frame: '2f5a46', trim: '2f5a46' },
      faces: { "2": 'blank' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'eaves',
      corniceColor: '2f5a46',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.8, verge: 'board', gableColor: 'edebe2' }
    },
    {
      of: { ring: [[-6,-24.9],[-12.3,-24.9],[-12.3,-6],[-6,-6]] },
      h: 3.4,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-6,-6],[-9.3,-6],[-9.3,13.5],[-6,13.5]] },
      h: 3.2,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.3 },
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { ring: [[5.4,-15],[0.9,-15],[0.9,11],[5.4,11]] },
      y: 10.2,
      h: 3,
      floors: 1,
      face: { style: 'ribbon', h: 0.62, sillAt: 0.22, frame: '2f5a46' },
      cornice: 'simple',
      corniceColor: '2f5a46',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.5 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 4.9, w: 8.4, h: 4.4, head: 'round' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'edebe2',
      at: [[0.3500000000000001,4.9,25.42,0.14,3.6,0.08],[1.75,4.9,25.42,0.14,3.6,0.08],[3.15,4.9,25.42,0.14,3.6,0.08],[4.55,4.9,25.42,0.14,3.6,0.08],[5.949999999999999,4.9,25.42,0.14,3.6,0.08]]
    },
    { t: 'veranda', mass: 0, edges: [2,3], depth: 2.8, h: 3.4, bay: 3.2, r: 0.11, order: 'square', rise: 1, floors: 1 },
    { t: 'boxes', slot: 'trim', color: '6a3a2a', at: [[3.15,3.55,28.5,7,0.75,0.12]] },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 2.8, head: 'flat' },
    { t: 'finial', at: [3.15,-22.4], y: 12.5, h: 1.5, kind: 'spire', color: '2f5a46' },
    { t: 'finial', at: [3.15,25], y: 12.5, h: 1.5, kind: 'spire', color: '2f5a46' },
    { t: 'turned', at: [22,17], n: 8, deg: 22.5, color: 'edebe2', layers: [[0,3.5],[1.2,3.5]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f5a46',
      at: [[25.14,0,18.3,0.2,3.3,0.2],[23.3,0,20.14,0.2,3.3,0.2],[20.7,0,20.14,0.2,3.3,0.2],[18.86,0,18.3,0.2,3.3,0.2],[18.86,0,15.7,0.2,3.3,0.2],[20.7,0,13.86,0.2,3.3,0.2],[23.3,0,13.86,0.2,3.3,0.2],[25.14,0,15.7,0.2,3.3,0.2]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'edebe2',
      at: [[25.14,3.05,18.3,0.3,0.3,0.3],[23.3,3.05,20.14,0.3,0.3,0.3],[20.7,3.05,20.14,0.3,0.3,0.3],[18.86,3.05,18.3,0.3,0.3,0.3],[18.86,3.05,15.7,0.3,0.3,0.3],[20.7,3.05,13.86,0.3,0.3,0.3],[23.3,3.05,13.86,0.3,0.3,0.3],[25.14,3.05,15.7,0.3,0.3,0.3]]
    },
    {
      t: 'turned',
      at: [22,17],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '4c535a',
      layers: [[3.3,4.2],[3.7,4.1],[5.2,1.4],[6,0.15]]
    },
    { t: 'turned', at: [22,17], n: 8, deg: 22.5, color: 'edebe2', layers: [[3,3.75],[3.34,3.8]] },
    { t: 'finial', at: [22,17], y: 5.9, h: 1, color: '2f5a46' },
    { t: 'sign', at: [3.15,28.62], deg: 0, y: 3.69, h: 0.48, text: 'SPA PAVILION', color: 'f0dc9c', w: 6.4 }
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
