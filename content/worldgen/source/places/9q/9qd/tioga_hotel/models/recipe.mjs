// The Tioga Hotel: The Tioga Hotel in Merced: a cream five-storey corner block with dark storefronts under green awnings, a bracketed cornice, a light court between two wings and an iron fire escape.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tioga_hotel',
  title: 'The Tioga Hotel',
  anchor: [-120.48622743,37.30214217],
  heading: -66.038,
  description: 'The Tioga Hotel in Merced: a cream five-storey corner block with dark storefronts under green awnings, a bracketed cornice, a light court between two wings and an iron fire escape.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-23.3,15.4],[23.16,15.28],[23.7,-15.11],[-22.56,-15.09]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e0d7bd', trim: 'ede6d2', base: '4a4038', roof: '7d776e', glass: '2a3238', door: '2e2620' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.8,
      floors: 1,
      color: '8c8272',
      face: { style: 'shop', bay: 3.6, w: 2.8, h: 0.75, frame: '2e2a24' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[2,15.2],[23.4,15.2],[23.4,-15.1],[2,-15.1]] },
      y: 4.8,
      h: 13.6,
      floors: 4,
      face: { bay: 3.1, w: 1.15, h: 0.62, surround: 'lintel', rows: { "3": { head: 'round', surround: 'arch' } } },
      courses: [3],
      base: false,
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-22.7,15.2],[-10,15.2],[-10,-15.1],[-22.7,-15.1]] },
      y: 4.8,
      h: 13.62,
      floors: 4,
      face: { bay: 3.1, w: 1.15, h: 0.62, surround: 'lintel' },
      courses: [3],
      base: false,
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-10,15.2],[2,15.2],[2,0.5],[-10,0.5]] },
      y: 4.8,
      h: 13.4,
      floors: 4,
      face: { bay: 3, w: 1.1, h: 0.6 },
      base: false,
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'canopy', edges: [1,2], mass: 0, w: 2.8, depth: 1.2, y: 3, color: '2f4a3a' },
    {
      t: 'rods',
      color: '26241f',
      lines: [
        [[10.8,5.4,-15.799999999999999],[7.2,8.8,-15.799999999999999],0.1],
        [[6.8,6.4,-16.1],[11.2,6.4,-16.1],0.05],
        [[7.2,8.8,-15.799999999999999],[10.8,12.200000000000001,-15.799999999999999],0.1],
        [[6.8,9.8,-16.1],[11.2,9.8,-16.1],0.05],
        [[10.8,12.2,-15.799999999999999],[7.2,15.6,-15.799999999999999],0.1],
        [[6.8,13.2,-16.1],[11.2,13.2,-16.1],0.05],
        [[7.2,15.6,-15.799999999999999],[10.8,19,-15.799999999999999],0.1],
        [[6.8,16.6,-16.1],[11.2,16.6,-16.1],0.05]
      ]
    },
    { t: 'arcade', mass: 3, edge: 2, depth: 0, h: 3.6, bay: 2.4, w: 1.8, thick: 0.3, head: 'round', near: 1 },
    {
      t: 'rods',
      color: '33302b',
      near: 1,
      lines: [
        [[11,19.5,-7],[11,22.5,-7],0.12],
        [[14,19.5,-7],[14,22.5,-7],0.12],
        [[17,19.5,-7],[17,22.5,-7],0.12],
        [[20,19.5,-7],[20,22.5,-7],0.12],
        [[11,22.5,-7],[20,22.5,-7],0.12],
        [[11,21,-7],[20,21,-7],0.08]
      ]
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
