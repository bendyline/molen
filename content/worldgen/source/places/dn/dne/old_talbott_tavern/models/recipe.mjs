// Old Talbott Tavern: Honey-colored stone tavern of the late 1700s: two gabled two-storey stone houses with tall end chimneys and dark red shutters, joined by a recessed section with a two-level wooden porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_talbott_tavern',
  title: 'Old Talbott Tavern',
  anchor: [-85.46754631,37.80902883],
  heading: 15.255,
  description: 'Honey-colored stone tavern of the late 1700s: two gabled two-storey stone houses with tall end chimneys and dark red shutters, joined by a recessed section with a two-level wooden porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'c2a878', trim: 'd8c9a0', roof: '4c4a49', base: 'a08a64', glass: '323a44', door: '6e2226' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [9.8,-2.7,12.6,23,0] },
      h: 7,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.1,
        h: 0.62,
        frame: '7a2a2c',
        trim: '7a2a2c',
        surround: 'lintel',
        shutters: { color: '5e2320', kind: 'panel' }
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.25 }
    },
    {
      of: { rect: [-1.3,-0.8,9.6,22.4,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, frame: '7a2a2c', trim: '7a2a2c', shutters: { color: '5e2320', kind: 'panel' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.25 }
    },
    {
      of: { rect: [-10.8,-3,9.4,22,0] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.05,
        frame: '7a2a2c',
        trim: '7a2a2c',
        surround: 'lintel',
        shutters: { color: '5e2320', kind: 'panel' }
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.25 }
    },
    {
      of: { rect: [-7,11.2,13.8,6.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', shutters: { color: '5e2320', kind: 'panel' } },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[9.8,-13.6,13.6,2,1,0],[9.8,8.2,13.6,2,1,0],[-10.8,-13.5,13,1.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[15.375000000000002,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[13.675,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[15.375000000000002,4.55,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[13.675,4.55,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[12.225000000000001,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[10.525000000000002,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[12.225000000000001,4.55,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[10.525000000000002,4.55,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[9.075000000000001,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[7.375000000000002,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[9.075000000000001,4.55,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[7.375000000000002,4.55,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[5.925000000000001,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[4.225000000000001,1.05,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[5.925000000000001,4.55,-14.28,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[4.225000000000001,4.55,-14.28,0.5,1.95,0.08,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-13.407142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-11.707142857142856,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-13.407142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-11.707142857142856,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-10.12142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-8.42142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-10.12142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-8.42142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-6.835714285714284,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-5.135714285714284,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-6.835714285714284,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-5.135714285714284,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-3.549999999999999,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-1.8499999999999996,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-3.549999999999999,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-1.8499999999999996,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,-0.26428571428571246,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,1.4357142857142868,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,-0.26428571428571246,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,1.4357142857142868,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,3.0214285714285687,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,4.7214285714285715,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,3.0214285714285687,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,4.7214285714285715,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,6.307142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,1.05,8.00714285714286,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,6.307142857142857,0.08,1.95,0.5,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7a2226',
      at: [[3.420000000000001,4.55,8.00714285714286,0.08,1.95,0.5,0]]
    },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-6.816666666666667,1.05,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-8.516666666666667,1.05,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-6.816666666666667,4.55,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-8.516666666666667,4.55,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-9.950000000000001,1.05,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-11.65,1.05,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-9.950000000000001,4.55,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-11.65,4.55,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-13.083333333333336,1.05,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-14.783333333333335,1.05,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-13.083333333333336,4.55,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[-14.783333333333335,4.55,-14.08,0.5,1.95,0.08,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,6.307142857142859,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,8.007142857142858,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,3.021428571428572,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,4.7214285714285715,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-0.2642857142857128,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,1.4357142857142873,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-3.5499999999999994,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-1.8499999999999992,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-6.835714285714285,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-5.135714285714286,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-10.121428571428572,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-8.421428571428573,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-13.407142857142857,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,1.05,-11.707142857142857,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,6.307142857142859,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,8.007142857142858,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,3.021428571428572,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,4.7214285714285715,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-0.2642857142857128,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,1.4357142857142873,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-3.5499999999999994,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-1.8499999999999992,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-6.835714285714285,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-5.135714285714286,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-10.121428571428572,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-8.421428571428573,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-13.407142857142857,0.08,1.95,0.5,0]] },
    { t: 'boxes', near: 2, slot: 'trim', color: '7a2226', at: [[16.18,4.55,-11.707142857142857,0.08,1.95,0.5,0]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '6e3a30',
      at: [[3.404,0,-14.05,0.22,2.98,0.22,180],[0.26800000000000024,0,-14.05,0.22,2.98,0.22,180],[-2.8679999999999994,0,-14.05,0.22,2.98,0.22,180],[-6.004,0,-14.05,0.22,2.98,0.22,180],[-1.2999999999999998,2.96,-13.1,9.6,0.24,2.2,180],[3.404,3.2,-14.05,0.22,2.98,0.22,180],[0.26800000000000024,3.2,-14.05,0.22,2.98,0.22,180],[-2.8679999999999994,3.2,-14.05,0.22,2.98,0.22,180],[-6.004,3.2,-14.05,0.22,2.98,0.22,180],[-1.2999999999999998,6.16,-13.1,9.6,0.24,2.2,180]]
    },
    {
      near: 1,
      t: 'rods',
      color: '6e3a30',
      lines: [[[3.404,3.75,-14.08],[-6.004,3.75,-14.08],0.06],[[3.404,4.2,-14.08],[-6.004,4.2,-14.08],0.06]]
    },
    { t: 'door', mass: 0, edge: 2, u: 0.2, w: 1.2, h: 2.6, head: 'round', steps: 1 }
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
