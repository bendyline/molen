// Karl May Museum: Villa Shatterhand, Karl May's house: a white Gründerzeit villa with a projecting bay, tall windows under hoods, balustraded balconies, a low hipped roof with a gabled attic window and the villa's name under the eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'karl_may_museum',
  title: 'Karl May Museum',
  anchor: [13.67336409,51.10277636],
  heading: -82.405,
  description: 'Villa Shatterhand, Karl May\'s house: a white Gründerzeit villa with a projecting bay, tall windows under hoods, balustraded balconies, a low hipped roof with a gabled attic window and the villa\'s name under the eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e6e2d8', trim: 'f0ede4', roof: '4c4a4a', base: '9a948a', glass: '3a3432', door: '4a3428' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-7.8,6.8],[7.4,6.8],[7.4,-5.9],[-7.8,-5.9]] },
      h: 11.2,
      floors: [3.9,3.8,3.5],
      face: { bay: 3.6, w: 1.25, h: 0.66, surround: 'lintel', frame: '6a4434', trim: 'f0ede4' },
      faces: { "2": 'blank' },
      base: { h: 1.2, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[-0.2,-5.5],[7.2,-5.5],[7.2,-6.8],[-0.2,-6.8]] },
      y: 0.02,
      h: 11.25,
      floors: [3.9,3.8,3.5],
      face: { bay: 6.4, w: 1.6, h: 0.72, head: 'segment', surround: 'hood', frame: '6a4434', trim: 'f0ede4' },
      base: { h: 1.2, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, x: 12.3, y: 4.7, w: 2.2, h: 2.2, lights: [3,2], head: 'flat', surround: 'lintel' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 8.899999999999999,
      y: 4.7,
      w: 2.2,
      h: 2.2,
      lights: [3,2],
      head: 'flat',
      surround: 'lintel'
    },
    { t: 'window', mass: 0, edge: 2, x: 12.3, y: 8.4, w: 2.2, h: 2, lights: [3,2], head: 'flat', surround: 'lintel' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 8.899999999999999,
      y: 8.4,
      w: 2.2,
      h: 2,
      lights: [3,2],
      head: 'flat',
      surround: 'lintel'
    },
    { t: 'window', mass: 0, edge: 2, x: 12.3, y: 1.6, w: 2.2, h: 1.9, lights: [3,2], head: 'flat', surround: 'flat' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 8.899999999999999,
      y: 1.6,
      w: 2.2,
      h: 1.9,
      lights: [3,2],
      head: 'flat',
      surround: 'flat'
    },
    { t: 'balcony', mass: 0, edge: 2, x: 11.1, w: 6.8, depth: 0.9, y: 3.9, color: 'f0ede4' },
    { t: 'balcony', mass: 0, edge: 2, x: 11.1, w: 6.8, depth: 0.9, y: 7.7, color: 'f0ede4' },
    { t: 'balcony', mass: 1, edge: 2, w: 3, depth: 0.7, y: 7.7, color: 'f0ede4' },
    { t: 'box', near: 1, at: [3.5,10.55,-6.86], size: [4.6,0.35,0.08], color: '8a7a50' },
    { t: 'dormers', mass: 0, edges: [2], n: 1, w: 2.4, h: 2.1, in: 0.3, roof: 'gable', color: 'f0ede4' },
    { t: 'door', mass: 0, edge: 3, w: 1.6, h: 3, y: 1.2 },
    { t: 'steps', mass: 0, edge: 3, n: 6, w: 2.4, h: 1.2, out: 1.6 },
    { t: 'chimneys', at: [[2.6,-0.5,15.4,0.7,0.7]], color: 'd8d0c0' }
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
