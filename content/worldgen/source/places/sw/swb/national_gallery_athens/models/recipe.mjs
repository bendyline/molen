// National Gallery (Athens): The National Gallery in Athens after its 2021 renovation: a low white entrance hall whose broad flat frame stands on slender columns before a wall of dark glass and a flight of marble steps, with a glass stair tower at the west end and the long taller marble wing behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_gallery_athens',
  title: 'National Gallery (Athens)',
  anchor: [23.749373,37.9756197],
  heading: 0.127083,
  description: 'The National Gallery in Athens after its 2021 renovation: a low white entrance hall whose broad flat frame stands on slender columns before a wall of dark glass and a flight of marble steps, with a glass stair tower at the west end and the long taller marble wing behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-74.67,45.86],[33.97,42.42],[33.43,26.22],[-75.22,29.66]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd9d6cd', trim: 'e6e4dd', roof: '8a8982', base: '8d8a82', glass: '26414f', door: '3d4346', wall2: '777a78' },
  mat: { wall: 'stone_marble', roof: 'membrane', wall2: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,1.2,36.8,25.8,0] },
      h: 6.8,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,36.8,28.2,0] },
      y: 6.8,
      h: 3.2,
      floors: 1,
      color: 'e6e4dd',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: true }
    },
    {
      of: 'plan',
      y: 0.02,
      h: 15,
      floors: 4,
      face: { style: 'ribbon', h: 0.16, sillAt: 0.55, rows: { "0": 'blank', "3": { style: 'ribbon', h: 0.62, sillAt: 0.2 } } },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.5, out: 0.1 },
      courses: true,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [1.2,1.1,-11.85], size: [33.6,5.6,0.12], color: '26414f', slot: 'glass', bars: false, near: 1 },
    { t: 'box', at: [-15.4,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-13.8,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-12.200000000000001,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-10.600000000000001,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-9.000000000000002,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-7.400000000000002,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-5.8000000000000025,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-4.200000000000003,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-2.6000000000000028,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [-1.0000000000000027,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [0.5999999999999974,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [2.1999999999999975,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [3.7999999999999976,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [5.399999999999998,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [6.999999999999998,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [8.599999999999998,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [10.199999999999998,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [11.799999999999997,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [13.399999999999997,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [14.999999999999996,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [16.599999999999998,1.1,-11.98], size: [0.12,5.6,0.14], color: '3d4346', near: 2 },
    { t: 'box', at: [1.2,3.7,-12], size: [33.6,0.14,0.16], color: '3d4346', near: 1 },
    { t: 'box', at: [1.2,6.55,-12], size: [33.6,0.2,0.18], color: '3d4346', near: 1 },
    { t: 'box', at: [-3,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [-1.8,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [-0.6000000000000001,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [0.5999999999999999,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [1.7999999999999998,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [3,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [4.2,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [5.4,1.1,-12.06], size: [0.09,2.6,0.1], color: 'b9bcba', near: 2 },
    { t: 'box', at: [-17.9,0,-13.7], size: [0.75,6.8,0.75], color: 'e6e4dd', near: 1 },
    { t: 'box', at: [-6,0,-13.7], size: [0.75,6.8,0.75], color: 'e6e4dd', near: 1 },
    { t: 'box', at: [6.3,0,-13.7], size: [0.75,6.8,0.75], color: 'e6e4dd', near: 1 },
    { t: 'box', at: [17.9,0,-13.7], size: [0.75,6.8,0.75], color: 'e6e4dd', near: 1 },
    { t: 'box', at: [0,0,-13], size: [36.8,1.1,2.6], color: 'd9d6cd' },
    { t: 'box', at: [0.3,0,-17], size: [17,0.157,0.45], color: 'e4e2dc', near: 1 },
    { t: 'box', at: [0.3,0,-16.6], size: [17,0.314,0.45], color: 'e4e2dc', near: 1 },
    { t: 'box', at: [0.3,0,-16.2], size: [17,0.471,0.45], color: 'e4e2dc', near: 1 },
    { t: 'box', at: [0.3,0,-15.8], size: [17,0.628,0.45], color: 'e4e2dc', near: 1 },
    { t: 'box', at: [0.3,0,-15.4], size: [17,0.785,0.45], color: 'e4e2dc', near: 1 },
    { t: 'box', at: [0.3,0,-15], size: [17,0.942,0.45], color: 'e4e2dc', near: 1 },
    { t: 'box', at: [0.3,0,-14.6], size: [17,1.099,0.45], color: 'e4e2dc', near: 1 },
    {
      t: 'rods',
      lines: [
        [[-4.2,0.95,-17],[-4.2,2.05,-14.4],0.05],
        [[-4.2,0,-17],[-4.2,0.95,-17],0.05],
        [[-4.2,1.1,-14.4],[-4.2,2.05,-14.4],0.05]
      ],
      color: '9a9da0',
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[4.8,0.95,-17],[4.8,2.05,-14.4],0.05],
        [[4.8,0,-17],[4.8,0.95,-17],0.05],
        [[4.8,1.1,-14.4],[4.8,2.05,-14.4],0.05]
      ],
      color: '9a9da0',
      slot: 'trim',
      near: 1
    },
    {
      t: 'sign',
      at: [-2.6,-14.2],
      deg: 180,
      text: 'NATIONAL GALLERY',
      h: 0.95,
      y: 7.85,
      color: '34363a',
      w: 14,
      near: 1
    },
    { t: 'box', at: [7.6,7.65,-14.17], size: [3,0.2,0.08], color: '2f77a8', near: 2 },
    { t: 'box', at: [7.6,8.05,-14.17], size: [3,0.2,0.08], color: '5aa7c6', near: 2 },
    { t: 'box', at: [7.6,8.450000000000001,-14.17], size: [3,0.2,0.08], color: '2f77a8', near: 2 },
    { t: 'box', at: [7.6,8.850000000000001,-14.17], size: [3,0.2,0.08], color: '5aa7c6', near: 2 },
    { t: 'box', at: [-18.6,0,-9], size: [0.5,10.2,8.4], color: '777a78' },
    { t: 'box', at: [-21.2,1,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,2.5,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,4,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,5.5,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,7,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,8.5,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,10,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,11.5,-5.5], size: [5,0.1,5.1], color: 'aab2b6', near: 1 },
    { t: 'box', at: [-21.2,0,-5.5], size: [4.8,12.6,4.9], color: '2f5468', slot: 'glass', bars: true },
    { t: 'box', at: [-21.2,12.6,-5.5], size: [5.2,0.3,5.3], color: 'b8bcbc', near: 1 },
    {
      t: 'rods',
      lines: [[[-21.2,12.9,-7],[-21.2,15.2,-7],0.08],[[-23.4,14.8,-7],[-19,14.8,-7],0.07]],
      color: '55585a',
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-23.4,14.3,-7], size: [0.9,0.9,0.12], color: '44484a', near: 2 },
    { t: 'box', at: [-19,14.3,-7], size: [0.9,0.9,0.12], color: '44484a', near: 2 },
    { t: 'box', at: [12.5,0,-19.5], size: [6.2,1.7,0.45], color: 'e8e6e0', near: 1 },
    {
      t: 'sign',
      at: [12.5,-19.75],
      deg: 180,
      text: 'NATIONAL GALLERY\nALEXANDROS SOUTSOS MUSEUM',
      h: 0.3,
      y: 0.55,
      color: '6d6f70',
      w: 5.6,
      near: 1
    },
    { t: 'box', at: [6.8,0,-18.6], size: [1.2,0.18,1.2], color: 'e4e2dc', near: 2 },
    {
      t: 'turned',
      at: [6.8,-18.6],
      layers: [[0.18,0.4],[0.4,0.2],[3.4,0.17],[3.6,0.34],[3.75,0.34]],
      color: '2f2e2a',
      n: 10,
      near: 1
    },
    {
      t: 'statue',
      at: [6.8,-18.6],
      y: 3.75,
      h: 1.7,
      pedestal: [0,0],
      color: '33322c',
      pose: 'walk',
      wear: 'none',
      arms: ["down","down"],
      near: 1
    },
    { t: 'box', at: [17,0,-21], size: [1.7,2.7,1.7], color: '222326', near: 1 },
    {
      t: 'sculpt',
      at: [17,-21],
      y: 2.7,
      h: 3.2,
      color: 'b9bec2',
      slot: 'bronze',
      tall: 3,
      shapes: [
        { limb: [[0,0,0,0.18],[-0.5,0.8,0,0.3],[-0.4,1.8,0,0.42],[0.25,2.55,0,0.3],[0.8,3,0,0.08]] },
        { limb: [[0.1,0.6,0,0.12],[0.75,1.3,0,0.28],[0.55,2.1,0,0.1]] }
      ],
      near: 1
    },
    { t: 'box', at: [0,10.3,2], size: [30,0.25,20], color: 'b9b7b0' }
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
