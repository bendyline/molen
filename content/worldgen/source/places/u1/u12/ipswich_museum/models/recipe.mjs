// Ipswich Museum: Ipswich Museum on High Street, 1881: red brick and terracotta, two storeys of tall white framed windows, shaped gables with small attic lights on the projecting ends, arched doorways between them, slate roofs and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ipswich_museum',
  title: 'Ipswich Museum',
  anchor: [1.15061604,52.0605285],
  heading: -77.471,
  description: 'Ipswich Museum on High Street, 1881: red brick and terracotta, two storeys of tall white framed windows, shaped gables with small attic lights on the projecting ends, arched doorways between them, slate roofs and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[7.24,23.07],[7.23,20.44],[17.08,19.95],[17.32,22.71],[25.76,21.78],[25.52,7.16],[24.92,-5.68],[15.61,-8.68],[15.03,-13.82],[22.67,-13.26],[23.35,-22.07],[-2.76,-23.6],[-3.11,-15.05],[4.68,-14.73],[4.89,-9.51],[-25.24,-7.13],[-22.41,20.83],[-12.77,20.18],[-14.24,3.4],[-3.31,2.66],[-1.64,23.73]]
    }
  ],
  parts: []
};

const design = {
  front: 20,
  ground: false,
  tone: { wall: '8c4636', trim: 'b7674a', roof: '54585e', base: '7a3e31', glass: '2b3134', door: '3a2620' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: [5.2,4.8],
      face: { style: 'georgian', bay: 3.6, w: 1.9, h: 0.66, sillAt: 0.16, lights: [3,3], surround: 'flat', frame: 'e8e2d2' },
      base: { h: 1.1, out: 0.14 },
      cornice: 'simple',
      corniceScale: 1.6,
      corniceColor: 'a8583c',
      pilasters: { bay: 3.6, w: 0.55, d: 0.18, color: '8c4636', edges: [1,4,5,15,16] },
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    },
    {
      of: { rect: [2.6,18.15,9.600000000000001,12.3,0] },
      h: 10.6,
      floors: [5.4,5.2],
      face: { style: 'georgian', bay: 2.9, w: 1.7, h: 0.66, sillAt: 0.16, lights: [3,3], surround: 'flat', frame: 'e8e2d2' },
      base: { h: 1.1, out: 0.16 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'a8583c',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, verge: 'coped', gableColor: '8c4636' },
      y: 0.02
    },
    {
      of: { rect: [21.549999999999997,17.85,9.3,11.7,0] },
      h: 10.6,
      floors: [5.4,5.2],
      face: { style: 'georgian', bay: 2.9, w: 1.7, h: 0.66, sillAt: 0.16, lights: [3,3], surround: 'flat', frame: 'e8e2d2' },
      base: { h: 1.1, out: 0.16 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'a8583c',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, verge: 'coped', gableColor: '8c4636' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 0,
      out: 0.3,
      y: 10.2,
      shape: [[0,1],[0.16,0.9],[0.2,0.76],[0.52,0.72],[0.58,0.48],[0.82,0.36],[0.88,0.1],[1,0.08]],
      w: 9.5,
      h: 5.6,
      thick: 0.4,
      holes: [
        { x: -1.2, y: 0.55, w: 0.55, h: 1.35 },
        { x: -0.4, y: 0.55, w: 0.55, h: 1.35 },
        { x: 0.4, y: 0.55, w: 0.55, h: 1.35 },
        { x: 1.2, y: 0.55, w: 0.55, h: 1.35 }
      ],
      finial: 'ball'
    },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      out: 0.3,
      y: 10.2,
      shape: [[0,1],[0.16,0.9],[0.2,0.76],[0.52,0.72],[0.58,0.48],[0.82,0.36],[0.88,0.1],[1,0.08]],
      w: 9.5,
      h: 5.6,
      thick: 0.4,
      holes: [
        { x: -1.2, y: 0.55, w: 0.55, h: 1.35 },
        { x: -0.4, y: 0.55, w: 0.55, h: 1.35 },
        { x: 0.4, y: 0.55, w: 0.55, h: 1.35 },
        { x: 1.2, y: 0.55, w: 0.55, h: 1.35 }
      ],
      finial: 'ball'
    },
    { t: 'door', at: [9.2,20.349999999999998], w: 1.9, h: 3.7, head: 'round', color: '3a2620', surround: true },
    { t: 'door', at: [12.15,20.2025], w: 1.9, h: 3.7, head: 'round', color: '3a2620', surround: true },
    { t: 'door', at: [15.1,20.055], w: 1.9, h: 3.7, head: 'round', color: '3a2620', surround: true },
    { t: 'boxes', color: 'a8583c', at: [[12.1,4.9,20.4,9.6,0.35,0.7,-2.8]] },
    { t: 'chimneys', at: [[8.2,12,16.6,1.2,0.8,0],[15.6,12,16.6,1.2,0.8,0],[-18,2,15.8,1.2,0.8,0]], color: '8c4636' },
    { t: 'wall', path: [[-22,25.4],[-4,24.9]], thick: 0.35, h: 1.1, color: '8c4636' },
    { t: 'boxes', color: '8c4636', at: [[8.4,0,24.4,0.7,2,0.7,0]] },
    { t: 'turned', at: [8.4,24.4], color: 'f2efe2', layers: [[2,0.08],[2.2,0.3],[2.45,0.34],[2.7,0.22],[2.82,0.04]] },
    { t: 'boxes', color: '8c4636', at: [[16,0,24.4,0.7,2,0.7,0]] },
    { t: 'turned', at: [16,24.4], color: 'f2efe2', layers: [[2,0.08],[2.2,0.3],[2.45,0.34],[2.7,0.22],[2.82,0.04]] },
    { t: 'sign', text: 'IPSWICH\nMUSEUM', at: [-1,24.42], deg: 0, y: 5.2, h: 0.5, color: 'f0ece0', board: '2b2a2c' }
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
