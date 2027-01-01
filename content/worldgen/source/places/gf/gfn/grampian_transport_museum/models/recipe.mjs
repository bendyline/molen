// Grampian Transport Museum: Transport museum at Alford: large low sheds clad in brown with a deep dark roof edge, a yellow hall behind and a small cream hut facing the driving circuit.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grampian_transport_museum',
  title: 'Grampian Transport Museum',
  anchor: [-2.70151428,57.23337946],
  heading: -36.573,
  description: 'Transport museum at Alford: large low sheds clad in brown with a deep dark roof edge, a yellow hall behind and a small cream hut facing the driving circuit.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '96785a', trim: '4a3a30', roof: '6c6a66', base: '7d776c', glass: '34302c', door: '5a3f30' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  ground: false,
  masses: [
    {
      of: { ring: [[-11.6,-0.2],[-26.7,-0.2],[-26.5,22.9],[11.9,22.6],[11.8,-0.2]] },
      h: 5.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.08, color: '8c867a' },
      roof: { type: 'gable', pitch: 7, dir: 0, over: 0.25, maxGable: 30, gableColor: '4a3a30' }
    },
    {
      of: { rect: [0.1,-11,23.8,21.8,0] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 7, dir: 0, over: 0.25, maxGable: 30, gableColor: '4a3a30' }
    },
    {
      of: { rect: [19.6,-10.5,15.2,23,0] },
      h: 7,
      floors: 1,
      face: 'blank',
      color: 'c0a04e',
      roof: { type: 'gable', pitch: 6, dir: 0, over: 0.25, maxGable: 30, gableColor: '4a3a30' }
    },
    {
      of: { rect: [17.2,3.2,8.6,4.2,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      face: 'blank',
      color: 'e6dfa9',
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.6], h: 1.2, d: 0.14, color: '4a3a30' },
    { t: 'bands', mass: 1, ys: [5.4], h: 1.2, d: 0.14, color: '4a3a30' },
    { t: 'bands', mass: 2, ys: [5.9], h: 1.1, d: 0.14, color: '4a3a30' },
    { t: 'window', mass: 3, edge: 0, u: 0.14, y: 0.1, w: 0.9, h: 2.3, head: 'flat', surround: 'none' },
    { t: 'window', mass: 3, edge: 0, u: 0.45, y: 1.1, w: 1.3, h: 1.3, head: 'flat', surround: 'flat', frame: '4a3428' },
    { t: 'window', mass: 3, edge: 0, u: 0.76, y: 1.1, w: 1.3, h: 1.3, head: 'flat', surround: 'flat', frame: '4a3428' },
    { t: 'box', at: [17.2,3.38,3.6], size: [4,0.55,0.5], color: 'e6dfa9' },
    { t: 'rose', mass: 0, edge: 2, u: 0.91, y: 2.7, r: 0.55, petals: 4 },
    { t: 'door', mass: 0, edge: 2, u: 0.82, w: 1, h: 2.4, steps: 0, color: '77746e' },
    { t: 'door', mass: 2, edge: 2, u: 0.62, w: 3, h: 2.8, steps: 0, color: 'ded9cc' },
    { t: 'door', mass: 0, edge: 2, u: 0.3, w: 3.4, h: 3.4, steps: 0, color: '5a4636' },
    { t: 'window', mass: 0, edge: 1, u: 0.12, y: 1.4, w: 2.4, h: 1.3, head: 'flat', surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.38, y: 1.4, w: 2.4, h: 1.3, head: 'flat', surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.64, y: 1.4, w: 2.4, h: 1.3, head: 'flat', surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.9, y: 1.4, w: 2.4, h: 1.3, head: 'flat', surround: 'flat' }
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
