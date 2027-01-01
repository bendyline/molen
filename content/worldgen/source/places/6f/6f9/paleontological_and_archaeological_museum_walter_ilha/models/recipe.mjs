// Paleontological and Archaeological Museum Walter Ilha: The Walter Ilha Paleontology and Archaeology Museum in Mata, Brazil: a two-storey pink street-front house with a raised parapet, pale corner pilasters, tall white windows, two doors, painted name boards between the floors and an outside stair at one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paleontological_and_archaeological_museum_walter_ilha',
  title: 'Paleontological and Archaeological Museum Walter Ilha',
  anchor: [-54.28446383,-29.63506856],
  heading: -63.435,
  description: 'The Walter Ilha Paleontology and Archaeology Museum in Mata, Brazil: a two-storey pink street-front house with a raised parapet, pale corner pilasters, tall white windows, two doors, painted name boards between the floors and an outside stair at one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-10.04,-8.04],[-9.92,7.29],[9.8,7.29],[9.69,-8.03]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c7939a', trim: 'dcc2c2', roof: '8a5a4a', base: 'a8888a', glass: '3c4448', door: 'd8d8d0' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 7.8,
      floors: 2,
      face: { style: 'classical', bay: 3.8, w: 1.1, h: 0.5, surround: 'flat' },
      faces: { "0": 'blank' },
      base: { h: 0.5, out: 0.06, color: 'a8888a' },
      cornice: 'simple',
      corniceColor: 'dcc2c2',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3,
      y: 4.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'dcc2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.65,
      y: 4.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'dcc2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 12.3,
      y: 4.9,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'eeeae0',
      trim: 'dcc2c2'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.65,
      y: 1.3,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'eeeae0',
      trim: 'dcc2c2'
    },
    { t: 'door', mass: 0, edge: 0, x: 3, w: 1.2, h: 2.8, steps: 1, color: 'dcdcd4', surround: 'dcc2c2' },
    { t: 'door', mass: 0, edge: 0, x: 12.3, w: 1.2, h: 2.8, steps: 1, color: 'dcdcd4', surround: 'dcc2c2' },
    { t: 'box', at: [-10.05,3.55,-4.6], size: [0.1,1.15,4.6], color: 'e8e6e0' },
    { t: 'box', at: [-10.05,3.45,0.2], size: [0.1,1.35,4], color: 'c8c6c0' },
    { t: 'box', at: [-10.05,3.55,4.7], size: [0.1,1.05,4.4], color: '6a3428' },
    {
      t: 'sign',
      at: [-10.13,-4.6],
      deg: 90,
      y: 4.2,
      h: 0.34,
      text: 'MUSEU PALEONTOLOGICO',
      color: '6a3020',
      w: 4.3,
      near: 2
    },
    {
      t: 'sign',
      at: [-10.13,-4.6],
      deg: 90,
      y: 3.7,
      h: 0.32,
      text: 'FERNANDO FERRARI',
      color: '222222',
      w: 4.3,
      near: 2
    },
    { t: 'sign', at: [-10.13,4.7], deg: 90, y: 3.9, h: 0.4, text: 'WALTER ILHA', color: 'e8c860', w: 4, near: 2 },
    { t: 'box', at: [-10.02,0,-8], size: [0.45,8.6,0.55], color: 'dcc2c2' },
    { t: 'box', at: [-10.02,0,7.3], size: [0.45,8.6,0.55], color: 'dcc2c2' },
    { t: 'box', at: [-10.02,8.6,-8], size: [0.5,0.45,0.6], color: 'dcc2c2' },
    { t: 'box', at: [-10.02,8.6,7.3], size: [0.5,0.45,0.6], color: 'dcc2c2' },
    { t: 'rods', lines: [[[-10.1,5.6,6.6],[-11.4,7,6.4],0.03],[[-10.1,5.6,6.9],[-11.3,6.8,7.4],0.03]], color: '8a8a8a' },
    { t: 'box', at: [-11,5.9,6.45], size: [0.08,0.7,0.7], color: '3a7a4a' },
    { t: 'box', at: [-10.9,5.75,7.2], size: [0.08,0.7,0.7], color: 'b84030' },
    { t: 'box', at: [-7.6,0,-8.75], size: [0.52,0.3,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-7.08,0,-8.75], size: [0.52,0.6,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-6.56,0,-8.75], size: [0.52,0.8999999999999999,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-6.039999999999999,0,-8.75], size: [0.52,1.2,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-5.52,0,-8.75], size: [0.52,1.5,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-5,0,-8.75], size: [0.52,1.7999999999999998,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-4.4799999999999995,0,-8.75], size: [0.52,2.1,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-3.9599999999999995,0,-8.75], size: [0.52,2.4,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-3.4399999999999995,0,-8.75], size: [0.52,2.6999999999999997,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-2.92,0,-8.75], size: [0.52,3,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-2.3999999999999995,0,-8.75], size: [0.52,3.3,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-1.879999999999999,0,-8.75], size: [0.52,3.5999999999999996,1.4], color: 'b8a0a0' },
    { t: 'box', at: [-1.3599999999999994,0,-8.75], size: [0.52,3.9,1.4], color: 'b8a0a0' },
    { t: 'rods', lines: [[[-7.8,1.2,-9.4],[-1,5.1,-9.4],0.06],[[-1,5.1,-9.4],[9.5,5.1,-9.4],0.06]], color: '6a6060' },
    { t: 'box', at: [3.8,3.75,-8.9], size: [11.6,0.2,1.8], color: 'b8a0a0' },
    { t: 'canopy', mass: 0, edge: 3, x: 9.5, y: 6.6, w: 19, depth: 1.6, color: '8a6a62' }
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
