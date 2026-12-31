// Gurdwara Darbar Sahib Kartarpur: Gurdwara Darbar Sahib at Kartarpur: a white square shrine with two tiers of arches in green, octagonal corner towers ending in domed kiosks, and a great white onion dome with a gold finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gurdwara_darbar_sahib_kartarpur',
  title: 'Gurdwara Darbar Sahib Kartarpur',
  anchor: [75.01656914,32.08716827],
  heading: -12.52880771,
  description: 'Gurdwara Darbar Sahib at Kartarpur: a white square shrine with two tiers of arches in green, octagonal corner towers ending in domed kiosks, and a great white onion dome with a gold finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[8.84,9.06],[8.93,-8.79],[-8.94,-8.88],[-9.51,8.88]]}], parts: [] };

const design = {
  tone: { wall: 'f4f1ea', trim: 'fbf9f2', roof: 'd8d4ca', base: 'd5d0c4', glass: '2f5c48', door: '2f6b52', gold: 'd8a63a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [4.4,3.6,3],
      face: {
        style: 'arched',
        bay: 2.5,
        w: 1.3,
        h: 0.68,
        surround: 'arch',
        trim: 'f4f1ea',
        frame: '2f6b52',
        rows: { "2": { h: 0.55, w: 1 } }
      },
      base: { h: 0.8, out: 0.3 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0,0,10,10,0] },
      y: 11,
      h: 3.2,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.68, surround: 'arch', trim: 'f4f1ea', frame: '2f6b52' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { circle: [-8.9,-8.8,1.7,8,22.5] },
      h: 14,
      floors: [4.4,3.6,3,3],
      face: { style: 'arched', bay: 1.2, w: 0.6, h: 0.68, surround: 'none', trim: 'f4f1ea', frame: '2f6b52' },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [8.8,-8.8,1.7,8,22.5] },
      h: 14,
      floors: [4.4,3.6,3,3],
      face: { style: 'arched', bay: 1.2, w: 0.6, h: 0.68, surround: 'none', trim: 'f4f1ea', frame: '2f6b52' },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [-9.2,8.9,1.7,8,22.5] },
      h: 14,
      floors: [4.4,3.6,3,3],
      face: { style: 'arched', bay: 1.2, w: 0.6, h: 0.68, surround: 'none', trim: 'f4f1ea', frame: '2f6b52' },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { circle: [8.8,9,1.7,8,22.5] },
      h: 14,
      floors: [4.4,3.6,3,3],
      face: { style: 'arched', bay: 1.2, w: 0.6, h: 0.68, surround: 'none', trim: 'f4f1ea', frame: '2f6b52' },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,0],
      y: 14.2,
      r: 4.4,
      drum: 2,
      rise: 5.8,
      shape: 'onion',
      n: 'round',
      wins: 12,
      ribs: 20,
      ribColor: 'e6e2d8',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 3
    },
    {
      t: 'dome',
      at: [-8.9,-8.8],
      y: 14,
      r: 1.5,
      drum: 2,
      columns: 8,
      rise: 2.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      at: [8.8,-8.8],
      y: 14,
      r: 1.5,
      drum: 2,
      columns: 8,
      rise: 2.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      at: [-9.2,8.9],
      y: 14,
      r: 1.5,
      drum: 2,
      columns: 8,
      rise: 2.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      at: [8.8,9],
      y: 14,
      r: 1.5,
      drum: 2,
      columns: 8,
      rise: 2.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.2
    },
    {
      t: 'dome',
      at: [-4.4,-4.4],
      y: 14.2,
      r: 0.8,
      drum: 1,
      columns: 6,
      rise: 1.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      wins: 0,
      finial: 'spire',
      finialH: 0.7
    },
    {
      t: 'dome',
      at: [4.4,-4.4],
      y: 14.2,
      r: 0.8,
      drum: 1,
      columns: 6,
      rise: 1.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      wins: 0,
      finial: 'spire',
      finialH: 0.7
    },
    {
      t: 'dome',
      at: [-4.4,4.4],
      y: 14.2,
      r: 0.8,
      drum: 1,
      columns: 6,
      rise: 1.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      wins: 0,
      finial: 'spire',
      finialH: 0.7
    },
    {
      t: 'dome',
      at: [4.4,4.4],
      y: 14.2,
      r: 0.8,
      drum: 1,
      columns: 6,
      rise: 1.2,
      shape: 'onion',
      dome: 'f4f1ea',
      roofSlot: 'wall',
      wins: 0,
      finial: 'spire',
      finialH: 0.7
    },
    { t: 'canopy', mass: 0, edges: [3,0], w: 7, depth: 0.9, y: 4.2, thick: 0.2, color: 'e8e4d8' }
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
