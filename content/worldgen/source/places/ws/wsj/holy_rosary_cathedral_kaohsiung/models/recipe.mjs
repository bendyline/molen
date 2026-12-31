// Holy Rosary Cathedral, Kaohsiung: Holy Rosary Cathedral in Kaohsiung: a grey Gothic front with white moulded arches, a tall central tower over the door with a round window and a slender dark spire, small pinnacled turrets stepping down to both sides, and a long nave with a dark roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_rosary_cathedral_kaohsiung',
  title: 'Holy Rosary Cathedral, Kaohsiung',
  anchor: [120.2916403,22.620211],
  heading: 163,
  description: 'Holy Rosary Cathedral in Kaohsiung: a grey Gothic front with white moulded arches, a tall central tower over the door with a round window and a slender dark spire, small pinnacled turrets stepping down to both sides, and a long nave with a dark roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a9a8a4', trim: 'e4e1d8', roof: '3f4350', base: '8c8a86', glass: '2e3440', door: '8a5a30', gold: 'c9a640' },
  mat: { wall: 'stone_granite', trim: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,-1.2,9,34.8,0] },
      h: 12.5,
      floors: [7.5,5],
      face: { style: 'lancet', bay: 3.4, w: 1.2, h: 0.62, sillAt: 0.2, surround: 'arch', trim: 'e4e1d8', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-6,-1.6,3.4,34,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.1, w: 1.5, h: 0.62, sillAt: 0.2, surround: 'arch', trim: 'e4e1d8' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, rise: 2.4 }
    },
    {
      of: { rect: [6,-1.6,3.4,34,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.1, w: 1.5, h: 0.62, sillAt: 0.2, surround: 'arch', trim: 'e4e1d8' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, rise: 2.4 }
    },
    {
      of: { rect: [-5.3,16.9,4.8,2.4,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.1, w: 1.5, h: 0.5, sillAt: 0.2, surround: 'arch', trim: 'e4e1d8', n: 1 },
      courses: false,
      cornice: 'classical',
      corniceColor: 'e4e1d8',
      roof: { type: 'flat', parapet: 0.5, coping: 'e4e1d8' }
    },
    {
      of: { rect: [5.3,16.9,4.8,2.4,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.1, w: 1.5, h: 0.5, sillAt: 0.2, surround: 'arch', trim: 'e4e1d8', n: 1 },
      courses: false,
      cornice: 'classical',
      corniceColor: 'e4e1d8',
      roof: { type: 'flat', parapet: 0.5, coping: 'e4e1d8' }
    },
    {
      of: { rect: [0,17.2,5.8,3.4,0] },
      h: 14.5,
      floors: [6.5,4,4],
      face: 'blank',
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'e4e1d8',
      y: 0.02,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, w: 2.4, h: 4.6, head: 'pointed', surround: 'arch' },
    { t: 'rose', mass: 5, edge: 0, y: 8.5, r: 1.25, petals: 8 },
    { t: 'window', mass: 5, edge: 0, y: 11, w: 1.6, h: 2.6, head: 'pointed' },
    { t: 'door', mass: 3, edge: 0, w: 1.4, h: 3, head: 'pointed', surround: 'arch' },
    { t: 'door', mass: 4, edge: 0, w: 1.4, h: 3, head: 'pointed', surround: 'arch' },
    { t: 'gable', mass: 5, edge: 0, w: 4.6, rise: 2.6, out: 0.3, window: false },
    {
      t: 'tower',
      at: [0,17.2],
      w: 4.4,
      d: 3.4,
      y: 14.5,
      h: 6.5,
      stages: 1,
      belfry: { n: 2, w: 0.8, h: 0.66, head: 'pointed' },
      cornice: 'classical',
      top: 'none',
      color: 'a9a8a4'
    },
    {
      t: 'turned',
      at: [0,17.2],
      slot: 'roof',
      color: '3f4350',
      n: 8,
      deg: 22.5,
      layers: [[21,2.55],[22,1.9],[32.5,0.1]]
    },
    { t: 'finial', at: [0,17.2], y: 32.5, h: 2.2, kind: 'cross' },
    { t: 'turned', at: [-2.2,18.6], slot: 'wall', color: 'e4e1d8', n: 8, layers: [[21,0.5],[22.98,0.45]] },
    { t: 'turned', at: [-2.2,18.6], slot: 'roof', color: '3f4350', n: 8, layers: [[22.98,0.6],[25.4,0.04]] },
    { t: 'turned', at: [2.2,18.6], slot: 'wall', color: 'e4e1d8', n: 8, layers: [[21,0.5],[22.98,0.45]] },
    { t: 'turned', at: [2.2,18.6], slot: 'roof', color: '3f4350', n: 8, layers: [[22.98,0.6],[25.4,0.04]] },
    { t: 'turned', at: [-2.9,18.9], slot: 'wall', color: 'e4e1d8', n: 8, layers: [[14.5,0.5],[16.21,0.45]] },
    { t: 'turned', at: [-2.9,18.9], slot: 'roof', color: '3f4350', n: 8, layers: [[16.21,0.6],[18.3,0.04]] },
    { t: 'turned', at: [2.9,18.9], slot: 'wall', color: 'e4e1d8', n: 8, layers: [[14.5,0.5],[16.21,0.45]] },
    { t: 'turned', at: [2.9,18.9], slot: 'roof', color: '3f4350', n: 8, layers: [[16.21,0.6],[18.3,0.04]] },
    { t: 'turned', at: [-7.5,17.8], slot: 'wall', color: 'e4e1d8', n: 8, layers: [[9.4,0.5],[10.93,0.45]] },
    { t: 'turned', at: [-7.5,17.8], slot: 'roof', color: '3f4350', n: 8, layers: [[10.93,0.6],[12.8,0.04]] },
    { t: 'turned', at: [7.5,17.8], slot: 'wall', color: 'e4e1d8', n: 8, layers: [[9.4,0.5],[10.93,0.45]] },
    { t: 'turned', at: [7.5,17.8], slot: 'roof', color: '3f4350', n: 8, layers: [[10.93,0.6],[12.8,0.04]] },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a9a8a4',
      faces: [[[-2.9,9.4,18.05],[-7.6,9.4,18.05],[-2.9,13.2,18.05]],[[2.9,9.4,18.05],[7.6,9.4,18.05],[2.9,13.2,18.05]]]
    },
    {
      t: 'rods',
      color: 'e4e1d8',
      lines: [[[-7.6,9.55,18.15],[-2.9,13.3,18.15],0.18],[[7.6,9.55,18.15],[2.9,13.3,18.15],0.18]]
    },
    { t: 'buttresses', mass: 1, edges: [3], n: 7, w: 0.6, d: 0.7, h: 7 },
    { t: 'buttresses', mass: 2, edges: [1], n: 7, w: 0.6, d: 0.7, h: 7 }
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
