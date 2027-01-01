// Lida Castle: Lida Castle: a huge square enclosure of fieldstone walls finished in red brick, with two square brick towers under red pyramid roofs at opposite corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lida_castle',
  title: 'Lida Castle',
  anchor: [25.3027528,53.8872601],
  heading: 179,
  description: 'Lida Castle: a huge square enclosure of fieldstone walls finished in red brick, with two square brick towers under red pyramid roofs at opposite corners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[33.07,-49.51],[-46.93,-43.69],[-51.99,23.99],[-52.4,37.18],[-39.55,37.58],[39.3,37.02]],
      holes: [
        [[36.55,33.45],[31.65,-28.94],[30.74,-36.7],[20.51,-36],[19.97,-44.81],[-44.18,-40.3],[-48.65,24.04],[-39.15,24.38],[-39.49,34.06]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b4583c', wall2: 'b4583c', base: '9a9083', roof: 'b0503a', trim: 'c4775c', glass: '2a2725', door: '3a2a20' },
  mat: { wall: 'brick', base: 'stone_drywall', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    { of: 'plan', h: 8.4, floors: 1, slot: 'base', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: 'plan',
      y: 8.4,
      h: 3.8,
      floors: 1,
      face: { style: 'slits', bay: 6, w: 0.5, h: 0.4, surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.6, gap: 1, h: 0.9 } }
    },
    {
      of: { ring: [[-52.6,37.4],[-39.6,37.4],[-39.2,23.9],[-52.6,23.6]] },
      h: 20,
      floors: [4,4,4,4,4],
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.45, head: 'round', surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 48, over: 0.6 },
      y: 0.02
    },
    {
      of: { ring: [[20.8,-35.8],[34.4,-36.2],[33.6,-49.8],[20.2,-49.4]] },
      h: 20,
      floors: [4,4,4,4,4],
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.45, head: 'round', surround: 'none' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 48, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [22,-10,13,34,-4] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 5 },
      slot: 'wall2',
      color: '8a6a4a',
      roof: { type: 'gable', pitch: 35, color: '6d5442' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'c0684c',
      lines: [[[-52,8.6,37.55],[39.4,8.6,37.55],0.3],[[33.3,8.6,-49.7],[-47,8.6,-43.9],0.3]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a54b37',
      faces: [
        [[-46.9,13.6,-43.6],[33,13.6,-49.3],[31,12.4,-37],[-45,12.4,-40.3]],
        [[-52,13.6,23.5],[-46.9,13.6,-43.5],[-44.2,12.4,-40.3],[-48.6,12.4,23.5]],
        [[39.2,13.6,36.8],[-39.5,13.6,37.4],[-39.5,12.4,34],[36.5,12.4,33.4]],
        [[33,13.6,-36],[39.2,13.6,36.8],[36.5,12.4,33.4],[30.7,12.4,-36]]
      ]
    },
    { t: 'box', at: [8,9.4,37.9], size: [3,3.6,1.2] },
    { t: 'door', edge: 4, u: 0.4, w: 2.6, h: 4, head: 'pointed' }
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
