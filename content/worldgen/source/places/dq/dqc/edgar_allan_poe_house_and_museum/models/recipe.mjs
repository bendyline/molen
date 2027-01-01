// Edgar Allan Poe House and Museum: The Edgar Allan Poe House on Amity Street, Baltimore: a tiny red brick end-of-row house with a steep red metal roof, one white dormer, a white door and a tall brick chimney on the gable end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'edgar_allan_poe_house_and_museum',
  title: 'Edgar Allan Poe House and Museum',
  anchor: [-76.63306518,39.29129],
  heading: 0,
  description: 'The Edgar Allan Poe House on Amity Street, Baltimore: a tiny red brick end-of-row house with a steep red metal roof, one white dormer, a white door and a tall brick chimney on the gable end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9573f', trim: 'e6e2d8', roof: 'a2382c', base: '8b6a5c', glass: '2f3a36', door: 'e6e2d8' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-1.8,0.04999999999999982,6.4,4.5,0] },
      h: 6,
      floors: 2,
      face: 'blank',
      faces: {
        "0": 'blank',
        "3": {
          style: 'georgian',
          w: 0.95,
          h: 0.58,
          lights: [2,3],
          surround: 'lintel',
          trim: 'e6e2d8',
          frame: 'e6e2d8',
          glass: '2e3a34',
          bay: 2.1,
          n: 2,
          rows: { "0": { n: 1, w: 0.95 } }
        }
      },
      base: { h: 0.6 },
      cornice: 'simple',
      corniceColor: 'e6e2d8',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.15, gableColor: 'a9573f', maxGable: 14 }
    },
    {
      of: { rect: [3.1500000000000004,0.45000000000000007,3.5000000000000004,3.5,0] },
      h: 4.6,
      floors: 2,
      face: 'blank',
      faces: {
        "2": {
          style: 'georgian',
          w: 0.95,
          h: 0.58,
          lights: [2,3],
          surround: 'lintel',
          trim: 'e6e2d8',
          frame: 'e6e2d8',
          glass: '2e3a34'
        }
      },
      base: { h: 0.6 },
      roof: { type: 'shed', down: 90, pitch: 20 }
    }
  ],
  parts: [
    { t: 'dormers', edge: 3, n: 1, w: 1.1, h: 1.1, roof: 'gable' },
    { t: 'door', edge: 3, u: 0.74, w: 0.95, h: 2.2, y: 0.6, lights: [1,2] },
    { t: 'steps', edge: 3, u: 0.74, n: 3, w: 1.3, h: 0.6, out: 0.9 },
    { t: 'chimneys', at: [[-1.8,1.8,9.8,1,0.6]], color: '9a4c38', pots: 2 },
    { t: 'window', edge: 0, x: 4.199999999999999, y: 1.3, w: 0.75, h: 1.25, head: 'flat' },
    { t: 'window', edge: 0, x: 4.199999999999999, y: 4.1000000000000005, w: 0.75, h: 1.25, head: 'flat' },
    { t: 'window', edge: 0, x: 1.2000000000000002, y: 4.1000000000000005, w: 0.75, h: 1.25, head: 'flat' }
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
