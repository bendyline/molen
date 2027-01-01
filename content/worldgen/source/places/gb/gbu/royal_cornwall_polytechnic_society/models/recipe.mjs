// Royal Cornwall Polytechnic Society: The Poly, home of the Royal Cornwall Polytechnic Society in Church Street, Falmouth: a narrow white rendered front with a banded ground floor, giant pilasters framing tall upper windows, a deep cornice and a parapet lettered with the society’s name, and a long hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_cornwall_polytechnic_society',
  title: 'Royal Cornwall Polytechnic Society',
  anchor: [-5.0683583,50.1536614],
  heading: 246.801,
  description: 'The Poly, home of the Royal Cornwall Polytechnic Society in Church Street, Falmouth: a narrow white rendered front with a banded ground floor, giant pilasters framing tall upper windows, a deep cornice and a parapet lettered with the society’s name, and a long hall behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[6.4,-18.71],[-6.11,-18.66],[-5.69,17.73],[-4.4,17.66],[-4.25,18.77],[5.9,19.37],[5.77,11.41]]}],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'e6e2d6', trim: 'f0ede4', roof: '5c636b', base: 'd0ccc0', glass: '303a42', door: '26282a' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.06 },
      cornice: 'band',
      corniceColor: 'f0ede4',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.08,
      y: 4.6,
      h: 6.2,
      floors: 1,
      face: 'blank',
      faces: { "1": { bay: 4.5, w: 1.2, h: 0.45 } },
      base: false,
      cornice: 'classical',
      corniceScale: 1.3,
      corniceColor: 'f0ede4',
      dentils: true,
      roof: { type: 'flat', parapet: 1.5, coping: 'f0ede4' }
    },
    {
      of: { rect: [0.1,-1,9.4,32,0] },
      y: 10.8,
      h: 0.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 13, dir: 90, gableColor: 'e6e2d6' }
    }
  ],
  parts: [
    { t: 'box', at: [-3.8,4.95,18.95], size: [0.65,5.7,0.24], deg: 3.4, color: 'f0ede4' },
    { t: 'box', at: [-0.84,4.95,19.12], size: [0.65,5.7,0.24], deg: 3.4, color: 'f0ede4' },
    { t: 'box', at: [2.42,4.95,19.32], size: [0.65,5.7,0.24], deg: 3.4, color: 'f0ede4' },
    { t: 'box', at: [5.38,4.95,19.49], size: [0.65,5.7,0.24], deg: 3.4, color: 'f0ede4' },
    { t: 'boxes', color: 'f0ede4', at: [[-3.8,10.35,19.03,0.95,0.35,0.4,3.4],[-3.8,4.75,19.03,0.9,0.3,0.4,3.4]] },
    { t: 'boxes', color: 'f0ede4', at: [[-0.84,10.35,19.2,0.95,0.35,0.4,3.4],[-0.84,4.75,19.2,0.9,0.3,0.4,3.4]] },
    { t: 'boxes', color: 'f0ede4', at: [[2.42,10.35,19.4,0.95,0.35,0.4,3.4],[2.42,4.75,19.4,0.9,0.3,0.4,3.4]] },
    { t: 'boxes', color: 'f0ede4', at: [[5.38,10.35,19.57,0.95,0.35,0.4,3.4],[5.38,4.75,19.57,0.9,0.3,0.4,3.4]] },
    {
      t: 'window',
      mass: 1,
      edge: 4,
      u: 0.2,
      y: 0.75,
      w: 1.35,
      h: 4.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'f0ede4',
      lights: [3,6],
      frame: 'f4f2ea'
    },
    {
      t: 'window',
      mass: 1,
      edge: 4,
      u: 0.5,
      y: 0.75,
      w: 1.35,
      h: 4.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'f0ede4',
      lights: [3,6],
      frame: 'f4f2ea'
    },
    {
      t: 'window',
      mass: 1,
      edge: 4,
      u: 0.8,
      y: 0.75,
      w: 1.35,
      h: 4.1,
      head: 'flat',
      surround: 'lintel',
      trim: 'f0ede4',
      lights: [3,6],
      frame: 'f4f2ea'
    },
    { t: 'box', at: [0.8,1.3,19.14], size: [10,0.09,0.1], deg: 3.4, color: 'bdb9ac' },
    { t: 'box', at: [0.8,2.1,19.14], size: [10,0.09,0.1], deg: 3.4, color: 'bdb9ac' },
    { t: 'box', at: [0.8,2.9,19.14], size: [10,0.09,0.1], deg: 3.4, color: 'bdb9ac' },
    { t: 'box', at: [0.8,3.7,19.14], size: [10,0.09,0.1], deg: 3.4, color: 'bdb9ac' },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.2,
      y: 0.9,
      w: 1.4,
      h: 2.7,
      head: 'flat',
      surround: 'flat',
      trim: 'f0ede4',
      lights: [3,4]
    },
    { t: 'door', mass: 0, edge: 4, u: 0.53, w: 1.7, h: 3.2 },
    { t: 'door', mass: 0, edge: 4, u: 0.8, w: 1.5, h: 3.2 },
    {
      t: 'sign',
      mass: 1,
      edge: 4,
      y: 6.4,
      h: 0.4,
      text: 'ROYAL CORNWALL\nPOLYTECHNIC SOCIETY',
      color: '6a2a2a',
      w: 9,
      d: 0.06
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
