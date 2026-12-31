// Liberty Hall (Oakland, California): Italianate corner hall of grey-green boards with cream trim: a two-storey angled corner bay with its own little roof, a second bay at the far end and a heavy bracketed cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liberty_hall_oakland_california',
  title: 'Liberty Hall (Oakland, California)',
  anchor: [-122.29395071,37.8064759],
  heading: -73.301,
  description: 'Italianate corner hall of grey-green boards with cream trim: a two-storey angled corner bay with its own little roof, a second bay at the far end and a heavy bracketed cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.11,-0.85],[-10.37,-0.96],[-10.4,2.25],[-9.2,2.14],[-9.09,3.33],[-4.46,3.17],[-4.41,4.15],[6.12,3.95],[5.93,2.52],[9.89,2.57],[9.82,-2.58],[5.64,-2.56],[5.63,-4.28],[-9.09,-4.05]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'a3a58f', trim: 'e3d9b4', roof: '6e6a62', base: '8b897c', glass: '2e363c', door: '3c332c' },
  mat: { wall: 'wood_painted_lap', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [4.2,4],
      face: { style: 'victorian', bay: 2.5, w: 1.05, h: 0.64, trim: 'e3d9b4', head: 'segment' },
      faces: {  },
      base: { h: 0.6, out: 0.05 },
      courses: [1],
      quoins: false,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { circle: [-9.4,3.2,1.9,8,22.5] },
      y: 3.9,
      h: 5.8,
      floors: [3.6,1.6],
      face: { style: 'victorian', n: 1, w: 0.8, h: 0.7, edge: 0.08 },
      base: { h: 0.35, out: 0.16 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'bell', rise: 1.5, over: 0.35, finial: 'ball' }
    },
    {
      of: { circle: [8.3,3.9,1.35,8,22.5] },
      y: 3.9,
      h: 5.4,
      floors: [3.6,1.4],
      face: { style: 'victorian', n: 1, w: 0.6, h: 0.7, edge: 0.06 },
      base: { h: 0.35, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'bell', rise: 1.1, over: 0.3, finial: 'ball' }
    }
  ],
  parts: [
    { t: 'door', edge: 6, u: 0.3, w: 1.4, h: 2.8, hood: true },
    { t: 'door', edge: 1, w: 1.1, h: 2.7 },
    { t: 'balustrade', h: 0.01 },
    { t: 'boxes', slot: 'trim', color: 'a8473a', near: 2, at: [[-10.62,2.4,0.6,0.1,1,1.6,0],[-7,2.3,4.4,2.2,0.8,0.1,0]] },
    {
      t: 'turned',
      at: [-9.4,3.2],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'cfc4a0',
      layers: [[2.6,0.25],[3.5,1.3],[3.9,2]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e3d9b4',
      near: 2,
      lines: [
        [[-8.6,8,4.35],[-8.6,8.45,4.7],0.08],
        [[-7.6499999999999995,8,4.35],[-7.6499999999999995,8.45,4.7],0.08],
        [[-6.699999999999999,8,4.35],[-6.699999999999999,8.45,4.7],0.08],
        [[-5.75,8,4.35],[-5.75,8.45,4.7],0.08],
        [[-4.8,8,4.35],[-4.8,8.45,4.7],0.08],
        [[-3.8499999999999996,8,4.35],[-3.8499999999999996,8.45,4.7],0.08],
        [[-2.9000000000000004,8,4.35],[-2.9000000000000004,8.45,4.7],0.08],
        [[-1.9500000000000002,8,4.35],[-1.9500000000000002,8.45,4.7],0.08],
        [[-1,8,4.35],[-1,8.45,4.7],0.08],
        [[-0.05000000000000071,8,4.35],[-0.05000000000000071,8.45,4.7],0.08],
        [[0.9000000000000004,8,4.35],[0.9000000000000004,8.45,4.7],0.08],
        [[1.8499999999999996,8,4.35],[1.8499999999999996,8.45,4.7],0.08],
        [[2.799999999999999,8,4.35],[2.799999999999999,8.45,4.7],0.08],
        [[3.75,8,4.35],[3.75,8.45,4.7],0.08],
        [[4.699999999999999,8,4.35],[4.699999999999999,8.45,4.7],0.08],
        [[5.65,8,4.35],[5.65,8.45,4.7],0.08],
        [[6.6,8,4.35],[6.6,8.45,4.7],0.08],
        [[7.549999999999999,8,4.35],[7.549999999999999,8.45,4.7],0.08],
        [[8.499999999999998,8,4.35],[8.499999999999998,8.45,4.7],0.08]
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
