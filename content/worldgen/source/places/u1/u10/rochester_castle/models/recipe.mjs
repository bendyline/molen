// Rochester Castle: Norman keep of the 1120s above the Medway, one of the tallest in England. A roofless square tower of rough ragstone with three square corner turrets and one rebuilt round one, round-arched windows high up, a cross wall inside and a lower forebuilding on one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rochester_castle',
  title: 'Rochester Castle',
  anchor: [0.5014242,51.389382],
  heading: 39,
  description: 'Norman keep of the 1120s above the Medway, one of the tallest in England. A roofless square tower of rough ragstone with three square corner turrets and one rebuilt round one, round-arched windows high up, a cross wall inside and a lower forebuilding on one side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-7.1,-5.96],[-10.67,-5.94],[-10.62,9.83],[-7.03,9.81]] },
    { ring: [[11.12,9.73],[10.94,-6.18],[7.48,-6.02],[7.54,9.76]] },
    { ring: [[7.48,-6.02],[7.46,-9.59],[-7.12,-9.54],[-7.1,-5.96]] },
    { ring: [[7.59,13.08],[7.54,9.76],[-7.03,9.81],[-7.13,13.25]] }
  ],
  ground: {
    x: -16,
    z: -19.1,
    step: 6,
    nx: 7,
    h: [-0.1,-0.1,-0.2,-0.4,-0.7,-1.1,-1.5,0.1,0,-0.1,-0.2,-0.6,-1,-1.3,0.1,0.1,0,-0.2,-0.5,-0.8,-1.2,0.3,0.2,0.1,-0.1,-0.4,-0.7,-1.1,0.3,0.3,0.2,0,-0.3,-0.6,-1,0.3,0.3,0.2,0.1,-0.1,-0.5,-0.9,0.3,0.3,0.2,0.1,-0.1,-0.3,-0.7,0.1,0.2,0.2,0.1,-0.1,-0.3,-0.6]
  }
};

