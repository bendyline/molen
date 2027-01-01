// Woody Guthrie Center: The Woody Guthrie Center in a long red brick warehouse in the Tulsa Arts District, known by the huge black and cream mural of Woody Guthrie with his guitar on the end wall and the painted white name by the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woody_guthrie_center',
  title: 'Woody Guthrie Center',
  anchor: [-95.99176506,36.15865861],
  heading: -23.199,
  description: 'The Woody Guthrie Center in a long red brick warehouse in the Tulsa Arts District, known by the huge black and cream mural of Woody Guthrie with his guitar on the end wall and the painted white name by the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-45.99,19.14],[45.58,19.05],[45.65,-18.44],[-45.61,-18.47]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8a4c3e', trim: 'b9a794', roof: '5e5a56', base: '6e5248', glass: '2c3840', door: '22262a' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: [4.6,5.4],
      face: { bay: 5.6, w: 2.4, h: 0.62, lights: [3,2], surround: 'lintel', frame: '30302e', rows: { "1": { w: 1.4, h: 0.36 } } },
      faces: { "3": 'blank' },
      base: { h: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd2c6a8',
      near: 1,
      faces: [[[-46.04,0.4,-18],[-46.04,0.4,-2.5999999999999996],[-46.04,9.8,-2.5999999999999996],[-46.04,9.8,-18]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '26221f',
      near: 1,
      faces: [
        [[-46.07,6.4,-18],[-46.07,6.4,-2.5999999999999996],[-46.07,9.8,-2.5999999999999996],[-46.07,9.8,-18]],
        [[-46.07,0.4,-15.2],[-46.07,0.4,-5.199999999999999],[-46.07,3.6,-6.199999999999999],[-46.07,4.6,-8.799999999999999],[-46.07,4.5,-12.2],[-46.07,3.2,-14.6]],
        [[-46.07,4.6,-11.799999999999999],[-46.07,4.6,-9.399999999999999],[-46.07,5.6,-9],[-46.07,6.4,-9.6],[-46.07,6.4,-11.2],[-46.07,5.6,-12]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e4dcc6',
      near: 1,
      faces: [
        [[-46.1,8.3,-17],[-46.1,8.3,-16.25],[-46.1,9.5,-16.25],[-46.1,9.5,-17]],
        [[-46.1,8.3,-15.95],[-46.1,8.3,-15.2],[-46.1,9.5,-15.2],[-46.1,9.5,-15.95]],
        [[-46.1,8.3,-14.899999999999999],[-46.1,8.3,-14.149999999999999],[-46.1,9.5,-14.149999999999999],[-46.1,9.5,-14.899999999999999]],
        [[-46.1,8.3,-13.849999999999998],[-46.1,8.3,-13.099999999999998],[-46.1,9.5,-13.099999999999998],[-46.1,9.5,-13.849999999999998]],
        [[-46.1,8.3,-11.799999999999999],[-46.1,8.3,-11.049999999999999],[-46.1,9.5,-11.049999999999999],[-46.1,9.5,-11.799999999999999]],
        [[-46.1,8.3,-10.75],[-46.1,8.3,-10],[-46.1,9.5,-10],[-46.1,9.5,-10.75]],
        [[-46.1,8.3,-9.7],[-46.1,8.3,-8.95],[-46.1,9.5,-8.95],[-46.1,9.5,-9.7]],
        [[-46.1,8.3,-8.649999999999999],[-46.1,8.3,-7.899999999999999],[-46.1,9.5,-7.899999999999999],[-46.1,9.5,-8.649999999999999]],
        [[-46.1,8.3,-6.899999999999999],[-46.1,8.3,-6.149999999999999],[-46.1,9.5,-6.149999999999999],[-46.1,9.5,-6.899999999999999]],
        [[-46.1,8.3,-5.849999999999998],[-46.1,8.3,-5.099999999999998],[-46.1,9.5,-5.099999999999998],[-46.1,9.5,-5.849999999999998]],
        [[-46.1,6.7,-15],[-46.1,6.7,-14.25],[-46.1,7.9,-14.25],[-46.1,7.9,-15]],
        [[-46.1,6.7,-13.95],[-46.1,6.7,-13.2],[-46.1,7.9,-13.2],[-46.1,7.9,-13.95]],
        [[-46.1,6.7,-12.899999999999999],[-46.1,6.7,-12.149999999999999],[-46.1,7.9,-12.149999999999999],[-46.1,7.9,-12.899999999999999]],
        [[-46.1,6.7,-11.849999999999998],[-46.1,6.7,-11.099999999999998],[-46.1,7.9,-11.099999999999998],[-46.1,7.9,-11.849999999999998]],
        [[-46.1,6.7,-9.7],[-46.1,6.7,-8.95],[-46.1,7.9,-8.95],[-46.1,7.9,-9.7]],
        [[-46.1,6.7,-8.649999999999999],[-46.1,6.7,-7.899999999999999],[-46.1,7.9,-7.899999999999999],[-46.1,7.9,-8.649999999999999]],
        [[-46.1,6.7,-7.6],[-46.1,6.7,-6.85],[-46.1,7.9,-6.85],[-46.1,7.9,-7.6]],
        [[-46.1,6.7,-6.549999999999999],[-46.1,6.7,-5.799999999999999],[-46.1,7.9,-5.799999999999999],[-46.1,7.9,-6.549999999999999]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b7a98c',
      near: 1,
      faces: [
        [[-46.13,1.6,-14],[-46.13,1.1,-11.6],[-46.13,2.4,-10.399999999999999],[-46.13,3.4,-11.6],[-46.13,3,-13.399999999999999]],
        [[-46.13,2.1,-10.6],[-46.13,2.9,-4],[-46.13,3.3,-4],[-46.13,2.7,-10.6]]
      ]
    },
    { t: 'window', mass: 0, edge: 3, x: 30, y: 1, w: 4, h: 3, head: 'flat', lights: [4,2] },
    { t: 'canopy', mass: 0, edge: 2, x: 84, w: 6, depth: 1.6, y: 3.8 },
    { t: 'box', near: 1, at: [-39,8.3,-18.6], size: [4.6,0.8,0.08], color: 'e6e2d8' },
    { t: 'box', near: 1, at: [-39,6.9,-18.6], size: [6,0.8,0.08], color: 'e6e2d8' },
    { t: 'box', near: 1, at: [-39,6,-18.6], size: [3.6,0.8,0.08], color: 'e6e2d8' }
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
