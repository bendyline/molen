// Denman Arena: A wooden ice arena faced with brick at Denman and Georgia Streets in Vancouver, no longer standing. A long gabled roof with ridge ventilators covered the hall, with brick stair towers at the end and a curved gable in the middle of the long side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'denman_arena',
  title: 'Denman Arena',
  anchor: [-123.133,49.2931],
  heading: 0,
  description: 'A wooden ice arena faced with brick at Denman and Georgia Streets in Vancouver, no longer standing. A long gabled roof with ridge ventilators covered the hall, with brick stair towers at the end and a curved gable in the middle of the long side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -66.6,
    z: -66.6,
    step: 6,
    nx: 24,
    h: [-0.7,-0.9,-1,-1.1,-1.3,-1.7,-2.1,-2.7,-3.3,-3.8,-4.2,-4.5,-4.7,-4.9,-5.1,-5.5,-6.2,-6.9,-7.5,-8.2,-8.6,-9,-9.1,-9.2,-0.7,-0.9,-1.1,-1.2,-1.3,-1.7,-2.1,-2.6,-3.1,-3.5,-3.9,-4.1,-4.3,-4.4,-4.5,-4.7,-5.2,-5.8,-6.7,-7.5,-8.3,-8.9,-9,-9.2,-0.7,-0.9,-1.1,-1.3,-1.4,-1.6,-2,-2.3,-2.8,-3.2,-3.5,-3.8,-3.9,-3.9,-3.9,-4,-4.4,-5,-5.9,-6.8,-7.8,-8.7,-8.9,-9.2,-0.7,-1,-1.2,-1.3,-1.3,-1.5,-1.8,-2.1,-2.4,-2.8,-3.1,-3.3,-3.4,-3.4,-3.4,-3.4,-3.8,-4.4,-5.3,-6.3,-7.3,-8.3,-8.7,-9.1,-0.7,-1,-1.2,-1.2,-1.3,-1.4,-1.5,-1.7,-2,-2.3,-2.6,-2.8,-2.9,-2.9,-2.9,-3,-3.4,-4,-4.9,-5.8,-6.8,-7.8,-8.4,-9.1,-0.7,-0.9,-1.1,-1.2,-1.2,-1.2,-1.3,-1.4,-1.6,-1.8,-2.1,-2.3,-2.4,-2.4,-2.5,-2.6,-3.1,-3.7,-4.5,-5.4,-6.3,-7.1,-8,-8.8,-0.5,-0.8,-1,-1,-1,-1,-1,-1,-1.1,-1.3,-1.5,-1.7,-1.8,-2,-2.1,-2.4,-2.9,-3.4,-4.1,-4.9,-5.6,-6.4,-7.4,-8.3,-0.4,-0.6,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.7,-0.8,-1,-1.2,-1.3,-1.5,-1.8,-2.1,-2.6,-3.2,-3.8,-4.4,-5.1,-5.8,-6.8,-7.8,-0.1,-0.4,-0.6,-0.6,-0.6,-0.5,-0.4,-0.4,-0.4,-0.5,-0.6,-0.8,-1,-1.3,-1.6,-2,-2.4,-2.9,-3.5,-4.1,-4.7,-5.3,-6.2,-7.1,0.1,-0.1,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.4,-0.7,-1,-1.4,-1.8,-2.2,-2.7,-3.2,-3.7,-4.3,-4.9,-5.7,-6.4,0.6,0.3,0.1,0.1,0.1,0.1,0.2,0.2,0.2,0.1,0,-0.2,-0.5,-0.8,-1.1,-1.5,-1.9,-2.3,-2.8,-3.3,-3.9,-4.5,-5.1,-5.7,1,0.8,0.5,0.4,0.4,0.4,0.4,0.5,0.5,0.4,0.2,0,-0.3,-0.6,-0.8,-1.2,-1.5,-1.9,-2.4,-3,-3.5,-4.1,-4.5,-5,1.4,1.2,0.9,0.7,0.6,0.6,0.6,0.6,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.6,-0.9,-1.3,-1.7,-2.2,-2.7,-3.2,-3.7,-4.1,-4.5,1.8,1.6,1.3,1.1,0.8,0.8,0.8,0.8,0.8,0.6,0.4,0.2,0.1,-0.1,-0.3,-0.6,-1,-1.5,-1.9,-2.4,-2.8,-3.2,-3.6,-4,2.2,2,1.7,1.4,1.1,0.9,0.9,0.8,0.8,0.7,0.5,0.3,0.3,0.1,-0.1,-0.4,-0.8,-1.3,-1.7,-2,-2.4,-2.7,-3.1,-3.4,2.6,2.3,2,1.7,1.3,1.1,1,0.9,0.8,0.7,0.5,0.5,0.4,0.4,0.1,-0.2,-0.6,-1,-1.4,-1.7,-2,-2.2,-2.6,-2.9,2.8,2.6,2.3,1.9,1.5,1.2,1,0.9,0.9,0.8,0.7,0.7,0.7,0.6,0.4,0.1,-0.3,-0.7,-1.1,-1.4,-1.5,-1.7,-2.1,-2.4,3,2.8,2.6,2.2,1.6,1.3,1.1,1,0.9,0.9,0.9,0.9,0.9,0.8,0.6,0.3,-0.1,-0.4,-0.7,-1,-1.1,-1.3,-1.6,-1.9,3.2,3,2.8,2.4,1.9,1.6,1.3,1.2,1.1,1.1,1.2,1.1,1.1,1,0.7,0.5,0.1,-0.2,-0.4,-0.7,-0.8,-1,-1.2,-1.5,3.3,3.1,2.9,2.6,2.2,1.8,1.5,1.3,1.3,1.4,1.4,1.4,1.3,1.1,0.9,0.6,0.3,0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1.1,3.4,3.2,3,2.7,2.4,2.1,1.8,1.7,1.6,1.6,1.6,1.6,1.4,1.2,1,0.8,0.5,0.3,0.1,-0.2,-0.3,-0.5,-0.7,-1,3.4,3.2,3.1,2.8,2.6,2.4,2.1,2,1.9,1.9,1.8,1.7,1.6,1.4,1.2,0.9,0.7,0.5,0.3,0.1,-0.1,-0.2,-0.5,-0.8,3.4,3.2,3.1,2.9,2.7,2.6,2.4,2.3,2.2,2.1,2,1.9,1.7,1.5,1.3,1.1,0.8,0.6,0.3,0.1,0,-0.1,-0.4,-0.7,3.4,3.2,3.1,3,2.9,2.8,2.7,2.6,2.5,2.4,2.2,2,1.8,1.6,1.4,1.2,0.9,0.7,0.4,0.1,0,-0.1,-0.4,-0.6]
  }
};

