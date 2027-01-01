// National Motorcycle Museum (UK): The National Motorcycle Museum near Solihull: low red brick halls under deep brown tile roofs round a court, with a tall steep pyramid roof over the glazed entrance and its long name band.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_motorcycle_museum_uk',
  title: 'National Motorcycle Museum (UK)',
  anchor: [-1.70643211,52.44441766],
  heading: -6.419,
  description: 'The National Motorcycle Museum near Solihull: low red brick halls under deep brown tile roofs round a court, with a tall steep pyramid roof over the glazed entrance and its long name band.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'a05a44', trim: 'e8e4da', roof: '7a4f42', base: '8a5040', glass: '26323c', door: '2a2e33', wall2: '3a342f' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'tile_flat' },
  masses: [
    {
      of: { ring: [[-12,50],[68.6,50],[68.6,3],[-12,3]] },
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 9.7 }
    },
    {
      of: { ring: [[-45.2,25.9],[-12,25.9],[-12,2.4],[-45.2,2.4]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[-69.2,2.3],[-38,2.3],[-38,-34],[-69.2,-34]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[-38,-24.6],[-30.5,-24.6],[-30.5,-34],[-38,-34]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[-30.5,-18],[-4,-18],[-4,-38.9],[-30.5,-38.9]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[-4,-22.4],[21.8,-22.4],[21.8,-44.3],[-4,-44.3]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[21.8,-28],[43.1,-28],[43.1,-50],[21.8,-50]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[27,3],[47.8,3],[47.8,-28],[27,-28]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[47,-2.1],[61.7,-2.1],[61.7,-12],[47,-12]] },
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 2.2, h: 0.45 },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 31, over: 0.9, top: 8 }
    },
    {
      of: { ring: [[-71,-5],[-48,-5],[-48,-27],[-71,-27]] },
      h: 8.4,
      floors: [4,4.4],
      face: { style: 'curtain', bay: 2 },
      faces: { "0": { style: 'modern', bay: 4, w: 1.6 }, "1": 'blank', "2": { style: 'modern', bay: 4, w: 1.6 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 14.5, over: 1.8 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 9, edge: 3, depth: 3, y: 3.6, w: 22, color: '3a302c' },
    { t: 'boxes', slot: 'trim', color: '3a302c', at: [[-74.05,3.55,-16,0.25,1.4,23,0]] },
    { t: 'turned', at: [-76,4], layers: [[0,0.5],[1,2],[4,1.6],[7,0.1]], color: '2f4a2c' },
    {
      t: 'sign',
      at: [-74.24,-16],
      deg: 90,
      y: 3.9,
      h: 0.9,
      text: 'THE NATIONAL MOTORCYCLE MUSEUM',
      color: 'f0ece0',
      w: 22.4,
      weight: 0.17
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
