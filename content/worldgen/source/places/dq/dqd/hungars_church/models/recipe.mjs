// Hungars Church: Hungars Church: a plain Colonial red brick box with a steep dark gable roof, four tall round-headed white windows on each side, and on the west gable two arched white doors under one arched window, iron wall anchors and a small cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hungars_church',
  title: 'Hungars Church',
  anchor: [-75.92389671,37.44626611],
  heading: 87.51044708,
  description: 'Hungars Church: a plain Colonial red brick box with a steep dark gable roof, four tall round-headed white windows on each side, and on the west gable two arched white doors under one arched window, iron wall anchors and a small cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.76,11.6],[7.04,-11.16],[-7.43,-11.31],[-7.47,11.47]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8a5443', trim: 'e8e6de', roof: '55534f', base: '75483a', glass: '39434e', door: 'e6e4dc' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 1,
      face: {
        style: 'arched',
        n: 4,
        w: 2,
        h: 0.66,
        sillAt: 0.2,
        head: 'round',
        surround: 'arch',
        trim: 'a1503c',
        frame: 'e8e6de',
        lights: [3,6]
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      corniceColor: 'e8e6de',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.35, gableColor: '8a5443', verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, x: 3.8, w: 1.9, h: 3.9, head: 'round', surround: 'e8e6de', color: 'e6e4dc' },
    {
      t: 'door',
      mass: 0,
      edge: 3,
      x: 10.399999999999999,
      w: 1.9,
      h: 3.9,
      head: 'round',
      surround: 'e8e6de',
      color: 'e6e4dc'
    },
    { t: 'window', mass: 0, edge: 3, y: 5.2, w: 1.8, h: 3.2, head: 'round', frame: 'e8e6de', lights: [3,5] },
    { t: 'box', at: [-3.5999999999999996,4.05,11.6], size: [0.3,0.45,0.14], color: 'e8e6de', near: 1 },
    { t: 'box', at: [3,4.05,11.6], size: [0.3,0.45,0.14], color: 'e8e6de', near: 1 },
    { t: 'box', at: [-0.3,8.45,11.6], size: [0.3,0.45,0.14], color: 'e8e6de', near: 1 },
    {
      t: 'rods',
      color: '2a2622',
      lines: [
        [[-3.6999999999999997,6.65,11.62],[-2.9,7.75,11.62],0.06],
        [[-2.9,6.65,11.62],[-3.6999999999999997,7.75,11.62],0.06]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: '2a2622',
      lines: [
        [[2.3000000000000003,6.65,11.62],[3.1,7.75,11.62],0.06],
        [[3.1,6.65,11.62],[2.3000000000000003,7.75,11.62],0.06]
      ],
      near: 1
    },
    { t: 'finial', at: [-0.3,11.5], y: 11.6, h: 1.3, kind: 'cross', color: '33302c' }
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
