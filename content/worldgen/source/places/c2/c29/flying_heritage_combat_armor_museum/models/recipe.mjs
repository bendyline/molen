// Flying Heritage & Combat Armor Museum: Three large metal hangars in a row at Paine Field near Everett, joined by low links. They hold a collection of flying warplanes and tanks; the way in is through the south hangar on 109th Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flying_heritage_combat_armor_museum',
  title: 'Flying Heritage & Combat Armor Museum',
  anchor: [-122.2804995,47.9001174],
  heading: 0.018163,
  description: 'Three large metal hangars in a row at Paine Field near Everett, joined by low links. They hold a collection of flying warplanes and tanks; the way in is through the south hangar on 109th Street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25,
    z: -121.5,
    step: 10,
    nx: 11,
    h: [0.4,0.5,0.6,0.7,0.8,1,1.1,1.2,1.3,1.3,1.4,0.3,0.4,0.5,0.6,0.8,0.9,1,1.1,1.2,1.3,1.3,0.3,0.4,0.5,0.6,0.8,0.9,1,1.1,1.2,1.2,1.3,0.2,0.3,0.5,0.6,0.7,0.8,0.9,1,1.1,1.2,1.2,0.1,0.3,0.4,0.6,0.6,0.7,0.8,0.9,1,1.1,1.2,0.1,0.2,0.3,0.4,0.6,0.7,0.7,0.8,0.9,1,1.1,0,0.1,0.2,0.3,0.4,0.6,0.7,0.7,0.8,0.9,1,-0.1,0,0.1,0.2,0.3,0.4,0.6,0.7,0.8,0.9,1,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,-0.2,0,0.1,0.1,0.2,0.4,0.5,0.5,0.6,0.7,0.8,-0.2,0,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.7,-0.2,-0.1,-0.1,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.7,-0.3,-0.2,-0.1,0.1,0.2,0.3,0.4,0.4,0.5,0.6,0.6,-0.3,-0.2,-0.1,0.1,0.1,0.2,0.3,0.4,0.4,0.5,0.6,-0.3,-0.2,-0.1,0,0.1,0.1,0.3,0.3,0.4,0.4,0.5,-0.3,-0.2,-0.1,-0.1,0,0.2,0.2,0.2,0.3,0.4,0.4,-0.3,-0.2,-0.1,-0.1,0,0.2,0.2,0.2,0.2,0.3,0.4,-0.3,-0.2,-0.2,-0.1,0,0.1,0.2,0.2,0.2,0.3,0.3,-0.3,-0.2,-0.2,-0.1,0,0,0.1,0.2,0.2,0.2,0.3,-0.3,-0.3,-0.2,-0.1,-0.1,0,0.1,0.1,0.1,0.2,0.2,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,0,0.1,0.1,0.1,0.1,-0.4,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,0,0.1,0.1,0.1,-0.4,-0.4,-0.3,-0.2,-0.2,-0.2,-0.1,-0.1,0,0,0,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,0,-0.5,-0.5,-0.4,-0.4,-0.4,-0.3,-0.2,-0.2,-0.2,-0.1,-0.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd3d8d9', wall2: '4f6a80', trim: 'eef0ee', roof: 'b3b9bb', base: '8c8f8e', glass: '39505c', door: '3b4a55' },
  mat: {
    wall: 'metal_corrugated',
    wall2: 'metal_painted',
    trim: 'metal_painted',
    roof: 'metal_standing_seam',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [27.700000000000003,74.4,78,62.8,0] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.06 },
      cornice: 'modern',
      roof: { type: 'gable', dir: 0, pitch: 5, over: 0.3, maxGable: 70 }
    },
    {
      of: { rect: [-3.8499999999999996,-4.25,33.3,76.7,0] },
      h: 10.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.06 },
      cornice: 'modern',
      roof: { type: 'gable', dir: 90, pitch: 7, over: 0.3, maxGable: 40 }
    },
    {
      of: { rect: [6.35,-84.35,44.7,65.7,0] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.06 },
      cornice: 'modern',
      roof: { type: 'gable', dir: 90, pitch: 5, over: 0.3, maxGable: 50 }
    },
    {
      of: { ring: [[7.9,43.1],[20.5,43.1],[12.6,34],[-6.9,34]] },
      h: 5.4,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2.6, h: 0.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-4.35,-47.099999999999994,8.3,9.399999999999999,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2.6, h: 0.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [30,106.75,24,5.5,0] },
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', h: 0.72, mullion: 2 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 1, x: 31.4, w: 46, y: 0.1, h: 9.6, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 0, edge: 1, x: 8.399999999999999, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 16.066666666666666, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 23.733333333333334, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 31.4, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 39.06666666666666, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 46.733333333333334, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 54.4, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 1, x: 31.4, w: 45, y: 5.952, h: 1.536, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 0, edge: 1, x: 31.4, w: 47.4, y: 9.7, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 0, edge: 3, x: 31.4, w: 46, y: 0.1, h: 9.6, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 0, edge: 3, x: 8.399999999999999, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 16.066666666666666, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 23.733333333333334, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 31.4, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 39.06666666666666, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 46.733333333333334, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 54.4, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 31.4, w: 45, y: 5.952, h: 1.536, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 0, edge: 3, x: 31.4, w: 47.4, y: 9.7, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 1, edge: 3, x: 20, w: 28, y: 0.1, h: 8, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 1, edge: 3, x: 6, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 13, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 20, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 27, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 34, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 20, w: 27, y: 4.96, h: 1.28, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 1, edge: 3, x: 20, w: 29.4, y: 8.1, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 1, edge: 3, x: 56, w: 28, y: 0.1, h: 8, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 1, edge: 3, x: 42, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 49, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 56, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 63, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 70, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 3, x: 56, w: 27, y: 4.96, h: 1.28, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 1, edge: 3, x: 56, w: 29.4, y: 8.1, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 1, edge: 1, x: 20, w: 28, y: 0.1, h: 8, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 1, edge: 1, x: 6, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 13, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 20, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 27, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 34, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 20, w: 27, y: 4.96, h: 1.28, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 1, edge: 1, x: 20, w: 29.4, y: 8.1, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 1, edge: 1, x: 56, w: 28, y: 0.1, h: 8, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 1, edge: 1, x: 42, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 49, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 56, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 63, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 70, w: 0.35, y: 0.1, h: 8, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 1, edge: 1, x: 56, w: 27, y: 4.96, h: 1.28, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 1, edge: 1, x: 56, w: 29.4, y: 8.1, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 2, edge: 3, x: 32.8, w: 48, y: 0.1, h: 9.6, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 2, edge: 3, x: 8.799999999999997, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 16.799999999999997, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 24.799999999999997, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 32.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 40.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 48.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 56.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 3, x: 32.8, w: 47, y: 5.952, h: 1.536, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 2, edge: 3, x: 32.8, w: 49.4, y: 9.7, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 2, edge: 1, x: 32.8, w: 48, y: 0.1, h: 9.6, d: 0.22, slot: 'wall2', color: '9fadb6' },
    { t: 'relief', mass: 2, edge: 1, x: 8.799999999999997, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 1, x: 16.799999999999997, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 1, x: 24.799999999999997, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 1, x: 32.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 1, x: 40.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 1, x: 48.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 1, x: 56.8, w: 0.35, y: 0.1, h: 9.6, d: 0.34, color: '66757f', near: 1 },
    { t: 'relief', mass: 2, edge: 1, x: 32.8, w: 47, y: 5.952, h: 1.536, d: 0.27, slot: 'glass', color: '4a6573' },
    { t: 'relief', mass: 2, edge: 1, x: 32.8, w: 49.4, y: 9.7, h: 0.7, d: 0.5, color: '4f6a80' },
    { t: 'relief', mass: 0, edge: 0, w: 77.6, y: 10.9, h: 0.9, d: 0.12, slot: 'wall2', color: '4f6a80' },
    { t: 'relief', mass: 0, edge: 0, x: 41.3, w: 26, y: 7.2, h: 2.2, d: 0.2, color: 'f1f2ee' },
    { t: 'relief', mass: 0, edge: 0, x: 41.3, w: 23, y: 7.7, h: 1.2, d: 0.26, color: '31465a' },
    { t: 'window', mass: 0, edge: 0, x: 8, y: 2, w: 3.2, h: 1.8, head: 'flat', surround: 'flat', lights: [3,1] },
    { t: 'window', mass: 0, edge: 0, x: 16, y: 2, w: 3.2, h: 1.8, head: 'flat', surround: 'flat', lights: [3,1] },
    { t: 'window', mass: 0, edge: 0, x: 62, y: 2, w: 3.2, h: 1.8, head: 'flat', surround: 'flat', lights: [3,1] },
    { t: 'window', mass: 0, edge: 0, x: 70, y: 2, w: 3.2, h: 1.8, head: 'flat', surround: 'flat', lights: [3,1] },
    { t: 'canopy', mass: 5, edge: 0, w: 9, depth: 3, y: 3.7, thick: 0.4, posts: 4, color: '4f6a80' },
    { t: 'door', mass: 5, edge: 0, w: 3.6, h: 2.7, lights: [4,1] }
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
