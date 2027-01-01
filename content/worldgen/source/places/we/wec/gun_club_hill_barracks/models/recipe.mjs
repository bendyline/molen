// Gun Club Hill Barracks: A colonial barrack block at Gun Club Hill: a long white range with two floors of deep round-arched verandas over a low vaulted basement, a flat parapet roof and twin outside stairs to the parade ground.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gun_club_hill_barracks',
  title: 'Gun Club Hill Barracks',
  anchor: [114.17690776,22.3034383],
  heading: 88.152,
  description: 'A colonial barrack block at Gun Club Hill: a long white range with two floors of deep round-arched verandas over a low vaulted basement, a flat parapet roof and twin outside stairs to the parade ground.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[15.52,-8.75],[-16,-8.66],[-15.75,9.31],[15.49,9.21]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e8e3d6', trim: 'f2eee4', roof: 'a7a49b', base: 'cfc9bb', glass: '45403a' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [2.2,4.7,4.7],
      face: {
        style: 'arched',
        bay: 2.85,
        w: 2.2,
        h: 0.76,
        sillAt: 0.08,
        lights: [1,1],
        surround: 'arch',
        glass: '45403a',
        frame: 'e8e4da',
        edge: 0.3,
        rows: { "0": { style: 'arched', bay: 2.85, w: 2.2, h: 0.5, sillAt: 0.02, surround: 'arch' } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1, coping: 'f2eee4' }
    }
  ],
  parts: [
    { t: 'box', at: [-7.6,0,10.1], size: [0.52,0.5,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-7.1,0,10.1], size: [0.52,0.9,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-6.6,0,10.1], size: [0.52,1.3000000000000003,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-6.1,0,10.1], size: [0.52,1.7000000000000002,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-5.6,0,10.1], size: [0.52,2.1,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-5.1,0,10.1], size: [0.52,2.5000000000000004,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-4.6,0,10.1], size: [0.52,2.9000000000000004,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-4.1,0,10.1], size: [0.52,3.3000000000000003,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-3.5999999999999996,0,10.1], size: [0.52,3.7,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-3.0999999999999996,0,10.1], size: [0.52,4.1,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-2.5999999999999996,0,10.1], size: [0.52,4.5,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-2.0999999999999996,0,10.1], size: [0.52,4.9,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [7.6,0,10.1], size: [0.52,0.5,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [7.1,0,10.1], size: [0.52,0.9,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [6.6,0,10.1], size: [0.52,1.3000000000000003,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [6.1,0,10.1], size: [0.52,1.7000000000000002,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [5.6,0,10.1], size: [0.52,2.1,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [5.1,0,10.1], size: [0.52,2.5000000000000004,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [4.6,0,10.1], size: [0.52,2.9000000000000004,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [4.1,0,10.1], size: [0.52,3.3000000000000003,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [3.5999999999999996,0,10.1], size: [0.52,3.7,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [3.0999999999999996,0,10.1], size: [0.52,4.1,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [2.5999999999999996,0,10.1], size: [0.52,4.5,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [2.0999999999999996,0,10.1], size: [0.52,4.9,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [0,4.6,10.1], size: [3.6,0.3,1.5], color: 'd8d2c4', deg: 0 },
    { t: 'box', at: [-14.25,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [-11.4,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [-8.55,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [-5.699999999999999,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [-2.8499999999999996,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [0,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [2.8500000000000014,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [5.699999999999999,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [8.55,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [11.400000000000002,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 },
    { t: 'box', at: [14.25,12.6,9], size: [0.35,0.5,0.35], color: 'f2eee4', deg: 0, near: 2 }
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
