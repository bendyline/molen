// Palace of the Dey: Palace of the Dey (Dar es-Soltan) in the Algiers Casbah: a high block of weathered ochre and white masonry on the hill, with small irregular windows, a band of arches, flat roofs and arcaded inner courtyards.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_the_dey',
  title: 'Palace of the Dey',
  anchor: [3.05503496,36.78457877],
  heading: -47.38594403,
  description: 'Palace of the Dey (Dar es-Soltan) in the Algiers Casbah: a high block of weathered ochre and white masonry on the hill, with small irregular windows, a band of arches, flat roofs and arcaded inner courtyards.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.98,13.71],[23.17,13.59],[23.11,10.71],[22.1,10.67],[22.2,8.3],[23.39,8.19],[23.35,5.3],[22.33,5.26],[22.42,3.23],[23.25,3.44],[23.38,0.39],[22.54,0.19],[23.26,-21.27],[17.88,-22.17],[0.92,-21.19],[1.07,-20.67],[-23.18,-19.48],[-23.24,-14.24],[-14.26,-14.37],[-14.87,-7.63],[-14.75,-2.55],[-23.21,-2.56],[-23.71,9.27],[-15.24,9.28],[-15.47,15.02],[-11.74,14.84],[-12.03,21.6],[21.29,22.15]],
      holes: [
        [[-3.56,13.15],[8.26,13.98],[8.41,2.14],[-3.08,1.66]],
        [[3.28,-8.74],[3.67,-13.96],[-2.22,-14.72],[-2.45,-9.31]],
        [[-21,5.49],[-16.6,5.34],[-16.78,1.6],[-21.18,1.76]]
      ]
    },
    {
      ring: [[23.26,-21.27],[17.88,-22.17],[4.65,-21.37],[4.6,-20.02],[11.05,-20.42],[10.11,-14.37],[12.31,-14.11],[12.2,-11.41],[14.2,-10.99],[13.84,-6.1],[22.59,-5.05]]
    },
    {
      ring: [[-14.87,-7.63],[-14.26,-14.37],[-34.07,-14.01],[-33.87,-10.62],[-37.43,-10.6],[-37.36,-8.06],[-22.83,-7.45]]
    }
  ],
  parts: [],
  ground: {
    x: -41.7,
    z: -26.4,
    step: 6,
    nx: 13,
    h: [-2.2,-1.7,-1.4,-1.5,-1.5,-1.5,-1.7,-2,-2.4,-2.7,-3.1,-3.7,-4.4,-1.6,-1.2,-1,-1,-1,-1,-1,-1.2,-1.6,-1.9,-2.2,-2.8,-3.7,-1.1,-0.6,-0.4,-0.4,-0.4,-0.4,-0.5,-0.7,-1.1,-1.4,-1.5,-2.2,-3.2,-0.9,0,0.1,0,0,0.1,-0.1,-0.4,-0.7,-1,-1.4,-2,-2.8,-0.6,-0.1,0.2,0.2,0.3,0.2,0.2,-0.1,-0.5,-0.8,-1.2,-1.8,-2.6,-0.7,-0.4,-0.1,0.3,0.1,0,0.1,0.1,-0.4,-0.7,-0.8,-1.6,-2.7,-0.9,-0.6,-0.3,-0.2,-0.3,-0.3,-0.2,-0.2,-0.4,-0.7,-1,-1.6,-2.7,-1.2,-0.9,-0.7,-0.6,-0.7,-0.8,-0.6,-0.5,-0.7,-1,-1.4,-2,-2.8,-1.4,-1.1,-0.9,-0.8,-0.8,-0.9,-0.8,-0.8,-1,-1.2,-1.6,-2.2,-3.5,-1.7,-1.4,-1.1,-1,-1.1,-1.1,-1,-1.2,-1.5,-1.7,-1.8,-2.8,-4.1]
  }
};

const design = {
  front: 26,
  tone: { wall: 'c2ae8c', trim: 'd8cdb4', base: 'a8957a', roof: 'b5a78e', glass: '262422', door: '3f3024' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: [4.6,4,3.9],
      face: {
        style: 'mill',
        bay: 4.6,
        w: 0.9,
        h: 0.4,
        head: 'flat',
        surround: 'none',
        rows: { "0": 'blank', "2": { w: 1.2, h: 0.52, head: 'round' } }
      },
      courtFace: { style: 'arched', bay: 2.8, w: 1.9, h: 0.72 },
      base: { h: 1.4, out: 0.3 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-4,14.6,15,11,0] },
      y: 12.5,
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    { of: 'plan:1', h: 9, floors: 2, face: { style: 'slits', bay: 4, w: 0.7 }, roof: { type: 'flat', parapet: 0.6 } },
    { of: 'plan:2', h: 8, floors: 2, face: { style: 'slits', bay: 4, w: 0.7 }, roof: { type: 'flat', parapet: 0.6 } }
  ],
  parts: [
    { t: 'arcade', mass: 0, edge: 26, depth: 0, thick: 0.5, y: 0.2, h: 4.6, bay: 3.6, w: 2.6, open: 3.8, head: 'round' },
    { t: 'door', mass: 0, edge: 11, w: 2.4, h: 3.6, head: 'round', surround: true }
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
