// Panagia Chrysopigi: The church of Panagia Chrysopigi on a rock spur of Sifnos: a whitewashed barrel-vaulted chapel with a tiered white belfry over its blue door, and a low white house with blue shutters beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panagia_chrysopigi',
  title: 'Panagia Chrysopigi',
  anchor: [24.74640013,36.93637991],
  heading: 116.56505118,
  description: 'The church of Panagia Chrysopigi on a rock spur of Sifnos: a whitewashed barrel-vaulted chapel with a tiered white belfry over its blue door, and a low white house with blue shutters beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  tone: { wall: 'f1efe9', trim: 'f7f5f0', roof: 'e6e4de', base: 'd9d6cc', glass: '31507a', door: '2f5fa8' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-2.4,0.4,6.2,12.4,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 0.8, h: 0.4, glass: '2f5fa8', frame: '2f5fa8', surround: 'none' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', rise: 2.2, dir: 90 }
    },
    {
      of: { rect: [3,1.6,4.6,8,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 0.8, h: 0.4, glass: '2f5fa8', frame: '2f5fa8', surround: 'none' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.35 }
    },
    { of: { apse: [-2.4,-5.8,1.8,180,10,0.4] }, h: 3.2, floors: 1, face: 'blank', roof: { type: 'dome', rise: 1 } },
    {
      of: { rect: [14,-4.6,6.6,4.6,4] },
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 0.8, h: 0.4, glass: '2f5fa8', frame: '2f5fa8', surround: 'none', head: 'flat' },
      base: false,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 4.6,
      h: 2.4,
      y: 3.9,
      shape: 'arch',
      thick: 0.6,
      out: 0.08,
      color: 'f1efe9',
      trim: 'f7f5f0'
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      y: 6,
      w: 3.4,
      h: 3,
      shape: 'raised',
      thick: 0.6,
      out: 0.1,
      color: 'f1efe9',
      holes: [{"x":-0.82,"y":0.5,"w":0.9,"h":1.8,"head":"round"},{"x":0.82,"y":0.5,"w":0.9,"h":1.8,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      y: 8.95,
      w: 2.2,
      h: 2.2,
      shape: 'triangle',
      thick: 0.55,
      out: 0.08,
      color: 'f1efe9',
      holes: [{"x":0,"y":0.25,"w":0.7,"h":1.2,"head":"round"}]
    },
    { t: 'finial', at: [-2.4,11.05,6.35], h: 1.1, kind: 'cross' },
    { t: 'door', mass: 0, edge: 0, w: 1.1, h: 2.4, head: 'round', surround: 'arch', color: '2f5fa8' },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 2, h: 0.1, out: 2.6 },
    {
      t: 'dome',
      at: [3,-0.2],
      y: 3.6,
      r: 1.6,
      drum: 0.5,
      rise: 1.4,
      wins: 4,
      dome: 'f1efe9',
      color: 'f1efe9',
      finial: 'cross',
      finialH: 0.8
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
