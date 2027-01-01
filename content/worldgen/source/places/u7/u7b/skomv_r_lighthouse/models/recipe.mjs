// Skomvær Lighthouse: Skomvær Lighthouse at the outer end of Lofoten: a tall dark red cast-iron tower flaring toward its foot, with rows of small round-hooded ports, standing on a white round base with its own railed terrace and a flight of steps to the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'skomv_r_lighthouse',
  title: 'Skomvær Lighthouse',
  anchor: [11.87491331,67.41090483],
  heading: -35,
  description: 'Skomvær Lighthouse at the outer end of Lofoten: a tall dark red cast-iron tower flaring toward its foot, with rows of small round-hooded ports, standing on a white round base with its own railed terrace and a flight of steps to the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.46,3.85],[-6.51,4.39],[-5.65,-3.84],[-10.61,-4.36]]}], parts: [] };

const design = {
  tone: { wall: '6c2a28', trim: 'eeede8', roof: '6a6e72', base: 'c9c7bf', glass: '232c32', door: '5a1f1e' },
  mat: { wall: 'metal_painted', trim: 'stucco', roof: 'slate', base: 'concrete_plain' },
  masses: [
    {
      of: { circle: [0,0,5.2,24] },
      h: 4.6,
      floors: 1,
      color: 'eeede8',
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'band',
      corniceColor: 'd8d6ce',
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: 'plan',
      h: 2.8,
      color: 'eeede8',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '8d3c30' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      y: 4.6,
      h: 22,
      r: 4,
      top: 2.05,
      curve: 0.3,
      color: '6c2a28',
      door: { deg: 0, w: 1.2, h: 2.4, color: '8a3a30' },
      windows: { n: 5, deg: [45,135,225,315], from: 5, to: 19, w: 0.6, h: 0.75, frame: '33201f' },
      gallery: { out: 0.95, style: 'brackets', color: '1d1f22' },
      lantern: { r: 1.55, h: 2.3, sill: 0.8, n: 12, color: '24262a', roof: '7d8286', top: 'dome', rise: 1.1, vane: true }
    },
    { t: 'balustrade', mass: 0, edges: 'all', y: 4.6, color: '7a2a26' },
    { t: 'door', mass: 0, edge: 6, w: 1.4, h: 2.7, color: '6c2a28' }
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
