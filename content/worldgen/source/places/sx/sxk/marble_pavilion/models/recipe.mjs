// Marble Pavilion: The Marble Pavilion in the Beylerbeyi palace garden: a single tall storey of white marble with pilasters, tall windows, a deep cornice and an openwork roof parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marble_pavilion',
  title: 'Marble Pavilion',
  anchor: [29.0402024,41.0408325],
  heading: 47,
  description: 'The Marble Pavilion in the Beylerbeyi palace garden: a single tall storey of white marble with pilasters, tall windows, a deep cornice and an openwork roof parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e6ded0', trim: 'f4efe4', base: 'b9b0a0', roof: 'b0aa9e', glass: '3a444a', door: '5a4634' },
  mat: { wall: 'stone_marble', roof: 'membrane', trim: 'stone_marble' },
  masses: [
    {
      of: { ring: [[8,-5.5],[-8,-5.5],[-8,5],[8,5]] },
      h: 7.2,
      floors: 1,
      face: {
        style: 'classical',
        bay: 2.7,
        w: 1.2,
        h: 0.55,
        sillAt: 0.16,
        head: 'flat',
        surround: 'hood',
        trim: 'f4efe4',
        glass: '3a444a'
      },
      base: { h: 0.8, out: 0.2 },
      pilasters: { bay: 2.7, w: 0.45, d: 0.18 },
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[4.2,4.6],[-4.2,4.6],[-4.2,6.4],[4.2,6.4]] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'classical',
        bay: 2.7,
        w: 1.2,
        h: 0.55,
        sillAt: 0.16,
        head: 'flat',
        surround: 'hood',
        trim: 'f4efe4',
        glass: '3a444a'
      },
      base: { h: 0.8, out: 0.2 },
      pilasters: { bay: 2.8, w: 0.45, d: 0.18 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 7.5, color: 'f4efe4' },
    { t: 'balustrade', mass: 1, edges: [2], y: 7.9, color: 'f4efe4' },
    { t: 'finial', at: [-7.8,-5.3], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [-7.8,4.8], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [-3.9,-5.3], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [-3.9,4.8], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [0,-5.3], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [0,4.8], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [3.9,-5.3], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [3.9,4.8], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [7.8,-5.3], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'finial', at: [7.8,4.8], y: 8.4, h: 0.8, color: 'f4efe4' },
    { t: 'door', mass: 0, edge: 3, w: 1.4, h: 3.4, head: 'flat', surround: 'pediment', steps: 2 }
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
