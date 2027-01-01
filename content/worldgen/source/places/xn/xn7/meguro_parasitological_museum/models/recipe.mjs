// Meguro Parasitological Museum: A narrow six-storey house faced in grey-purple tiles with ribbon windows, the letters MPM on top and steps with a steel railing up to the glazed museum entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'meguro_parasitological_museum',
  title: 'Meguro Parasitological Museum',
  anchor: [139.70667123,35.63170716],
  heading: 75.964,
  description: 'A narrow six-storey house faced in grey-purple tiles with ribbon windows, the letters MPM on top and steps with a steel railing up to the glazed museum entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.61,1.66],[-5.07,1.54],[-4.91,3.83],[7.1,3.83],[7.16,-4.4],[-6.67,-4.11]]}], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '8a7e82', wall2: 'b9b4b0', trim: 'd4d0cc', roof: '77736f', base: '6e6468', glass: '3a4a58', door: '262c30' },
  mat: { wall: 'tile_ceramic', wall2: 'concrete_panel', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 20,
      floors: [4.2,3.1,3.1,3.1,3.1,3.1],
      face: 'blank',
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 5, y: 5, w: 4.6, h: 1.6, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 5, y: 8.1, w: 4.6, h: 1.6, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 5, y: 11.2, w: 4.6, h: 1.6, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 5, y: 14.3, w: 4.6, h: 1.6, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 5, y: 17.4, w: 4.6, h: 1.6, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 5, w: 6, h: 1.4, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 8.1, w: 6, h: 1.4, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 11.2, w: 6, h: 1.4, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 14.3, w: 6, h: 1.4, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 17.4, w: 6, h: 1.4, head: 'flat', lights: [4,1], frame: 'd4d0cc' },
    { t: 'relief', mass: 0, edge: 5, y: 3.2, h: 1.6, w: 5.7, d: 0.55, color: '5c5560' },
    { t: 'sign', mass: 0, edge: 5, y: 3.75, h: 0.45, text: 'MPM MUSEUM', color: 'eeeae6', w: 4.8 },
    { t: 'sign', mass: 0, edge: 5, y: 19.2, h: 0.8, text: 'MPM', color: 'eeeae6' },
    { t: 'door', mass: 0, edge: 5, w: 2.6, h: 2.5, y: 0.6, color: '262c30' },
    { t: 'window', mass: 0, edge: 3, y: 5, w: 3.4, h: 1.3, head: 'flat', lights: [3,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 3, y: 8.1, w: 3.4, h: 1.3, head: 'flat', lights: [3,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 3, y: 11.2, w: 3.4, h: 1.3, head: 'flat', lights: [3,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 3, y: 14.3, w: 3.4, h: 1.3, head: 'flat', lights: [3,1], frame: 'd4d0cc' },
    { t: 'window', mass: 0, edge: 3, y: 17.4, w: 3.4, h: 1.3, head: 'flat', lights: [3,1], frame: 'd4d0cc' },
    { t: 'steps', mass: 0, edge: 5, w: 2.8, h: 0.6, n: 4, out: 1 }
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
