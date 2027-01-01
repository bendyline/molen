// Cigar Factory: Five-storey brick textile mill of the 1880s in Charleston, later a cigar factory. Long rows of arched windows run between brick piers on both sides of a square stair tower with a low pyramid roof, and a square chimney stands at the south end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cigar_factory',
  title: 'Cigar Factory',
  anchor: [-79.9346344,32.7976948],
  heading: 67.087,
  description: 'Five-storey brick textile mill of the 1880s in Charleston, later a cigar factory. Long rows of arched windows run between brick piers on both sides of a square stair tower with a low pyramid roof, and a square chimney stands at the south end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-43.89,39.02],[-43.86,39.58],[61.6,38.92],[61.46,17.34],[65.51,17.41],[65.72,18.87],[68.75,18.78],[68.78,17.43],[80.81,17.34],[80.51,-15.49],[68.72,-15.29],[68.7,-17.21],[65.44,-17.22],[65.44,-15.31],[53.88,-15.03],[53.75,5.9],[3.04,5.99],[3.2,-0.2],[1.85,-0.23],[1.98,-1.81],[-5.44,-1.68],[-5.33,0],[-6.58,-0.25],[-6.52,6.04],[-33.18,5.94],[-33.44,-6.97],[-31.53,-6.99],[-31.4,-13.74],[-29.82,-13.62],[-29.83,-17.44],[-31.52,-17.33],[-31.45,-28.47],[-29.86,-28.35],[-29.88,-32.17],[-31.46,-32.3],[-31.56,-39.15],[-46.07,-39.01],[-46.3,-7.51],[-48.68,-7.69],[-48.78,-9.37],[-51.72,-9.52],[-51.71,-7.61],[-54.18,-7.56],[-53.95,-14.55],[-57.31,-14.33],[-57.45,-16.57],[-76.8,-16.58],[-76.66,-14.34],[-78.56,-14.33],[-78.29,19.84],[-79.98,19.96],[-79.89,30.07],[-78.22,29.96],[-78.1,38.73]]
    },
    { ring: [[-52.76,-20.58],[-48.71,-20.51],[-48.76,-24.89],[-52.81,-24.97]] }
  ],
  parts: [
    { ring: [[53.75,5.9],[3.04,5.99],[3.11,7.11],[50.56,7.01],[50.61,7.57],[53.96,7.36]] },
    { ring: [[-6.52,6.04],[-33.18,5.94],[-33.44,-6.97],[-35.36,-6.97],[-35.35,7.2],[-6.45,7.16]] }
  ],
  ground: {
    x: -82.8,
    z: -43.4,
    step: 7,
    nx: 25,
    h: [-0.5,-0.5,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.4,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.5,-0.5,-0.5,-0.4,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.2,-0.1,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,0,0,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,0,-0.1,-0.1,0,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,0.1,0.1,0,0.1,0.1,0,0,0.1,0,0,0,0,0.1,0.1,0,0,0.1,0.1,0.1,0,0,0,0,-0.1,-0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.2,0.1,0.1,0.2,0.2,0.1,0.1,0.1,0.1,0,0,0,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.2,0.2,0.2,0.1,0,0.4,0.4,0.4,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.5,0.5,0.5,0.6,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.6,0.6,0.5,0.5,0.5,0.5,0.5,0.4,0.4,0.4,0.4,0.3,0.3,0.6,0.6,0.6,0.6,0.7,0.6,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.6,0.6,0.6,0.5,0.5,0.5,0.4,0.4,0.4,0.7,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.5,0.5,0.5,0.4]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'a06a54',
    wall2: '93604c',
    roof: '6f706e',
    trim: 'c8a487',
    base: '8f5a48',
    glass: '3d4a50',
    door: '4b3329',
    metal: '9a4a3c'
  },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane', trim: 'brick', base: 'brick' },
  masses: [
    {
      of: { ring: [[-78.1,39],[61.5,38.9],[61.5,6.9],[-46.3,7],[-46.4,-7.5],[-54.2,-7.6],[-54,-14.4],[-78.5,-14.3]] },
      h: 21.4,
      floors: 5,
      face: { style: 'mill', bay: 3.3, w: 1.5, h: 0.62, lights: [3,4], surround: 'lintel', trim: 'b57a60' },
      pilasters: { bay: 6.6, w: 0.7, d: 0.22, caps: false, slot: 'wall', color: '9a644f' },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-46.1,-39],[-31.6,-39.1],[-31.4,8],[-46.2,8]] },
      h: 16.6,
      floors: 4,
      face: { style: 'mill', bay: 3.3, w: 1.5, h: 0.62, lights: [3,4], surround: 'lintel', trim: 'b57a60' },
      pilasters: { bay: 6.6, w: 0.7, d: 0.2, caps: false, slot: 'wall', color: '9a644f' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[53.9,-15.1],[80.5,-15.5],[80.8,17.3],[53.7,17.4]] },
      h: 16.6,
      floors: 4,
      face: { style: 'mill', bay: 3.3, w: 1.5, h: 0.62, lights: [3,4], surround: 'lintel', trim: 'b57a60' },
      pilasters: { bay: 6.6, w: 0.7, d: 0.2, caps: false, slot: 'wall', color: '9a644f' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:0',
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 4, w: 3 },
      cornice: 'eaves',
      roof: { type: 'flat' }
    },
    {
      of: 'part:1',
      grow: -0.04,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 4, w: 3 },
      cornice: 'eaves',
      roof: { type: 'flat' }
    },
    { of: 'plan', h: 1, hidden: true },
    { of: 'plan:1', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'tower',
      at: [-1.6,2.8],
      w: 8.6,
      d: 9.2,
      h: 27.4,
      stages: [1,1,1,1,1,1.15],
      shrink: 1,
      deg: 0,
      face: { bay: 99, n: 1, w: 1.5, h: 0.48, head: 'segment', lights: [2,3], surround: 'lintel' },
      belfry: { n: 2, w: 1.4, h: 0.6, head: 'segment', surround: 'lintel', lights: [2,3] },
      quoins: false,
      cornice: 'corbel',
      top: 'pyramid',
      topH: 2.4,
      over: 1.1,
      topColor: '5c5f60',
      finial: 'ball',
      finialH: 0.8
    },
    { t: 'box', at: [-13,4.6,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    { t: 'box', at: [-13,8.9,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    { t: 'box', at: [-13,13.2,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    { t: 'box', at: [-13,17.5,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    {
      t: 'rods',
      color: '93503f',
      lines: [
        [[-19.2,0,4],[-19.2,19,4],0.13],
        [[-13,0,4],[-13,19,4],0.13],
        [[-6.8,0,4],[-6.8,19,4],0.13],
        [[-19.4,5.8,3.95],[-6.6,5.8,3.95],0.05],
        [[-19.4,10.1,3.95],[-6.6,10.1,3.95],0.05],
        [[-19.4,14.4,3.95],[-6.6,14.4,3.95],0.05],
        [[-19.4,18.7,3.95],[-6.6,18.7,3.95],0.05]
      ]
    },
    { t: 'box', at: [9.4,4.6,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    { t: 'box', at: [9.4,8.9,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    { t: 'box', at: [9.4,13.2,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    { t: 'box', at: [9.4,17.5,5.3], size: [12.8,0.22,2.9], slot: 'trim', color: '8c5448' },
    {
      t: 'rods',
      color: '93503f',
      lines: [
        [[3.2,0,4],[3.2,19,4],0.13],
        [[9.4,0,4],[9.4,19,4],0.13],
        [[15.600000000000001,0,4],[15.600000000000001,19,4],0.13],
        [[3,5.8,3.95],[15.8,5.8,3.95],0.05],
        [[3,10.1,3.95],[15.8,10.1,3.95],0.05],
        [[3,14.4,3.95],[15.8,14.4,3.95],0.05],
        [[3,18.7,3.95],[15.8,18.7,3.95],0.05]
      ]
    },
    {
      t: 'tower',
      at: [-50.7,-22.7],
      w: 3.9,
      h: 29,
      stages: [1,1,1],
      shrink: 0.94,
      belfry: false,
      face: 'blank',
      cornice: 'corbel',
      top: 'flat',
      parapet: 0.6
    },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 3, head: 'segment', hood: true }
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
