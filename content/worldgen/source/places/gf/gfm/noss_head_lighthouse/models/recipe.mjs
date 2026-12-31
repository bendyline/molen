// Noss Head Lighthouse: Noss Head Lighthouse near Wick: a white tapering tower with an ochre-banded corbelled gallery and a tall black lantern, a half round store at its foot, and flat-roofed white keepers’ buildings with ochre plinths and chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'noss_head_lighthouse',
  title: 'Noss Head Lighthouse',
  anchor: [-3.05092,58.479],
  heading: 0,
  description: 'Noss Head Lighthouse near Wick: a white tapering tower with an ochre-banded corbelled gallery and a tall black lantern, a half round store at its foot, and flat-roofed white keepers’ buildings with ochre plinths and chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.56,-1.35],[-0.72,-6.19],[-3.21,-10.25],[-4.93,-11.18],[-9.93,-10.25],[-8.21,-6.19],[-8.68,-4.78],[-7.74,-2.13],[-5.24,-0.88],[-3.52,2.24],[-2.12,1.62]]
    }
  ],
  parts: [],
  ground: {
    x: -27.1,
    z: -17.3,
    step: 6,
    nx: 7,
    h: [0.3,0,-0.3,-0.6,-0.9,-1.2,-1.6,0.9,0.5,0.2,-0.2,-0.5,-0.9,-1.3,1.4,1.1,0.7,0.3,-0.1,-0.6,-1,1.9,1.6,1.2,0.7,0.3,-0.2,-0.8,2.3,2,1.6,1.2,0.7,0.2,-0.4,2.8,2.4,2,1.6,1.2,0.7,0.1,3.1,2.8,2.4,2,1.5,1,0.5]
  }
};

const design = {
  tone: { wall: 'f1efe8', wall2: 'c2943f', trim: 'e8e4da', roof: '8b8c8c', base: 'c2943f', glass: '39454d', door: '3c4238' },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 0.85, h: 0.42, lights: [2,2], surround: 'flat', trim: 'c2943f' },
      base: { h: 0.45, out: 0.06 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'e0ddd4' }
    },
    {
      of: { ring: [[-11.6,13.5],[-1.6,10.5],[-14.8,-12.9],[-22.7,-6]] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.95, h: 0.45, lights: [2,3], surround: 'flat', trim: 'c2943f' },
      base: { h: 0.45, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, coping: 'e8e6de' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-4.6,-4.6],
      h: 12.8,
      r: 2.5,
      top: 2,
      curve: 0.2,
      color: 'f4f2ec',
      door: false,
      windows: { n: 2, deg: 90, from: 6, to: 9.6, w: 0.5, h: 1, frame: 'c2943f' },
      gallery: { out: 0.8, style: 'corbel', color: 'e4e2dc' },
      watch: { r: 1.75, h: 1.7, out: 0, color: '23262b' },
      lantern: { r: 1.6, h: 2.1, sill: 0.3, n: 14, color: '1f2226', roof: '1f2226', top: 'dome', rise: 1.35, rod: 0.8 }
    },
    {
      t: 'turned',
      at: [-4.6,-4.6],
      n: 24,
      slot: 'trim',
      color: 'c2943f',
      layers: [[10.9,2.2],[10.92,2.35],[11.200000000000001,2.35],[11.22,2.2]]
    },
    {
      t: 'turned',
      at: [-4.6,-4.6],
      n: 24,
      slot: 'trim',
      color: 'c2943f',
      layers: [[12.45,2.75],[12.469999999999999,2.9],[12.729999999999999,2.9],[12.749999999999998,2.75]]
    },
    {
      t: 'turned',
      at: [-4.6,-4.6],
      n: 24,
      slot: 'trim',
      color: 'c2943f',
      layers: [[13.5,1.6800000000000002],[13.52,1.83],[13.95,1.83],[13.969999999999999,1.6800000000000002]]
    },
    {
      t: 'chimneys',
      at: [[-7.4,-9.4,6,0.7,0.7,0],[-4.4,-9.8,6,0.7,0.7,0],[-6.5,6.5,6.8,1.4,0.8,28],[-12.2,-3.8,6.8,1.4,0.8,28],[-18.4,-9.2,6.8,0.8,0.8,28]],
      color: 'ece9e0',
      potColor: 'c2943f'
    },
    { t: 'door', mass: 1, edge: 0, w: 1.1, h: 2.3, color: '3c4238' },
    {
      t: 'wall',
      path: [[-2.4,1.8],[1.4,4],[1,9],[-1.4,11]],
      h: 1.6,
      thick: 0.45,
      color: 'f1efe8',
      slot: 'trim',
      near: 1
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
