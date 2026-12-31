// Barnbougle Castle: Barnbougle Castle: a tall square-built house of grey-brown stone on the Forth shore, three storeys and an attic under steep slate roofs, ringed by crow-stepped gables with finials and tall chimneys, with an oriel on the long front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barnbougle_castle',
  title: 'Barnbougle Castle',
  anchor: [-3.33434887,55.99246427],
  heading: 4.57392126,
  description: 'Barnbougle Castle: a tall square-built house of grey-brown stone on the Forth shore, three storeys and an attic under steep slate roofs, ringed by crow-stepped gables with finials and tall chimneys, with an oriel on the long front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-12.25,9.47],[12.38,9.51],[12.39,-9.26],[-12.23,-9.12]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8e8371', trim: 'a2977f', roof: '454a52', base: '746b5c', glass: '2f373e', door: '3c2f24' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [4.2,4,3.8],
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.2,
        h: 0.6,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        trim: 'a2977f',
        frame: '5a564e'
      },
      base: { h: 0.9, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 48, over: 0.25, top: 5.4 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 0, u: 0.17, w: 6.4, h: 0.9, rise: 3.8, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 0, u: 0.76, w: 6.4, h: 0.9, rise: 3.8, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 2, u: 0.22, w: 6.4, h: 0.9, rise: 3.8, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 2, u: 0.78, w: 6.4, h: 0.9, rise: 3.8, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 1, u: 0.26, w: 6.6, h: 0.9, rise: 3.9, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 1, u: 0.75, w: 6.6, h: 0.9, rise: 3.9, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 3, u: 0.25, w: 6.6, h: 0.9, rise: 3.9, out: 0.15, window: true },
    { t: 'gable', mass: 0, edge: 3, u: 0.74, w: 6.6, h: 0.9, rise: 3.9, out: 0.15, window: true },
    { t: 'bay', mass: 0, edge: 0, u: 0.55, w: 2.6, depth: 1, y: 5, h: 6.4, shape: 'cant', floors: 2, roof: 'hip' },
    { t: 'door', mass: 0, edge: 0, u: 0.36, w: 1.7, h: 2.9, head: 'round', surround: 'arch' },
    {
      t: 'chimneys',
      at: [[-8.1,9,19.4,1.8,0.9],[6.4,9,19.4,1.8,0.9],[-6.9,-8.7,19.4,1.8,0.9],[6.9,-8.7,19.4,1.8,0.9],[-11.8,-4.4,20,0.9,1.8],[-11.8,4.6,20,0.9,1.8],[11.8,-4.4,20,0.9,1.8],[11.8,4.8,20,0.9,1.8]],
      color: '877c6a',
      pots: 3
    },
    { t: 'turret', mass: 0, corner: 1, w: 2.4, h: 6, y: 8.4, corbel: 1.6 }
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
