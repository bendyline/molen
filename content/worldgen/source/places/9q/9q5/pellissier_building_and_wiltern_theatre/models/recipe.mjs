// Pellissier Building and Wiltern Theatre: Turquoise Art Deco tower, stepped crown and sweeping Wiltern marquee.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pellissier_building_and_wiltern_theatre',
  title: 'Pellissier Building and Wiltern Theatre',
  anchor: [-118.3084828,34.0612547],
  heading: 0,
  description: 'Turquoise Art Deco tower, stepped crown and sweeping Wiltern marquee.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-44.44,-22.02],[-44.19,28.19],[-24.4,27.95],[-24.65,3.95],[-22.42,3.95],[-22.42,28.19],[-15.5,28.19],[-15.5,32.89],[-14.26,32.89],[-14.26,29.68],[-6.1,29.68],[-6.1,34.87],[0.58,34.63],[0.58,29.43],[17.15,29.43],[17.15,33.39],[29.52,33.39],[29.52,29.43],[33.48,29.43],[33.23,0],[29.27,0.24],[29.27,-5.45],[-6.35,-4.95],[-6.35,-8.91],[32.98,-8.91],[32.98,-3.47],[46.59,-3.71],[46.09,-24.25],[46.34,-29.44],[42.88,-32.66],[-34.54,-31.42],[-34.3,-35.13],[-38.5,-34.88],[-42.71,-32.41],[-45.92,-28.45],[-46.66,-26.22],[-47.16,-22.27]]
    }
  ],
  parts: [
    {
      ring: [[-40.73,-16.82],[-41.47,-12.62],[-35.04,-6.19],[-30.09,-6.68],[-16.73,-20.53],[-16.73,-24.49],[-23.17,-30.92],[-27.37,-30.68]]
    }
  ],
  ground: {
    x: -53.7,
    z: -41.6,
    step: 6,
    nx: 19,
    h: [-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,0,0,0.1,0.1,0.2,0.2,0.3,0.4,0.4,0.5,0.6,0.7,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,0,0,0.1,0.1,0.2,0.3,0.3,0.4,0.5,0.6,0.7,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,0,0,0.1,0.1,0.2,0.3,0.4,0.6,0.7,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,0,0,0.1,0.1,0.2,0.3,0.4,0.6,0.7,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,0,0,0.1,0.1,0.2,0.3,0.4,0.6,0.7,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,0,0.1,0.1,0.2,0.2,0.4,0.5,0.6,0.7,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0.1,0.1,0.2,0.2,0.3,0.4,0.5,0.7,0.8,0,0,0,0,0,0,0,0,0,0.1,0.1,0.2,0.2,0.3,0.4,0.5,0.6,0.7,0.9,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.4,0.5,0.6,0.7,0.9,1,0.3,0.3,0.3,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.4,0.5,0.5,0.6,0.8,0.9,1.1,1.2,0.4,0.4,0.5,0.5,0.5,0.4,0.4,0.4,0.4,0.4,0.5,0.5,0.6,0.6,0.7,0.9,1.1,1.2,1.3,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.7,0.8,0.9,1,1.2,1.3,1.4,0.8,0.7,0.8,0.8,0.8,0.8,0.7,0.7,0.7,0.7,0.8,0.8,0.8,1,1.1,1.2,1.3,1.4,1.5,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9,1,1.1,1.2,1.3,1.4,1.5,1.5]
  }
};

const design = {
  front: 33,
  tone: { wall: '5f9a8c', trim: '7ab3a2', roof: '6e7672', base: '44685f', glass: '28343a', wall2: 'b99c76', gold: 'd9a441' },
  mat: { wall: 'tile_ceramic', trim: 'tile_ceramic', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [5,4],
      face: { bay: 4.2, w: 2.8, h: 0.56, lights: [3,2], surround: 'none', sill: false, rows: { "0": 'shop' } },
      pilasters: { bay: 4.2, w: 0.8, d: 0.3, caps: false, under: -0.8 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:0',
      h: 44,
      floors: [9,3.9,3.9,3.9,3.9,3.9,3.9,3.9,3.9,3.9],
      face: { bay: 2.9, w: 1.35, h: 0.72, lights: [1,2], surround: 'none', sill: false },
      pilasters: { bay: 2.9, w: 0.9, d: 0.5, caps: false, under: -1.2, y: 9 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'part:0',
      grow: -1.9,
      y: 44,
      h: 6,
      floors: 1,
      face: { bay: 2.7, w: 1.1, h: 0.7, lights: [1,2], surround: 'none', sill: false },
      pilasters: { bay: 2.7, w: 0.9, d: 0.5, caps: false, under: -1.2 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:0',
      grow: -4,
      y: 50,
      h: 4.4,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 2.2, w: 0.8, d: 0.5, caps: false, under: -1 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      grow: -6.2,
      y: 54.4,
      h: 3,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 1.8, w: 0.7, d: 0.4, caps: false, under: -0.8 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6,12,46,31,0] },
      h: 19,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'canopy', edge: 33, w: 5, depth: 3.2, y: 4.4, thick: 1.8, color: 'd8c27a' },
    { t: 'canopy', edge: 32, w: 4.8, depth: 3.2, y: 4.4, thick: 1.8, color: 'd8c27a' },
    { t: 'canopy', edge: 34, w: 2.3, depth: 3.2, y: 4.4, thick: 1.8, color: 'd8c27a' },
    { t: 'box', at: [-34.6,7,-36], size: [2.6,12,1], color: '2f8f86', slot: 'trim', deg: -45 },
    { t: 'box', at: [-48,7,-22.4], size: [2.6,12,1], color: '2f8f86', slot: 'trim', deg: -45 }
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
