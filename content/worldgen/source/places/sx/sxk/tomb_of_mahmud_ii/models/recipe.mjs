// Tomb of Mahmud II: The octagonal white marble turbe of Sultan Mahmud II: Corinthian pilasters at the corners, tall arched windows, a deep carved cornice and a shallow ribbed lead dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tomb_of_mahmud_ii',
  title: 'Tomb of Mahmud II',
  anchor: [28.9725885,41.0084776],
  heading: -82.875,
  description: 'The octagonal white marble turbe of Sultan Mahmud II: Corinthian pilasters at the corners, tall arched windows, a deep carved cornice and a shallow ribbed lead dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-3.75,-9.95],[-9.6,-4],[-9.68,4.41],[-3.73,10.25],[4.69,10.34],[10.53,4.39],[10.38,-4],[4.65,-9.86]] }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: {
    wall: 'd6d0c2',
    trim: 'e2ddd0',
    roof: '8e969c',
    base: 'aaa396',
    glass: '363d40',
    door: '2f3a30',
    gold: 'b8913c',
    metal: 'b8913c'
  },
  mat: { wall: 'stone_marble', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [6.6,6],
      face: {
        style: 'arched',
        bay: 8,
        n: 1,
        w: 2.3,
        h: 0.72,
        sillAt: 0.14,
        surround: 'arch',
        trim: 'e2ddd0',
        frame: '3c4644',
        lights: [3,5],
        rows: {
          "1": {
            style: 'arched',
            w: 2,
            h: 0.56,
            sillAt: 0.12,
            n: 1,
            surround: 'hood',
            trim: 'e2ddd0',
            frame: '8d9a94',
            lights: [3,3]
          }
        }
      },
      base: { h: 0.9, out: 0.22 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      pilasters: { bay: 8, w: 1.1, d: 0.3, caps: true, color: 'e2ddd0' },
      roof: { type: 'flat', parapet: 0.9, coping: 'e2ddd0' }
    },
    {
      of: { circle: [0.4,0.2,8.1,16,0] },
      y: 12.6,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'dome', rise: 5.3, ribs: true, finial: 'crescent' }
    }
  ],
  parts: [
    { t: 'door', edge: 1, w: 2.2, h: 3.6, y: 0.9, head: 'round', color: '2f3a30', surround: 'arch' },
    { t: 'steps', edge: 1, n: 4, w: 3.6, h: 0.9, out: 1.4 }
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
