// Kylling Bridge: Kylling Bridge: one great granite arch over the Rauma gorge with rows of small arched openings in its spandrels and a larger arch at each end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kylling_bridge',
  title: 'Kylling Bridge',
  anchor: [8.05958967,62.33811695],
  heading: -16.77122,
  description: 'Kylling Bridge: one great granite arch over the Rauma gorge with rows of small arched openings in its spandrels and a larger arch at each end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '807d74', wall: '807d74', trim: '95928a' },
  mat: { base: 'stone_granite', wall: 'stone_granite', trim: 'stone_granite' },
  profile: [[-38.122,0,0],[-16.861,0,2.23],[1.817,0,2.636],[13.503,0,1.981],[38.122,0,0]],
  masses: [],
  parts: [
    {
      t: 'archbridge',
      w: 4.3,
      parapet: false,
      ring: 0.45,
      ringColor: '95928a',
      color: '807d74',
      deck: '6a665e',
      path: [[-22,0,0],[25.5,0,0]],
      drop: 2.6,
      spans: [[-18.9,3.2,1.6,0.9],[-13.9,3.1,1.55,0.9],[-8.7,2.8,1.4,0.9],[11.9,2.8,1.4,0.9],[17,3,1.5,0.9],[21.9,3.2,1.6,0.9]]
    },
    {
      t: 'archbridge',
      w: 4.3,
      parapet: false,
      ring: 0.45,
      ringColor: '95928a',
      color: '807d74',
      deck: '6a665e',
      path: [[-38.122,0,0],[-22,0,0]],
      drop: 24,
      spans: [[-29.5,9.6,4.8,1.3]],
      course: { h: 0.35, out: 0.25 }
    },
    {
      t: 'archbridge',
      w: 4.3,
      parapet: false,
      ring: 0.45,
      ringColor: '95928a',
      color: '807d74',
      deck: '6a665e',
      path: [[25.5,0,0],[38.122,0,0]],
      drop: 24,
      spans: [[31.3,7.4,3.7,1.3]],
      course: { h: 0.35, out: 0.25 }
    },
    { t: 'cable', from: [-19.5,-17,0], to: [21.5,-17,0], sag: -12.6, box: [5,1.3], color: '9a978f' },
    { t: 'box', at: [-21,-16.8,0], size: [0.99,14.25,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-16.375,-14.24,0], size: [1.839999999999996,11.69,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-11.7875,-9.54,0], size: [1.115,6.99,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-10.6625,-8.68,0], size: [1.115,6.13,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-6.31111111111111,-6.27,0], size: [1.9677777777777778,3.72,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-4.333333333333332,-5.4,0], size: [1.967777777777777,2.85,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-2.355555555555555,-4.77,0], size: [1.9677777777777778,2.22,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-0.37777777777777777,-4.37,0], size: [1.967777777777777,1.82,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [1.5999999999999996,-4.28,0], size: [1.9677777777777778,1.73,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [3.5777777777777775,-4.58,0], size: [1.9677777777777778,2.03,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [5.5555555555555545,-5.12,0], size: [1.967777777777776,2.57,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [7.533333333333331,-5.9,0], size: [1.9677777777777778,3.35,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [9.51111111111111,-6.91,0], size: [1.9677777777777778,4.36,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [14.4,-10.5,0], size: [2.1899999999999995,7.95,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [19.4,-15.37,0], size: [1.7899999999999971,12.82,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [24.25,-16.8,0], size: [1.49,14.25,4.3], deg: 0, color: '807d74' },
    { t: 'box', at: [-21,-22,0], size: [3.4,21.4,5.2], deg: 0, color: '807d74' },
    { t: 'box', at: [23.6,-22,0], size: [3.6,21.4,5.2], deg: 0, color: '807d74' },
    {
      t: 'deck',
      path: [[-38.122,0,0],[-16.861,0,2.23],[1.817,0,2.636],[13.503,0,1.981],[38.122,0,0]],
      w: 4.9,
      thick: 0.35,
      color: '95928a',
      deck: '6a665e',
      tracks: 1,
      parapet: { style: 'rail', h: 1.1, bars: [0.55,1], every: 2.4, color: '3f4140' }
    }
  ],
  bury: 0.9,
  raise: { by: [3.2, -0.010493, 0], foot: -24, top: -1.5 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
