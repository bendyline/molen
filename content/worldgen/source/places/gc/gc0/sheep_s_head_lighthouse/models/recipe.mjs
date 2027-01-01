// Sheep's Head Lighthouse: Sheep’s Head Lighthouse at the tip of the Sheep’s Head peninsula in Cork: a very small white round light with a domed lantern, a square white entrance room with a green door on the landward side, and red handrails and steps on the rock ledge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sheep_s_head_lighthouse',
  title: 'Sheep\'s Head Lighthouse',
  anchor: [-9.8486019,51.5428438],
  heading: 0,
  description: 'Sheep’s Head Lighthouse at the tip of the Sheep’s Head peninsula in Cork: a very small white round light with a domed lantern, a square white entrance room with a green door on the landward side, and red handrails and steps on the rock ledge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f2f1ec', trim: 'e8e6de', roof: '5f6468', base: '8d887c', glass: '303c45', door: '4c6a55' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [1.95,0,2.3,2.6,0] },
      h: 2.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.25, color: '8d887c' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.12 }
    }
  ],
  parts: [
    { t: 'turned', at: [0.6,0], n: 10, slot: 'base', color: '6f6b62', layers: [[-4,3.8],[-0.6,3.3],[-0.12,2.9]] },
    { t: 'door', mass: 0, edge: 1, w: 1.1, h: 2.05, color: '4c6a55' },
    { t: 'box', slot: 'trim', color: '4c6a55', at: [3.16,2.28,0], size: [0.06,0.22,0.5] },
    {
      t: 'beacon',
      at: [0,0],
      h: 4,
      r: 1.5,
      top: 1.42,
      color: 'f2f1ec',
      door: false,
      windows: false,
      gallery: { out: 0.35, style: 'corbel', color: 'f2f1ec', rail: false },
      lantern: {
        r: 1.1,
        h: 1.35,
        sill: 0.7,
        n: 8,
        bars: 'diamond',
        color: 'eeede7',
        roof: 'eeede7',
        top: 'dome',
        rise: 0.75,
        ball: 0.22
      }
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'b23a2c',
      lines: [
        [[0,1,-1.9],[3.6,1,-1.9],0.05],
        [[3.6,1,-1.9],[7.4,-1.6,-0.95],0.05],
        [[0,-0.4,-1.9],[0,1,-1.9],0.05],
        [[1.8,-0.4,-1.9],[1.8,1,-1.9],0.05],
        [[3.6,-0.4,-1.9],[3.6,1,-1.9],0.05],
        [[7.4,-2.8,-0.95],[7.4,-1.6,-0.95],0.05],
        [[5.5,-1.9,-1.4249999999999998],[5.5,-0.3,-1.4249999999999998],0.05],
        [[0,1,1.9],[3.6,1,1.9],0.05],
        [[3.6,1,1.9],[7.4,-1.6,0.95],0.05],
        [[0,-0.4,1.9],[0,1,1.9],0.05],
        [[1.8,-0.4,1.9],[1.8,1,1.9],0.05],
        [[3.6,-0.4,1.9],[3.6,1,1.9],0.05],
        [[7.4,-2.8,0.95],[7.4,-1.6,0.95],0.05],
        [[5.5,-1.9,1.4249999999999998],[5.5,-0.3,1.4249999999999998],0.05]
      ]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '6f6b62',
      at: [[3.5,-0.25,0,0.5,0.25,1.4,0],[4,-0.5700000000000001,0,0.5,0.25,1.4,0],[4.5,-0.89,0,0.5,0.25,1.4,0],[5,-1.21,0,0.5,0.25,1.4,0],[5.5,-1.53,0,0.5,0.25,1.4,0],[6,-1.85,0,0.5,0.25,1.4,0],[6.5,-2.17,0,0.5,0.25,1.4,0],[7,-2.49,0,0.5,0.25,1.4,0]]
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
