// Mutnovskaya Power Station: The Mutnovsky geothermal power station on its high plain in Kamchatka: a long yellow hall with a low grey roof, steam silencers and insulated steam pipes on the ground beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mutnovskaya_power_station',
  title: 'Mutnovskaya Power Station',
  anchor: [158.2022279,52.5384674],
  heading: 9.782,
  description: 'The Mutnovsky geothermal power station on its high plain in Kamchatka: a long yellow hall with a low grey roof, steam silencers and insulated steam pipes on the ground beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-29.46,17.8],[29.35,17.98],[29.33,-18.5],[-29.31,-18.71]] },
    { ring: [[-48.95,40.52],[-43.43,40.49],[-43.76,-36.3],[-48.93,-36.33]] },
    { ring: [[6.28,-18.58],[11.27,-18.52],[11.41,-35.87],[6.45,-35.75]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c9a13e', wall2: 'b9bcbc', roof: '747a7e', trim: 'd8d4c4', glass: '3a4650', base: '7a766c' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: 3,
      face: { style: 'modern', bay: 5, w: 2.2, h: 0.34 },
      base: { h: 1.2 },
      cornice: 'band',
      corniceColor: '8a8e8e',
      roof: { type: 'gable', pitch: 14, over: 0.4, gableColor: 'c9a13e' }
    },
    {
      of: 'plan:1',
      h: 6,
      floors: 1,
      color: 'b9bcbc',
      face: { style: 'mill', bay: 4 },
      roof: { type: 'gable', pitch: 16 }
    },
    { of: 'plan:2', h: 4, floors: 1, color: 'b9bcbc', face: 'blank', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 4, h: 4.5, color: '6a6e70' },
    {
      t: 'turned',
      slot: 'wall2',
      at: [-18,-27],
      n: 14,
      color: 'aeb2b2',
      layers: [[0,1.8],[8,1.8],[8.4,2.2],[9.4,2.2],[9.6,1]]
    },
    {
      t: 'turned',
      slot: 'wall2',
      at: [-6,-27],
      n: 14,
      color: 'aeb2b2',
      layers: [[0,1.8],[8,1.8],[8.4,2.2],[9.4,2.2],[9.6,1]]
    },
    {
      t: 'turned',
      slot: 'wall2',
      at: [6,-27],
      n: 14,
      color: 'aeb2b2',
      layers: [[0,1.8],[8,1.8],[8.4,2.2],[9.4,2.2],[9.6,1]]
    },
    {
      t: 'turned',
      slot: 'wall2',
      at: [18,-27],
      n: 14,
      color: 'aeb2b2',
      layers: [[0,1.8],[8,1.8],[8.4,2.2],[9.4,2.2],[9.6,1]]
    },
    {
      t: 'rods',
      color: 'c4c8c8',
      lines: [
        [[-18,2.2,-27],[-18,2.2,-18.4],0.55],
        [[-6,2.2,-27],[-6,2.2,-18.4],0.55],
        [[6,2.2,-27],[6,2.2,-18.4],0.55],
        [[18,2.2,-27],[18,2.2,-18.4],0.55],
        [[-30,1.4,-32],[34,1.4,-32],0.6],
        [[-30,1.4,-34],[34,1.4,-34],0.45]
      ]
    },
    {
      t: 'rods',
      color: '6a6e70',
      lines: [
        [[-28,-0.3,-32],[-28,0.9,-32],0.2],
        [[-22.4,-0.3,-32],[-22.4,0.9,-32],0.2],
        [[-16.8,-0.3,-32],[-16.8,0.9,-32],0.2],
        [[-11.2,-0.3,-32],[-11.2,0.9,-32],0.2],
        [[-5.6,-0.3,-32],[-5.6,0.9,-32],0.2],
        [[0,-0.3,-32],[0,0.9,-32],0.2],
        [[5.6,-0.3,-32],[5.6,0.9,-32],0.2],
        [[11.2,-0.3,-32],[11.2,0.9,-32],0.2],
        [[16.8,-0.3,-32],[16.8,0.9,-32],0.2],
        [[22.4,-0.3,-32],[22.4,0.9,-32],0.2],
        [[28,-0.3,-32],[28,0.9,-32],0.2],
        [[33.6,-0.3,-32],[33.6,0.9,-32],0.2]
      ],
      near: 1
    },
    { t: 'box', at: [-22,16.3,0], size: [3,1.6,3], color: '8a9094', slot: 'trim' },
    { t: 'box', at: [-13,16.3,0], size: [3,1.6,3], color: '8a9094', slot: 'trim' },
    { t: 'box', at: [-4,16.3,0], size: [3,1.6,3], color: '8a9094', slot: 'trim' },
    { t: 'box', at: [5,16.3,0], size: [3,1.6,3], color: '8a9094', slot: 'trim' },
    { t: 'box', at: [14,16.3,0], size: [3,1.6,3], color: '8a9094', slot: 'trim' },
    { t: 'box', at: [23,16.3,0], size: [3,1.6,3], color: '8a9094', slot: 'trim' }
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
