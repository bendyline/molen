// Great Lakes Aquarium: Lakefront aquarium of faceted blue metal volumes with sloped tops, a red gabled block at one end, a grey-green box over the entrance and a large seahorse mural.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_lakes_aquarium',
  title: 'Great Lakes Aquarium',
  anchor: [-92.10016497,46.77892627],
  heading: 43.025,
  description: 'Lakefront aquarium of faceted blue metal volumes with sloped tops, a red gabled block at one end, a grey-green box over the entrance and a large seahorse mural.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '5a6e9c', trim: 'c8ccd2', roof: '7b8cb0', base: '8a8680', glass: '28343e', door: '2a323a', wall2: '9c3c34' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: {
        ring: [[-27,-20],[-12.4,-27.7],[28.1,-27.8],[29.6,-11.5],[16.8,-10.5],[43.9,0],[37.4,16.4],[30.9,13.8],[25.3,27.7],[-8.8,13.6],[-13.3,19],[-26.5,13.1],[-27,7]]
      },
      h: 11,
      floors: 3,
      face: { style: 'modern', bay: 6, w: 2, h: 0.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-44,-20.3],[-27,-20.2],[-27,6.6],[-29.4,6.8],[-35.6,3.7],[-31.2,-6.5],[-40.5,-4.3]] },
      h: 12,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.5, w: 2, h: 0.45, trim: 'e8e4dc' },
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, color: 'a84038', gableColor: '9c3c34' }
    },
    {
      of: { rect: [-22,14,9,12,28] },
      y: 11,
      h: 2.4,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.5 },
      roof: { type: 'gable', rise: 3, dir: 118, over: 0.3, gableColor: '5a6e9c' }
    },
    {
      of: { rect: [-10,12,9,14,-22] },
      y: 11,
      h: 3.4,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.5 },
      roof: { type: 'gable', rise: 3, dir: 68, over: 0.3, gableColor: '5a6e9c' }
    },
    {
      of: { rect: [2,17,10,13,22] },
      y: 11,
      h: 2.8000000000000003,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.5 },
      roof: { type: 'gable', rise: 3, dir: 112, over: 0.3, gableColor: '5a6e9c' }
    },
    {
      of: { rect: [14,20,9,13,22] },
      y: 11,
      h: 3.9999999999999996,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.5 },
      roof: { type: 'gable', rise: 3, dir: 112, over: 0.3, gableColor: '5a6e9c' }
    },
    {
      of: { rect: [26,2,16,20,-22] },
      y: 11,
      h: 6,
      floors: 1,
      face: 'blank',
      color: '62769f',
      roof: { type: 'shed', rise: 2, down: 90, over: 0.2 }
    },
    {
      of: { rect: [-8,-20,22,11,0] },
      y: 11,
      h: 3,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 20, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-19,5,-27], size: [13,6.5,10], color: '657a70', slot: 'trim', deg: -28 },
    { t: 'box', at: [-21.4,6.4,-31.5], size: [9,3.8,0.3], color: '2c4a8a', slot: 'trim', deg: -28 },
    { t: 'rods', color: '9aa0a4', lines: [[[-25,0,-27],[-25,5.2,-27],0.25],[[-18,0,-30.5],[-18,5.2,-30.5],0.25]] },
    { t: 'window', edge: 1, u: 0.2, y: 0, w: 8, h: 4.5, head: 'flat', surround: 'none', lights: [5,2], sill: false },
    { t: 'boxes', at: [[33.9,8.5,21.45,10,7.5,0.2,32]], color: '2f86c0', slot: 'trim' },
    {
      t: 'rods',
      color: 'e8b23a',
      lines: [
        [[34.8,14.8,21.1],[33.6,14.6,21.9],0.55],
        [[34.8,14.8,21.1],[35,13,21],0.8],
        [[35,13,21],[33.6,11.4,21.9],0.75],
        [[33.6,11.4,21.9],[34,9.8,21.7],0.55],
        [[34,9.8,21.7],[35.2,9.6,21],0.35],
        [[35.2,9.6,21],[34.8,10.6,21.2],0.25]
      ]
    },
    {
      t: 'sign',
      at: [-32.54,5.33],
      deg: 26.6,
      y: 10.75,
      h: 0.7,
      text: 'GREAT LAKES',
      color: 'f4f2ec',
      w: 5.4,
      weight: 0.17
    },
    { t: 'sign', at: [-32.54,5.33], deg: 26.6, y: 9.75, h: 0.7, text: 'AQUARIUM', color: 'f4f2ec', w: 4.2, weight: 0.17 }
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
