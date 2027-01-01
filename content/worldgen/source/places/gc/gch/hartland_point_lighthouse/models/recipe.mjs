// Hartland Point Lighthouse: Hartland Point Lighthouse on the north Devon coast: a short white round tower with a diamond-glazed white lantern and domed cap, set into the corner of a flat-roofed two-storey white keepers’ block above a retaining wall on the point.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hartland_point_lighthouse',
  title: 'Hartland Point Lighthouse',
  anchor: [-4.5254536,51.0219993],
  heading: -45,
  description: 'Hartland Point Lighthouse on the north Devon coast: a short white round tower with a diamond-glazed white lantern and domed cap, set into the corner of a flat-roofed two-storey white keepers’ block above a retaining wall on the point.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.23,5.93],[5.47,-2.71],[3.61,-2.97],[2.41,-2.04],[3.08,-1.11],[3.2,0.62],[2.28,2.08],[0.95,3.14],[-0.78,3.27],[-2.38,2.47],[-2.64,1.94],[-4.23,3.27],[-4.36,5],[2.41,13.63]]
    }
  ],
  parts: [],
  ground: {
    x: -10.7,
    z: -12.3,
    step: 6,
    nx: 7,
    h: [-5.3,-3.7,-2.4,-1.9,-1.9,-2.5,-3.7,-4.1,-2.4,-0.8,0.1,0,-0.3,-1.6,-3.4,-1.2,0.3,1.6,2.1,1.4,0.4,-3,-0.7,1.4,2.7,3.4,3.4,2.4,-2.6,-0.3,2,3.7,4.4,4.9,4.4,-2.5,0.1,2.2,4.2,5.7,6,6,-2.4,0.2,2.7,4.7,6.4,7.5,7.7]
  }
};

const design = {
  bury: 3,
  tone: { wall: 'f4f3ee', wall2: '9b948a', trim: 'eceae4', roof: 'b9b9b3', base: '8e877c', glass: '39454d', door: '3f6b52' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', trim: 'stucco', roof: 'membrane', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.46, lights: [2,2], surround: 'flat', trim: '7d9486' },
      base: { h: 0.35, color: 'e8e6e0' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.55, coping: 'f6f5f0' }
    },
    {
      of: { rect: [-3.2,3.6,3.6,3,45] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.5, w: 0.7, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 10.2,
      r: 3.15,
      top: 2.55,
      curve: 0,
      color: 'f4f3ee',
      door: { deg: -45, w: 1, h: 2.1 },
      windows: { n: 2, deg: -45, from: 4.4, to: 8, w: 0.65, h: 1 },
      gallery: { out: 0.7, style: 'corbel', color: 'e8e8e4' },
      lantern: {
        r: 1.75,
        h: 2.6,
        sill: 0.8,
        n: 12,
        bars: 'diamond',
        color: 'eceae4',
        roof: 'f0efea',
        top: 'dome',
        rise: 1.35,
        rod: 0.7,
        ball: 0.55
      }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: 'e4e3de',
      layers: [[7.6,2.8000000000000003],[7.619999999999999,2.95],[7.85,2.95],[7.869999999999999,2.8000000000000003]]
    },
    { t: 'chimneys', at: [[4.5,7.5,8,0.8,0.8,-45]], color: 'e8e6e0' },
    { t: 'wall', path: [[-6.5,1.5],[-6,8],[2,16.5],[13.5,8]], h: 1.4, thick: 0.45, color: '9b948a', slot: 'wall2' },
    { t: 'wall', path: [[13.5,8],[20,0],[12,-8],[4,-5.5]], h: 1.3, thick: 0.45, color: 'eceae4', slot: 'trim', near: 1 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
