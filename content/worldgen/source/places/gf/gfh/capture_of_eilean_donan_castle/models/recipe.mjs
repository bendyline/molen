// Capture of Eilean Donan Castle: Eilean Donan Castle on its islet in Loch Alsh: a plain square keep with a parapet walk and a gabled cap-house, a lower gabled range at the southern corner, curtain walls and a six-sided bastion, reached over a stone bridge of three arches. It was rebuilt from 1912 to 1932 on the ruins left by the bombardment of 1719.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'capture_of_eilean_donan_castle',
  title: 'Capture of Eilean Donan Castle',
  anchor: [-5.51611554,57.27391754],
  heading: -49.39870535,
  description: 'Eilean Donan Castle on its islet in Loch Alsh: a plain square keep with a parapet walk and a gabled cap-house, a lower gabled range at the southern corner, curtain walls and a six-sided bastion, reached over a stone bridge of three arches. It was rebuilt from 1912 to 1932 on the ruins left by the bombardment of 1719.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.19,-2.25],[-25.18,-2.03],[-23.82,11.47],[-23.56,18.48],[-9.19,17.63],[-9.44,10.64],[5.72,9.96],[13.9,13.8],[16.66,18.02],[23.18,18.17],[25.67,12.64],[21.44,7.98],[17.1,7.86],[10.05,2.86],[10.6,-14.84],[-19.69,-18.44]],
      holes: [
        [[-14.19,-16.98],[-14.78,-12.22],[-19.42,-12.92],[-21.17,-2.07],[-16.66,0.24],[-16.58,5.27],[6.17,4.05],[9.25,2.68],[9.38,-1.89],[-9.06,-3.31],[-8.06,-16.29]]
      ]
    }
  ],
  parts: [
    { ring: [[-9.06,-3.31],[10.18,-1.95],[10.6,-14.84],[-8.11,-17.08]] },
    { ring: [[-23.82,11.47],[-23.56,18.48],[-9.19,17.63],[-9.44,10.64]] },
    {
      ring: [[-25.18,-2.03],[-23.82,11.47],[5.72,9.96],[6.17,4.05],[-16.58,5.27],[-16.66,0.24],[-21.17,-2.07],[-22.19,-2.25]]
    },
    { ring: [[5.72,9.96],[13.9,13.8],[17.1,7.86],[10.05,2.86],[9.25,2.68],[6.17,4.05]] },
    { ring: [[21.44,7.98],[17.1,7.86],[13.9,13.8],[16.66,18.02],[23.18,18.17],[25.67,12.64]] },
    { ring: [[-19.69,-18.44],[-20.33,-12.98],[-14.78,-12.22],[-14.12,-17.89]] },
    { ring: [[-20.33,-12.98],[-22.19,-2.25],[-21.17,-2.07],[-19.42,-12.92]] }
  ],
  ground: {
    x: -29.5,
    z: -22.9,
    step: 6,
    nx: 20,
    h: [3.7,3.8,3.7,3.7,3.7,3.4,2.9,0.7,-0.9,-1.3,-1.3,-1.3,-1.4,-1.4,-1.5,-1.6,-1.6,-1.6,-1.6,-1.6,17.7,4.2,4.1,4,4.1,3.4,1.2,-0.7,-1.3,-1.3,-1.3,-1.4,-1.4,-1.5,-1.6,-1.6,-1.6,-1.6,-1.6,-1.7,15.2,3.1,4.5,4.5,3.7,1.3,-0.9,-1.4,-1.4,-1.3,-1.4,-1.5,-1.5,-1.6,-1.6,-1.7,-1.7,-1.7,-1.7,-1.8,-1.2,0.9,3.5,4.3,2.2,-1.2,-1.4,-1.4,-1.4,-1.4,-1.5,-1.5,-1.6,-1.6,-1.7,-1.8,-1.8,-1.8,-1.8,-1.8,-1,-0.9,1.4,3.8,2.8,0.2,-1.5,-1.5,-1.5,-1.5,-1.5,-1.6,-1.6,-1.7,-1.8,-1.8,-1.8,-1.8,-1.8,-1.8,-0.9,-0.8,-0.6,1.8,4.2,2.4,-0.3,-1.6,-1.5,-1.6,-1.6,-1.7,-1.7,-1.8,-1.8,-1.9,-1.9,-1.8,-1.8,-1.8,-0.8,-0.8,-0.7,0,2.3,4.3,1.6,-0.9,-1.7,-1.7,-1.8,-1.8,-1.8,-1.8,-1.9,-1.9,-1.9,-1.9,-1.8,-1.8,-0.7,-0.7,-0.5,-0.4,0.4,2.3,3.3,0.8,-1.4,-1.8,-1.9,-1.9,-1.9,-1.9,-2,-1.9,-1.9,-1.9,-1.8,-1.8,-0.6,-0.5,-0.4,-0.3,-0.2,1.1,2.5,2.2,0.1,-1.9,-2,-2,-2,-2,-2,-2,-1.9,-1.8,-1.8,-1.6,-0.6,-0.4,-0.3,-0.2,0.5,1.6,2.6,2.3,1.3,-0.6,-2,-2.1,-2.1,-2.1,-2.1,-2.1,-1.9,-1.7,-1.6,-1.5,-0.5,-0.4,-0.3,0.7,1.8,2.6,2.2,1.9,1.5,0.4,-1.2,-2.1,-2.1,-2,-1.9,-2.1,-2,-1.7,-1.5,-1.3,-0.5,-0.4,0.5,1.9,2.5,2.2,1.8,1.4,1,0.6,-0.4,-1.6,-2,-1.7,-1.5,-1.7,-1.7,-1.5,-1.3,-1.1]
  }
};