const design = {
  bury: 3,
  tone: { wall: 'b5a88e', wall2: 'a99c83', roof: '9d927d', trim: 'cbbfa5', base: 'a3967d', glass: '2e3133', door: '4b3a2c' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', roof: 'gravel', trim: 'stone_ashlar', base: 'stone_drywall' },
  masses: [
    {
      of: 'part:0',
      h: 32,
      floors: [6.5,6.5,6,5.6,7.4],
      face: {
        style: 'romanesque',
        bay: 4.6,
        w: 1,
        h: 0.42,
        edge: 1.2,
        rows: { "0": { style: 'slits', bay: 4.6, h: 0.3 }, "1": { w: 0.7, h: 0.34 }, "2": { w: 1.3, h: 0.56, lights: [2,3] } }
      },
      base: { h: 2.6, out: 0.45 },
      pilasters: { bay: 5.2, w: 1.2, d: 0.32, caps: false, edges: [2] },
      courses: [2],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 0.9 } }
    },
    {
      of: 'part:1',
      h: 32,
      floors: [6.5,6.5,6,5.6,7.4],
      face: {
        style: 'romanesque',
        bay: 4.6,
        w: 1,
        h: 0.42,
        edge: 1.2,
        rows: { "0": { style: 'slits', bay: 4.6, h: 0.3 }, "1": { w: 0.7, h: 0.34 }, "2": { w: 1.3, h: 0.56, lights: [2,3] } }
      },
      base: { h: 2.6, out: 0.45 },
      pilasters: { bay: 5.2, w: 1.2, d: 0.32, caps: false, edges: [0] },
      courses: [2],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 0.9 } }
    },
    {
      of: 'part:2',
      h: 32,
      floors: [6.5,6.5,6,5.6,7.4],
      face: {
        style: 'romanesque',
        bay: 4.6,
        w: 1,
        h: 0.42,
        edge: 1.2,
        rows: { "0": { style: 'slits', bay: 4.6, h: 0.3 }, "1": { w: 0.7, h: 0.34 }, "2": { w: 1.3, h: 0.56, lights: [2,3] } }
      },
      base: { h: 2.6, out: 0.45 },
      pilasters: { bay: 5.2, w: 1.2, d: 0.32, caps: false, edges: [2] },
      courses: [2],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 0.9 } }
    },
    {
      of: 'part:3',
      h: 32,
      floors: [6.5,6.5,6,5.6,7.4],
      face: {
        style: 'romanesque',
        bay: 4.6,
        w: 1,
        h: 0.42,
        edge: 1.2,
        rows: { "0": { style: 'slits', bay: 4.6, h: 0.3 }, "1": { w: 0.7, h: 0.34 }, "2": { w: 1.3, h: 0.56, lights: [2,3] } }
      },
      base: { h: 2.6, out: 0.45 },
      pilasters: { bay: 5.2, w: 1.2, d: 0.32, caps: false, edges: [0] },
      courses: [2],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 0.9 } }
    },
    {
      of: { rect: [-9.1,-8.1,4,4,0] },
      grow: 0.25,
      h: 36.4,
      floors: [6.5,6.5,6,5.6,7.4,4.4],
      face: { style: 'slits', n: 1, w: 0.4, h: 0.3, rows: { "5": { style: 'romanesque', n: 2, w: 0.75, h: 0.62, edge: 0.6 } } },
      base: { h: 2.6, out: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.75, h: 0.9 } }
    },
    {
      of: { rect: [9.5,-8.2,4,4,0] },
      grow: 0.25,
      h: 36.4,
      floors: [6.5,6.5,6,5.6,7.4,4.4],
      face: { style: 'slits', n: 1, w: 0.4, h: 0.3, rows: { "5": { style: 'romanesque', n: 2, w: 0.75, h: 0.62, edge: 0.6 } } },
      base: { h: 2.6, out: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.75, h: 0.9 } }
    },
    {
      of: { rect: [-8.9,11.8,4,4,0] },
      grow: 0.25,
      h: 36.4,
      floors: [6.5,6.5,6,5.6,7.4,4.4],
      face: { style: 'slits', n: 1, w: 0.4, h: 0.3, rows: { "5": { style: 'romanesque', n: 2, w: 0.75, h: 0.62, edge: 0.6 } } },
      base: { h: 2.6, out: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.75, h: 0.9 } }
    },
    {
      of: { circle: [9.3,11.6,2.7,20,0] },
      h: 36,
      floors: [6.5,6.5,6,5.6,7.4,4],
      face: 'blank',
      base: { h: 2.6, out: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.75, h: 0.9 } }
    },
    {
      of: { ring: [[11.1,-9.2],[11.1,-13.9],[1.3,-14.2],[1.2,-9.2]] },
      grow: 0.1,
      h: 20.5,
      floors: [6.5,6.5,7.5],
      face: { style: 'romanesque', bay: 4.4, w: 1.1, h: 0.42 },
      base: { h: 2, out: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.2, gap: 0.8, h: 0.8 } }
    },
    {
      of: { ring: [[-3.6,-9.4],[1.2,-9.5],[1.1,-12.4],[-3.7,-12.3]] },
      h: 8.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-7.2,-11,7,2.6,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0.2,1.8],
      deg: 90,
      y: 0,
      w: 15.7,
      h: 13,
      thick: 1.5,
      arches: [{"u":0.25,"w":2.2,"h":7},{"u":0.75,"w":2.2,"h":7}],
      slot: 'wall2',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [0.2,1.8],
      deg: 90,
      y: 13.02,
      w: 15.7,
      h: 8,
      thick: 1.5,
      arches: [{"u":0.14,"w":2.4,"h":5.6},{"u":0.38,"w":2.4,"h":5.6},{"u":0.62,"w":2.4,"h":5.6},{"u":0.86,"w":2.4,"h":5.6}],
      slot: 'wall2',
      cornice: 'none'
    },
    { t: 'door', mass: 8, edge: 1, x: 4.8, y: 0.2, w: 1.7, h: 3.1, head: 'round', surround: 'arch' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '2e3133',
      at: [[11.72,33,12.48,0.7,2,0.4,-70],[10.39,33,13.94,0.7,2,0.4,-25],[8.42,33,14.02,0.7,2,0.4,20],[6.96,33,12.69,0.7,2,0.4,65]]
    },
    { t: 'flag', at: [-9.1,36.4,-8.1], h: 7, color: 'c23a3a' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
