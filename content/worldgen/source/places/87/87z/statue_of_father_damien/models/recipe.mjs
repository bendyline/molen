// Statue of Father Damien: Marisol's Father Damien: a squat block of a cloaked priest with a flat brimmed hat, both hands on a cane, on a black stone pedestal over a stepped base.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_father_damien',
  title: 'Statue of Father Damien',
  anchor: [-157.856961,21.3076192],
  heading: 52,
  description: 'Marisol\'s Father Damien: a squat block of a cloaked priest with a flat brimmed hat, both hands on a cane, on a black stone pedestal over a stepped base.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-2.1,2.1],[2.1,2.1],[2.1,-2.1],[-2.1,-2.1]] },
      y: 0,
      h: 0.28,
      color: '2e3033',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-1.45,1.45],[1.45,1.45],[1.45,-1.45],[-1.45,-1.45]] },
      y: 0.28,
      h: 0.28,
      color: '26272a',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-0.72,0.62],[0.72,0.62],[0.72,-0.62],[-0.72,-0.62]] },
      y: 0.56,
      h: 1.15,
      color: '2e3033',
      slot: 'wall'
    },
    { t: 'box', at: [0,0.95,0.63], size: [0.95,0.42,0.04], color: '6c6a66', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'sculpt',
      at: [0,0],
      y: 1.71,
      h: 2.4,
      tall: 2.4,
      color: '565f66',
      shapes: [
        { box: [0.17,0.09,0.12], size: [0.22,0.18,0.44], round: 0.07, mirror: true, color: '434b52', k: 0.02 },
        { box: [0.2,0.25,0], size: [0.2,0.26,0.24], round: 0.05, mirror: true, color: '434b52', k: 0.02 },
        { box: [0,0.72,-0.04], size: [1.08,0.82,0.52], round: 0.04, k: 0.03 },
        { box: [0,1.25,-0.04], size: [1.01,0.55,0.5], round: 0.05, k: 0.16 },
        { box: [0,1.56,-0.05], size: [0.9,0.36,0.46], round: 0.13, k: 0.18 },
        { limb: [[-0.3,1.68,-0.05,0.18],[0,1.82,-0.04,0.2],[0.3,1.68,-0.05,0.18]], k: 0.09 },
        { box: [0,0.98,0.21], size: [0.36,1.34,0.12], round: 0.03, color: '6a747b', k: 0.008 },
        { box: [0.2,0.95,0.25], size: [0.04,1.45,0.1], round: 0.008, mirror: true, cut: true, k: 0.01 },
        { ball: [0,0.45,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { ball: [0,0.61,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { ball: [0,0.77,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { ball: [0,0.9299999999999999,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { ball: [0,1.09,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { ball: [0,1.25,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { ball: [0,1.41,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { ball: [0,1.57,0.28], r: 0.026, color: '434b52', k: 0.004 },
        { limb: [[0,1.8,0.02,0.13],[0,1.98,0.05,0.13]], k: 0.03 },
        { ball: [0,2.08,0.06], r: [0.175,0.2,0.18], color: '6a747b', k: 0.03 },
        { limb: [[0,2.09,0.22,0.03],[0,2.03,0.25,0.042]], color: '6a747b', k: 0.015 },
        { limb: [[-0.1,2.135,0.22,0.016],[0.1,2.135,0.22,0.016]], color: '434b52', k: 0.008 },
        { ball: [0,2.24,0.04], r: [0.39,0.035,0.37], color: '434b52', k: 0.01 },
        { ball: [0,2.29,0.03], r: [0.2,0.11,0.2], color: '434b52', k: 0.02 },
        { limb: [[0.24,1.3,0.2,0.085],[0.06,1.18,0.36,0.055]], mirror: true, color: '6a747b', k: 0.012 },
        { ball: [0,1.18,0.39], r: [0.1,0.07,0.07], color: '434b52', k: 0.01 },
        { limb: [[0,0.04,0.5,0.03],[0,1.2,0.39,0.03]], k: 0.004, color: '434b52' }
      ],
      detail: 3
    }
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
