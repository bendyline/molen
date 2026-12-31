// Skagens Museum: Red brick museum wings under red tile roofs joined by a new dark slate-clad wing, with the bronze of two painters before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'skagens_museum',
  title: 'Skagens Museum',
  anchor: [10.59708131,57.72452364],
  heading: 0,
  description: 'Red brick museum wings under red tile roofs joined by a new dark slate-clad wing, with the bronze of two painters before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: {
    wall: '9a5a40',
    wall2: '484c52',
    trim: 'eeeae0',
    base: '6e6460',
    roof: 'b06440',
    roof2: '484c52',
    glass: '54697a',
    door: '2f4438'
  },
  mat: { wall: 'brick', wall2: 'wood_painted_shingle', roof: 'tile_ceramic', roof2: 'slate' },
  masses: [
    {
      of: {
        ring: [[-40.7,-11.5],[-24.6,7.3],[-6.1,3.3],[-6.7,0.9],[-9.9,-12.5],[-16.9,-10.4],[-33,-29.1],[-37.4,-25.4],[-34.6,-22.2],[-39.6,-17.9],[-36.9,-14.9]]
      },
      h: 7.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'ribbon', bay: 7, w: 4.6, h: 0.34, frame: 'e8eaec', rows: { "0": { style: 'curtain', bay: 3.2 } } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, color: '55595f' }
    },
    {
      of: { ring: [[13,-4],[-2,-4],[-2,24],[13,24]] },
      h: 5.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, trim: 'eeeae0', frame: 'f0ece0', surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'halfhip', pitch: 44, dir: 90, over: 0.3 },
      gableColor: '9a5a40'
    },
    {
      of: { ring: [[14.6,23],[2.2,23],[2.2,27],[14.6,27]] },
      h: 3.6,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, trim: 'eeeae0', frame: 'f0ece0', surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0 },
      gableColor: '9a5a40',
      y: 0.02
    },
    {
      of: { ring: [[19,-20],[-5,-20],[-5,-9],[19,-9]] },
      h: 5.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, trim: 'eeeae0', frame: 'f0ece0', surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'halfhip', pitch: 44, dir: 0, over: 0.3 },
      gableColor: '9a5a40',
      y: 0.03
    },
    {
      of: { ring: [[33.6,-19.6],[17,-19.6],[17,-10.6],[33.6,-10.6]] },
      h: 4.6,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, trim: 'eeeae0', frame: 'f0ece0', surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'halfhip', pitch: 44, dir: 0, over: 0.3 },
      gableColor: '9a5a40',
      y: 0.04
    },
    {
      of: { ring: [[41.4,-21],[32.8,-21],[32.8,-11.4],[41.4,-11.4]] },
      h: 5,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, trim: 'eeeae0', frame: 'f0ece0', surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'halfhip', pitch: 44, dir: 90, over: 0.3 },
      gableColor: '9a5a40',
      y: 0.05
    }
  ],
  parts: [
    { t: 'gable', mass: 1, edge: 3, u: 0.3, w: 6, h: 1, rise: 3, out: 0.6, window: { w: 1.2, h: 1, head: 'flat' } },
    { t: 'gable', mass: 1, edge: 3, u: 0.72, w: 5, h: 0.8, rise: 2.6, out: 0.4, window: { w: 1, h: 0.9, head: 'flat' } },
    { t: 'dormers', mass: 3, edge: 2, n: 3, w: 1.5, h: 1.2, roof: 'hip' },
    { t: 'chimneys', at: [[5.5,4,11.6,0.9,0.9],[5.5,16,11.6,0.9,0.9],[4,-14.5,11.8,1.1,0.8]] },
    { t: 'boxes', slot: 'base', color: '8a8884', at: [[-17,0,11,1.6,1,1.4]] },
    { t: 'statue', at: [-17.4,11], y: 1, h: 2.3, pedestal: [1,0], color: '3c4a3c' },
    { t: 'statue', at: [-16.6,11.1], y: 1, h: 2.2, pedestal: [1,0], color: '3c4a3c' }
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
