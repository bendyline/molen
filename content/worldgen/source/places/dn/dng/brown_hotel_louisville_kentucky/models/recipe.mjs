// Brown Hotel (Louisville, Kentucky): A sixteen-storey Georgian Revival hotel: a stone base with tall arched windows, a deep red brick shaft, a buff arcaded crown and a balustraded cornice with a small penthouse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brown_hotel_louisville_kentucky',
  title: 'Brown Hotel (Louisville, Kentucky)',
  anchor: [-85.75795474,38.24647851],
  heading: -83.991,
  description: 'A sixteen-storey Georgian Revival hotel: a stone base with tall arched windows, a deep red brick shaft, a buff arcaded crown and a balustraded cornice with a small penthouse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-28.69,21.39],[28.62,21.48],[28.81,-21.44],[-28.49,-21.55]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '974c3c', wall2: 'c8ae82', trim: 'd6c7a6', roof: '5a554e', base: 'b0a590', glass: '2c3640', door: '3a2a22' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      grow: 0.25,
      h: 11.5,
      floors: [6.5,5],
      color: 'b9ae98',
      face: {
        bay: 4.4,
        w: 2.4,
        h: 0.72,
        head: 'round',
        surround: 'arch',
        rows: { "1": { head: 'flat', w: 1.6, h: 0.6, surround: 'lintel' } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 11.5,
      h: 28.5,
      floors: 9,
      face: { bay: 3.4, w: 1.5, h: 0.6, lights: [2,2], surround: 'flat', trim: 'd6c7a6' },
      base: false,
      courses: [1],
      cornice: 'band',
      corniceScale: 1.6,
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 40,
      h: 9.6,
      floors: [3.2,3.2,3.2],
      slot: 'wall2',
      face: { bay: 3.4, w: 1.6, h: 0.7, surround: 'flat', rows: { "2": { head: 'round', surround: 'arch' } } },
      pilasters: { bay: 3.4, w: 0.7, d: 0.25, color: 'd6c7a6' },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 2.2,
      dentils: true,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[2,-2],[24,-2],[24,-18],[2,-18]] },
      y: 50.1,
      h: 4.6,
      floors: 1,
      face: { bay: 3, w: 1.2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 2, edges: 'all', y: 10.1, h: 1.2, kind: 'stone' },
    { t: 'bands', mass: 1, ys: [6.33,12.67,19,25.33], h: 0.22, d: 0.08, color: 'b98a70' },
    { t: 'canopy', mass: 0, edge: 3, w: 9, depth: 3, y: 4.4, thick: 0.6, color: '3a3430' },
    { t: 'door', mass: 0, edge: 3, w: 4, h: 4.2 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
