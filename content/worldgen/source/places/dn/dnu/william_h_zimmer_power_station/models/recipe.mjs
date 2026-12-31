// William H. Zimmer Power Station: The William H. Zimmer power station on the Ohio River at Moscow: a large natural-draught cooling tower, a tall stack, a high boiler house over long lower halls, coal silos and sloping conveyor bridges. It closed in 2022.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'william_h_zimmer_power_station',
  title: 'William H. Zimmer Power Station',
  anchor: [-84.22805556,38.86638889],
  heading: 0,
  description: 'The William H. Zimmer power station on the Ohio River at Moscow: a large natural-draught cooling tower, a tall stack, a high boiler house over long lower halls, coal silos and sloping conveyor bridges. It closed in 2022.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -339.5,
    z: -310.4,
    step: 27,
    nx: 19,
    h: [-11.5,-9.8,-4.7,-4.1,-4.1,-2.5,0.3,0.1,0.5,0.2,0,0,0,0,-0.7,-1.8,-0.7,-0.4,-7,-11.7,-9.4,-3.8,-3.5,-3.2,-2.8,-1.2,0,0.1,0,0.2,0.1,0.1,-0.1,-0.5,-0.8,-0.4,-0.8,-6.6,-11.6,-8.6,-3.3,-3.5,-3.2,-2.9,-2.6,0,-0.1,0,0,0.1,0,-0.2,-0.3,-0.1,-0.1,-1.3,-6.6,-11.5,-7.7,-3.2,-3.4,-3.2,-2.6,-2,0,0,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.1,-1.6,-7.5,-11.5,-7.2,-3,-2.6,-2.5,-2.1,-1.1,0,0,-0.1,0,-0.1,-0.1,-0.2,0,-0.2,0,-0.4,-6.8,-11.5,-7,-2.6,-1,-0.8,-0.7,-0.4,0,0,0,0.1,0,0,-0.1,0,-0.2,-0.3,0.9,-1.2,-10.8,-5.5,-2.5,-0.3,-0.2,-0.1,-0.5,-0.1,-0.1,0,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.7,-0.1,1.5,-9.7,-3.9,-2.3,-0.3,-0.2,-0.2,-0.3,-0.4,-0.1,0.1,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.4,-0.6,0.1,-9.2,-4.2,-2.1,0,0.3,0,-0.2,-0.4,-0.1,-0.1,0,0.1,0.1,0.1,0,-0.2,-0.2,-0.1,0.4,-8.7,-4.2,-2,0.2,0.4,0,-0.1,-0.2,-0.1,-0.2,-0.2,0,-0.1,-0.1,-0.1,-0.2,-0.1,-0.1,1.5,-8,-4,-1.4,0.4,0.4,0,0.2,0,-0.1,-0.1,-0.1,0.1,0.2,0,-0.1,-0.1,0.1,0.6,2.2,-5.6,-0.4,0.5,0,0.2,0.1,0.7,0,-0.2,0.1,0.3,0.2,0.1,0,-0.1,0.1,0.1,1.2,2.8,-3.3,2.6,1.7,-1.2,-0.8,1.4,1.9,1.2,1.4,2.1,1.6,0.8,0,0.2,0.4,0.3,0.1,1,3,-4.5,1.6,2.3,0.4,0.5,2.9,2.7,2.9,5.5,5.1,3.1,1.8,0.7,1.4,1,0.8,0.6,1.7,3,-6.1,0.1,1.7,1.7,1.9,2.6,2.6,2.9,8.3,8.6,5.6,3.3,2.5,2.4,1.4,1.4,1.2,2.2,2.9,-5.9,-1.4,0.3,0.1,-0.3,1.6,2.7,2.3,6.3,9.3,5,2.9,2.8,2.3,1.8,1.9,1.7,2.6,2.9,-5.3,-3.1,-1.4,0.1,0.1,1.2,2.6,2.6,2.8,4.8,3.7,2.6,2.8,2.7,2.5,2.4,2.4,2.8,2.7,-5.7,-2.9,-2.3,-0.7,1,1.3,2.2,2.6,2.5,2.6,2.8,2.8,3,2.8,2.9,2.9,2.9,3,2.7,-6.1,-2.9,-2,-0.2,1.1,1.1,1.9,2.8,2.8,2.8,2.7,2.7,0.8,-0.4,0.7,2.3,2.9,2.9,2.8,-6.9,-3.5,-1.7,0.7,0.6,0.6,1.3,2.4,2.5,2.5,2.7,0.1,-3.3,-3.3,-3.1,-1.3,1.9,2.6,2.6,-7.9,-4.3,-0.8,0.7,0.6,0.8,0.9,1.3,1.2,1.4,1.4,-2.5,-3.4,-3.1,-3.3,-3.3,-0.4,2.2,2,-8.7,-4.9,-0.6,0.9,0.8,1,0.9,1.1,1.1,1.2,0.4,-3,-3.2,-3.2,-3.2,-3.6,-1.9,1.7,1.4,-9.2,-5.6,-1.8,0.9,1.1,1,1,1.2,1.2,1.3,0.3,-3.3,-3.3,-3.3,-3.3,-3.8,-2.4,1.2,1.3,-10.1,-6.1,-3.8,-1.7,0,0.2,0,0.9,1,1.3,0.2,-3.1,-3.2,-3.3,-3.4,-3.9,-2.4,0.5,1.1,-10.1,-6.3,-4.4,-4,-3.3,-2.9,-2.7,-1,-2.3,-2.2,-2.4,-2.8,-3,-3.4,-3.5,-3.9,-2.4,0.3,0.6]
  }
};

