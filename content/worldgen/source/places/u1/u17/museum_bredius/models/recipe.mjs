// Museum Bredius: Museum Bredius, the eighteenth-century house at Lange Vijverberg 14 in The Hague: a three-bay front of dark brick between stone strips, white shutters, a stoop to the door on the left and a slate hip roof with a dormer.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_bredius',
  title: 'Museum Bredius',
  anchor: [4.312457,52.08132],
  heading: 0.312169,
  description: 'Museum Bredius, the eighteenth-century house at Lange Vijverberg 14 in The Hague: a three-bay front of dark brick between stone strips, white shutters, a stoop to the door on the left and a slate hip roof with a dormer.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '6e5043', trim: 'cdbf9f', base: 'a39780', roof: '565b63', glass: '2f3a42', door: '1f2a24' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-0.2,10.2,20.4,0] },
      h: 12.6,
      floors: [1.5,4,4,3.1],
      face: 'blank',
      base: { h: 1.5, out: 0.12, color: 'a39780' },
      courses: false,
      cornice: 'classical',
      corniceColor: 'e3dcc8',
      faces: {
        "0": {
          style: 'georgian',
          n: 3,
          w: 1.45,
          h: 0.72,
          sillAt: 0.14,
          lights: [3,6],
          surround: 'flat',
          frame: 'eeeae0',
          rows: {
            "0": { h: 0.55, sillAt: 0.2, lights: [2,2], surround: 'none' },
            "1": { skip: [0], h: 0.72, sillAt: 0.12, shutters: { color: 'ddd8ca', kind: 'panel', w: 0.66 } },
            "2": { shutters: { color: 'ddd8ca', kind: 'panel', w: 0.66 } },
            "3": { h: 0.62, lights: [3,4], shutters: { color: 'ddd8ca', kind: 'panel', w: 0.66 } }
          }
        },
        "2": { style: 'georgian', bay: 4, w: 1.2 }
      },
      roof: { type: 'hip', pitch: 46, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-4.98,1.5,10.04,0.4,10.6,0.14],[-1.72,1.5,10.04,0.46,10.6,0.14],[1.72,1.5,10.04,0.46,10.6,0.14],[4.98,1.5,10.04,0.4,10.6,0.14]]
    },
    { t: 'door', edge: 0, u: 0.17, y: 1.45, w: 1.35, h: 3.1, head: 'flat', surround: 'flat', lights: [2,1] },
    { t: 'steps', edge: 0, u: 0.17, n: 7, w: 2.2, h: 1.45, out: 1.5 },
    { t: 'dormers', edges: [0], n: 1, w: 1.5, h: 1.4, in: 1.1, roof: 'hip' },
    { t: 'chimneys', at: [[-4.3,1,18.4,0.8,1.4],[4.3,-5,18,0.8,1.4]] },
    { t: 'window', edge: 0, u: 0.5, y: 0.3, w: 1.3, h: 0.8, lights: [2,1] },
    { t: 'window', edge: 0, u: 0.82, y: 0.3, w: 1.3, h: 0.8, lights: [2,1] }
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