const design = {
  front: 6,
  deg: 0,
  tone: {
    wall: '978a78',
    wall2: '867a6a',
    trim: 'a59885',
    roof: '5b5a58',
    base: '7d7263',
    glass: '2f3438',
    door: '4f3a2a',
    metal: '3d3d3d'
  },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', trim: 'stone_ashlar', roof: 'slate', base: 'stone_drywall' },
  masses: [
    { of: 'plan', y: 0.01, h: 4, hidden: true },
    {
      of: 'part:0',
      h: 15.6,
      floors: 5,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 0.75,
        h: 0.38,
        lights: [2,2],
        surround: 'flat',
        rows: { "0": { style: 'slits', bay: 7 } }
      },
      base: { h: 1.6, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1.1, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [0.8,-9.6,13.2,8.6,5] },
      y: 15.6,
      h: 2.2,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 0.8, h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 5, pitch: 44, over: 0.1, verge: 'stepped' }
    },
    {
      of: 'part:1',
      h: 8.6,
      floors: 3,
      face: { style: 'cottage', bay: 3.4, w: 0.85, h: 0.45, lights: [2,3], surround: 'flat' },
      base: { h: 1 },
      cornice: 'none',
      roof: { type: 'gable', dir: -3.5, pitch: 46, over: 0.1, verge: 'stepped' }
    },
    {
      of: 'part:2',
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 4.4, w: 0.7, h: 0.4, surround: 'flat' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.1, maxGable: 9 }
    },
    {
      of: 'part:3',
      h: 6.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 1, gap: 0.7, h: 0.7 } }
    },
    {
      of: 'part:4',
      h: 7.6,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4 },
      base: { h: 1.2, out: 0.3 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.7, h: 0.7 } }
    },
    {
      of: 'part:5',
      h: 8.6,
      floors: 3,
      face: { style: 'cottage', bay: 4, w: 0.7, h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', dir: 98, pitch: 46, over: 0.1, verge: 'stepped' }
    },
    {
      of: 'part:6',
      h: 5.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'turret', mass: 1, corner: 3, w: 2.2, h: 5.4, y: 12.4, top: 'crenel', n: 'round' },
    { t: 'turret', mass: 1, corner: 1, w: 2.2, h: 5, y: 12.4, top: 'crenel', n: 'round' },
    {
      t: 'chimneys',
      from: 8,
      at: [[-5.4,-10.2,23.6,2,1,95],[7,-9.1,23.6,2,1,95],[-23,15,14.6,1.6,0.9,86.5],[-10,14.2,14.6,1.6,0.9,86.5]],
      pots: 2
    },
    { t: 'door', mass: 5, edge: 0, w: 2.6, h: 3.6, head: 'round', color: '3a3a38', surround: 'arch' },
    { t: 'relief', mass: 5, edge: 0, w: 1.1, h: 0.8, y: 4.4, d: 0.12, color: 'b7ab96' },
    { t: 'wall', path: [[-14.3,-17.4],[-8.1,-16.7]], h: 5.4, thick: 1, crenel: { w: 1, gap: 0.7, h: 0.6 } },
    { t: 'wall', path: [[9.8,-1.9],[9.7,2.8]], h: 5.4, thick: 1, crenel: { w: 1, gap: 0.7, h: 0.6 } },
    {
      t: 'boxes',
      deg: 25,
      slot: 'wall2',
      at: [[59,4.6,28.2,40,0.7,3],[41.23636737408166,-3,19.91668206988229,2,7.8,3],[53.38089172037277,-3,25.579766777207663,2,7.8,3],[64.61910827962723,-3,30.820233222792336,2,7.8,3],[76.76363262591835,-3,36.48331793011771,2,7.8,3]]
    },
    {
      t: 'gate',
      near: 1,
      at: [59,28.2],
      deg: 25,
      w: 41,
      h: 5.4,
      thick: 3.4,
      slot: 'wall2',
      cornice: 'simple',
      roof: { type: 'flat', slot: 'base', parapet: 0.5 },
      arches: [{"u":0.22,"w":8.4,"h":4},{"u":0.5,"w":9.2,"h":4.3},{"u":0.78,"w":8.4,"h":4}]
    },
    {
      t: 'turned',
      at: [54.46186588014662,24.208090843941637],
      slot: 'wall2',
      near: 1,
      n: 10,
      layers: [[-3,1],[3.6,1],[4.2,1.45],[6,1.45],[6.4,1.1]]
    },
    {
      t: 'turned',
      at: [64.97503620977176,29.11046268013375],
      slot: 'wall2',
      near: 1,
      n: 10,
      layers: [[-3,1],[3.6,1],[4.2,1.45],[6,1.45],[6.4,1.1]]
    },
    {
      t: 'turned',
      at: [53.02496379022824,27.28953731986625],
      slot: 'wall2',
      near: 1,
      n: 10,
      layers: [[-3,1],[3.6,1],[4.2,1.45],[6,1.45],[6.4,1.1]]
    },
    {
      t: 'turned',
      at: [63.53813411985338,32.19190915605836],
      slot: 'wall2',
      near: 1,
      n: 10,
      layers: [[-3,1],[3.6,1],[4.2,1.45],[6,1.45],[6.4,1.1]]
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
