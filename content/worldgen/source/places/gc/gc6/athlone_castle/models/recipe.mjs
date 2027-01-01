// Athlone Castle: The squat ten-sided keep of Athlone Castle with its projecting musketry parapet, inside the rampart walls and ranges round the castle yard by the Shannon.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'athlone_castle',
  title: 'Athlone Castle',
  anchor: [-7.94265075,53.42328508],
  heading: 12,
  description: 'The squat ten-sided keep of Athlone Castle with its projecting musketry parapet, inside the rampart walls and ranges round the castle yard by the Shannon.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-2.07,3.24],[4.14,0.83],[2.05,-4.73],[-5.52,-1.85]]}],
  parts: [],
  ground: {
    x: -30,
    z: -20.6,
    step: 6,
    nx: 12,
    h: [0.4,0.2,-0.3,-0.8,-1.1,-1.4,-1.5,-1.6,-1.6,-1.6,-1.6,-1.6,1.6,1.2,0.5,-0.3,-0.7,-1.3,-1.4,-1.5,-1.5,-1.6,-1.6,-1.6,3.1,2.6,1.8,0.7,-0.2,-0.9,-1.2,-1.4,-1.5,-1.5,-1.6,-1.6,4.8,4.1,3.2,1.8,0.6,-0.3,-0.9,-1.2,-1.4,-1.5,-1.6,-1.6,6.5,5.7,4.7,3.1,1.6,0.4,-0.5,-0.9,-1.3,-1.4,-1.5,-1.5,8.2,7.3,6.3,4.5,2.7,1.5,0.3,-0.4,-1.1,-1.3,-1.4,-1.5,9.3,8.4,7.4,5.9,4.1,2.7,1.2,0.3,-0.7,-1,-1.3,-1.4,10.1,9.4,8.5,7.1,5.5,4,2.5,1.2,0,-0.7,-1.2,-1.4,10.5,10.1,9.2,8.1,6.8,5.4,3.7,2.3,0.9,0,-0.7,-1.1,10.9,10.6,9.8,8.9,7.7,6.6,5,3.5,2,0.7,-0.1,-0.7,10.9,10.6,10,9.5,8.6,7.7,6.2,4.7,3.2,1.7,0.8,-0.2,10.9,10.6,10.2,9.7,9,8.3,7.1,5.8,4.4,2.9,1.7,0.5,10.9,10.6,10.3,9.9,9.4,8.8,7.9,6.8,5.5,4.1,2.8,1.5]
  }
};

const design = {
  bury: 1.5,
  tone: { wall: '8e8a81', wall2: 'dcdad4', trim: '99958b', roof: '827e76', base: '827d73', glass: '2b2f31', door: '2f2a26' },
  mat: { wall: 'stone_drywall', wall2: 'stucco', trim: 'stone_ashlar', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: { circle: [1.5,22.4,7.3,10,18] },
      h: 7.4,
      floors: [3.7,3.7],
      face: { bay: 99, w: 0.75, h: 1, surround: 'none', sill: false, lights: [1,1], rows: { "0": null } },
      faces: { "7": 'blank' },
      base: { h: 1.2, out: 0.35 },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [1.5,22.4,7.5,10,18] },
      y: 7.4,
      h: 3,
      floors: 1,
      face: { bay: 1.5, w: 0.42, h: 0.5, sillAt: 0.42, lights: [1,1], surround: 'none', sill: false, edge: 0.35 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.35, thick: 1.2, coping: 'a39b8e' }
    },
    {
      of: {
        ring: [[-21.2,38.22],[-13.86,44.49],[-1.42,45.66],[-1.24,43.08],[-10.65,41.62],[-13.41,41.48],[-18.94,36.84],[-20.2,32.9],[-23.18,23.73],[-21.98,16.56],[-19.25,7.99],[-13.26,1.98],[-14.94,0.89],[-21.18,7.49],[-22.2,9.51],[-25.78,21.74]]
      },
      h: 5.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.9, thick: 0.7, coping: '9d9588', color: '8a8276' }
    },
    {
      of: { ring: [[-11.21,9],[-6.31,8.14],[-8.15,1.99],[-10.11,-0.33],[-13.48,0.93]] },
      h: 7.2,
      floors: 2,
      face: { bay: 3.4, w: 0.7, h: 1.2, surround: 'none' },
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'plan',
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { ribbon: true, h: 0.5, sillAt: 0.4, mullion: 1.4 },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: {
        ring: [[7.51,-6.44],[14.51,3.36],[16.06,4.66],[15.89,5.61],[21.71,13.29],[26.54,14.62],[27.43,12.8],[23.49,7.99],[9.77,-9.47]]
      },
      h: 7.4,
      floors: [3.4,4],
      slot: 'wall2',
      face: { ribbon: true, h: 0.62, mullion: 1.8, rows: { "0": null } },
      faces: { "6": 'blank', "7": 'blank' },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[10.71,3.43],[13.01,1.49],[7.97,-5.99],[5.21,-3.58]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { ribbon: true, h: 0.5, mullion: 1.4 },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [7.7,-12,4.15,14,0] },
      h: 6.4,
      floors: 1,
      face: 'slits',
      base: { h: 1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.2, thick: 0.8 }
    },
    {
      of: { ring: [[2.5,15.6],[2.5,13.3],[-1.6,13.3],[-1.6,15.6]] },
      h: 0.9,
      floors: 1,
      face: 'blank',
      color: '8f8a80',
      base: false,
      roof: { type: 'flat', color: '8f8a80' }
    },
    {
      of: { ring: [[5.8,15.5],[5.8,13.7],[2.45,13.5],[2.45,15.4]] },
      h: 0.45,
      floors: 1,
      face: 'blank',
      color: '8f8a80',
      base: false,
      roof: { type: 'flat', color: '8f8a80' }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 0, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 1, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 2, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 3, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 4, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 5, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 6, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 7, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 8, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    { t: 'relief', mass: 1, edge: 9, w: 2, y: 0.15, h: 2.5, d: 0.55, slot: 'wall', color: '97938a' },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 2,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 2,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 3,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 3,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 4,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 4,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 5,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 5,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 6,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 6,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 7,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 7,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 8,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 8,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 9,
      u: 0.34782608695652173,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 9,
      u: 0.6521739130434783,
      w: 0.28,
      y: -0.45,
      h: 0.62,
      d: 0.4,
      slot: 'wall',
      color: '857d70'
    },
    { t: 'door', mass: 0, edge: 7, y: 0.9, w: 1.5, h: 2.4, head: 'round', color: '2f2a26' },
    { t: 'wall', path: [[-20.6,-2.5],[4.3,-10.6]], thick: 1.1, h: 5.2, color: '8a867d' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