const design = {
  front: 0,
  deg: 45,
  tone: { wall: 'c3ad93', wall2: '8a4b3c', trim: 'e6ddca', roof: '5b5751', base: '8c7a68', glass: '3a4147', door: '4b372a' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'shingle_asphalt', trim: 'plaster_lime', base: 'brick' },
  masses: [
    {
      of: { rect: [0,0,100,56,45] },
      h: 14.5,
      floors: [5.6,4.4,4.5],
      face: {
        style: 'victorian',
        bay: 4.8,
        w: 1.3,
        h: 0.46,
        head: 'segment',
        lights: [2,2],
        surround: 'lintel',
        rows: { "2": { none: true } }
      },
      pilasters: { bay: 9.6, w: 0.9, d: 0.3, slot: 'wall', color: 'wall', caps: false, under: 0.4 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 19, over: 0.4 }
    },
    {
      of: { rect: [-36.4159992311072,-36.41599923110719,7,57,45] },
      h: 18,
      floors: [5.6,4.4,4.6,3.4],
      slot: 'wall2',
      face: {
        style: 'victorian',
        bay: 4.8,
        w: 1.3,
        h: 0.46,
        head: 'segment',
        lights: [2,2],
        surround: 'lintel',
        rows: { "3": { none: true } }
      },
      pilasters: { bay: 9.6, w: 0.9, d: 0.3, slot: 'wall2', color: 'wall2', caps: false, under: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [36.4159992311072,36.41599923110719,7,57,45] },
      h: 18,
      floors: [5.6,4.4,4.6,3.4],
      slot: 'wall2',
      face: {
        style: 'victorian',
        bay: 4.8,
        w: 1.3,
        h: 0.46,
        head: 'segment',
        lights: [2,2],
        surround: 'lintel',
        rows: { "3": { none: true } }
      },
      pilasters: { bay: 9.6, w: 0.9, d: 0.3, slot: 'wall2', color: 'wall2', caps: false, under: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-19.3747258045114,19.374725804511403,13,3.6,45] },
      h: 16.4,
      floors: [5.6,4.4,6.4],
      slot: 'trim',
      color: 'e6ddca',
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.55, surround: 'none' },
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 3,
      edge: 0,
      shape: 'arch',
      h: 5,
      w: 13,
      thick: 1.2,
      color: 'e6ddca',
      holes: [{"x":0,"y":0.6,"w":3.4,"h":2.8}]
    },
    {
      t: 'tower',
      at: [-18.73832970144351,-56.92209588551708],
      w: 7.4,
      h: 21.5,
      stages: [2,1],
      shrink: 1,
      slot: 'wall2',
      face: { style: 'slits', w: 0.8, bay: 9, h: 0.3 },
      belfry: { n: 2, w: 1, h: 0.4, surround: 'lintel', head: 'round' },
      cornice: 'corbel',
      top: 'pyramid',
      topH: 3.4,
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [-56.922095885517074,-18.738329701443508],
      w: 7.4,
      h: 21.5,
      stages: [2,1],
      shrink: 1,
      slot: 'wall2',
      face: { style: 'slits', w: 0.8, bay: 9, h: 0.3 },
      belfry: { n: 2, w: 1, h: 0.4, surround: 'lintel', head: 'round' },
      cornice: 'corbel',
      top: 'pyramid',
      topH: 3.4,
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [56.922095885517074,18.738329701443508],
      w: 7.4,
      h: 21.5,
      stages: [2,1],
      shrink: 1,
      slot: 'wall2',
      face: { style: 'slits', w: 0.8, bay: 9, h: 0.3 },
      belfry: { n: 2, w: 1, h: 0.4, surround: 'lintel', head: 'round' },
      cornice: 'corbel',
      top: 'pyramid',
      topH: 3.4,
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [18.73832970144351,56.92209588551708],
      w: 7.4,
      h: 21.5,
      stages: [2,1],
      shrink: 1,
      slot: 'wall2',
      face: { style: 'slits', w: 0.8, bay: 9, h: 0.3 },
      belfry: { n: 2, w: 1, h: 0.4, surround: 'lintel', head: 'round' },
      cornice: 'corbel',
      top: 'pyramid',
      topH: 3.4,
      finial: 'spire'
    },
    { t: 'box', at: [0,23.2,0], size: [56,1.5,3.4], slot: 'trim', color: '8b857b', deg: 45 },
    { t: 'box', at: [0,24.65,0], size: [57,0.28,4.4], slot: 'roof', deg: 45 },
    { t: 'canopy', mass: 1, edge: 3, w: 18, depth: 2.6, y: 4.6, color: '5b5751', slot: 'roof' },
    { t: 'canopy', mass: 2, edge: 1, w: 18, depth: 2.6, y: 4.6, color: '5b5751', slot: 'roof' },
    { t: 'door', mass: 1, edge: 3, x: 23.5, w: 2.6, h: 3.4 },
    { t: 'door', mass: 1, edge: 3, x: 28.5, w: 2.6, h: 3.4 },
    { t: 'door', mass: 1, edge: 3, x: 33.5, w: 2.6, h: 3.4 },
    { t: 'door', mass: 3, edge: 0, w: 3, h: 3.8, hood: true }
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
