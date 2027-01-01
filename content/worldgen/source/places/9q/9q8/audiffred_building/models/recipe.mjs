// Audiffred Building: Three-storey red brick corner block of 1889 in San Francisco: black shopfronts with navy awnings under a white lettered frieze, arched windows with white hoods, and a dark mansard with white-framed dormers between brick chimney piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'audiffred_building',
  title: 'Audiffred Building',
  anchor: [-122.39277576,37.79332435],
  heading: -45,
  description: 'Three-storey red brick corner block of 1889 in San Francisco: black shopfronts with navy awnings under a white lettered frieze, arched windows with white hoods, and a dark mansard with white-framed dormers between brick chimney piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '9a5645', trim: 'e2ddd0', roof: '5d646d', base: '2a2d30', glass: '39444e', door: '24282c' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-21.3,7.3],[20.8,7.3],[20.8,-6.7],[-21.3,-6.7]] },
      h: 9.4,
      floors: [4.4,5],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.45,
        h: 0.68,
        surround: 'arch',
        trim: 'e4e0d4',
        frame: 'e8e5dc',
        lights: [2,2],
        sillAt: 0.2,
        rows: { "0": { style: 'shop', bay: 2.8, w: 2.2, h: 0.66, frame: '1f2326', glass: '232a30' } }
      },
      faces: { "0": 'blank' },
      base: false,
      quoins: 'e2ddd0',
      cornice: 'classical',
      corniceColor: 'e2ddd0',
      dentils: true,
      roof: { type: 'mansard', lower: 1.5, lowerRise: 3.7, upper: 14, color: '626a74', cap: '8c8f92' }
    }
  ],
  parts: [
    { t: 'bands', ys: [3.9], h: 0.95, out: 0.14, edges: [1,2,3], color: 'e4e0d3' },
    { t: 'canopy', mass: 0, edge: 1, u: 0.125, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 1, u: 0.375, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 1, u: 0.625, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 1, u: 0.875, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.041666666666666664, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.125, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.20833333333333334, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.2916666666666667, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.375, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.4583333333333333, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.5416666666666666, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.625, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.7083333333333334, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.7916666666666666, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.875, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 2, u: 0.9583333333333334, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 3, u: 0.125, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 3, u: 0.375, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 3, u: 0.625, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'canopy', mass: 0, edge: 3, u: 0.875, y: 3.3, w: 2.5, depth: 0.9, color: '222b3c', near: 1 },
    { t: 'dormers', mass: 0, edges: [1,3], n: 4, w: 1.35, h: 2.2, in: 0.25, roof: 'gable', y: 0.4 },
    { t: 'dormers', mass: 0, edge: 2, n: 12, w: 1.35, h: 2.2, in: 0.25, roof: 'gable', y: 0.4 },
    {
      t: 'chimneys',
      at: [[20.35,6.88,14.6,0.9,0.8,-90],[20.35,0.3,14.6,0.9,0.8,-90],[20.35,-6.28,14.6,0.9,0.8,-90],[20.38,-6.25,14.6,0.9,0.8,180],[12.38,-6.25,14.6,0.9,0.8,180],[3.96,-6.25,14.6,0.9,0.8,180],[-4.46,-6.25,14.6,0.9,0.8,180],[-12.88,-6.25,14.6,0.9,0.8,180],[-20.88,-6.25,14.6,0.9,0.8,180],[-20.85,-6.28,14.6,0.9,0.8,90],[-20.85,0.3,14.6,0.9,0.8,90],[-20.85,6.88,14.6,0.9,0.8,90]],
      pots: false
    },
    { t: 'box', at: [-0.2,13.4,0.3], size: [30,1.5,4.5], color: '7f9aa6', slot: 'glass' },
    { t: 'sign', mass: 0, edge: 2, u: 0.5, y: 4, h: 0.6, text: 'THE AUDIFFRED BUILDING', color: '222222', near: 2 },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 2, h: 3 }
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
