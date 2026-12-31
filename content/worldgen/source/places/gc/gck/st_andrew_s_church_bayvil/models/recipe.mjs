// St Andrew's Church, Bayvil: St Andrew's Church at Bayvil: a small plain chapel of grey rubble under a slate roof with stone copings, a tall single bellcote on the west gable, a round-headed white door below it and two red-framed sash windows in the south wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_andrew_s_church_bayvil',
  title: 'St Andrew\'s Church, Bayvil',
  anchor: [-4.7688265,52.03141347],
  heading: 76.75948008,
  description: 'St Andrew\'s Church at Bayvil: a small plain chapel of grey rubble under a slate roof with stone copings, a tall single bellcote on the west gable, a round-headed white door below it and two red-framed sash windows in the south wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '89857a', trim: 'a5a093', roof: '56565c', base: '77736a', glass: '2c333a', door: 'd9d8d0' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.2,0,7.4,17.6,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'georgian',
          n: 2,
          w: 1.1,
          h: 0.46,
          sillAt: 0.3,
          lights: [3,4],
          frame: 'a0443a',
          surround: 'flat',
          trim: 'a0443a',
          edge: 2.6
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 37, dir: 90, over: 0.2, gableColor: '89857a', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.15, h: 2.5, head: 'round' },
    { t: 'box', at: [0.2,6.6,8.5], size: [1.27,0.7,0.83], color: '89857a' },
    { t: 'box', at: [-0.255,7.26,8.5], size: [0.36,1.48,0.75], color: '89857a' },
    { t: 'box', at: [0.655,7.26,8.5], size: [0.36,1.48,0.75], color: '89857a' },
    { t: 'box', at: [0.2,8.7,8.5], size: [1.3900000000000001,0.28,0.87], color: '89857a' },
    {
      t: 'sheet',
      color: '89857a',
      faces: [
        [[-0.5149999999999999,8.959999999999999,8.905],[0.915,8.959999999999999,8.905],[0.2,9.309999999999999,8.905]],
        [[0.915,8.959999999999999,8.095],[-0.5149999999999999,8.959999999999999,8.095],[0.2,9.309999999999999,8.095]],
        [[-0.5149999999999999,8.959999999999999,8.095],[-0.5149999999999999,8.959999999999999,8.905],[0.2,9.309999999999999,8.905],[0.2,9.309999999999999,8.095]],
        [[0.915,8.959999999999999,8.905],[0.915,8.959999999999999,8.095],[0.2,9.309999999999999,8.095],[0.2,9.309999999999999,8.905]]
      ]
    },
    { t: 'turned', at: [0.2,8.5], layers: [[7.55,0.165],[7.8,0.11000000000000001],[8,0.05]], color: '3f4038', n: 6 },
    { t: 'rods', lines: [[[0.2,7.9799999999999995,8.5],[0.2,8.75,8.5],0.04]], color: '3f4038' }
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
