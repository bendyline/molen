// World Golf Hall of Fame: Golf museum beside a lake in Florida: long low cream wings under grey hipped roofs and a tall pale octagonal tower with a crest, a gallery and two stepped pyramid roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'world_golf_hall_of_fame',
  title: 'World Golf Hall of Fame',
  anchor: [-81.4702531,29.99138279],
  heading: 57.265,
  description: 'Golf museum beside a lake in Florida: long low cream wings under grey hipped roofs and a tall pale octagonal tower with a crest, a gallery and two stepped pyramid roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-61.56,-19.56],[-58.16,-17.67],[-59.7,-6.67],[-63.59,-7.33],[-68.51,15.64],[-64.69,21.17],[-59.89,20.88],[-16.61,34.86],[-14.06,19.9],[-10.63,23.64],[-4.23,20.38],[-4.23,24.68],[0.39,21.81],[-1.95,36.91],[43.24,36.45],[48.37,38.51],[53.38,34.06],[55.1,12.72],[67.17,8.79],[64.84,2.37],[68.33,1.24],[57.15,-33.01],[51.43,-31.77],[42.85,-38.51],[36.91,-37.41],[35.7,-32.65],[26.33,-26.69],[28,-4.4],[23.29,-7.12],[17.68,-3.66],[17.79,2.86],[23.36,6.15],[5.75,3.43],[6.53,-0.67],[1.13,-10.91],[-10.23,-3.77],[-11.22,1.13],[-31.08,-2.41],[-25.44,-4.01],[-23.45,-9.5],[-28.05,-14.3],[-33.27,-13.35],[-30.52,-20.5],[-54.25,-32.38]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'e4dac4', roof: '7d848c', trim: 'f2ede0', base: 'b9ae98', glass: '3a4a56', door: '4a4038' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: { style: 'classical', bay: 4.2, w: 2, h: 0.66, surround: 'none', lights: [2,2], frame: 'f0ece0' },
      base: { h: 0.6, out: 0.2 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1, top: 11.6 }
    },
    {
      of: { rect: [43,-8,22,28,-18] },
      y: 0.03,
      h: 11.6,
      floors: 2,
      face: { style: 'classical', bay: 4.2, w: 2, h: 0.66, surround: 'none', lights: [2,2], frame: 'f0ece0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 1 }
    },
    {
      of: { rect: [-45,4,24,20,12] },
      y: 0.05,
      h: 9.6,
      floors: 2,
      face: { style: 'classical', bay: 4.2, w: 2, h: 0.66, surround: 'none', lights: [2,2], frame: 'f0ece0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 1 }
    },
    {
      of: { rect: [20,25,26,17,0] },
      y: 0.06,
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 4.2, w: 2, h: 0.66, surround: 'none', lights: [2,2], frame: 'f0ece0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-1,-8],
      n: 8,
      w: 11.6,
      h: 31,
      stages: [1,3],
      shrink: 0.94,
      belfry: { n: 1, w: 1.5, h: 0.82 },
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.6 },
      top: 'none',
      y: 0.02
    },
    { t: 'turned', at: [-1,-8], slot: 'trim', n: 8, layers: [[30.6,5.6],[31.1,6.6],[31.7,6.6]] },
    { t: 'tower', at: [-1,-8], n: 8, w: 9, y: 31.7, h: 4.6, stages: [1], belfry: { n: 2, w: 1, h: 0.75 }, top: 'none' },
    { t: 'turned', at: [-1,-8], slot: 'roof', n: 8, layers: [[36.2,6.4],[39.6,3.2],[40,3.2]] },
    { t: 'tower', at: [-1,-8], n: 8, w: 5.6, y: 39.8, h: 2.4, stages: [1], belfry: false, top: 'none' },
    { t: 'turned', at: [-1,-8], slot: 'roof', n: 8, layers: [[42.2,4],[46.6,0.25]] },
    { t: 'finial', at: [-1,46.4,-8], h: 3.4, style: 'spire' },
    { t: 'box', at: [-1,24,-13.7], size: [3.4,3.2,0.3], slot: 'wall', color: '2f6b5a', deg: 0 },
    { t: 'box', at: [-1,27.3,-13.7], size: [3.4,1.2,0.3], slot: 'wall', color: '8e2f34', deg: 0 },
    { t: 'colonnade', mass: 1, edges: [2], depth: 3, h: 4, bay: 4, r: 0.25 }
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
