// Astoria City Hall (old): The old Astoria City Hall, now the Heritage Museum: cream clapboard with white giant pilasters on a black stone basement, a bracketed cornice with a paneled parapet, and a small columned porch with a balcony up a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'astoria_city_hall_old',
  title: 'Astoria City Hall (old)',
  anchor: [-123.8254063,46.1883625],
  heading: 0.063322,
  description: 'The old Astoria City Hall, now the Heritage Museum: cream clapboard with white giant pilasters on a black stone basement, a bracketed cornice with a paneled parapet, and a small columned porch with a balcony up a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.35,-14.08],[3.9,-14.14],[4.03,-12.89],[-4.06,-12.78],[-3.98,-14.02],[-11.22,-14.07],[-11.14,-5.57],[-9.89,-5.7],[-9.88,7.35],[-11.12,7.27],[-11.15,14.11],[-3.47,13.98],[-3.42,13.15],[3.64,12.98],[3.57,14],[11.22,14.08]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'd6bd8c', trim: 'eeece4', base: '4b4846', roof: '575553', glass: '39434a', door: '4a2e22' },
  mat: { wall: 'wood_painted_lap', base: 'stone_drywall', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 2.6,
      slot: 'base',
      color: '4b4846',
      face: { style: 'modern', bay: 3.4, w: 1, h: 0.4, sillAt: 0.4 },
      base: false,
      cornice: 'band',
      corniceColor: 'eeece4',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: 'plan',
      y: 2.6,
      h: 8.4,
      floors: 2,
      face: { style: 'classical', bay: 4.6, w: 2, h: 0.56, surround: 'lintel', lights: [2,2], frame: 'eeece4', trim: 'eeece4' },
      base: false,
      courses: false,
      cornice: 'classical',
      corniceScale: 1.3,
      corniceColor: 'eeece4',
      dentils: true,
      pilasters: { bay: 5.6, w: 0.8, d: 0.25, color: 'eeece4' },
      roof: { type: 'flat', parapet: 1.1 }
    },
    { of: { rect: [0.6,0,15,20,0] }, y: 11, h: 0.5, cornice: 'none', roof: { type: 'hip', pitch: 24 } }
  ],
  parts: [
    { t: 'portico', mass: 1, edge: 7, w: 5.4, depth: 2, h: 3.6, n: 4, r: 0.2, order: 'doric', ped: 0, color: 'eeece4' },
    { t: 'door', mass: 1, edge: 7, w: 2.4, h: 2.9, surround: true, color: '4a2e22' },
    { t: 'balustrade', mass: 1, edge: 7, y: 4.05, h: 0.8, color: 'eeece4', w: 5.4 },
    { t: 'steps', mass: 0, edge: 7, w: 3.4, n: 14, h: 2.6, out: 2, sides: false, color: 'd9d6cd' },
    { t: 'relief', mass: 1, edge: 5, y: 8.85, w: 6, h: 0.5, d: 0.3, color: 'eeece4' },
    { t: 'relief', mass: 1, edge: 9, y: 8.85, w: 6, h: 0.5, d: 0.3, color: 'eeece4' },
    {
      t: 'turned',
      at: [-5,0],
      layers: [[11.6,1.3],[12.8,1.3],[13.6,0.9],[14,0.1]],
      color: '44464a',
      slot: 'roof',
      n: 10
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
