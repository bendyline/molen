// Helmshore Mills Textile Museum: Helmshore Mills Textile Museum in Rossendale: two stone textile mills, the lower Higher Mill and the taller Whitaker's Mill, with rows of white multi-pane windows, slate roofs and a mill chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'helmshore_mills_textile_museum',
  title: 'Helmshore Mills Textile Museum',
  anchor: [-2.33740216,53.68966875],
  heading: -28.124,
  description: 'Helmshore Mills Textile Museum in Rossendale: two stone textile mills, the lower Higher Mill and the taller Whitaker\'s Mill, with rows of white multi-pane windows, slate roofs and a mill chimney.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.6,
    z: -35.3,
    step: 6,
    nx: 15,
    h: [4.2,3.2,2.3,1.6,0.9,0.5,0.2,0.1,0.3,0.6,1.3,2.2,3.4,4.9,6.8,3.8,2.9,2,1.4,0.8,0.4,0.1,0.1,0.2,0.6,1.2,2.2,3.4,5.1,7,3.4,2.5,1.8,1.2,0.7,0.3,0.1,0,0.2,0.6,1.3,2.3,3.6,5.3,7.2,2.9,2.2,1.6,1,0.6,0.2,0.1,0,0.2,0.6,1.4,2.4,3.9,5.6,7.7,2.5,1.9,1.2,0.8,0.5,0.2,0,0,0.3,0.8,1.6,2.6,4.2,6,8.1,2.1,1.5,1,0.6,0.3,0.1,-0.1,0,0.2,0.9,1.7,3,4.6,6.5,8.5,1.7,1.2,0.8,0.4,0.2,0,-0.1,0,0.4,1.1,2,3.4,5,6.9,8.9,1.4,0.9,0.6,0.3,0.1,-0.1,-0.1,0,0.6,1.2,2.4,3.7,5.5,7.4,9.3,1,0.7,0.4,0.2,0,-0.1,-0.1,0.2,0.7,1.6,2.8,4.2,6,7.9,9.7,0.8,0.4,0.2,0,-0.2,-0.2,-0.1,0.3,0.9,1.9,3.1,4.7,6.5,8.2,10.1,0.6,0.2,0,-0.2,-0.3,-0.3,0,0.4,1.2,2.2,3.5,5.1,6.8,8.6,10.3,0.4,0.1,-0.2,-0.3,-0.4,-0.3,0,0.5,1.4,2.4,3.9,5.5,7.1,8.8,10.4,0.1,-0.1,-0.4,-0.5,-0.5,-0.3,0,0.7,1.6,2.8,4.2,5.8,7.4,9,10.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d7d66', trim: 'b4a68a', roof: '56595e', base: '736552', glass: '35434c', door: '3d4a44' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-36.29,30.65],[29.21,30.38],[30.21,19.88],[1.4,20],[1.4,7.5],[-22.94,7.91],[-21.63,-5.42],[-33.23,-6.21]] },
      h: 7.4,
      floors: 2,
      face: { style: 'mill', bay: 3.4, w: 1.7, h: 0.58, lights: [3,4], head: 'flat', surround: 'lintel', frame: 'e4e0d6' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, over: 0.3 }
    },
    {
      of: {
        ring: [[1.4,20],[17.1,20.2],[17.05,9.2],[12.24,2.86],[17.75,-10.83],[30,-6],[35.34,-2.84],[36.39,-12.69],[17.96,-21.34],[21.09,-28.7],[15.54,-31.06],[1.36,7.47]]
      },
      y: 0.02,
      h: 11,
      floors: 3,
      face: { style: 'mill', bay: 3, w: 1.6, h: 0.6, lights: [3,4], head: 'flat', surround: 'lintel', frame: 'e4e0d6' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [25,12],
      color: '8a7a62',
      layers: [[0,2.2],[3,2.2],[3.3,1.55],[23,1.05],[23.4,1.35],[24,1.35],[24.1,0.9]]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.55, w: 2.4, h: 2.9, head: 'segment' },
    { t: 'chimneys', near: 1, at: [[-30,0,12,1.4,0.9],[12,25,12,0.9,1.4]], color: '7d6e58' }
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
