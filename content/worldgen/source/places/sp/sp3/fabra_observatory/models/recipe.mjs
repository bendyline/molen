// Fabra Observatory: Fabra Observatory on the Tibidabo ridge: an ochre Modernista building with an eight-sided pavilion under a silver ribbed dome, a wing with a dark roof and a small tower at the west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fabra_observatory',
  title: 'Fabra Observatory',
  anchor: [2.12407096,41.41841798],
  heading: 0,
  description: 'Fabra Observatory on the Tibidabo ridge: an ochre Modernista building with an eight-sided pavilion under a silver ribbed dome, a wing with a dark roof and a small tower at the west end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.2,
    z: -12.8,
    step: 6,
    nx: 9,
    h: [0.6,0.5,0.4,0.1,-0.3,-0.8,-1.5,-2.2,-3.4,0.3,0.4,0.4,0.2,-0.2,-0.6,-1.3,-1.9,-3,0.1,0.2,0.4,0.2,-0.1,-0.4,-1,-1.6,-2.6,-0.5,-0.2,0,0,-0.2,-0.5,-1,-1.6,-2.5,-1.3,-0.9,-0.6,-0.5,-0.6,-0.8,-1.3,-1.8,-2.6,-2.1,-1.7,-1.3,-1.1,-1.1,-1.2,-1.6,-2,-2.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b89668', trim: 'd2bc90', roof: '4c5056', base: '8a765a', glass: '303a44', door: '4a3624' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[0.9,-3.7],[5.6,-8.2],[13.2,-8],[17.7,-3.3],[17.4,3.9],[12.3,9],[5.1,8.8],[0.7,4.1]] },
      h: 10.4,
      floors: [5.4,4.6],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.55, sillAt: 0.22, frame: 'e2d8c0', surround: 'arch', trim: 'd2bc90' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-5.8,0,15.6,8,0] },
      h: 8.6,
      floors: 2,
      y: 0.02,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.55, sillAt: 0.22, frame: 'e2d8c0', surround: 'arch', trim: 'd2bc90' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [-15.9,-0.10000000000000009,5.400000000000002,8.2,0] },
      h: 13.5,
      floors: [5,4.5,4],
      y: 0.04,
      face: { style: 'arched', bay: 2.4, w: 0.9, h: 0.55, sillAt: 0.22, frame: 'e2d8c0', surround: 'arch', trim: 'd2bc90' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.9, h: 0.6 } }
    },
    {
      of: { circle: [9.2,0.4,5.5,16,0] },
      y: 10.4,
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 2.1, w: 0.8, h: 0.6, frame: 'e2d8c0' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [9.2,0.4,5,16,0] },
      y: 14.2,
      h: 1,
      face: 'blank',
      base: false,
      color: 'd2bc90',
      cornice: 'simple',
      roof: { type: 'dome', rise: 5, over: 0.1, color: 'c6ccd2', ribs: 'a2aab2' }
    },
    {
      of: { rect: [15,8.7,5.200000000000001,5.4,0] },
      h: 5.2,
      floors: 1,
      y: 0.06,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.6, sillAt: 0.22, frame: 'e2d8c0', surround: 'arch', trim: 'd2bc90' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'door', at: [15,11.55], deg: 0, w: 1.6, h: 3.2, head: 'round', surround: 'arch' },
    { t: 'front', mass: 5, edge: 0, shape: 'triangle', w: 4.4, h: 1.5 },
    { t: 'turned', at: [-16,-0.2], layers: [[13.5,1.8],[17,1.8]], color: 'b89668', slot: 'wall', n: 8 },
    { t: 'turned', at: [-16,-0.2], layers: [[17,2.1],[17.4,2.1],[18.8,0.3]], color: 'd2bc90', slot: 'trim', n: 8 },
    { t: 'rods', color: '3c3e40', lines: [[[-16,18.6,-0.2],[-16,22,-0.2],0.09]] },
    {
      t: 'rods',
      color: '7c848c',
      lines: [[[9.2,15.4,-4.55],[9.2,18.4,-3.2],0.22],[[9.2,18.4,-3.2],[9.2,20.1,-0.4],0.22]]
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
