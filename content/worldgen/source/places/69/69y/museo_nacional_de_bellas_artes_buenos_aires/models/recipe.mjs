// Museo Nacional de Bellas Artes (Buenos Aires): Argentina's national fine arts museum in the old Recoleta pumping house: a long low terracotta-red classical front with a portico of full-height columns, a lettered architrave and hanging white banners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_nacional_de_bellas_artes_buenos_aires',
  title: 'Museo Nacional de Bellas Artes (Buenos Aires)',
  anchor: [-58.39290512,-34.58394954],
  heading: 21.038,
  description: 'Argentina\'s national fine arts museum in the old Recoleta pumping house: a long low terracotta-red classical front with a portico of full-height columns, a lettered architrave and hanging white banners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a25c40', trim: 'b8704f', roof: '7c665a', base: '855040', glass: '2a2e30', door: '33241e' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-39.8,13.5],[39.7,13.5],[39.7,-16.8],[-39.8,-16.8]] },
      h: 9.6,
      floors: [5,4.6],
      face: { bay: 4, w: 1.5, h: 0.6, surround: 'hood', trim: 'b8704f', rows: { "1": { h: 0.5 } } },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { ring: [[-10.4,14.2],[6.5,14.2],[6.5,13],[-10.4,13]] },
      y: 0.02,
      h: 11.2,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'portico', mass: 1, edge: 0, w: 17, depth: 3.2, y: 0.9, h: 9.4, n: 6, r: 0.6, order: 'doric', ped: 0 },
    { t: 'steps', mass: 1, edge: 0, n: 5, w: 17, h: 0.9, out: 4.6 },
    { t: 'door', mass: 1, edge: 0, w: 3, h: 4.6, y: 0.9 },
    { t: 'box', at: [-1.95,10.55,17.5], size: [11,0.4,0.08], color: 'd9b9a0', near: 1 },
    { t: 'box', at: [-7,3.4,17.55], size: [2.3,5.2,0.1], color: 'e8e8e4', near: 1 },
    { t: 'box', at: [-2,3.4,17.55], size: [2.3,5.2,0.1], color: 'e8e8e4', near: 1 },
    { t: 'box', at: [3,3.4,17.55], size: [2.3,5.2,0.1], color: 'e8e8e4', near: 1 }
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
