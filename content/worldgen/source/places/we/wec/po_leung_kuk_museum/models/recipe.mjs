// Po Leung Kuk Museum: Po Leung Kuk's old main building in Causeway Bay: cream white wings of three storeys in a comb, with a central entrance porch with its name on the flat canopy, an arched door and a raised gable topped by a small white dome and flagpole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'po_leung_kuk_museum',
  title: 'Po Leung Kuk Museum',
  anchor: [114.1848374,22.27651691],
  heading: 45,
  description: 'Po Leung Kuk\'s old main building in Causeway Bay: cream white wings of three storeys in a comb, with a central entrance porch with its name on the flat canopy, an arched door and a raised gable topped by a small white dome and flagpole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e4ddc6', trim: 'f1ede0', roof: 'b4b0a2', base: 'a8a494', glass: '3a4440', door: '3a2c22' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.1999999999999993,-8.75,82.4,10.5,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' }
    },
    {
      of: { rect: [-12.9,-16.15,11.8,4.499999999999998,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' },
      y: 0.02
    },
    {
      of: { rect: [-32.2,4.3500000000000005,6.800000000000001,15.9,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' },
      y: 0.02
    },
    {
      of: { rect: [-13.5,5.65,11.399999999999999,18.5,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' },
      y: 0.02
    },
    {
      of: { rect: [21.799999999999997,5.15,10.8,17.5,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' },
      y: 0.02
    },
    {
      of: { rect: [36.9,3.5,9,14.2,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' },
      y: 0.02
    },
    {
      of: { rect: [5.3,7.500000000000001,8.6,22.200000000000003,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' },
      faces: { "0": 'blank' },
      y: 0.02
    },
    {
      of: { rect: [5.300000000000001,16.4,6.000000000000001,4.800000000000001,0] },
      h: 13.6,
      floors: 4,
      face: { style: 'georgian', bay: 3.2, w: 1.4, h: 0.56, surround: 'lintel', lights: [2,3], trim: 'f1ede0', frame: '5a5f52' },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'f1ede0',
      roof: { type: 'flat', parapet: 1, coping: 'f1ede0' },
      faces: { "0": { style: 'arched', n: 1, w: 1.2, h: 0.5, rows: { "0": 'blank', "1": 'blank', "2": 'blank' } } },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 7, edge: 0, shape: [[0,1],[0.45,0.95],[0.55,0.5],[1,0.35]], h: 2.2, w: 6, thick: 0.5 },
    {
      t: 'dome',
      at: [5.3,16.4],
      y: 13.6,
      r: 1.9,
      drum: 1,
      rise: 1.9,
      n: 8,
      wins: 0,
      dome: 'f3f1ea',
      roofSlot: 'wall',
      finial: false
    },
    { t: 'flag', at: [5.3,16.4], y: 17.4, h: 4.5 },
    { t: 'box', at: [5.3,4.2,20.4], size: [11,0.9,4], slot: 'trim' },
    { t: 'box', at: [0.6,0,22], size: [0.6,4.2,0.6], slot: 'wall' },
    { t: 'box', at: [3,0,22], size: [0.6,4.2,0.6], slot: 'wall' },
    { t: 'box', at: [7.6,0,22], size: [0.6,4.2,0.6], slot: 'wall' },
    { t: 'box', at: [10,0,22], size: [0.6,4.2,0.6], slot: 'wall' },
    { t: 'box', near: 2, at: [2.9,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [3.5,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [4.1,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [4.699999999999999,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [5.3,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [5.9,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [6.5,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [7.1,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'box', near: 2, at: [7.699999999999999,4.4,22.45], size: [0.36,0.5,0.08], slot: 'trim', color: '5a3a30' },
    { t: 'door', mass: 6, edge: 0, w: 1.6, h: 3.6, head: 'round' },
    { t: 'box', near: 1, at: [4.3,9.3,18.95], size: [0.6,0.8,0.08], slot: 'trim', color: 'a8382c' },
    { t: 'box', near: 1, at: [5.3,9.3,18.95], size: [0.6,0.8,0.08], slot: 'trim', color: 'a8382c' },
    { t: 'box', near: 1, at: [6.3,9.3,18.95], size: [0.6,0.8,0.08], slot: 'trim', color: 'a8382c' },
    { t: 'steps', mass: 7, edge: 2, n: 4, w: 8, h: 0.6, out: 1.4 }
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
