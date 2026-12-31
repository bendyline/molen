// Hotel Habana Riviera: The 1957 Hotel Riviera on the Havana seafront: a twenty-storey Y-shaped slab with turquoise walls, white framed windows and floor lines and a named roof box, over a low white base with a flat entrance canopy, an egg-shaped mosaic dome and a pool with a diving tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_habana_riviera',
  title: 'Hotel Habana Riviera',
  anchor: [-82.404,23.1397],
  heading: -40,
  description: 'The 1957 Hotel Riviera on the Havana seafront: a twenty-storey Y-shaped slab with turquoise walls, white framed windows and floor lines and a named roof box, over a low white base with a flat entrance canopy, an egg-shaped mosaic dome and a pool with a diving tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-66.89,22.88],[62.87,24.58],[53.75,-6],[63.95,-5.33],[62.95,-21.22],[57.64,-21.73],[57.11,-30.07],[52.7,-35.92],[46.38,-39.07],[20.72,-40.53],[-11.69,-32.23],[-10.69,-12.05],[-9.34,-7.69],[5.35,15.39],[-2.47,19.58],[-8.61,14.07],[-31.53,14.91],[-34.22,19.82],[-41.17,16.14],[-30.33,-7.02],[-66.02,-5.07]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'e9ebe6', trim: 'e9ebe6', roof: 'b9b8b0', base: 'bcb8ac', glass: '33505a', door: '2e3234' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.55, frame: '3a4448' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      corniceColor: 'e9ebe6',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: {
        ring: [[-41.2,16.1],[-34.2,19.8],[-31.5,14.9],[-8.6,14.1],[-2.5,19.6],[5.3,15.4],[-9.3,-7.7],[-10.7,-12.1],[-12.1,-36.9],[-30,-36.9],[-29.5,-11],[-30.3,-7]]
      },
      y: 6.4,
      h: 51,
      floors: 18,
      color: '6aa9a6',
      face: {
        style: 'modern',
        bay: 3,
        w: 2.2,
        h: 0.56,
        lights: [3,1],
        surround: 'flat',
        trim: 'e9ebe6',
        frame: 'e9ebe6',
        edge: 0.25
      },
      base: false,
      cornice: 'simple',
      corniceColor: 'e9ebe6',
      roof: { type: 'flat', parapet: 1, coping: 'e9ebe6' }
    },
    {
      of: { rect: [-21,-30,13,10,0] },
      y: 57.4,
      h: 6,
      floors: 1,
      color: '9fb4b2',
      face: { style: 'slits', bay: 1.6 },
      base: false,
      cornice: 'simple',
      corniceColor: 'e9ebe6',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-20,2,10,8,0] },
      y: 57.4,
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 1,
      ys: [2.83,5.67,8.5,11.33,14.17,17,19.83,22.67,25.5,28.33,31.17,34,36.83,39.67,42.5,45.33,48.17],
      h: 0.28,
      out: 0.22,
      color: 'e9ebe6',
      near: 1
    },
    { t: 'sign', at: [-14.3,-30], deg: -90, y: 59, h: 2.4, text: 'RIVIERA', color: 'f4f4ee', board: '2e5a78', w: 9.6 },
    { t: 'box', at: [69,4.4,-1], size: [20,0.9,30], color: 'e9ebe6' },
    { t: 'box', at: [66,0,-6], size: [1.2,4.4,14], color: '35383a' },
    { t: 'boxes', at: [[77,0,11,0.5,4.4,0.5],[77,0,-13,0.5,4.4,0.5]], color: 'e9ebe6' },
    {
      t: 'sculpt',
      at: [72,-2],
      deg: 90,
      y: 0,
      h: 5,
      tall: 5,
      color: 'e8e6de',
      shapes: [
        {
          limb: [[-1.6,0.3,0,0.45],[-1.9,2.2,0,0.35],[-0.4,3.9,0,0.4],[1.3,3.2,0,0.3],[0.3,2.2,0,0.3],[1.7,1.2,0,0.45],[0.2,0.4,0,0.35]]
        }
      ]
    },
    {
      t: 'sculpt',
      at: [30,-17],
      y: 6.4,
      h: 8,
      tall: 8,
      color: '7f9fb4',
      detail: 1.4,
      shapes: [{"ball":[0,0,0],"r":[14,8,10]}]
    },
    { t: 'box', at: [-80,0,-30], size: [1.1,10,1.4], color: 'e9ebe6' },
    { t: 'box', at: [-78.6,5.5,-30], size: [4.4,0.35,3], color: 'e9ebe6' },
    { t: 'box', at: [-78.2,10,-30], size: [5,0.35,3], color: 'e9ebe6' }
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
