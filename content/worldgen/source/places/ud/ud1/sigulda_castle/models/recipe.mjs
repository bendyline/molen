// Sigulda Castle: Sigulda New Castle of 1878–81, a neo-Gothic manor of rough fieldstone with pale dressings and a toothed cornice, and at its front an octagonal tower with a pale crenellated top, small lantern and flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sigulda_castle',
  title: 'Sigulda Castle',
  anchor: [24.85014964,57.16554074],
  heading: -23.962,
  description: 'Sigulda New Castle of 1878–81, a neo-Gothic manor of rough fieldstone with pale dressings and a toothed cornice, and at its front an octagonal tower with a pale crenellated top, small lantern and flag.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.72,-9.17],[-20.19,5.86],[-15.2,5.78],[-15.15,6.86],[-13.34,8.37],[-9.71,8.57],[-8.05,6.83],[-7.95,5.81],[9.3,5.67],[9.26,6.54],[18.47,6.57],[18.63,2.21],[20.15,1.99],[20.39,-2.14],[18.65,-2.22],[18.57,-8.81]]
    }
  ],
  parts: [],
  ground: {
    x: -24.5,
    z: -13.5,
    step: 6,
    nx: 10,
    h: [-1.8,-1.4,-0.9,-0.6,-0.2,0,0.3,0.5,0.6,0.6,-1.7,-1.3,-0.9,-0.5,-0.2,0.1,0.4,0.6,0.7,0.8,-1.6,-1.2,-0.8,-0.4,-0.1,0.3,0.5,0.7,0.8,0.9,-1.4,-1,-0.6,-0.2,0.1,0.4,0.6,0.8,0.9,1.1,-1.2,-0.8,-0.4,-0.1,0.3,0.6,0.8,1,1.1,1.2,-1,-0.6,-0.2,0.2,0.5,0.8,1,1.1,1.2,1.4]
  }
};

const design = {
  front: 7,
  tone: { wall: '8e8880', trim: 'd8d4ca', roof: '6a747e', base: '6e6a64', door: '5a3a26' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: [4,3.8,1.8],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.2,
        h: 0.58,
        lights: [2,2],
        surround: 'flat',
        frame: '6a4a38',
        trim: 'd8d4ca',
        rows: {
          "2": { style: 'georgian', bay: 3.2, w: 0.9, h: 0.55, lights: [2,1], surround: 'flat', frame: '6a4a38', trim: 'd8d4ca' }
        }
      },
      courses: [1,2],
      cornice: 'corbel',
      corniceColor: 'd8d4ca',
      quoins: 'd8d4ca',
      base: { h: 0.6, color: '6e6a64' },
      roof: { type: 'hip', pitch: 17, over: 0.3 }
    },
    {
      of: { circle: [-11.7,5,4,8,22.5] },
      h: 14.6,
      floors: [4,3.8,3.4,3.4],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.1,
        h: 0.58,
        lights: [2,2],
        surround: 'flat',
        frame: '6a4a38',
        trim: 'd8d4ca',
        n: 1
      },
      courses: [1,2,3],
      cornice: 'corbel',
      corniceColor: 'd8d4ca',
      base: { h: 0.6, color: '6e6a64' },
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { circle: [-11.7,5,3.1,8,22.5] },
      y: 14.6,
      h: 4.2,
      floors: 1,
      color: 'd8d4ca',
      face: { style: 'arched', n: 1, w: 0.8, h: 0.62, edge: 0.1, frame: '6a4a38', trim: 'd8d4ca' },
      cornice: 'corbel',
      corniceColor: 'd8d4ca',
      base: false,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.5, gap: 0.4, h: 0.4 }, coping: 'd8d4ca' }
    },
    {
      of: { circle: [-11.7,5,2,8,22.5] },
      y: 18.8,
      h: 2.6,
      floors: 1,
      color: 'd8d4ca',
      face: { style: 'arched', n: 1, w: 0.8, h: 0.62, edge: 0.1, frame: '6a4a38', trim: 'd8d4ca' },
      cornice: 'corbel',
      corniceColor: 'd8d4ca',
      base: false,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.5, gap: 0.4, h: 0.4 }, coping: 'd8d4ca' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 1, edges: 'all', y: 14.8, h: 1, color: 'd8d4ca' },
    { t: 'clock', at: [-11.7,8.72], deg: 0, y: 12.3, r: 0.65 },
    { t: 'cupola', at: [-11.7,5], y: 21.4, r: 1, drum: 0.5, rise: 0.9, dome: '8a9096' },
    { t: 'flag', at: [-11.7,5], y: 22.8, h: 3, color: '8a2a30' },
    { t: 'door', mass: 1, edge: 1, w: 1.8, h: 3.2, head: 'round', color: '5a3a26', steps: 2 },
    { t: 'door', mass: 0, edge: 7, x: 9, w: 1.6, h: 3, color: '5a3a26', steps: 2 },
    {
      t: 'chimneys',
      at: [[-4,-3,13.6,1.2,0.9],[3,-3,13.8,1.2,0.9],[9,-3,13.6,1.2,0.9],[13,1,13,1,0.8],[-16,-4,13,1.2,0.9]]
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
