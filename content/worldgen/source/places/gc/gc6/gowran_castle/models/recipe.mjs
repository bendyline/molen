// Gowran Castle: Gowran Castle: a plain Regency country house of pale ashlar, two tall storeys over a low basement, round-arched recesses on the ground floor of its side, a shallow hipped slate roof with chimneys, a pedimented centre and a canted porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gowran_castle',
  title: 'Gowran Castle',
  anchor: [-7.0610506,52.6285331],
  heading: -0.07035,
  description: 'Gowran Castle: a plain Regency country house of pale ashlar, two tall storeys over a low basement, round-arched recesses on the ground floor of its side, a shallow hipped slate roof with chimneys, a pedimented centre and a canted porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.35,7.98],[11.37,8.01],[11.34,-7.98],[-11.38,-8.01]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bcb29e', trim: 'ddd6c6', base: '9c9482', roof: '5f656c', glass: '2f3940', door: 'ecebe4' },
  mat: { wall: 'stone_ashlar', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10.2,
      floors: [1.6,4.6,4],
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.3,
        trim: 'ddd6c6',
        frame: 'ecebe4',
        lights: [3,4],
        rows: {
          "0": { h: 0.4, w: 1, surround: 'none' },
          "1": { head: 'round', surround: 'arch', h: 0.74, w: 1.5 },
          "2": { h: 0.55, surround: 'hood', head: 'flat', w: 1.25 }
        }
      },
      faces: {
        "0": {
          style: 'georgian',
          bay: 3,
          w: 1.3,
          trim: 'ddd6c6',
          frame: 'ecebe4',
          lights: [3,4],
          rows: {
            "0": { h: 0.4, w: 1, surround: 'none' },
            "1": { h: 0.62, surround: 'flat', head: 'flat' },
            "2": { h: 0.55, surround: 'flat', head: 'flat', w: 1.25 }
          }
        }
      },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [1.2,7.9,10.4,1,0] },
      y: 0.02,
      h: 10.23,
      floors: [1.6,4.6,4],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.3,
        trim: 'ddd6c6',
        frame: 'ecebe4',
        lights: [3,4],
        rows: {
          "0": { h: 0.4, w: 1, surround: 'none' },
          "1": { h: 0.62, surround: 'flat', head: 'flat' },
          "2": { h: 0.55, surround: 'flat', head: 'flat', w: 1.25 }
        }
      },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.35 }
    }
  ],
  parts: [
    { t: 'bay', mass: 1, edge: 0, w: 6.2, depth: 2, h: 5.2, y: 0, floors: 1, shape: 'cant', roof: 'flat' },
    { t: 'door', at: [1.2,10.52], deg: 0, y: 1.6, w: 1.3, h: 3, head: 'round', surround: 'arch', steps: 0 },
    { t: 'steps', at: [1.2,10.55], deg: 0, w: 2.6, n: 7, h: 1.6, out: 2.6 },
    { t: 'boxes', at: [[0,0,-8.9,2.6,1.6,1.8]], color: 'a89f8c', slot: 'trim' },
    {
      t: 'boxes',
      at: [[-1.55,0,-8.9,0.44,1.33,1.6],[-1.97,0,-8.9,0.44,1.11,1.6],[-2.39,0,-8.9,0.44,0.89,1.6],[-2.81,0,-8.9,0.44,0.67,1.6],[-3.23,0,-8.9,0.44,0.45,1.6],[-3.6500000000000004,0,-8.9,0.44,0.23,1.6],[1.55,0,-8.9,0.44,1.33,1.6],[1.97,0,-8.9,0.44,1.11,1.6],[2.39,0,-8.9,0.44,0.89,1.6],[2.81,0,-8.9,0.44,0.67,1.6],[3.23,0,-8.9,0.44,0.45,1.6],[3.6500000000000004,0,-8.9,0.44,0.23,1.6]],
      color: 'a89f8c',
      slot: 'trim'
    },
    {
      t: 'rods',
      color: 'e8e6e0',
      near: 1,
      lines: [
        [[0,2.6,-9.75],[-1.3,2.6,-9.75],0.05],
        [[-1.3,2.6,-9.75],[-3.9,1.2,-9.75],0.05],
        [[0,1.55,-9.75],[0,2.6,-9.75],0.03],
        [[-0.41,1.55,-9.75],[-0.41,2.6,-9.75],0.03],
        [[-0.82,1.55,-9.75],[-0.82,2.6,-9.75],0.03],
        [[-1.23,1.55,-9.75],[-1.23,2.6,-9.75],0.03],
        [[-1.64,1.3664000000000003,-9.75],[-1.64,2.4164000000000003,-9.75],0.03],
        [[-2.05,1.1450000000000002,-9.75],[-2.05,2.1950000000000003,-9.75],0.03],
        [[-2.46,0.9236000000000002,-9.75],[-2.46,1.9736000000000002,-9.75],0.03],
        [[-2.8699999999999997,0.7022000000000002,-9.75],[-2.8699999999999997,1.7522000000000002,-9.75],0.03],
        [[-3.28,0.4808000000000001,-9.75],[-3.28,1.5308000000000002,-9.75],0.03],
        [[-3.69,0.2594000000000001,-9.75],[-3.69,1.3094000000000001,-9.75],0.03],
        [[0,2.6,-9.75],[1.3,2.6,-9.75],0.05],
        [[1.3,2.6,-9.75],[3.9,1.2,-9.75],0.05],
        [[0,1.55,-9.75],[0,2.6,-9.75],0.03],
        [[0.41,1.55,-9.75],[0.41,2.6,-9.75],0.03],
        [[0.82,1.55,-9.75],[0.82,2.6,-9.75],0.03],
        [[1.23,1.55,-9.75],[1.23,2.6,-9.75],0.03],
        [[1.64,1.3664000000000003,-9.75],[1.64,2.4164000000000003,-9.75],0.03],
        [[2.05,1.1450000000000002,-9.75],[2.05,2.1950000000000003,-9.75],0.03],
        [[2.46,0.9236000000000002,-9.75],[2.46,1.9736000000000002,-9.75],0.03],
        [[2.8699999999999997,0.7022000000000002,-9.75],[2.8699999999999997,1.7522000000000002,-9.75],0.03],
        [[3.28,0.4808000000000001,-9.75],[3.28,1.5308000000000002,-9.75],0.03],
        [[3.69,0.2594000000000001,-9.75],[3.69,1.3094000000000001,-9.75],0.03]
      ]
    },
    { t: 'door', at: [0,-8.02], deg: 180, y: 1.6, w: 1.2, h: 2.7, lights: [2,3], steps: 0, surround: 'flat' },
    {
      t: 'window',
      at: [0,-9.81],
      deg: 180,
      y: 0.15,
      w: 1.2,
      h: 0.85,
      head: 'segment',
      surround: 'arch',
      glass: '22262a'
    },
    { t: 'chimneys', at: [[-8,-1,14.6,2,0.9,0],[7,-1,14.6,2,0.9,0],[-2.5,-4,14.2,1.4,0.8,0]] }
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
