// Jamrud Fort: Jamrud Fort at the mouth of the Khyber Pass: a raised red brick and stone citadel with fat battered round towers, stepped upper blocks, a white inscription board and a flag, inside a low pale outer wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jamrud_fort',
  title: 'Jamrud Fort',
  anchor: [71.378695,34.0033539],
  heading: 97,
  description: 'Jamrud Fort at the mouth of the Khyber Pass: a raised red brick and stone citadel with fat battered round towers, stepped upper blocks, a white inscription board and a flag, inside a low pale outer wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -60.8,
    z: -71.1,
    step: 6,
    nx: 22,
    h: [-6,-5.5,-5,-4.9,-4.9,-4.8,-4.9,-4.9,-5.2,-5.6,-5.9,-6,-6.3,-6.6,-7.1,-7.5,-8.2,-8.9,-9.6,-9.9,-10.2,-10.3,-5.5,-4.9,-4.3,-4.2,-4.1,-4.1,-4.3,-4.5,-4.8,-5.1,-5.5,-5.8,-6.1,-6.5,-6.8,-7.1,-7.7,-8.5,-9.2,-9.5,-9.8,-10,-5.1,-4.4,-3.6,-3.5,-3.4,-3.4,-3.8,-4.1,-4.4,-4.7,-5,-5.4,-5.7,-6.1,-6.4,-6.7,-7.3,-8,-8.7,-9.1,-9.4,-9.7,-4.8,-4.1,-3.5,-3.2,-3.1,-3,-3.3,-3.7,-4,-4.3,-4.7,-5,-5.3,-5.6,-6,-6.3,-6.8,-7.5,-8.2,-8.6,-9,-9.3,-4.6,-4,-3.5,-3.2,-2.9,-2.6,-2.9,-3.2,-3.5,-3.9,-4.3,-4.5,-4.8,-5,-5.4,-5.8,-6.3,-6.9,-7.4,-7.9,-8.4,-8.9,-4.4,-3.9,-3.5,-3.1,-2.7,-2.3,-2.5,-2.8,-3.1,-3.3,-3.5,-3.7,-4,-4.2,-4.7,-5.3,-5.8,-6.2,-6.7,-7.2,-7.8,-8.4,-4,-3.6,-3.2,-2.8,-2.4,-1.9,-2.1,-2.4,-2.7,-2.8,-2.8,-2.9,-3.2,-3.4,-4,-4.7,-5.3,-5.7,-6,-6.5,-7.2,-7.9,-3.7,-3.3,-2.9,-2.5,-2,-1.6,-1.6,-2,-2.3,-2.3,-2.2,-2.3,-2.6,-2.9,-3.5,-4.2,-4.9,-5.3,-5.6,-6,-6.7,-7.4,-3.4,-3,-2.6,-2.1,-1.7,-1.3,-1.2,-1.4,-1.5,-1.6,-1.7,-1.9,-2.2,-2.5,-3.1,-3.8,-4.5,-4.9,-5.2,-5.5,-6.2,-6.9,-3.5,-2.9,-2.4,-1.8,-1.4,-1,-0.7,-0.8,-0.8,-1,-1.2,-1.4,-1.8,-2.1,-2.6,-3.3,-3.9,-4.3,-4.7,-5.1,-5.6,-6.2,-3.6,-2.9,-2.2,-1.5,-1,-0.6,-0.3,-0.3,-0.2,-0.4,-0.7,-1,-1.4,-1.7,-2.1,-2.6,-3.1,-3.6,-4.1,-4.7,-5.1,-5.5,-3.6,-2.8,-2,-1.2,-0.7,-0.3,0.1,0.1,0.2,0,-0.3,-0.6,-1,-1.3,-1.6,-2,-2.4,-2.9,-3.5,-4.2,-4.6,-4.9,-3.3,-2.5,-1.7,-0.9,-0.4,0,0.5,0.5,0.6,0.5,0.1,-0.2,-0.4,-0.7,-1,-1.4,-1.8,-2.3,-3,-3.7,-4.2,-4.5,-3.1,-2.3,-1.5,-0.7,-0.1,0.4,0.8,0.9,1,0.9,0.8,0.6,0.4,0.1,-0.2,-0.7,-1.2,-1.8,-2.5,-3.2,-3.7,-4.1,-2.9,-2,-1.2,-0.4,0.3,0.7,1.2,1.3,1.4,1.4,1.4,1.4,1.2,0.9,0.6,0,-0.7,-1.4,-2.1,-2.8,-3.3,-3.8,-2.7,-1.7,-0.9,-0.1,0.6,1.1,1.5,1.7,1.7,1.8,1.8,1.9,1.8,1.5,1.1,0.5,-0.2,-0.9,-1.6,-2.3,-3,-3.6,-2.6,-1.5,-0.7,0,0.7,1.1,1.5,1.8,1.9,2.1,2.2,2.2,2.2,1.9,1.6,1,0.3,-0.5,-1.2,-1.9,-2.6,-3.3,-2.6,-1.6,-0.8,0,0.7,1.1,1.5,1.8,2.1,2.4,2.5,2.6,2.6,2.3,1.9,1.4,0.7,0,-0.8,-1.6,-2.5,-3.2,-2.5,-1.7,-0.9,-0.1,0.6,1.1,1.5,1.9,2.2,2.5,2.6,2.6,2.6,2.3,2,1.5,1,0.4,-0.4,-1.4,-2.4,-3.1,-2.4,-1.6,-0.7,0.1,0.9,1.4,1.8,2.2,2.4,2.6,2.6,2.6,2.6,2.3,2,1.6,1.2,0.8,0,-1.1,-2.3,-3,-2.4,-1.4,-0.5,0.4,1.2,1.7,2.1,2.5,2.6,2.6,2.6,2.6,2.5,2.2,1.8,1.4,1,0.5,-0.2,-1.2,-2.2,-2.8,-2.4,-1.3,-0.3,0.5,1.2,1.7,2,2.4,2.3,2.3,2.3,2.2,2.2,1.9,1.5,1.1,0.6,0.2,-0.4,-1.3,-2.1,-2.6,-2.6,-1.6,-0.7,0,0.8,1.3,1.6,2,2,2,1.9,1.9,1.8,1.6,1.2,0.7,0.3,-0.2,-0.7,-1.4,-2.1,-2.6,-2.8,-1.9,-1.1,-0.4,0.3,0.9,1.2,1.6,1.6,1.5,1.4,1.3,1.2,1,0.6,0.3,-0.1,-0.5,-0.9,-1.5,-2.1,-2.5,-3,-2.3,-1.6,-0.9,-0.2,0.4,0.6,0.8,0.8,0.7,0.6,0.5,0.4,0.3,0.1,-0.1,-0.4,-0.8,-1.2,-1.7,-2.1,-2.5]
  }
};

