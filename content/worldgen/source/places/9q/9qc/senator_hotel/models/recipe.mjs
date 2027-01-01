// The Senator Hotel: The Hotel Senator in Sacramento: a cream U-shaped block of two wings with square windows and a broad bracketed cornice over a tall arcaded base of pinkish stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'senator_hotel',
  title: 'The Senator Hotel',
  anchor: [-121.49203395,38.57783924],
  heading: 18.825,
  description: 'The Hotel Senator in Sacramento: a cream U-shaped block of two wings with square windows and a broad bracketed cornice over a tall arcaded base of pinkish stone.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-25.72,22.76],[25.36,22.85],[25.71,-23.14],[-25.81,-23.09]]}],
  parts: [
    {
      ring: [[-8.76,-11.39],[9.26,-11.37],[9.3,17.72],[25.62,17.83],[25.71,-23.14],[-25.81,-23.09],[-25.68,17.81],[-8.71,17.7]]
    }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd4c8b0', trim: 'e3dac6', base: 'a48a74', roof: '77736c', glass: '2b343c', door: '3a2a20' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 1,
      slot: 'base',
      face: { style: 'arched', bay: 4.2, w: 2.7, h: 0.82, sillAt: 0.08, lights: [3,4], surround: 'arch', trim: 'c2ab92' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      grow: -0.25,
      y: 8.6,
      h: 26,
      floors: [3.2,3.2,3.2,3.2,3.2,3.2,3.2,3.6],
      face: {
        bay: 3.3,
        w: 1.25,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { surround: 'lintel' }, "7": { head: 'round', surround: 'arch', h: 0.68 } }
      },
      courses: [1,7],
      base: false,
      cornice: 'classical',
      corniceScale: 1.9,
      dentils: true,
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 3.4, h: 6, head: 'round', surround: 'arch' },
    { t: 'canopy', edge: 0, w: 5, depth: 2.2, y: 3.6, color: '3b332c' }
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
