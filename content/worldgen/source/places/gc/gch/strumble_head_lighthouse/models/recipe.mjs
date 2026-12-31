// Strumble Head Lighthouse: Strumble Head Lighthouse on Ynys Meicel off the Pembrokeshire coast: a white round tower with a tall diamond-glazed lantern and white cap, rising from the middle of long low flat-roofed white buildings inside white walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'strumble_head_lighthouse',
  title: 'Strumble Head Lighthouse',
  anchor: [-5.0737742,52.0297462],
  heading: 75.964,
  description: 'Strumble Head Lighthouse on Ynys Meicel off the Pembrokeshire coast: a white round tower with a tall diamond-glazed lantern and white cap, rising from the middle of long low flat-roofed white buildings inside white walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.2,
    z: -15.3,
    step: 6,
    nx: 9,
    h: [-6.6,-5.3,-3.9,-2.5,-1.5,-1.1,-0.9,-1,-1.3,-5.7,-4.4,-3,-1.7,-0.9,-0.5,-0.5,-0.6,-0.9,-5,-3.5,-2.2,-0.8,-0.3,0.1,0.2,0.1,-0.5,-4.6,-3.1,-1.8,-0.5,0.2,0.7,1,1.2,0.1,-4.3,-2.9,-1.8,-0.7,0.2,0.9,1.4,1.5,0.5,-4.9,-3.4,-2.1,-0.9,0.2,1,1.6,1.3,0.2,-5.5,-3.9,-2.4,-1.4,-0.5,0.3,1,0.7,-0.1]
  }
};

const design = {
  tone: { wall: 'f4f3ef', trim: 'eeede8', roof: 'a9aaa6', base: 'd8d6ce', glass: '344048', door: '3f6b52' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { rect: [-11.5,0.45,7.3,9.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 2.3, w: 0.95, h: 0.45, lights: [2,2], surround: 'flat', trim: 'dcdad2' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: 'f8f7f3' }
    },
    {
      of: { rect: [-1.6,0.35,12.8,4.4,0] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 2.2, w: 0.95, h: 0.45, lights: [2,2], surround: 'flat', trim: 'dcdad2' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f8f7f3' }
    },
    {
      of: { rect: [9,0,9,16.6,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'cottage', bay: 2.4, w: 0.95, h: 0.45, lights: [2,2], surround: 'flat', trim: 'dcdad2' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: 'f8f7f3' }
    },
    {
      of: { rect: [14,0.15,1.8,2.9,0] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [-12.4,0.6,4.2,3.4,0] },
      y: 3.9,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 1.2 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-2.9,0.3],
      h: 9.6,
      r: 3.1,
      top: 2.65,
      curve: 0,
      color: 'f4f3ef',
      door: false,
      windows: { n: 1, deg: [90,270,0], from: 6, to: 8.4, w: 0.6, h: 1 },
      gallery: { out: 0.7, style: 'corbel', color: 'e6e5e0' },
      lantern: {
        r: 2.1,
        h: 3.3,
        sill: 0.8,
        n: 12,
        bars: 'diamond',
        color: 'eeede8',
        roof: 'f2f1ed',
        top: 'cone',
        rise: 1.35,
        rod: 0.8,
        ball: 0.5
      }
    },
    {
      t: 'turned',
      at: [-2.9,0.3],
      n: 24,
      slot: 'trim',
      color: 'e0dfda',
      layers: [[7.6,3],[7.619999999999999,3.15],[7.85,3.15],[7.869999999999999,3]]
    },
    { t: 'chimneys', at: [[-14,-3,5.6,1,1,0],[6.5,-6.5,6,1,1,0],[11,5.5,6,1.2,1,0]], color: 'f4f3ef' },
    {
      t: 'wall',
      path: [[-19,-6.5],[-19,8],[-7,8],[3,10.5],[17,11],[20,2],[17,-11],[3,-10.5],[-7,-6.5],[-19,-6.5]],
      h: 1.2,
      thick: 0.45,
      color: 'eeede8',
      slot: 'trim'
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
