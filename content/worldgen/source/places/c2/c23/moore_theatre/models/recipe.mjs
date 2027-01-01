// Moore Theatre: The 1907 Moore Theatre and Hotel at Second Avenue and Virginia Street in Seattle: seven storeys of white brick with dark top cornices, a terracotta arch and frieze over the black MOORE marquee, and a fire escape and second arched door on the side street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'moore_theatre',
  title: 'Moore Theatre',
  anchor: [-122.3410592,47.6116851],
  heading: 131.269,
  description: 'The 1907 Moore Theatre and Hotel at Second Avenue and Virginia Street in Seattle: seven storeys of white brick with dark top cornices, a terracotta arch and frieze over the black MOORE marquee, and a fire escape and second arched door on the side street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.41,-32.95],[-16.47,-21.11],[6.35,-21.05],[6.32,-16.2],[-16.5,-16.27],[-16.25,32.53],[16.69,32.54],[16.54,-32.94]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'd6d2c6', trim: 'c9c3b4', roof: '6c6862', base: 'b9a78a', glass: '303a42', door: '33261f' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      slot: 'base',
      face: { style: 'shop', bay: 4.4, w: 3.2, h: 0.68, frame: '3a2c24' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.05,
      y: 4.6,
      h: 16.25,
      floors: 5,
      face: {
        style: 'georgian',
        bay: 3.25,
        w: 1.35,
        h: 0.66,
        lights: [1,2],
        surround: 'none',
        sill: true,
        trim: 'c2bcae',
        frame: '34322f',
        head: 'flat'
      },
      base: false,
      courses: [],
      cornice: 'classical',
      corniceColor: '34322f',
      corniceScale: 0.9,
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.1,
      y: 20.85,
      h: 3.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.25,
        w: 1.35,
        h: 0.66,
        lights: [1,2],
        surround: 'none',
        sill: true,
        trim: 'c2bcae',
        frame: '34322f',
        head: 'flat'
      },
      base: false,
      cornice: 'classical',
      corniceScale: 2.2,
      corniceColor: '34322f',
      dentils: true,
      roof: { type: 'flat', parapet: 0.6, coping: '34322f' }
    },
    {
      of: { rect: [-7,5,14,20,0] },
      y: 24.25,
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [3.15], h: 0.25, out: 0.14, edges: [5,6], color: 'a9705a' },
    { t: 'box', at: [16.64,0,23.5], size: [0.12,8.6,9.6], color: 'd2cdc0' },
    { t: 'box', at: [16.76,0,23.5], size: [0.14,4.5,6.6], color: '1e1d1c' },
    { t: 'door', at: [16.84,21.9], deg: -90, w: 1.8, h: 3, color: '4a3428' },
    { t: 'door', at: [16.84,25.1], deg: -90, w: 1.8, h: 3, color: '4a3428' },
    { t: 'window', at: [16.68,21.1], deg: -90, y: 5.6, w: 1.8, h: 2.3, head: 'flat', frame: '34322f' },
    { t: 'window', at: [16.68,23.5], deg: -90, y: 5.6, w: 1.8, h: 2.3, head: 'flat', frame: '34322f' },
    { t: 'window', at: [16.68,25.9], deg: -90, y: 5.6, w: 1.8, h: 2.3, head: 'flat', frame: '34322f' },
    {
      t: 'rods',
      color: 'a8664e',
      lines: [
        [[16.82,6.6,27.4],[16.82,8.09,27.1],0.42],
        [[16.82,8.09,27.1],[16.82,9.36,26.26],0.42],
        [[16.82,9.36,26.26],[16.82,10.2,24.99],0.42],
        [[16.82,10.2,24.99],[16.82,10.5,23.5],0.42],
        [[16.82,10.5,23.5],[16.82,10.2,22.01],0.42],
        [[16.82,10.2,22.01],[16.82,9.36,20.74],0.42],
        [[16.82,9.36,20.74],[16.82,8.09,19.9],0.42],
        [[16.82,8.09,19.9],[16.82,6.6,19.6],0.42]
      ]
    },
    { t: 'box', at: [16.720000000000002,14.15,23.5], size: [0.3,1.5,9.4], color: 'a8664e' },
    { t: 'box', at: [18.220000000000002,4.3,23.5], size: [3,2.1,9], color: '141414' },
    { t: 'sign', at: [19.75,23.5], deg: -90, y: 4.75, h: 1.25, text: 'MOORE', color: 'd8aa3c', w: 7.6, d: 0.06 },
    { t: 'box', at: [18.220000000000002,4.4,28.05], size: [2.6,1.6,0.12], color: 'e4e2d8' },
    { t: 'box', at: [6.5,4.6,33.199999999999996], size: [5.2,0.14,1.2], color: '26262a' },
    {
      t: 'rods',
      near: 1,
      color: '26262a',
      lines: [
        [[3.9,5.6499999999999995,33.8],[9.1,5.6499999999999995,33.8],0.05],
        [[3.9,4.6,33.8],[3.9,5.6499999999999995,33.8],0.05],
        [[9.1,4.6,33.8],[9.1,5.6499999999999995,33.8],0.05],
        [[4.6,4.6,33.449999999999996],[8.4,7.85,33.449999999999996],0.09]
      ]
    },
    { t: 'box', at: [6.5,7.85,33.199999999999996], size: [5.2,0.14,1.2], color: '26262a' },
    {
      t: 'rods',
      near: 1,
      color: '26262a',
      lines: [
        [[3.9,8.9,33.8],[9.1,8.9,33.8],0.05],
        [[3.9,7.85,33.8],[3.9,8.9,33.8],0.05],
        [[9.1,7.85,33.8],[9.1,8.9,33.8],0.05],
        [[4.6,7.85,33.449999999999996],[8.4,11.1,33.449999999999996],0.09]
      ]
    },
    { t: 'box', at: [6.5,11.1,33.199999999999996], size: [5.2,0.14,1.2], color: '26262a' },
    {
      t: 'rods',
      near: 1,
      color: '26262a',
      lines: [
        [[3.9,12.15,33.8],[9.1,12.15,33.8],0.05],
        [[3.9,11.1,33.8],[3.9,12.15,33.8],0.05],
        [[9.1,11.1,33.8],[9.1,12.15,33.8],0.05],
        [[4.6,11.1,33.449999999999996],[8.4,14.35,33.449999999999996],0.09]
      ]
    },
    { t: 'box', at: [6.5,14.35,33.199999999999996], size: [5.2,0.14,1.2], color: '26262a' },
    {
      t: 'rods',
      near: 1,
      color: '26262a',
      lines: [
        [[3.9,15.4,33.8],[9.1,15.4,33.8],0.05],
        [[3.9,14.35,33.8],[3.9,15.4,33.8],0.05],
        [[9.1,14.35,33.8],[9.1,15.4,33.8],0.05],
        [[4.6,14.35,33.449999999999996],[8.4,17.6,33.449999999999996],0.09]
      ]
    },
    { t: 'box', at: [6.5,17.6,33.199999999999996], size: [5.2,0.14,1.2], color: '26262a' },
    {
      t: 'rods',
      near: 1,
      color: '26262a',
      lines: [
        [[3.9,18.650000000000002,33.8],[9.1,18.650000000000002,33.8],0.05],
        [[3.9,17.6,33.8],[3.9,18.650000000000002,33.8],0.05],
        [[9.1,17.6,33.8],[9.1,18.650000000000002,33.8],0.05],
        [[4.6,17.6,33.449999999999996],[8.4,20.85,33.449999999999996],0.09]
      ]
    },
    { t: 'door', at: [-11,32.629999999999995], w: 2.6, h: 4.4, head: 'round', color: '4a2c22' },
    {
      t: 'rods',
      color: 'a8664e',
      lines: [
        [[-9.1,4.2,32.69],[-9.24,4.93,32.69],0.42],
        [[-9.24,4.93,32.69],[-9.66,5.54,32.69],0.42],
        [[-9.66,5.54,32.69],[-10.27,5.96,32.69],0.42],
        [[-10.27,5.96,32.69],[-11,6.1,32.69],0.42],
        [[-11,6.1,32.69],[-11.73,5.96,32.69],0.42],
        [[-11.73,5.96,32.69],[-12.34,5.54,32.69],0.42],
        [[-12.34,5.54,32.69],[-12.76,4.93,32.69],0.42],
        [[-12.76,4.93,32.69],[-12.9,4.2,32.69],0.42]
      ]
    },
    { t: 'boxes', color: 'a8664e', at: [[-12.9,0,32.65,0.7,4.3,0.24,0],[-9.1,0,32.65,0.7,4.3,0.24,0]] },
    { t: 'boxes', color: '8a3b2c', at: [[-6,0,32.629999999999995,22,0.9,0.14,0]] }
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