const design = {
  tone: { wall: 'cfc6b9', wall2: 'b9a79a', trim: 'dad5cb', roof: 'a8a49c', base: '98938a', glass: '3b464c', metal: '8d8f8f' },
  mat: { wall: 'concrete_panel', wall2: 'metal_painted', roof: 'membrane', trim: 'concrete_plain', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-138.5,90.1],[-133.2,20.1],[-1.6,30.6],[22.4,39.4],[18.9,84.5],[-51.1,79.2],[-112.7,92.2]] },
      h: 30,
      floors: 3,
      slot: 'wall2',
      color: 'c2b6a8',
      face: { ribbon: true, h: 0.16, mullion: 6, surround: 'none' },
      base: { h: 2.4 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: {
        ring: [[-52.5,86],[-54.4,120.3],[-61.3,173.8],[-65.8,173.3],[-66.5,180.1],[-94.8,177.3],[-96.9,200.3],[-116.9,198],[-114.3,165.2],[-132.3,163.8],[-129,120.3],[-114.8,121.5],[-112.4,88]]
      },
      h: 19,
      floors: 2,
      slot: 'wall2',
      face: { ribbon: true, h: 0.2, mullion: 6, surround: 'none' },
      base: { h: 1.6 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-64,8,52,58,4] },
      h: 78,
      floors: 6,
      face: { style: 'modern', bay: 9, w: 2.6, h: 0.16, lights: [1,1] },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-22,14,30,40,4] },
      h: 54,
      floors: 4,
      color: 'd6cdbf',
      face: { style: 'modern', bay: 9, w: 2.6, h: 0.16, lights: [1,1] },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-64,6,24,30,4] },
      y: 78,
      h: 9,
      floors: 1,
      color: 'bfb3a4',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-101.6,-42.2],[-89,-203.3],[-2.8,-196.6],[-15.3,-36]] },
      h: 17,
      floors: 2,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-80,-60,30,42,4] },
      h: 36,
      floors: 1,
      color: 'c9bcab',
      face: 'blank',
      base: false,
      pilasters: { bay: 6, w: 0.8, d: 0.7, caps: false, under: 0 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-36,-56,30,42,4] },
      h: 36,
      floors: 1,
      color: 'c9bcab',
      face: 'blank',
      base: false,
      pilasters: { bay: 6, w: 0.8, d: 0.7, caps: false, under: 0 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-52,-156,56,44,4] },
      h: 33,
      floors: 2,
      color: 'd2c8ba',
      face: 'blank',
      base: false,
      pilasters: { bay: 7, w: 0.8, d: 0.7, caps: false, under: 0 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [127.2,-78.3,25.4,32,4] },
      h: 16,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 6, h: 0.3 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-190.6,39,16.5,26.4,4] },
      h: 11,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'gable', pitch: 12 }
    }
  ],
  parts: [
    {
      t: 'turned',
      slot: 'wall',
      color: 'd3ccc0',
      at: [-205.9,252.4],
      layers: [[9,53.5],[26,46.6],[44,40.6],[64,35.2],[84,31.6],[104,30.2],[122,31.2],[136,33],[142,33.8]],
      capBottom: false
    },
    { t: 'turned', slot: 'base', color: '5d5a55', at: [-205.9,252.4], layers: [[141.2,32.4],[142.12,32.4]] },
    { t: 'turned', slot: 'base', color: '8f8a80', at: [-205.9,252.4], layers: [[-3,59],[1.6,59]] },
    { t: 'turned', slot: 'base', color: '4b4844', at: [-205.9,252.4], layers: [[1.2,47],[10,47]] },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: 'c9c2b5',
      lines: [
        [[-149.3,1,252.4],[-153.15,9.6,247.23],0.7],
        [[-150.39,1,263.44],[-155.18,9.6,267.76],0.7],
        [[-153.61,1,274.06],[-155.19,9.6,267.81],0.7],
        [[-158.84,1,283.85],[-164.92,9.6,286],0.7],
        [[-165.88,1,292.42],[-164.95,9.6,286.04],0.7],
        [[-174.45,1,299.46],[-180.9,9.6,299.13],0.7],
        [[-184.24,1,304.69],[-180.94,9.6,299.15],0.7],
        [[-194.86,1,307.91],[-200.68,9.6,305.14],0.7],
        [[-205.9,1,309],[-200.73,9.6,305.15],0.7],
        [[-216.94,1,307.91],[-221.26,9.6,303.12],0.7],
        [[-227.56,1,304.69],[-221.31,9.6,303.11],0.7],
        [[-237.35,1,299.46],[-239.5,9.6,293.38],0.7],
        [[-245.92,1,292.42],[-239.54,9.6,293.35],0.7],
        [[-252.96,1,283.85],[-252.63,9.6,277.4],0.7],
        [[-258.19,1,274.06],[-252.65,9.6,277.36],0.7],
        [[-261.41,1,263.44],[-258.64,9.6,257.62],0.7],
        [[-262.5,1,252.4],[-258.65,9.6,257.57],0.7],
        [[-261.41,1,241.36],[-256.62,9.6,237.04],0.7],
        [[-258.19,1,230.74],[-256.61,9.6,236.99],0.7],
        [[-252.96,1,220.95],[-246.88,9.6,218.8],0.7],
        [[-245.92,1,212.38],[-246.85,9.6,218.76],0.7],
        [[-237.35,1,205.34],[-230.9,9.6,205.67],0.7],
        [[-227.56,1,200.11],[-230.86,9.6,205.65],0.7],
        [[-216.94,1,196.89],[-211.12,9.6,199.66],0.7],
        [[-205.9,1,195.8],[-211.07,9.6,199.65],0.7],
        [[-194.86,1,196.89],[-190.54,9.6,201.68],0.7],
        [[-184.24,1,200.11],[-190.49,9.6,201.69],0.7],
        [[-174.45,1,205.34],[-172.3,9.6,211.42],0.7],
        [[-165.88,1,212.38],[-172.26,9.6,211.45],0.7],
        [[-158.84,1,220.95],[-159.17,9.6,227.4],0.7],
        [[-153.61,1,230.74],[-159.15,9.6,227.44],0.7],
        [[-150.39,1,241.36],[-153.16,9.6,247.18],0.7]
      ]
    },
    { t: 'turned', slot: 'wall', color: 'd9cfc6', at: [-50,-118], layers: [[-3,9],[90,7],[168,5.4],[172,5.4]] },
    { t: 'turned', near: 1, slot: 'trim', color: '8d8f8f', at: [-50,-118], n: 16, layers: [[60,8.49],[61.2,8.49]] },
    { t: 'turned', near: 1, slot: 'trim', color: '8d8f8f', at: [-50,-118], n: 16, layers: [[110,7.32],[111.2,7.32]] },
    { t: 'turned', near: 1, slot: 'trim', color: '8d8f8f', at: [-50,-118], n: 16, layers: [[150,6.38],[151.2,6.38]] },
    { t: 'turned', near: 1, slot: 'trim', color: '8d8f8f', at: [-50,-118], n: 16, layers: [[169,5.93],[170.2,5.93]] },
    { t: 'turned', slot: 'wall', color: 'd2c6bb', at: [-14,-46], n: 12, layers: [[-3,4.6],[112,3.4]] },
    {
      t: 'turned',
      slot: 'wall',
      color: 'dcd5c9',
      at: [-149.8,-44.8],
      layers: [[-3,10.3],[46,10.3],[47.854,3.0900000000000003]]
    },
    {
      t: 'turned',
      slot: 'wall',
      color: 'dcd5c9',
      at: [-150.5,-22.3],
      layers: [[-3,10.3],[46,10.3],[47.854,3.0900000000000003]]
    },
    { t: 'boxes', slot: 'wall2', color: 'c3b3a5', at: [[-150.2,46,-33.6,12,14,40,1]] },
    {
      t: 'turned',
      slot: 'wall',
      color: 'c8c4ba',
      at: [-224.5,-77.7],
      layers: [[-3,12.4],[13,12.4],[15.232,3.7199999999999998]]
    },
    {
      t: 'turned',
      slot: 'wall',
      color: 'c8c4ba',
      at: [-228.6,-22.8],
      layers: [[-3,12.4],[13,12.4],[15.232,3.7199999999999998]]
    },
    { t: 'rods', slot: 'wall2', color: 'b7a497', lines: [[[-330,14,-120],[-150,56,-38],2.125]] },
    { t: 'rods', slot: 'wall2', color: 'b7a497', lines: [[[-150,54,-26],[-88,74,2],2.125]] },
    { t: 'rods', slot: 'wall2', color: 'b7a497', lines: [[[24,8,-300],[-40,30,-176],2.125]] },
    { t: 'boxes', slot: 'wall2', color: 'a89588', at: [[-330,-2,-120,9,22,12,10],[24,-2,-300,12,14,12,4]] },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '8d8f8f',
      lines: [[[-270,-2,-92.7],[-270,27,-92.7],0.9],[[-215,-2,-67.6],[-215,40,-67.6],0.9],[[2,-2,-257],[2,16,-257],0.9]]
    }
  ],
  bury: 2
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
