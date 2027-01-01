// Kingswear Castle: Kingswear Castle: a square Tudor gun tower of grey-buff rubble with small square-headed windows and a battlemented top, joined by a low wall to a smaller round turreted annex, on the rocks at the mouth of the Dart.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kingswear_castle',
  title: 'Kingswear Castle',
  anchor: [-3.55986349,50.34203759],
  heading: 63.43494882,
  description: 'Kingswear Castle: a square Tudor gun tower of grey-buff rubble with small square-headed windows and a battlemented top, joined by a low wall to a smaller round turreted annex, on the rocks at the mouth of the Dart.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.5,
    z: -10.2,
    step: 6,
    nx: 7,
    h: [6.4,4.8,3.3,1.7,0.3,-1.1,-2,4.7,3.3,1.8,0.5,-0.8,-2,-2.7,3,1.8,0.5,-0.6,-1.7,-2.6,-3.3,1.5,0.4,-0.6,-1.5,-2.5,-3.1,-3.7,0,-0.9,-1.6,-2.4,-3,-3.6,-4]
  }
};

const design = {
  front: 0,
  tone: { wall: '9b9480', base: '80796a', trim: 'b5ad98', glass: '262a2c' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-0.4,3.6],[3.4,-5.8],[12.7,-3.1],[8.9,6.1]] },
      h: 12.5,
      floors: 3,
      face: {
        style: 'mill',
        bay: 3,
        w: 0.9,
        h: 0.38,
        head: 'flat',
        surround: 'lintel',
        lights: [2,1],
        trim: 'b8b09a',
        frame: '6b655a'
      },
      base: { h: 1.6, out: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.2, gap: 0.96, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'tower', at: [3.9,-3.6], w: 2.8, h: 15.6, n: 8, stages: [1], belfry: false, top: 'crenel' },
    { t: 'wall', path: [[-7,1.2],[0.4,2.8]], h: 5.5, thick: 2, crenel: { w: 0.8, gap: 0.6, h: 0.7 } },
    { t: 'tower', at: [-9.1,2.1], w: 6.4, h: 7.6, n: 8, stages: [1], belfry: false, top: 'crenel' },
    { t: 'tower', at: [-11,0.8], w: 2.4, h: 9.6, n: 8, stages: [1], belfry: false, top: 'crenel' },
    { t: 'flag', at: [4,-3.6], y: 15.6, h: 5, color: 'e4e0d8' },
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 1.1, h: 2.2, head: 'pointed' }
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
