// Osaka State Guest House: Osaka State Guest House in the Nishinomaru garden of Osaka Castle, a low hall in traditional Japanese style: dark timber with white paper screens, a big gabled pavilion at the left and a long lower wing to the right under grey tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'osaka_state_guest_house',
  title: 'Osaka State Guest House',
  anchor: [135.52292408,34.68812361],
  heading: -10.305,
  description: 'Osaka State Guest House in the Nishinomaru garden of Osaka Castle, a low hall in traditional Japanese style: dark timber with white paper screens, a big gabled pavilion at the left and a long lower wing to the right under grey tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  eastern: 'jp',
  ground: false,
  tone: { wall: '5a4032', trim: '6a4a36', roof: '585b60', base: '8d877c', glass: 'd8d5cb', door: '6a4a36' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-8.8,1.4,14.6,18.2,0] },
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.1 },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.6, over: 2.1, dir: 90, gablet: 0.62, gableColor: '6b3f2c' }
    },
    {
      of: { rect: [7.5,1.4,17.4,16.6,0] },
      y: 0.01,
      h: 3.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.1 },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 1.7, dir: 0, gablet: 0.5, gableColor: 'd8d4c8' }
    },
    {
      of: { rect: [0,-10.6,9,4,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.8 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'glass',
      color: 'd9d6cb',
      at: [[-14.844,1,10.52,1.211,2.3,0.05],[-13.333,1,10.52,1.211,2.3,0.05],[-10.311,1,10.52,1.211,2.3,0.05],[-8.8,1,10.52,1.211,2.3,0.05],[-5.778,1,10.52,1.211,2.3,0.05],[-4.267,1,10.52,1.211,2.3,0.05]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: 'd9d6cb',
      at: [[-0.227,1,9.72,1.245,2.3,0.05],[1.318,1,9.72,1.245,2.3,0.05],[4.409,1,9.72,1.245,2.3,0.05],[5.955,1,9.72,1.245,2.3,0.05],[9.045,1,9.72,1.245,2.3,0.05],[10.591,1,9.72,1.245,2.3,0.05],[13.682,1,9.72,1.245,2.3,0.05],[15.227,1,9.72,1.245,2.3,0.05]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '33241c',
      at: [[-16.1,0.8,10.58,0.22,3.3,0.22],[-13.18,0.8,10.58,0.22,3.3,0.22],[-10.26,0.8,10.58,0.22,3.3,0.22],[-7.34,0.8,10.58,0.22,3.3,0.22],[-4.42,0.8,10.58,0.22,3.3,0.22],[-1.5,0.8,10.58,0.22,3.3,0.22],[-1.5,0.8,9.78,0.22,2.9000000000000004,0.22],[1.45,0.8,9.78,0.22,2.9000000000000004,0.22],[4.4,0.8,9.78,0.22,2.9000000000000004,0.22],[7.35,0.8,9.78,0.22,2.9000000000000004,0.22],[10.3,0.8,9.78,0.22,2.9000000000000004,0.22],[13.25,0.8,9.78,0.22,2.9000000000000004,0.22],[16.2,0.8,9.78,0.22,2.9000000000000004,0.22],[-16.1,0.8,12.2,0.22,3.2,0.22],[-11.233,0.8,12.2,0.22,3.2,0.22],[-6.367,0.8,12.2,0.22,3.2,0.22],[-1.5,0.8,12.2,0.22,3.2,0.22],[-1.5,0.8,11.2,0.22,2.8,0.22],[2.925,0.8,11.2,0.22,2.8,0.22],[7.35,0.8,11.2,0.22,2.8,0.22],[11.775,0.8,11.2,0.22,2.8,0.22],[16.2,0.8,11.2,0.22,2.8,0.22]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3d2c22',
      at: [[-8.8,2.9,10.58,14.6,0.16,0.16],[7.5,2.9,9.78,17.4,0.16,0.16],[-15.9,3.4,10.56,0.07,0.6,0.06],[-15.1,3.4,10.56,0.07,0.6,0.06],[-14.3,3.4,10.56,0.07,0.6,0.06],[-13.5,3.4,10.56,0.07,0.6,0.06],[-12.7,3.4,10.56,0.07,0.6,0.06],[-11.9,3.4,10.56,0.07,0.6,0.06],[-11.1,3.4,10.56,0.07,0.6,0.06],[-10.3,3.4,10.56,0.07,0.6,0.06],[-9.5,3.4,10.56,0.07,0.6,0.06],[-8.7,3.4,10.56,0.07,0.6,0.06],[-7.9,3.4,10.56,0.07,0.6,0.06],[-7.1,3.4,10.56,0.07,0.6,0.06],[-6.3,3.4,10.56,0.07,0.6,0.06],[-5.5,3.4,10.56,0.07,0.6,0.06],[-4.7,3.4,10.56,0.07,0.6,0.06],[-3.9,3.4,10.56,0.07,0.6,0.06],[-3.1,3.4,10.56,0.07,0.6,0.06],[-2.3,3.4,10.56,0.07,0.6,0.06],[-1.5,3.4,10.56,0.07,0.6,0.06],[-0.7,3.4,10.56,0.07,0.6,0.06],[0.1,3.4,10.56,0.07,0.6,0.06],[0.9,3.4,10.56,0.07,0.6,0.06],[1.7,3.4,10.56,0.07,0.6,0.06],[2.5,3.4,10.56,0.07,0.6,0.06],[3.3,3.4,10.56,0.07,0.6,0.06],[4.1,3.4,10.56,0.07,0.6,0.06],[4.9,3.4,10.56,0.07,0.6,0.06],[5.7,3.4,10.56,0.07,0.6,0.06],[6.5,3.4,10.56,0.07,0.6,0.06],[7.3,3.4,10.56,0.07,0.6,0.06],[8.1,3.4,10.56,0.07,0.6,0.06],[8.9,3.4,10.56,0.07,0.6,0.06],[9.7,3.4,10.56,0.07,0.6,0.06],[10.5,3.4,10.56,0.07,0.6,0.06],[11.3,3.4,10.56,0.07,0.6,0.06],[12.1,3.4,10.56,0.07,0.6,0.06],[12.9,3.4,10.56,0.07,0.6,0.06],[13.7,3.4,10.56,0.07,0.6,0.06],[14.5,3.4,10.56,0.07,0.6,0.06],[15.3,3.4,10.56,0.07,0.6,0.06]],
      near: 2
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '6d5a48',
      at: [[-8.8,0.55,11.4,15.2,0.25,1.9],[7.6,0.55,10.6,17.6,0.25,1.7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '33241c',
      at: [[-16.2,0,12.3,0.22,0.6,0.22],[-13.767,0,12.3,0.22,0.6,0.22],[-11.333,0,12.3,0.22,0.6,0.22],[-8.9,0,12.3,0.22,0.6,0.22],[-6.467,0,12.3,0.22,0.6,0.22],[-4.033,0,12.3,0.22,0.6,0.22],[-1.6,0,12.3,0.22,0.6,0.22],[-1.4,0,11.35,0.22,0.6,0.22],[1.129,0,11.35,0.22,0.6,0.22],[3.657,0,11.35,0.22,0.6,0.22],[6.186,0,11.35,0.22,0.6,0.22],[8.714,0,11.35,0.22,0.6,0.22],[11.243,0,11.35,0.22,0.6,0.22],[13.771,0,11.35,0.22,0.6,0.22],[16.3,0,11.35,0.22,0.6,0.22]],
      near: 2
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '7a6450',
      at: [[-5,0,13.200000000000001,2.2,0.27,0.35],[-5,0,12.9,2.2,0.54,0.3]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: '7a6450', at: [[6.5,0,12.3,2.2,0.27,0.35],[6.5,0,12,2.2,0.54,0.3]] },
    { near: 1, t: 'boxes', slot: 'trim', color: '7a6450', at: [[13,0,12.3,2.2,0.27,0.35],[13,0,12,2.2,0.54,0.3]] },
    { near: 1, t: 'box', slot: 'trim', color: 'b89a4e', at: [-8.8,6.7,9.05], size: [0.9,0.9,0.1] }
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
