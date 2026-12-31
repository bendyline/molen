// Nicholas Jarrot Mansion: A tall Federal house of dark red brick with seven white windows across, a white cornice and chimneys in its gable ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nicholas_jarrot_mansion',
  title: 'Nicholas Jarrot Mansion',
  anchor: [-90.18736574,38.57004449],
  heading: 7.125,
  description: 'A tall Federal house of dark red brick with seven white windows across, a white cornice and chimneys in its gable ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.94,-5.24],[-7.51,5.78],[8.45,5.42],[8.24,-5.61]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: '8a4f42', trim: 'efebe0', roof: '514c47', base: 'b9b3a4', glass: '39454d', door: 'f0ede4', wall2: '8a4f42' },
  mat: { wall: 'brick', roof: 'shingle_cedar', wall2: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 7.8,
      floors: [4,3.6],
      face: { style: 'georgian', n: 5, w: 1.15, h: 0.66, surround: 'flat' },
      faces: {
        "1": { style: 'georgian', n: 7, w: 1.1, h: 0.66 },
        "3": { style: 'georgian', n: 7, w: 1.1, h: 0.66, surround: 'flat' }
      },
      base: { h: 1, out: 0.08 },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, verge: 'board', gableColor: '8a4f42' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, y: 1, w: 1.15, h: 2.5 },
    { t: 'steps', mass: 0, edge: 3, n: 6, w: 2.2, h: 1, out: 1.8, color: '6a4a36' },
    { t: 'window', edge: 0, x: 4.1, y: 8.5, w: 0.8, h: 1.1, head: 'flat' },
    { t: 'window', edge: 0, x: 6.9, y: 8.5, w: 0.8, h: 1.1, head: 'flat' },
    { t: 'window', edge: 2, x: 4.1, y: 8.5, w: 0.8, h: 1.1, head: 'flat' },
    { t: 'window', edge: 2, x: 6.9, y: 8.5, w: 0.8, h: 1.1, head: 'flat' },
    { t: 'chimneys', at: [[-7.4,0,12.6,0.8,1.4],[7.9,0,12.6,0.8,1.4]] }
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
