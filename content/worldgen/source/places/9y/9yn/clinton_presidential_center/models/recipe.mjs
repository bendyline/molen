// Clinton Presidential Center: Clinton Presidential Library: a long silver glass gallery raised on piers and cantilevered toward the Arkansas River like a bridge, its river end an open braced steel frame, with a lower archive wing behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clinton_presidential_center',
  title: 'Clinton Presidential Center',
  anchor: [-92.25830868,34.7461934],
  heading: -87.663,
  description: 'Clinton Presidential Library: a long silver glass gallery raised on piers and cantilevered toward the Arkansas River like a bridge, its river end an open braced steel frame, with a lower archive wing behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 21,
  ground: false,
  tone: {
    wall: 'aebcc4',
    wall2: '8e969b',
    trim: 'dce2e4',
    roof: 'b6babb',
    base: '9a9c98',
    glass: '54788e',
    door: '3a4248',
    metal: 'c4ccd0'
  },
  mat: { wall: 'metal_painted', wall2: 'concrete_panel', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [30,1,108,19,4] },
      y: 8,
      h: 13.5,
      floors: 4,
      face: { style: 'curtain', h: 0.92, mullion: 2.4, glass: '54788e', frame: 'dce2e4' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [97,5.7,26,19,4] },
      y: 8,
      h: 1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [97,5.7,26,19,4] },
      y: 20.5,
      h: 1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [18,0.2,62,14,4] },
      h: 8,
      floors: 2,
      face: { style: 'curtain', h: 0.85, mullion: 3 },
      slot: 'wall2',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [-62,11,97,29,0] },
      h: 11,
      floors: 3,
      face: { style: 'ribbon', h: 0.45 },
      slot: 'wall2',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-72,8,40,18,0] },
      near: 1,
      y: 11,
      h: 4,
      floors: 1,
      face: { style: 'curtain', h: 0.8 },
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [-6,0,-5.42], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    { t: 'box', at: [-6,0,6.58], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    { t: 'box', at: [24,0,-3.32], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    { t: 'box', at: [24,0,8.68], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    { t: 'box', at: [54,0,-1.2199999999999998], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    { t: 'box', at: [54,0,10.780000000000001], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    { t: 'box', at: [72,0,0.040000000000000924], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    { t: 'box', at: [72,0,12.040000000000001], size: [2.2,8,1.6], color: '8e969b', slot: 'wall2' },
    {
      t: 'rods',
      color: 'e4eaec',
      lines: [
        [[84,9,-4.21],[84,20.5,-4.21],0.4],
        [[97,9,-3.3],[97,20.5,-3.3],0.4],
        [[110,9,-2.3899999999999997],[110,20.5,-2.3899999999999997],0.4],
        [[84,9,-4.21],[97,20.5,-3.3],0.3],
        [[97,20.5,-3.3],[110,9,-2.3899999999999997],0.3],
        [[84,9,13.79],[84,20.5,13.79],0.4],
        [[97,9,14.7],[97,20.5,14.7],0.4],
        [[110,9,15.61],[110,20.5,15.61],0.4],
        [[84,9,13.79],[97,20.5,14.7],0.3],
        [[97,20.5,14.7],[110,9,15.61],0.3]
      ]
    },
    { t: 'flag', near: 1, at: [52,0,-14], h: 17, color: 'b5303a' },
    { t: 'flag', near: 1, at: [57,0,-13.6], h: 17, color: '2c4a86' }
  ],
  bury: 1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
