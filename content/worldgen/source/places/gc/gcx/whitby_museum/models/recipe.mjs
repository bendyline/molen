// Whitby Museum: Whitby Museum and Pannett Art Gallery in Pannett Park: a low brick building with a white columned entrance porch up a flight of steps, lettered frieze, and a big dark metal hipped roof rising behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'whitby_museum',
  title: 'Whitby Museum',
  anchor: [-0.62144964,54.48542021],
  heading: 45,
  description: 'Whitby Museum and Pannett Art Gallery in Pannett Park: a low brick building with a white columned entrance porch up a flight of steps, lettered frieze, and a big dark metal hipped roof rising behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.12,19.92],[-13.75,12.2],[-6.88,12.44],[-7,15.75],[-1.24,15.87],[-1,11.7],[11.14,12.08],[10.9,17.23],[19.74,17.47],[20.1,10.23],[22.06,10.24],[22.68,-3.63],[19.98,-3.63],[20.59,-19.69],[11.89,-20.06],[11.76,-16.99],[-20.99,-18.1],[-21.47,-3.87],[-17.92,-3.75],[-18.29,5.94],[-22.1,5.82],[-22.46,19.68]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 5,
  tone: { wall: '8c4c3a', trim: 'e8e6de', roof: '4c5158', base: '9a8d7c', glass: '2f3b45', door: '2c2c2e' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 5, w: 1.4, h: 0.5, frame: 'e8e6de' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      corniceColor: 'e8e6de',
      roof: { type: 'flat', parapet: 0.4, coping: true }
    },
    {
      of: { rect: [-1,-2.6,20,27.6,0] },
      y: 4.6,
      h: 1.5,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '3f434a',
      roof: { type: 'hip', pitch: 29, over: 0.7 }
    },
    {
      of: { rect: [-16.4,-5.5,10.4,20,0] },
      y: 4.6,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.2 }
    },
    {
      of: { rect: [14.6,-5.5,10.4,20,0] },
      y: 4.6,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 5,
      x: 5,
      w: 15,
      depth: 6.4,
      h: 5,
      n: 6,
      r: 0.28,
      order: 'doric',
      ped: 0,
      color: 'f0eee6'
    },
    { t: 'box', at: [-1,5.55,18.6], size: [9,0.34,0.12], color: '5c5a55' },
    { t: 'door', mass: 0, edge: 5, x: 5, w: 2.4, h: 3.2, color: '232325', lights: [2,2] },
    { t: 'window', mass: 0, edge: 5, x: 8.3, y: 1, w: 1.3, h: 2.4, frame: 'eeece4', lights: [3,4] },
    { t: 'window', mass: 0, edge: 5, x: 1.6999999999999997, y: 1, w: 1.3, h: 2.4, frame: 'eeece4', lights: [3,4] },
    { t: 'steps', mass: 0, edge: 3, w: 5, n: 7, h: 1.2, out: 0.45 }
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
