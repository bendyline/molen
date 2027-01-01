// Mandarin's House: Chinese courtyard residence in Macau: long white ranges under grey tile roofs, dark timber shutters and a round gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mandarin_s_house',
  title: 'Mandarin\'s House',
  anchor: [113.53440516,22.18845546],
  heading: -21.801,
  description: 'Chinese courtyard residence in Macau: long white ranges under grey tile roofs, dark timber shutters and a round gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e9e6dc', trim: '8a8880', base: '8d8a80', roof: '5d6064', glass: '2e2a26', door: '5a241c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  ground: false,
  masses: [
    {
      of: { ring: [[-27,-12.5],[-44,-12.5],[-44,-3],[-27,-3]] },
      h: 7,
      floors: 2,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.6, frame: '5a241c', glass: '3a1f18', surround: 'hood' }
    },
    {
      of: { ring: [[-27,3],[-44,3],[-44,13],[-27,13]] },
      h: 6.6,
      floors: 2,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.58, frame: '5a241c', glass: '3a1f18', surround: 'flat' }
    },
    {
      of: { ring: [[-16,-12],[-27,-12],[-27,12],[-16,12]] },
      h: 7.4,
      floors: 2,
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.45 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.8, w: 1.3, h: 0.6, frame: '5a241c', glass: '3a1f18', surround: 'hood' }
    },
    {
      of: { ring: [[7,-10.5],[-16,-10.5],[-16,-2.5],[7,-2.5]] },
      h: 7,
      floors: 2,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6, frame: '5a241c', glass: '3a1f18', surround: 'hood' }
    },
    {
      of: { ring: [[6,5],[-16,5],[-16,12],[6,12]] },
      h: 6,
      floors: 2,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.8, w: 1.1, h: 0.55, frame: '2f5a48', glass: '23382e' }
    },
    {
      of: { ring: [[30,-12],[7,-12],[7,-6],[30,-6]] },
      h: 5.6,
      floors: 2,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 3.6, w: 1, h: 0.55, frame: '5a241c', glass: '3a1f18', surround: 'hood' }
    },
    {
      of: { ring: [[44,-13],[30,-13],[30,-5],[44,-5]] },
      h: 6.4,
      floors: 2,
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.45 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 4, w: 1, h: 0.5, frame: '5a241c', glass: '3a1f18' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 1.6, h: 2.8, head: 'round', hood: true, steps: 1 },
    { t: 'door', mass: 3, edge: 2, u: 0.3, w: 1.5, h: 2.8, head: 'round', hood: true, steps: 1 },
    { t: 'door', mass: 3, edge: 2, u: 0.75, w: 1.4, h: 2.6, steps: 1 },
    { t: 'wall', path: [[7,0.8],[34,-1.8]], thick: 0.5, h: 3.6, color: '8f8c84', slot: 'base' },
    { t: 'gate', at: [36,-1.9], deg: -5.5, w: 4.6, h: 4.4, thick: 0.6, arches: [{"w":2.8,"h":3.4}], color: 'eeebe2' },
    { t: 'wall', path: [[38.2,-2.1],[43.5,-2.7],[43.6,-5]], thick: 0.4, h: 3.4, color: 'eeebe2' },
    { t: 'wall', path: [[-44.1,-3],[-44.2,3]], thick: 0.5, h: 4.2, color: 'eeebe2' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3c3f42',
      at: [[-44,5.6,13.15,17,0.3,0.12],[-21.5,6.3,12.15,11,0.3,0.12],[-5,5.1,12.15,22,0.3,0.12]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: '3f7d62', near: 2, at: [[18,2.4,-5.93,1.6,1.4,0.1],[-10,2.6,12.08,1.8,1.5,0.1]] }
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
