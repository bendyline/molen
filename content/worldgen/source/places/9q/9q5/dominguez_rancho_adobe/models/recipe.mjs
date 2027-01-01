// Dominguez Rancho Adobe: A one-storey white adobe ranch house round a garden court, with red tile roofs, arched corridors and curved mission gables on the wing ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dominguez_rancho_adobe',
  title: 'Dominguez Rancho Adobe',
  anchor: [-118.2175284,33.86708094],
  heading: -68.703,
  description: 'A one-storey white adobe ranch house round a garden court, with red tile roofs, arched corridors and curved mission gables on the wing ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'ece6d6', trim: 'f4efe2', roof: 'ad553c', base: 'b9ae9a', glass: '34383a', door: '4e3424' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-32,13],[31.9,13],[31.9,-0.2],[-32,-0.2]] },
      h: 4,
      floors: 1,
      face: { bay: 3.8, w: 1.1, h: 0.5 },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-32,3],[-18.6,3],[-18.6,-11.2],[-32,-11.2]] },
      h: 4.02,
      y: 0.02,
      floors: 1,
      face: { bay: 3.6, w: 1.1, h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.4, verge: 'none' }
    },
    {
      of: { ring: [[19,3],[31.9,3],[31.9,-11.2],[19,-11.2]] },
      h: 4.02,
      y: 0.02,
      floors: 1,
      face: { bay: 3.6, w: 1.1, h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.4, verge: 'none' }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 2, shape: 'mission', h: 3.6, y: 3.9, thick: 0.6 },
    { t: 'rose', mass: 1, edge: 2, y: 5.3, r: 0.45, petals: 4 },
    { t: 'door', mass: 1, edge: 2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'front', mass: 2, edge: 2, shape: 'mission', h: 3.6, y: 3.9, thick: 0.6 },
    { t: 'rose', mass: 2, edge: 2, y: 5.3, r: 0.45, petals: 4 },
    { t: 'door', mass: 2, edge: 2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'arcade', mass: 0, edge: 2, depth: 0, x: 32, h: 3.6, bay: 3.4, w: 2.6, open: 3, near: 3, roof: 0, thick: 0.1 },
    { t: 'arcade', at: [0,0], mass: 1, edge: 1, depth: 2.6, h: 3.5, bay: 3, w: 2.3, open: 3, roofColor: 'ad553c' },
    { t: 'arcade', mass: 2, edge: 3, depth: 2.6, h: 3.5, bay: 3, w: 2.3, open: 3, roofColor: 'ad553c' },
    { t: 'gate', at: [-15.6,-2.9], deg: 180, w: 3.05, h: 3.6, thick: 0.45, arches: [{"w":2.4,"h":3}], color: 'ece6d6' },
    { t: 'gate', at: [-12.55,-2.9], deg: 180, w: 3.05, h: 3.6, thick: 0.45, arches: [{"w":2.4,"h":3}], color: 'ece6d6' },
    { t: 'gate', at: [-9.5,-2.9], deg: 180, w: 3.05, h: 3.6, thick: 0.45, arches: [{"w":2.4,"h":3}], color: 'ece6d6' },
    {
      t: 'gate',
      at: [-6.450000000000001,-2.9],
      deg: 180,
      w: 3.05,
      h: 3.6,
      thick: 0.45,
      arches: [{"w":2.4,"h":3}],
      color: 'ece6d6'
    },
    {
      t: 'gate',
      at: [-3.4000000000000004,-2.9],
      deg: 180,
      w: 3.05,
      h: 3.6,
      thick: 0.45,
      arches: [{"w":2.4,"h":3}],
      color: 'ece6d6'
    },
    {
      t: 'gate',
      at: [-0.34999999999999964,-2.9],
      deg: 180,
      w: 3.05,
      h: 3.6,
      thick: 0.45,
      arches: [{"w":2.4,"h":3}],
      color: 'ece6d6'
    },
    {
      t: 'gate',
      at: [2.6999999999999975,-2.9],
      deg: 180,
      w: 3.05,
      h: 3.6,
      thick: 0.45,
      arches: [{"w":2.4,"h":3}],
      color: 'ece6d6'
    },
    {
      t: 'gate',
      at: [5.749999999999998,-2.9],
      deg: 180,
      w: 3.05,
      h: 3.6,
      thick: 0.45,
      arches: [{"w":2.4,"h":3}],
      color: 'ece6d6'
    },
    {
      t: 'gate',
      at: [8.799999999999999,-2.9],
      deg: 180,
      w: 3.05,
      h: 3.6,
      thick: 0.45,
      arches: [{"w":2.4,"h":3}],
      color: 'ece6d6'
    },
    { t: 'gate', at: [11.85,-2.9], deg: 180, w: 3.05, h: 3.6, thick: 0.45, arches: [{"w":2.4,"h":3}], color: 'ece6d6' },
    { t: 'gate', at: [14.9,-2.9], deg: 180, w: 3.05, h: 3.6, thick: 0.45, arches: [{"w":2.4,"h":3}], color: 'ece6d6' },
    {
      t: 'gate',
      at: [17.949999999999996,-2.9],
      deg: 180,
      w: 3.05,
      h: 3.6,
      thick: 0.45,
      arches: [{"w":2.4,"h":3}],
      color: 'ece6d6'
    },
    { t: 'box', at: [0.8,3.55,-1.6], size: [37.4,0.28,3.1], slot: 'roof' },
    { t: 'gate', at: [-16,-11], deg: 180, w: 5.2, h: 4.8, thick: 0.8, arches: [{"w":3,"h":4}] },
    { t: 'front', mass: 1, edge: 3, shape: 'mission', w: 4, h: 1.6, y: 3.9, thick: 0.4 }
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
