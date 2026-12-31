// Museum of Cider: The Museum of Cider in Hereford, in the old cider works: dark red brick ranges under grey metal roofs, a tall hipped pavilion at the right with the museum sign over a ground floor of brick piers hung with creeper, a glazed bay in the middle and a low arched porch range at the left.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_cider',
  title: 'Museum of Cider',
  anchor: [-2.72673338,52.05615518],
  heading: 27.759,
  description: 'The Museum of Cider in Hereford, in the old cider works: dark red brick ranges under grey metal roofs, a tall hipped pavilion at the right with the museum sign over a ground floor of brick piers hung with creeper, a glazed bay in the middle and a low arched porch range at the left.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '7c4434', roof: '9aa0a2', base: '6a4438', trim: '8a5a48', glass: '2a353a', door: '6a2a26' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [18.25,-0.5,22.5,29.6,0] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'modern',
        bay: 3.6,
        w: 1.8,
        h: 0.42,
        sillAt: 0.36,
        lights: [3,2],
        frame: '3a3430',
        rows: { "0": { style: 'modern', bay: 3.6, w: 2.6, h: 0.72, sillAt: 0.04, lights: [3,3], frame: '5a2a26' } }
      },
      courses: true,
      cornice: 'band',
      corniceColor: '5c5650',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [-6.4,-9.8,27.2,11.6,0] },
      h: 6.6,
      floors: 2,
      face: {
        style: 'modern',
        bay: 3.6,
        w: 1.8,
        h: 0.42,
        sillAt: 0.36,
        lights: [3,2],
        frame: '3a3430',
        rows: { "0": { style: 'modern', bay: 3.6, w: 2.6, h: 0.72, sillAt: 0.04, lights: [3,3], frame: '5a2a26' } }
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 25, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-26.1,-10.25,12.599999999999998,10.5,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.4 },
      color: '7c4434',
      y: 0.03
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: '8a4a3a',
      faces: [
        [[-32.9,3.75,-4.4],[-19.6,3.75,-4.4],[-19.6,6.75,-9.6],[-29.4,6.75,-9.6]],
        [[-29.4,6.75,-9.6],[-19.6,6.75,-9.6],[-19.6,3.75,-4.4],[-32.9,3.75,-4.4]]
      ]
    },
    {
      t: 'window',
      at: [-29.5,-4.96],
      deg: 0,
      y: 0,
      w: 3.2,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [3,2],
      frame: '3a3430',
      trim: 'a4684e'
    },
    {
      t: 'window',
      at: [-23.5,-4.96],
      deg: 0,
      y: 0,
      w: 3.2,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [3,2],
      frame: '3a3430',
      trim: 'a4684e'
    },
    { t: 'box', at: [-9.5,0,-3.85], size: [5,7.2,0.3], color: '4a4c4e' },
    {
      t: 'window',
      at: [-11,-3.68],
      deg: 0,
      y: 0.3,
      w: 1.4,
      h: 6.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,6],
      frame: 'b0b4b4'
    },
    {
      t: 'window',
      at: [-9.5,-3.68],
      deg: 0,
      y: 0.3,
      w: 1.4,
      h: 6.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,6],
      frame: 'b0b4b4'
    },
    {
      t: 'window',
      at: [-8,-3.68],
      deg: 0,
      y: 0.3,
      w: 1.4,
      h: 6.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,6],
      frame: 'b0b4b4'
    },
    { t: 'canopy', mass: 0, edge: 0, y: 3.5, depth: 1.2, w: 20 },
    { t: 'box', at: [18.2,5.2,14.4], size: [11,2.3,0.12], color: '2c6a66' },
    { t: 'sign', at: [18.2,14.5], deg: 0, y: 5.45, h: 0.75, text: 'MUSEUM\nOF CIDER', color: 'e8e8e0', w: 9.5 },
    { t: 'ivy', path: [[8,14.45],[29,14.45]], w: 21, h: 1.6, y: 3.3 },
    { t: 'ivy', path: [[7.4,14.45],[8.6,14.45]], w: 1.2, h: 3.4, y: 0 },
    { t: 'ivy', path: [[13.4,14.45],[14.6,14.45]], w: 1.2, h: 3.4, y: 0 },
    { t: 'ivy', path: [[23.4,14.45],[24.6,14.45]], w: 1.2, h: 3.4, y: 0 },
    { t: 'ivy', path: [[28.4,14.45],[29.6,14.45]], w: 1.2, h: 3.4, y: 0 }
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
