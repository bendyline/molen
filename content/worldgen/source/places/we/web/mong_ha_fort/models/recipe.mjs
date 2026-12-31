// Mong-Há Fort: Low hilltop fort of granite blocks with a white parapet, a green double door under a white and yellow dated panel, and old cannons on the paved roof platform.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mong_ha_fort',
  title: 'Mong-Há Fort',
  anchor: [113.54762245,22.20791408],
  heading: -65.55604522,
  description: 'Low hilltop fort of granite blocks with a white parapet, a green double door under a white and yellow dated panel, and old cannons on the paved roof platform.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.39,-11.06],[-18.35,-8.05],[-18.75,-4.22],[-17.01,-1.07],[-14.12,1.27],[-6.89,9.82],[-6.76,12.8],[19.25,11.91],[18.75,-7.91],[-4.65,-7.29],[-6.38,-10.44],[-9.41,-12.41],[-13.12,-12.55]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  tone: {
    wall: 'a89c86',
    wall2: 'e6e2d8',
    trim: 'eceae2',
    base: '857c6c',
    roof: 'b7b2a6',
    glass: '2a2e30',
    door: '2f6a4a',
    gold: 'd8b040'
  },
  mat: { wall: 'stone_granite', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      face: 'blank',
      base: { h: 0.6, out: 0.2 },
      courses: false,
      cornice: 'band',
      corniceColor: 'e6e2d8',
      roof: { type: 'flat', parapet: 1, coping: 'eceae2' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 6, u: 0.45, w: 2, h: 2.9, color: '2f6a4a', surround: 'flat', steps: 3 },
    { t: 'boxes', slot: 'trim', color: 'f0eee6', at: [[4.900000000000001,3.2,12.66,3.8,0.85,0.12,0]], near: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8b040',
      at: [[3.6000000000000014,3.36,12.74,0.9,0.52,0.05,0],[4.900000000000001,3.36,12.74,1,0.52,0.05,0],[6.200000000000001,3.36,12.74,0.9,0.52,0.05,0]],
      near: 1
    },
    { t: 'window', mass: 0, edge: 6, u: 0.15, y: 1.6, w: 0.8, h: 1, head: 'flat' },
    { t: 'window', mass: 0, edge: 6, u: 0.8, y: 1.6, w: 0.8, h: 1, head: 'flat' },
    { t: 'boxes', slot: 'trim', color: '7a4a28', at: [[-12,4.6,-8,1.7,0.6,0.9,-119.88652694042405]], near: 1 },
    { t: 'rods', color: '1c1d1f', near: 0, lines: [[[-11.5,5.449999999999999,-7.13],[-12.85,5.6,-9.479],0.24]] },
    { t: 'boxes', slot: 'trim', color: '7a4a28', at: [[13,4.6,-4.5,1.7,0.6,0.9,-90]], near: 1 },
    { t: 'rods', color: '1c1d1f', near: 0, lines: [[[13,5.449999999999999,-3.5],[13,5.6,-6.2],0.24]] },
    { t: 'boxes', slot: 'trim', color: '7a4a28', at: [[14,4.6,8,1.7,0.6,0.9,72.47443162627714]], near: 1 },
    { t: 'rods', color: '1c1d1f', near: 0, lines: [[[13.7,5.449999999999999,7.05],[14.51,5.6,9.615],0.24]] },
    { t: 'boxes', slot: 'trim', color: 'c4c0b4', at: [[5,4.6,2,8,0.7,5,0]] },
    { t: 'rods', color: '9a9a98', lines: [[[2,5.3,2],[2,11,2],0.08],[[1,9.6,2],[3,9.6,2],0.04]] }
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
