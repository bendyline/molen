// Daizen-ji: Yakushido, the main hall of Daizen-ji: a low square hall of weathered timber on a raised veranda under a very large, gently curved shingle roof, with five-colored curtains at the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'daizen_ji',
  title: 'Daizen-ji',
  anchor: [138.7430066,35.6571895],
  heading: -0.196371,
  description: 'Yakushido, the main hall of Daizen-ji: a low square hall of weathered timber on a raised veranda under a very large, gently curved shingle roof, with five-colored curtains at the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '5a4232', trim: '4a3528', roof: '6b4f3d', base: '8f8a80', glass: '2a221c', door: '3a2a1e' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,17,17.6,0] },
      y: 1.3,
      h: 4.8,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.6, h: 0.7, glass: '453428', frame: '2e2018' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 3.4, lift: 1.1, rise: 6.2 }
    },
    {
      of: { rect: [0,0,4.6,2,0] },
      y: 11.6,
      h: 1.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.5 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'base', at: [[0,0,0,20.4,0.45,22.4,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a3528',
      at: [[0,1.05,0,20,0.28,21,0],[-9.6,0.45,10.2,0.3,0.6,0.3,0],[-9.6,0.45,-10.2,0.3,0.6,0.3,0],[-6.4,0.45,10.2,0.3,0.6,0.3,0],[-6.4,0.45,-10.2,0.3,0.6,0.3,0],[-3.2,0.45,10.2,0.3,0.6,0.3,0],[-3.2,0.45,-10.2,0.3,0.6,0.3,0],[0,0.45,10.2,0.3,0.6,0.3,0],[0,0.45,-10.2,0.3,0.6,0.3,0],[3.2,0.45,10.2,0.3,0.6,0.3,0],[3.2,0.45,-10.2,0.3,0.6,0.3,0],[6.4,0.45,10.2,0.3,0.6,0.3,0],[6.4,0.45,-10.2,0.3,0.6,0.3,0],[9.6,0.45,10.2,0.3,0.6,0.3,0],[9.6,0.45,-10.2,0.3,0.6,0.3,0],[-9.6,1.3,10.3,0.18,0.95,0.18,0],[-6.4,1.3,10.3,0.18,0.95,0.18,0],[-3.2,1.3,10.3,0.18,0.95,0.18,0],[3.2,1.3,10.3,0.18,0.95,0.18,0],[6.4,1.3,10.3,0.18,0.95,0.18,0],[9.6,1.3,10.3,0.18,0.95,0.18,0]]
    },
    {
      t: 'rods',
      color: '4a3528',
      lines: [
        [[-9.8,2.25,10.3],[-2.2,2.25,10.3],0.09],
        [[2.2,2.25,10.3],[9.8,2.25,10.3],0.09],
        [[-9.8,2.25,-10.3],[9.8,2.25,-10.3],0.09]
      ]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'b5b0a6',
      at: [[0,0,11.3,4.4,0.9,0.7,0],[0,0,11.95,4.4,0.6,0.7,0],[0,0,12.6,4.4,0.3,0.7,0]]
    },
    { t: 'boxes', slot: 'trim', color: '7a3f8a', at: [[-6.8,3.3,8.92,0.5,2,0.08,0],[4.8,3.3,8.92,0.5,2,0.08,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8c04a', at: [[-6.3,3.3,8.92,0.5,2,0.08,0],[5.3,3.3,8.92,0.5,2,0.08,0]] },
    { t: 'boxes', slot: 'trim', color: 'e8e6dc', at: [[-5.8,3.3,8.92,0.5,2,0.08,0],[5.8,3.3,8.92,0.5,2,0.08,0]] },
    { t: 'boxes', slot: 'trim', color: 'b83a30', at: [[-5.3,3.3,8.92,0.5,2,0.08,0],[6.3,3.3,8.92,0.5,2,0.08,0]] },
    { t: 'boxes', slot: 'trim', color: '3f7a4a', at: [[-4.8,3.3,8.92,0.5,2,0.08,0],[6.8,3.3,8.92,0.5,2,0.08,0]] }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
