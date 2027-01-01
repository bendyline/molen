// Holyhead Mail Pier Lighthouse: The 1821 lighthouse at the end of the old mail pier in Holyhead harbour: a tapering bare gray stone tower on a square stone block, with a curved iron railing round the gallery and a tall glazed lantern under a weathered copper dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holyhead_mail_pier_lighthouse',
  title: 'Holyhead Mail Pier Lighthouse',
  anchor: [-4.61991,53.31422],
  heading: -10,
  description: 'The 1821 lighthouse at the end of the old mail pier in Holyhead harbour: a tapering bare gray stone tower on a square stone block, with a curved iron railing round the gallery and a tall glazed lantern under a weathered copper dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b9b6ad', trim: 'c6c3ba', roof: '9db7a8', base: '9b968a', glass: '6a7880', door: '5a4a3a', wall2: '5a3a30' },
  mat: {
    wall: 'stone_limestone',
    trim: 'metal_painted',
    roof: 'metal_painted',
    base: 'stone_ashlar',
    wall2: 'metal_painted'
  },
  masses: [
    {
      of: { rect: [0,0.2,13,12.4,0] },
      y: -4,
      h: 6.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', color: '8e897f' }
    },
    {
      of: { rect: [0,-0.6,6.4,6.4,0] },
      y: 2.2,
      h: 2.4,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,-0.6],
      y: 4.6,
      h: 8.2,
      r: 2.85,
      top: 2.05,
      curve: 0.2,
      color: 'b9b6ad',
      door: false,
      windows: { n: 1, from: 4, w: 0.55, h: 0.9, deg: [30] },
      gallery: { out: 0.65, style: 'corbel', color: '4a4e50' },
      iron: '8d9092',
      lantern: {
        r: 1.95,
        h: 3.1,
        sill: 0.45,
        n: 16,
        color: 'd8dad4',
        sillColor: 'b9b6ad',
        roof: '9db7a8',
        top: 'dome',
        rise: 1.5,
        vane: true
      }
    },
    { t: 'door', mass: 1, edge: 0, w: 1, h: 2, color: '5a4a3a' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '5a3a30',
      at: [[-5.6,-4,7.6,0.45,6.4,0.45,0],[-4.199999999999999,-4,7.6,0.45,6.4,0.45,0],[-2.8,-4,7.6,0.45,6.4,0.45,0],[-1.4000000000000004,-4,7.6,0.45,6.4,0.45,0],[0,-4,7.6,0.45,6.4,0.45,0],[1.4000000000000004,-4,7.6,0.45,6.4,0.45,0],[2.799999999999999,-4,7.6,0.45,6.4,0.45,0],[4.199999999999999,-4,7.6,0.45,6.4,0.45,0],[5.6,-4,7.6,0.45,6.4,0.45,0]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '5a6064',
      near: 1,
      lines: [
        [[-6.3,3.3,6.2],[6.3,3.3,6.2],0.06],
        [[6.3,3.3,6.2],[6.3,3.3,-5.8],0.06],
        [[6.3,3.3,-5.8],[-6.3,3.3,-5.8],0.06],
        [[-6.3,2.2,6.2],[-6.3,3.3,6.2],0.05],
        [[-6.3,2.2,-5.8],[-6.3,3.3,-5.8],0.05],
        [[-3.2,2.2,6.2],[-3.2,3.3,6.2],0.05],
        [[-3.2,2.2,-5.8],[-3.2,3.3,-5.8],0.05],
        [[0,2.2,6.2],[0,3.3,6.2],0.05],
        [[0,2.2,-5.8],[0,3.3,-5.8],0.05],
        [[3.2,2.2,6.2],[3.2,3.3,6.2],0.05],
        [[3.2,2.2,-5.8],[3.2,3.3,-5.8],0.05],
        [[6.3,2.2,6.2],[6.3,3.3,6.2],0.05],
        [[6.3,2.2,-5.8],[6.3,3.3,-5.8],0.05]
      ]
    },
    { t: 'rods', slot: 'trim', color: '2c3033', lines: [[[4.4,2.2,3.6],[4.4,10.6,3.6],0.14]] },
    { t: 'turned', at: [4.4,3.6], n: 4, slot: 'trim', color: '2f8a5a', layers: [[10.5,0.75],[11.7,0.08]] }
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