const design = {
  tone: { wall: '9a5a45', base: '7d5a48', trim: 'c8a488', glass: '1e1612', roof: 'b29474' },
  mat: { wall: 'brick', base: 'stone_drywall', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [2,2,40,46,0] },
      y: 8,
      h: 7,
      floors: 2,
      face: { style: 'slits', bay: 6, w: 1.1, h: 0.4 },
      cornice: 'band',
      corniceColor: 'c8a488',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-6,-10,16,18,0] },
      y: 15,
      h: 4,
      floors: 1,
      face: { style: 'slits', bay: 6, w: 1.1, h: 0.4 },
      cornice: 'band',
      corniceColor: 'c8a488',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [10,15,12,10,0] },
      y: 15,
      h: 3,
      floors: 1,
      color: 'bfa888',
      face: { style: 'slits', bay: 6, w: 1.1, h: 0.4 },
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[56.9,58.2],[56.9,-39.6],[47.3,-50.4],[-46.9,-66.2],[-56,-59.1],[-55.5,56.8],[-46,65.3],[47.9,66.3],[56.9,58.2]],
      h: 4.6,
      thick: 1.6,
      color: 'bfa888'
    },
    { t: 'box', at: [57.55,2,-46], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,-37], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,-28], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,-19], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,-10], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,-1], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,8], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,17], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,26], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,35], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,44], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [57.55,2,53], size: [0.2,1.6,0.8], color: '3a3028', deg: 0, near: 1 },
    { t: 'prism', of: { rect: [2,2,62,74,0] }, y: -1, h: 9.4, inset: 4.5, slot: 'base', color: '8e5e49' },
    { t: 'wall', path: [[27,-30],[27,34],[-24,34],[-24,-30]], h: 10.2, thick: 1.4, closed: true, color: '8a4e3c' },
    {
      t: 'turned',
      at: [25,30],
      slot: 'wall',
      color: '9a5a45',
      layers: [[-1,9],[6.6499999999999995,7.5600000000000005],[19,6.768]]
    },
    { t: 'turned', at: [25,30], slot: 'trim', color: 'c8a488', near: 1, layers: [[16.4,6.984],[16.8,6.984]] },
    { t: 'turned', at: [25,30], slot: 'wall', color: '8a4e3c', layers: [[19,7.344],[19.9,7.344],[20,2.16]] },
    {
      t: 'turned',
      at: [25,-26],
      slot: 'wall',
      color: '9a5a45',
      layers: [[-1,7.75],[5.949999999999999,6.510000000000001],[17,5.827999999999999]]
    },
    { t: 'turned', at: [25,-26], slot: 'trim', color: 'c8a488', near: 1, layers: [[14.4,6.014],[14.8,6.014]] },
    {
      t: 'turned',
      at: [25,-26],
      slot: 'wall',
      color: '8a4e3c',
      layers: [[17,6.324000000000001],[17.9,6.324000000000001],[18,1.8599999999999999]]
    },
    { t: 'turned', at: [-22,31], slot: 'wall', color: '9a5a45', layers: [[-1,7.5],[5.25,6.300000000000001],[15,5.64]] },
    { t: 'turned', at: [-22,31], slot: 'trim', color: 'c8a488', near: 1, layers: [[12.4,5.82],[12.8,5.82]] },
    { t: 'turned', at: [-22,31], slot: 'wall', color: '8a4e3c', layers: [[15,6.12],[15.9,6.12],[16,1.7999999999999998]] },
    { t: 'turned', at: [-22,-27], slot: 'wall', color: '9a5a45', layers: [[-1,7.5],[5.25,6.300000000000001],[15,5.64]] },
    { t: 'turned', at: [-22,-27], slot: 'trim', color: 'c8a488', near: 1, layers: [[12.4,5.82],[12.8,5.82]] },
    {
      t: 'turned',
      at: [-22,-27],
      slot: 'wall',
      color: '8a4e3c',
      layers: [[15,6.12],[15.9,6.12],[16,1.7999999999999998]]
    },
    { t: 'box', at: [27.95,7.6,3], size: [0.4,2.4,20], color: 'e8e4d8', deg: 0 },
    { t: 'box', at: [28.2,8.9,-5.5], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,-4.2], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,-2.9], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,-1.5999999999999996], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,-0.2999999999999998], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,1], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,2.3000000000000007], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,3.5999999999999996], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,4.9], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,6.200000000000001], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,7.5], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,8.8], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,10.100000000000001], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.9,11.400000000000002], size: [0.1,0.35,0.8], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,-4.6], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,-3.1999999999999997], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,-1.7999999999999998], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,-0.40000000000000036], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,1], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,2.4000000000000004], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,3.799999999999999], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,5.199999999999999], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,6.6], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,8], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,9.4], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'box', at: [28.2,8.2,10.799999999999999], size: [0.1,0.3,0.9], color: '33322c', deg: 0, near: 1 },
    { t: 'flag', at: [18,3], y: 15.5, h: 7, color: '2f6a44' },
    {
      t: 'gate',
      at: [56.9,34],
      deg: 90,
      w: 7,
      h: 6.4,
      thick: 2.6,
      color: 'bfa888',
      arches: [{"w":3,"h":4,"head":"pointed"}]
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
