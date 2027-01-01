// Le Petit Trianon: Le Petit Trianon on the De Anza College campus: a low white pavilion with a gallery of slender Ionic columns that bows out in the middle, tall arched French doors, a deep entablature and a flat roof with a panelled parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'le_petit_trianon',
  title: 'Le Petit Trianon',
  anchor: [-122.04729369,37.32079551],
  heading: -90,
  description: 'Le Petit Trianon on the De Anza College campus: a low white pavilion with a gallery of slender Ionic columns that bows out in the middle, tall arched French doors, a deep entablature and a flat roof with a panelled parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e4dc', trim: 'eeece4', base: 'b9b6ae', roof: 'a9a69e', glass: '303a42', door: 'e4e2da' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-11.8,6.2],[12.2,6.4],[12.4,-9.3],[-11.8,-9.6]] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3,
        w: 1.6,
        h: 0.75,
        head: 'round',
        surround: 'arch',
        trim: 'e8e6de',
        frame: 'f0eee8',
        lights: [3,4],
        sillAt: 0.03
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-12.1,9.5],[-8.6,9.45],[-5.5,9.45],[-4.13,10.37],[-2.75,11.15],[-1.38,11.67],[0,11.85],[1.38,11.67],[2.75,11.15],[4.13,10.37],[5.5,9.45],[8.6,9.45],[12.3,9.5],[12.4,-9.4],[-12,-9.6]]
      },
      y: 4.4,
      h: 0.75,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.75, color: 'a9a69e' }
    }
  ],
  parts: [
    { t: 'column', at: [-11.6,8.9], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [-8.6,8.9], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [-5.5,8.9], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [-2.75,10.6], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [-1.38,11.12], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [0,11.3], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [1.38,11.12], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [2.75,10.6], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [5.5,8.9], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [8.6,8.9], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'column', at: [11.9,8.9], h: 4.4, r: 0.19, order: 'ionic', color: 'f0eee7' },
    { t: 'boxes', at: [[0,0,8.2,23.8,0.22,3]], color: 'c4c1b9' },
    { t: 'boxes', at: [[0,0,10.4,8,0.21,2]], color: 'c4c1b9' }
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
