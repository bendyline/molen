// Alabama Theatre: The Alabama Theatre in Birmingham, 1927: a tan brick front with a tall arched window and a crested parapet, a giant red and green vertical sign spelling Alabama and a white marquee over the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'alabama_theatre',
  title: 'Alabama Theatre',
  anchor: [-86.8092155,33.514851],
  heading: 60.396,
  description: 'The Alabama Theatre in Birmingham, 1927: a tan brick front with a tall arched window and a crested parapet, a giant red and green vertical sign spelling Alabama and a white marquee over the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 9,
  tone: { wall: 'a58058', trim: 'cdb48a', roof: '6e655b', base: '7b6550', glass: '2d343a', door: '5a3a22' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-1.4500000000000002,18.5,10.9,13,0] },
      h: 24,
      floors: [5,14.4,4.6],
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          bay: 9,
          w: 5.2,
          h: 0.9,
          n: 1,
          sillAt: 0.06,
          lights: [4,6],
          surround: 'arch',
          rows: { "0": 'blank', "2": { style: 'arched', bay: 2.4, w: 1.1, h: 0.55, n: 3 } }
        }
      },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [12.65,16.45,17.3,16.9,0] },
      y: 0.02,
      h: 21.6,
      floors: [5,4.3,4.2,4.1,4],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.7,
        h: 0.62,
        lights: [2,2],
        surround: 'lintel',
        frame: '4a3a2c',
        rows: { "0": { style: 'shop', bay: 5, w: 3.6 }, "4": { head: 'round' } }
      },
      faces: { "2": 'blank' },
      courses: [1,4],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-6.8,12],[21.4,12],[20.9,-25.4],[-21.5,-24.9],[-21.3,-6],[-6.8,-6]] },
      y: 0.04,
      h: 18,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: 'stepped',
      w: 10.9,
      h: 3.6,
      thick: 0.6,
      finial: 'ball',
      holes: [{"x":0,"y":0.8,"w":1.4,"h":1.4,"head":"round"}]
    },
    { t: 'front', mass: 1, edge: 0, x: 3, shape: 'ogee', w: 3, h: 1.8, thick: 0.5 },
    { t: 'front', mass: 1, edge: 0, x: 8.6, shape: 'ogee', w: 3, h: 1.8, thick: 0.5 },
    { t: 'front', mass: 1, edge: 0, x: 14.2, shape: 'ogee', w: 3, h: 1.8, thick: 0.5 },
    { t: 'fins', mass: 1, edge: 0, bay: 3.45, w: 0.5, d: 0.25, y: 5, h: 17, color: 'cdb48a' },
    { t: 'box', at: [4.3,7,26.4], size: [0.45,19.2,2.7], color: '8e2a24' },
    { t: 'box', at: [4.3,26.2,26.4], size: [0.45,1.2,1.8], color: '8e2a24' },
    { t: 'box', at: [4.3,6,26.4], size: [0.45,1,1.6], color: '8e2a24' },
    { t: 'box', at: [4.3,7.7,26.4], size: [0.62,17.8,1.9], color: '2f4a3c' },
    { t: 'sign', at: [3.96,26.4], deg: 90, y: 8.4, h: 1.65, text: 'A\nL\nA\nB\nA\nM\nA', color: 'f4efdc', weight: 0.2 },
    { t: 'sign', at: [4.64,26.4], deg: -90, y: 8.4, h: 1.65, text: 'A\nL\nA\nB\nA\nM\nA', color: 'f4efdc', weight: 0.2 },
    { t: 'box', at: [1,4.1,27], size: [13.5,2.3,4.2], color: 'e8e6de' },
    { t: 'box', at: [1,3.9499999999999997,27], size: [13.8,0.15,4.5], color: 'c9a24a' },
    { t: 'box', at: [1,6.3999999999999995,27], size: [13.8,0.18,4.5], color: 'c9a24a' },
    {
      t: 'sign',
      at: [1,29.159999999999997],
      deg: 0,
      y: 4.949999999999999,
      h: 0.6,
      text: 'SHOWPLACE OF THE SOUTH',
      color: '2a2a2a',
      w: 12.9
    },
    { t: 'door', mass: 1, edge: 0, x: 8, w: 4, h: 3.6, lights: [4,1] },
    { t: 'door', mass: 0, edge: 0, x: 6.5, w: 6, h: 3.6, lights: [6,1] }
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
