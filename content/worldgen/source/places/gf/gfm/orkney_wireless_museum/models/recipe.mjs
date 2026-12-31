// Orkney Wireless Museum: Single-storey flagstone building near Kirkwall harbor with a hipped slate roof, a small gabled porch with a red door and tall sash windows; it houses a museum of wireless sets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'orkney_wireless_museum',
  title: 'Orkney Wireless Museum',
  anchor: [-2.9602052,58.9844285],
  heading: 0.09657,
  description: 'Single-storey flagstone building near Kirkwall harbor with a hipped slate roof, a small gabled porch with a red door and tall sash windows; it houses a museum of wireless sets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  tone: { wall: '8f8472', roof: '6d727b', trim: 'b9ae9a', base: '857762', glass: '3a434c', door: 'b0202c' },
  mat: { wall: 'stone_ashlar', roof: 'slate', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-2.1,6.5],[3.5,6.6],[3.5,-6.4],[-2.4,-6.3]] },
      h: 3.1,
      floors: 1,
      face: {
        style: 'cottage',
        n: 1,
        w: 1.35,
        h: 0.62,
        sillAt: 0.24,
        lights: [4,4],
        surround: 'lintel',
        frame: 'f2f0ea',
        trim: 'a99c86'
      },
      faces: {
        "0": {
          style: 'cottage',
          n: 1,
          w: 1.2,
          h: 0.6,
          sillAt: 0.24,
          lights: [4,4],
          surround: 'lintel',
          frame: 'f2f0ea',
          trim: 'a99c86'
        },
        "1": 'blank',
        "2": 'blank',
        "3": 'blank'
      },
      base: { h: 0.35, out: 0.06 },
      cornice: 'eaves',
      corniceScale: 0.6,
      corniceColor: 'a99c86',
      roof: { type: 'hip', pitch: 32, over: 0.25 }
    },
    {
      of: { rect: [-1.7499999999999998,1.675,4.699999999999999,3.15,0] },
      h: 3.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.06 },
      cornice: 'eaves',
      corniceScale: 0.6,
      corniceColor: 'a99c86',
      roof: { type: 'gable', dir: 0, pitch: 38, over: 0.12, verge: 'coped', finial: 'ball' }
    }
  ],
  parts: [
    { t: 'window', head: 'flat', mass: 0, edge: 3, x: 3.1, y: 0.75, w: 1.35, h: 2, lights: [4,4], trim: 'a99c86' },
    { t: 'window', head: 'flat', mass: 0, edge: 3, x: 11.1, y: 0.75, w: 1.35, h: 2, lights: [4,4], trim: 'a99c86' },
    { t: 'window', head: 'flat', mass: 1, edge: 3, y: 0.75, w: 0.8, h: 2, lights: [2,4], trim: 'a99c86' },
    { t: 'relief', mass: 1, edge: 3, y: 2.86, w: 2, h: 0.62, d: 0.08, color: 'eef0ee' },
    { t: 'door', mass: 1, edge: 0, x: 1, w: 0.85, h: 2.25, surround: 'lintel', color: 'b0202c' },
    { t: 'relief', mass: 1, edge: 0, x: 1, y: 2.55, w: 0.6, h: 0.4, d: 0.05, color: 'eef0ee' },
    { t: 'chimneys', at: [[-0.9,-4.7,5.9,1.1,0.7],[2.7,4.6,5.6,0.9,0.6]], color: '8d7d68', pots: 1 },
    { t: 'finial', at: [-4,1.67,4.35], h: 0.5, kind: 'ball', color: 'a99c86' }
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
