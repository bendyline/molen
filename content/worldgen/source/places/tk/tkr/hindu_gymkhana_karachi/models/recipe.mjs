// Hindu Gymkhana, Karachi: Mughal-Revival club house of 1925 in ochre stone: a projecting three-arched porch with a roof pavilion on top, between two octagonal towers that carry open domed kiosks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hindu_gymkhana_karachi',
  title: 'Hindu Gymkhana, Karachi',
  anchor: [67.02049138,24.85262826],
  heading: 49.399,
  description: 'Mughal-Revival club house of 1925 in ochre stone: a projecting three-arched porch with a roof pavilion on top, between two octagonal towers that carry open domed kiosks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.4,
    z: -19.4,
    step: 6,
    nx: 10,
    h: [0.4,0.7,0.9,0.5,0,-0.5,-0.8,-1,-1.4,-1.9,0.6,0.9,1.1,0.8,0.2,-0.2,-0.6,-0.8,-1.1,-1.6,0.9,1.1,0.9,0.6,0.3,-0.1,-0.5,-0.7,-0.8,-1.3,0.9,0.9,0.6,0.3,0.1,-0.2,-0.5,-0.7,-0.9,-1.5,0.5,0.5,0.4,0.1,-0.1,-0.4,-0.6,-0.9,-1.3,-1.8,0.2,0.2,0.1,-0.1,-0.4,-0.6,-0.8,-1.1,-1.4,-1.9,0.1,0.1,-0.1,-0.3,-0.6,-0.8,-1.1,-1.4,-1.6,-2,0,0,-0.3,-0.5,-0.8,-1.1,-1.3,-1.6,-1.9,-2.4]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'cda268',
    trim: 'd8b27a',
    roof: 'cfa469',
    roof2: 'b39a74',
    base: 'b98f5b',
    glass: '3d332c',
    door: '4c3626',
    gold: 'c9a94b'
  },
  mat: {
    wall: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'stone_sandstone',
    roof2: 'gravel',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: {
        ring: [[17.2,13.6],[17.2,-8.8],[12.2,-10.4],[12.3,-15],[-7.3,-14.8],[-8,-13.6],[-15.8,-12.4],[-15.9,-8.5],[-19.9,-8.8],[-20,15.3],[15,15.3]]
      },
      h: 6.4,
      floors: 1,
      face: { bay: 4.4, w: 2.1, h: 0.58, sillAt: 0.14, head: 'ogee', lights: [2,3], surround: 'arch' },
      faces: { "0": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'corbel',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.9, slot: 'roof2' }
    },
    {
      of: { rect: [18.4,2.35,10.6,3.6,270] },
      y: 4.9,
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, slot: 'roof2' }
    },
    { of: { rect: [17.6,2.35,5,2.8,270] }, y: 7.8, h: 1.7, floors: 1, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [17.6,2.35,5.4,3.2,270] },
      y: 11.5,
      h: 0.35,
      floors: 1,
      face: 'blank',
      roof: { type: 'mansard', lower: 0.35, lowerRise: 0.7, upper: 18, slot: 'roof' }
    },
    {
      of: { circle: [15.6,13.4,2.95,8,22.5] },
      y: 0.01,
      h: 7.2,
      floors: [3.4,3.8],
      face: {
        bay: 2.2,
        n: 1,
        w: 0.9,
        h: 0.36,
        sillAt: 0.42,
        head: 'ogee',
        lights: [2,2],
        surround: 'arch',
        rows: { "1": { w: 1.5, h: 0.2, sillAt: 0.62, head: 'flat', lights: [3,1], surround: 'flat' } }
      },
      base: { h: 0.7, out: 0.14 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.7, slot: 'roof2' }
    },
    {
      of: { circle: [15.6,-8.7,2.95,8,22.5] },
      y: 0.01,
      h: 7.2,
      floors: [3.4,3.8],
      face: {
        bay: 2.2,
        n: 1,
        w: 0.9,
        h: 0.36,
        sillAt: 0.42,
        head: 'ogee',
        lights: [2,2],
        surround: 'arch',
        rows: { "1": { w: 1.5, h: 0.2, sillAt: 0.62, head: 'flat', lights: [3,1], surround: 'flat' } }
      },
      base: { h: 0.7, out: 0.14 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.7, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall',
      at: [[19.48,0,6.9,1.5,4.95,1.3,270],[19.48,0,-2.2,1.5,4.95,1.3,270],[19.48,0,4.3,0.75,4.95,1.3,270],[19.48,0,0.4,0.75,4.95,1.3,270]]
    },
    { near: 1, t: 'boxes', slot: 'wall', at: [[17.5,0,7.15,1,4.95,1.2,270],[17.5,0,-2.45,1,4.95,1.2,270]] },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 11.25,
      y: 0.7,
      w: 3,
      h: 3.6,
      head: 'round',
      glass: '6b4a2c',
      lights: [4,3]
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.35,
      y: 0.7,
      w: 1.8,
      h: 3.4,
      head: 'round',
      glass: '6b4a2c',
      lights: [2,3]
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 15.15,
      y: 0.7,
      w: 1.8,
      h: 3.4,
      head: 'round',
      glass: '6b4a2c',
      lights: [2,3]
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 2.0999999999999996,
      y: 0.12,
      w: 1.65,
      h: 1.5,
      head: 'ogee',
      glass: '6d553c',
      trim: 'dcb981',
      lights: [6,5],
      sill: false
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 5.3,
      y: 0.12,
      w: 2.9,
      h: 1.75,
      head: 'ogee',
      glass: '6d553c',
      trim: 'dcb981',
      lights: [6,5],
      sill: false
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 8.5,
      y: 0.12,
      w: 1.65,
      h: 1.5,
      head: 'ogee',
      glass: '6d553c',
      trim: 'dcb981',
      lights: [6,5],
      sill: false
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      at: [[19.6,0.75,5.55,1.7,0.75,0.14,270],[19.6,0.75,2.35,3,0.75,0.14,270],[19.6,0.75,-0.85,1.7,0.75,0.14,270]]
    },
    { near: 2, t: 'relief', mass: 1, edge: 0, u: 0.5, y: 2, w: 7.6, h: 0.62, d: 0.05, slot: 'trim', color: 'b98f5b' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.95,
      y: 0.75,
      w: 2.7,
      h: 4.1,
      head: 'round',
      glass: '4a3524',
      trim: 'dcb981',
      lights: [1,1]
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 0,
      x: 20.6,
      y: 0.75,
      w: 2.7,
      h: 4.1,
      head: 'round',
      glass: '4a3524',
      trim: 'dcb981',
      lights: [1,1]
    },
    { t: 'boxes', slot: 'trim', at: [[18.6,7.55,2.35,12,0.28,5,270]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      at: [[20.45,7.1,-2.65,0.18,0.5,0.55,270],[20.45,7.1,-1.817,0.18,0.5,0.55,270],[20.45,7.1,-0.984,0.18,0.5,0.55,270],[20.45,7.1,-0.151,0.18,0.5,0.55,270],[20.45,7.1,0.682,0.18,0.5,0.55,270],[20.45,7.1,1.515,0.18,0.5,0.55,270],[20.45,7.1,2.348,0.18,0.5,0.55,270],[20.45,7.1,3.181,0.18,0.5,0.55,270],[20.45,7.1,4.014,0.18,0.5,0.55,270],[20.45,7.1,4.847,0.18,0.5,0.55,270],[20.45,7.1,5.68,0.18,0.5,0.55,270],[20.45,7.1,6.513,0.18,0.5,0.55,270],[20.45,7.1,7.346,0.18,0.5,0.55,270]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      at: [[18.75,9.4,4.55,0.26,2.2,0.26,270],[16.45,9.4,4.55,0.26,2.2,0.26,270],[18.75,9.4,3.1,0.26,2.2,0.26,270],[16.45,9.4,3.1,0.26,2.2,0.26,270],[18.75,9.4,1.6,0.26,2.2,0.26,270],[16.45,9.4,1.6,0.26,2.2,0.26,270],[18.75,9.4,0.15,0.26,2.2,0.26,270],[16.45,9.4,0.15,0.26,2.2,0.26,270]]
    },
    { t: 'boxes', slot: 'trim', at: [[17.6,11.42,2.35,6.9,0.16,4.6,270]] },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: 'c39d62',
      lines: [
        [[17.6,12.6,0.65],[17.6,13.7,0.65],0.07],
        [[17.6,12.6,2.35],[17.6,13.7,2.35],0.07],
        [[17.6,12.6,4.05],[17.6,13.7,4.05],0.07]
      ]
    },
    { near: 1, t: 'boxes', slot: 'wall', at: [[19.2,7.7,-2.15,1.5,1.2,1.5]] },
    {
      near: 1,
      t: 'rods',
      slot: 'wall',
      color: 'c99f63',
      lines: [
        [[19.658,8.8,-1.692],[19.658,10.4,-1.692],0.12],
        [[18.742,8.8,-1.692],[18.742,10.4,-1.692],0.12],
        [[18.742,8.8,-2.608],[18.742,10.4,-2.608],0.12],
        [[19.658,8.8,-2.608],[19.658,10.4,-2.608],0.12]
      ]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 4,
      at: [19.2,-2.15],
      layers: [[9.95,0.72],[10.28,1.022],[10.46,1.03],[10.82,0.706]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'roof',
      color: 'd0a566',
      n: 10,
      at: [19.2,-2.15],
      layers: [[10.8,0.67],[11,0.72],[11.24,0.619],[11.44,0.389],[11.6,0.058]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 6,
      at: [19.2,-2.15],
      layers: [[11.55,0.045],[11.67,0.081],[11.83,0.066],[11.95,0.025],[12.07,0.045],[12.35,0.005]]
    },
    { near: 1, t: 'boxes', slot: 'wall', at: [[19.2,7.7,6.85,1.5,1.2,1.5]] },
    {
      near: 1,
      t: 'rods',
      slot: 'wall',
      color: 'c99f63',
      lines: [
        [[19.658,8.8,7.308],[19.658,10.4,7.308],0.12],
        [[18.742,8.8,7.308],[18.742,10.4,7.308],0.12],
        [[18.742,8.8,6.392],[18.742,10.4,6.392],0.12],
        [[19.658,8.8,6.392],[19.658,10.4,6.392],0.12]
      ]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 4,
      at: [19.2,6.85],
      layers: [[9.95,0.72],[10.28,1.022],[10.46,1.03],[10.82,0.706]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'roof',
      color: 'd0a566',
      n: 10,
      at: [19.2,6.85],
      layers: [[10.8,0.67],[11,0.72],[11.24,0.619],[11.44,0.389],[11.6,0.058]]
    },
    {
      near: 2,
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 6,
      at: [19.2,6.85],
      layers: [[11.55,0.045],[11.67,0.081],[11.83,0.066],[11.95,0.025],[12.07,0.045],[12.35,0.005]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'wall',
      color: 'c99f63',
      lines: [
        [[17.512,7.1000000000000005,14.192],[17.512,10.6,14.192],0.2],
        [[16.392,7.1000000000000005,15.312],[16.392,10.6,15.312],0.2],
        [[14.808,7.1000000000000005,15.312],[14.808,10.6,15.312],0.2],
        [[13.688,7.1000000000000005,14.192],[13.688,10.6,14.192],0.2],
        [[13.688,7.1000000000000005,12.608],[13.688,10.6,12.608],0.2],
        [[14.808,7.1000000000000005,11.488],[14.808,10.6,11.488],0.2],
        [[16.392,7.1000000000000005,11.488],[16.392,10.6,11.488],0.2],
        [[17.512,7.1000000000000005,12.608],[17.512,10.6,12.608],0.2]
      ]
    },
    {
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 8,
      at: [15.6,13.4],
      layers: [[10.15,2.3],[10.48,3.266],[10.66,3.289],[11.02,2.254]]
    },
    {
      t: 'turned',
      slot: 'roof',
      color: 'd0a566',
      n: 10,
      at: [15.6,13.4],
      layers: [[11,2.139],[11.475,2.3],[12.045,1.978],[12.52,1.242],[12.9,0.184]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 6,
      at: [15.6,13.4],
      layers: [[12.85,0.145],[13.06,0.258],[13.34,0.209],[13.55,0.08],[13.76,0.145],[14.25,0.016]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'wall',
      color: 'c99f63',
      lines: [
        [[17.512,7.1000000000000005,-7.908],[17.512,10.6,-7.908],0.2],
        [[16.392,7.1000000000000005,-6.788],[16.392,10.6,-6.788],0.2],
        [[14.808,7.1000000000000005,-6.788],[14.808,10.6,-6.788],0.2],
        [[13.688,7.1000000000000005,-7.908],[13.688,10.6,-7.908],0.2],
        [[13.688,7.1000000000000005,-9.492],[13.688,10.6,-9.492],0.2],
        [[14.808,7.1000000000000005,-10.612],[14.808,10.6,-10.612],0.2],
        [[16.392,7.1000000000000005,-10.612],[16.392,10.6,-10.612],0.2],
        [[17.512,7.1000000000000005,-9.492],[17.512,10.6,-9.492],0.2]
      ]
    },
    {
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 8,
      at: [15.6,-8.7],
      layers: [[10.15,2.3],[10.48,3.266],[10.66,3.289],[11.02,2.254]]
    },
    {
      t: 'turned',
      slot: 'roof',
      color: 'd0a566',
      n: 10,
      at: [15.6,-8.7],
      layers: [[11,2.139],[11.475,2.3],[12.045,1.978],[12.52,1.242],[12.9,0.184]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      color: 'c99f63',
      n: 6,
      at: [15.6,-8.7],
      layers: [[12.85,0.145],[13.06,0.258],[13.34,0.209],[13.55,0.08],[13.76,0.145],[14.25,0.016]]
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
