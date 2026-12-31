// Dutch Reformed Church, Franschhoek: The Dutch Reformed church in Franschhoek: a white cross-shaped church with a brown roof, curved and stepped Cape gables on its arms and tall pointed windows and doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dutch_reformed_church_franschhoek',
  title: 'Dutch Reformed Church, Franschhoek',
  anchor: [19.1192282,-33.9094478],
  heading: 67,
  description: 'The Dutch Reformed church in Franschhoek: a white cross-shaped church with a brown roof, curved and stepped Cape gables on its arms and tall pointed windows and doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f2efe6', trim: 'ffffff', roof: '5e4a3c', base: 'd9d5ca', glass: '333a42', door: '6a3f26' },
  mat: { wall: 'plaster_lime', roof: 'shingle_asphalt', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.4,0,12.8,32.2,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.6, h: 0.72, sillAt: 0.16, surround: 'hood', frame: 'ffffff' },
      base: { h: 0.6, out: 0.1, color: 'd9d5ca' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.15, gableColor: 'f2efe6' },
      y: 0.02
    },
    {
      of: { rect: [0.3,2.2,28.2,12.3,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.6, h: 0.72, sillAt: 0.16, surround: 'hood', frame: 'ffffff' },
      base: { h: 0.6, out: 0.1, color: 'd9d5ca' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.15, gableColor: 'f2efe6' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.1,1],[0.1,0.86],[0.2,0.86],[0.2,0.72],[0.34,0.68],[0.36,0.54],[0.5,0.5],[0.54,0.34],[0.7,0.3],[0.72,0.16],[0.9,0.12],[1,0]],
      w: 13.3,
      h: 6.9625858835061765,
      thick: 0.55,
      out: 0.12,
      color: 'f2efe6',
      finial: 'ball',
      holes: [{"x":0,"y":1.6,"w":1.1,"h":1.7,"head":"pointed"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[0.1,1],[0.1,0.86],[0.2,0.86],[0.2,0.72],[0.34,0.68],[0.36,0.54],[0.5,0.5],[0.54,0.34],[0.7,0.3],[0.72,0.16],[0.9,0.12],[1,0]],
      w: 13.3,
      h: 6.9625858835061765,
      thick: 0.55,
      out: 0.12,
      color: 'f2efe6',
      finial: 'ball',
      holes: [{"x":0,"y":1.6,"w":1.1,"h":1.7,"head":"pointed"}]
    },
    {
      t: 'front',
      mass: 1,
      edge: 1,
      shape: [[0,1],[0.1,1],[0.1,0.86],[0.2,0.86],[0.2,0.72],[0.34,0.68],[0.36,0.54],[0.5,0.5],[0.54,0.34],[0.7,0.3],[0.72,0.16],[0.9,0.12],[1,0]],
      w: 12.8,
      h: 6.7374848724317165,
      thick: 0.55,
      out: 0.12,
      color: 'f2efe6',
      finial: 'ball',
      holes: [{"x":0,"y":1.6,"w":1.1,"h":1.7,"head":"pointed"}]
    },
    {
      t: 'front',
      mass: 1,
      edge: 3,
      shape: [[0,1],[0.1,1],[0.1,0.86],[0.2,0.86],[0.2,0.72],[0.34,0.68],[0.36,0.54],[0.5,0.5],[0.54,0.34],[0.7,0.3],[0.72,0.16],[0.9,0.12],[1,0]],
      w: 12.8,
      h: 6.7374848724317165,
      thick: 0.55,
      out: 0.12,
      color: 'f2efe6',
      finial: 'ball',
      holes: [{"x":0,"y":1.6,"w":1.1,"h":1.7,"head":"pointed"}]
    },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.8, head: 'pointed', hood: true, surround: 'arch' },
    { t: 'door', mass: 1, edge: 3, w: 1.8, h: 3.4, head: 'pointed', surround: 'arch' }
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
