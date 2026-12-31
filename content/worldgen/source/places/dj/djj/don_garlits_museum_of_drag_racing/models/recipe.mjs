// Don Garlits Museum of Drag Racing: Don Garlits Museum of Drag Racing beside Interstate 75 near Ocala: a long low metal-roofed hall with pale block walls and a brown fascia, a covered entrance walk, the museum name in dark letters and a retired Navy jet raised on a post in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'don_garlits_museum_of_drag_racing',
  title: 'Don Garlits Museum of Drag Racing',
  anchor: [-82.15561655,29.02272798],
  heading: 81.674,
  description: 'Don Garlits Museum of Drag Racing beside Interstate 75 near Ocala: a long low metal-roofed hall with pale block walls and a brown fascia, a covered entrance walk, the museum name in dark letters and a retired Navy jet raised on a post in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'cfc4a6', trim: '6a5a48', roof: '8e8c84', base: '9a9484', glass: '26323a', door: '2a2e32' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-2.1,94.4,34,0.9] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'modern', bay: 8, w: 1.6, h: 1.3, sillAt: 0.28 } },
      cornice: 'band',
      corniceColor: '6a5a48',
      corniceScale: 2,
      roof: { type: 'gable', pitch: 8, over: 0.7, gableColor: 'a89878' }
    },
    {
      of: { rect: [30,-21,32.8,4.799999999999997,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 2.4, h: 2, sillAt: 0.22 },
      cornice: 'band',
      corniceColor: '6a5a48',
      corniceScale: 1.8,
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [26.5,19.1,40.2,9.000000000000002,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '6a5a48',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-16,3.1,-21], size: [56,0.3,3.6], color: '6a5a48' },
    { t: 'box', at: [-43,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [-37,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [-31,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [-25,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [-19,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [-13,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [-7,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [-1,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [5,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'box', at: [11,0,-22.6], size: [0.18,3.1,0.18], color: 'd8d4c4' },
    { t: 'door', at: [8,-19.3], deg: 180, w: 2.6, h: 2.7, lights: [2,1] },
    {
      t: 'window',
      at: [-38,-19.514],
      deg: 180,
      y: 1,
      w: 2.2,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [3,1],
      frame: '4a4238',
      trim: '6a5a48'
    },
    {
      t: 'window',
      at: [-30,-19.497999999999998],
      deg: 180,
      y: 1,
      w: 2.2,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [3,1],
      frame: '4a4238',
      trim: '6a5a48'
    },
    {
      t: 'window',
      at: [-22,-19.482],
      deg: 180,
      y: 1,
      w: 2.2,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [3,1],
      frame: '4a4238',
      trim: '6a5a48'
    },
    {
      t: 'window',
      at: [-14,-19.465999999999998],
      deg: 180,
      y: 1,
      w: 2.2,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [3,1],
      frame: '4a4238',
      trim: '6a5a48'
    },
    {
      t: 'window',
      at: [-6,-19.45],
      deg: 180,
      y: 1,
      w: 2.2,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [3,1],
      frame: '4a4238',
      trim: '6a5a48'
    },
    { t: 'sign', at: [30,-23.55], deg: 180, y: 3.55, h: 0.8, text: 'MUSEUM OF DRAG RACING', color: '2a2a30', w: 20 },
    { t: 'box', at: [-40,0,-34], size: [0.35,7,0.35], color: '5a5e62' },
    { t: 'box', at: [-40,6.4,-34], size: [6.4,2.8,0.3], color: 'ecebe4' },
    { t: 'box', at: [-40,6.4,-34.17], size: [6.4,0.9,0.06], color: 'b42a24' },
    { t: 'sign', at: [-40,-34.2], deg: 180, y: 7.6, h: 0.62, text: 'DON GARLITS\nAUTO MUSEUMS', color: '1c1c20', w: 5.8 },
    {
      t: 'sculpt',
      at: [24,-42],
      y: 0,
      h: 4.8,
      color: 'c4c4c0',
      detail: 0.5,
      shapes: [{"limb":[[0,0,0,0.55],[0,4.3,0,0.4]]}]
    },
    {
      t: 'sculpt',
      at: [24,-42],
      y: 4.3,
      h: 1.9,
      color: 'd4d6d8',
      shapes: [
        { limb: [[-6.5,0.9,0,0.45],[-4,0.95,0,0.9],[2,0.95,0,0.9],[6,1.1,0,0.45]] },
        { ball: [-3.8,1.55,0], r: [1.1,0.35,0.4], color: '28343c' }
      ]
    },
    {
      t: 'sheet',
      color: 'd4d6d8',
      faces: [
        [[22.5,5.6000000000000005,-42.7],[26.4,5.4,-47.6],[27.6,5.4,-47.6],[26.2,5.6000000000000005,-42.7]],
        [[26.2,5.6000000000000005,-42.7],[27.6,5.4,-47.6],[26.4,5.4,-47.6],[22.5,5.6000000000000005,-42.7]],
        [[22.5,5.6000000000000005,-41.3],[26.2,5.6000000000000005,-41.3],[27.6,5.4,-36.4],[26.4,5.4,-36.4]],
        [[26.4,5.4,-36.4],[27.6,5.4,-36.4],[26.2,5.6000000000000005,-41.3],[22.5,5.6000000000000005,-41.3]],
        [[26.4,5.9,-42],[29.4,9.2,-42],[30.8,9.2,-42],[29.8,5.9,-42]],
        [[29.8,5.9,-42],[30.8,9.2,-42],[29.4,9.2,-42],[26.4,5.9,-42]],
        [[28.6,5.7,-42.4],[30.4,5.7,-44.6],[31,5.7,-44.6],[30,5.7,-42.4]],
        [[30,5.7,-42.4],[31,5.7,-44.6],[30.4,5.7,-44.6],[28.6,5.7,-42.4]],
        [[28.6,5.7,-41.6],[30,5.7,-41.6],[31,5.7,-39.4],[30.4,5.7,-39.4]],
        [[30.4,5.7,-39.4],[31,5.7,-39.4],[30,5.7,-41.6],[28.6,5.7,-41.6]]
      ]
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
