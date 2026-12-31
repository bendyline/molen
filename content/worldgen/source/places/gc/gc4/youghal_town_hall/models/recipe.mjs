// Youghal Town Hall: The 1779 Mall House at Youghal: a pale blue rendered hall of two storeys with a central breakfront, a great round-headed doorway with a fanlight, an arched window over it, a crest tablet on the parapet and a slate hipped roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'youghal_town_hall',
  title: 'Youghal Town Hall',
  anchor: [-7.84436607,51.95175399],
  heading: -37.694,
  description: 'The 1779 Mall House at Youghal: a pale blue rendered hall of two storeys with a central breakfront, a great round-headed doorway with a fanlight, an arched window over it, a crest tablet on the parapet and a slate hipped roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-13.99,9.88],[13.35,10.3],[13.67,-9.68],[-13.78,-9.97]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'a9bac6', trim: 'd8dfe2', roof: '5c636b', base: '808b92', glass: '2f3a42', door: '7a4c34' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: [4.6,4.8],
      face: {
        style: 'georgian',
        bay: 3.9,
        w: 1.35,
        h: 0.62,
        lights: [3,4],
        surround: 'flat',
        trim: 'd8dfe2',
        frame: 'eeece4',
        rows: {
          "0": { style: 'arched', bay: 3.9, w: 1.4, h: 0.66, lights: [3,4], surround: 'arch', trim: 'd8dfe2', frame: 'eeece4' }
        }
      },
      faces: {
        "3": {
          style: 'georgian',
          bay: 6.6,
          w: 1.35,
          h: 0.62,
          lights: [3,4],
          surround: 'flat',
          trim: 'd8dfe2',
          frame: 'eeece4',
          n: 3
        }
      },
      quoins: '7d92a3',
      base: { h: 0.8, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd8dfe2',
      roof: { type: 'hip', pitch: 24, over: 0.15 }
    },
    {
      of: { rect: [-14.1,0,0.8,6.6,0] },
      h: 11.4,
      floors: 1,
      face: 'blank',
      base: false,
      quoins: '7d92a3',
      cornice: 'classical',
      corniceColor: 'd8dfe2',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-14.629999999999999,0,0], size: [0.25,4.4,3.8], color: 'd8dfe2' },
    { t: 'door', at: [-14.78,0], deg: 90, y: 0.5, w: 2.9, h: 4.1, head: 'round', surround: 'arch', color: '7a4c34' },
    {
      t: 'window',
      at: [-14.52,0],
      deg: 90,
      y: 5.5,
      w: 1.9,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      trim: 'd8dfe2',
      lights: [3,5],
      frame: 'eeece4'
    },
    { t: 'window', at: [-14.52,-2.4], deg: 90, y: 5.6, w: 0.9, h: 2.4, head: 'flat', trim: 'd8dfe2', frame: 'eeece4' },
    { t: 'window', at: [-14.52,2.4], deg: 90, y: 5.6, w: 0.9, h: 2.4, head: 'flat', trim: 'd8dfe2', frame: 'eeece4' },
    { t: 'box', at: [-14.35,11.7,0], size: [0.5,2,2.6], color: 'a9bac6' },
    { t: 'box', at: [-14.629999999999999,12,0], size: [0.1,1.4,1.6], color: 'e6e2d4' },
    { t: 'box', at: [-14.35,13.7,0], size: [0.7,0.25,3], color: 'd8dfe2' },
    { t: 'steps', at: [-15.85,0], deg: 90, w: 8, n: 3, h: 0.5, out: 0.8 },
    { t: 'chimneys', at: [[2,0,13.6,2.4,1,0]], color: '7d92a3', pots: true }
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
