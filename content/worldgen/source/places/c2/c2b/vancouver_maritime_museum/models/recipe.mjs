// Vancouver Maritime Museum: The Vancouver Maritime Museum at Vanier Park: the steep cedar-shingled A-frame with a glazed lantern along its ridge and glass gable ends that houses the schooner St. Roch, joined by a glazed link to the low museum wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vancouver_maritime_museum',
  title: 'Vancouver Maritime Museum',
  anchor: [-123.14756455,49.27749102],
  heading: 0,
  description: 'The Vancouver Maritime Museum at Vanier Park: the steep cedar-shingled A-frame with a glazed lantern along its ridge and glass gable ends that houses the schooner St. Roch, joined by a glazed link to the low museum wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: '44524e', trim: 'e8eae6', roof: '6e5c4a', base: '6a6a66', glass: '547280', door: '2c3436' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [26.5,-0.1,18,40,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'curtain', bay: 2.2, frame: 'e8eae6' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 59, dir: 90, over: 0.9, gableColor: '4f7080', cap: '3c332a' }
    },
    {
      of: { rect: [-14.3,-5.4,43,19,0] },
      y: 0.02,
      h: 5.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.42 },
      base: false,
      cornice: 'band',
      corniceColor: 'e8eae6',
      roof: { type: 'gable', pitch: 14, dir: 0, over: 0.5, gableColor: '44524e', color: '596064' }
    },
    {
      of: { rect: [12.3,-4.6,10.6,5.6,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      face: { style: 'curtain', bay: 1.8, frame: 'e8eae6' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [26.5,16.4,-0.1], size: [4.4,2.8,37], color: '6a8a98', slot: 'glass', bars: false },
    {
      t: 'boxes',
      color: 'e8eae6',
      near: 1,
      at: [[26.5,16.3,-18.1,4.56,3,0.14],[26.5,16.3,-15.850000000000001,4.56,3,0.14],[26.5,16.3,-13.600000000000001,4.56,3,0.14],[26.5,16.3,-11.350000000000001,4.56,3,0.14],[26.5,16.3,-9.100000000000001,4.56,3,0.14],[26.5,16.3,-6.850000000000001,4.56,3,0.14],[26.5,16.3,-4.600000000000001,4.56,3,0.14],[26.5,16.3,-2.3500000000000014,4.56,3,0.14],[26.5,16.3,-0.10000000000000142,4.56,3,0.14],[26.5,16.3,2.1499999999999986,4.56,3,0.14],[26.5,16.3,4.399999999999999,4.56,3,0.14],[26.5,16.3,6.649999999999999,4.56,3,0.14],[26.5,16.3,8.899999999999999,4.56,3,0.14],[26.5,16.3,11.149999999999999,4.56,3,0.14],[26.5,16.3,13.399999999999999,4.56,3,0.14],[26.5,16.3,15.649999999999999,4.56,3,0.14],[26.5,16.3,17.9,4.56,3,0.14]]
    },
    {
      t: 'sheet',
      color: '8a9498',
      faces: [
        [[24,19.2,18.5],[26.5,20.5,18.5],[26.5,20.5,-18.7],[24,19.2,-18.7]],
        [[26.5,20.5,18.5],[29,19.2,18.5],[29,19.2,-18.7],[26.5,20.5,-18.7]],
        [[24,19.2,18.5],[29,19.2,18.5],[26.5,20.5,18.5]],
        [[29,19.2,-18.7],[24,19.2,-18.7],[26.5,20.5,-18.7]]
      ]
    },
    {
      t: 'rods',
      color: 'e8eae6',
      near: 1,
      lines: [
        [[20.5,3.6,-20.15],[20.5,8.46,-20.15],0.09],
        [[23.5,3.6,-20.15],[23.5,13.32,-20.15],0.09],
        [[26.5,3.6,-20.15],[26.5,18.180000000000003,-20.15],0.09],
        [[29.5,3.6,-20.15],[29.5,13.32,-20.15],0.09],
        [[32.5,3.6,-20.15],[32.5,8.46,-20.15],0.09],
        [[20.5,3.6,19.95],[20.5,8.46,19.95],0.09],
        [[23.5,3.6,19.95],[23.5,13.32,19.95],0.09],
        [[26.5,3.6,19.95],[26.5,18.180000000000003,19.95],0.09],
        [[29.5,3.6,19.95],[29.5,13.32,19.95],0.09],
        [[32.5,3.6,19.95],[32.5,8.46,19.95],0.09]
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
