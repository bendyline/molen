// Warnors Theatre: The Warnors Theatre in Fresno: a tan Spanish Renaissance block of 1928 with tall arched windows under a red tile cornice, an octagonal corner tower with a gilded lantern over the marquee, and a much taller pale stage house behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'warnors_theatre',
  title: 'Warnors Theatre',
  anchor: [-119.7946234,36.738407],
  heading: 319.538,
  description: 'The Warnors Theatre in Fresno: a tan Spanish Renaissance block of 1928 with tall arched windows under a red tile cornice, an octagonal corner tower with a gilded lantern over the marquee, and a much taller pale stage house behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.2,29.37],[-19.1,33.72],[23.12,33.25],[23.07,21.89],[24.42,-18.78],[17.75,-19.44],[17.57,-32.49],[12.97,-32.64],[13.13,-32.82],[-23.79,-33.8]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'b59670', trim: 'd2bc96', base: '7a6650', roof: '9a5a42', glass: '2f3a40', door: '3a2a22', wall2: 'cdb89a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone', wall2: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [5,6.6],
      face: {
        style: 'arched',
        w: 3.2,
        h: 0.74,
        bay: 5,
        frame: '3f5a48',
        trim: 'd2bc96',
        surround: 'arch',
        lights: [3,3],
        rows: { "0": { style: 'shop', w: 3.2 } }
      },
      faces: {
        "1": {
          style: 'arched',
          w: 3.2,
          h: 0.74,
          bay: 5,
          frame: '3f5a48',
          trim: 'd2bc96',
          surround: 'arch',
          lights: [3,3],
          n: 7,
          rows: { "0": { style: 'shop', w: 3.4 } }
        },
        "3": 'blank',
        "4": 'blank',
        "5": 'blank',
        "6": 'blank',
        "7": 'blank',
        "8": 'blank'
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9, coping: '9a5a42' }
    },
    {
      of: { rect: [2,-9,34,42,0] },
      y: 11.62,
      h: 10,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      slot: 'wall2',
      corniceColor: '9a5a42',
      roof: { type: 'flat', parapet: 0.8, color: '8a7a66' }
    },
    {
      of: { rect: [6.300000000000001,-19.8,24.6,19.6,0] },
      y: 21.63,
      h: 6.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 3, w: 1, h: 0.3 },
      base: false,
      cornice: 'classical',
      corniceColor: '9a5a42',
      roof: { type: 'flat', parapet: 0.8, color: '8a7a66' }
    },
    {
      of: { rect: [16,-19.2,12,22.4,0] },
      y: 0.05,
      h: 30,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'c4ac94',
      roof: { type: 'flat', parapet: 0.8, color: '8a7a66' }
    },
    {
      of: { circle: [-18.5,28.4,7,8,22.5] },
      y: 0.04,
      h: 16.5,
      floors: [5,6.4,5.1],
      face: {
        style: 'arched',
        bay: 6,
        n: 1,
        w: 1.8,
        h: 0.6,
        frame: '3f5a48',
        trim: 'd2bc96',
        surround: 'arch',
        rows: { "0": 'blank' }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.6,
      base: false,
      roof: { type: 'hip', pitch: 16, over: 0.6 }
    }
  ],
  parts: [
    { t: 'turned', at: [-18.5,28.4], n: 8, color: 'd2bc96', layers: [[16.5,4.4],[19.6,4.4],[19.6,4.9],[20.2,4.9]] },
    { t: 'turned', at: [-18.5,28.4], n: 8, color: '9a5a42', layers: [[20.2,4.8],[21.6,1.8]] },
    { t: 'turned', at: [-18.5,28.4], n: 8, color: 'd2bc96', layers: [[21.4,1.5],[23.8,1.5],[23.8,1.8],[24.1,1.8]] },
    { t: 'turned', at: [-18.5,28.4], color: 'c9a23c', layers: [[24.1,1.5],[24.9,1.35],[25.6,0.7],[26,0.2],[27.4,0.05]] },
    { t: 'box', at: [-23.9,4.4,33.8], size: [8.6,2.6,3], color: 'ece6d6', deg: 45 },
    { t: 'box', at: [-23.9,4.25,33.8], size: [9,0.15,3.3], color: '3a2a22', deg: 45 },
    { t: 'box', at: [-24.1,7,34], size: [7.6,1.7,0.5], color: '3a2a28', deg: 45 },
    { t: 'sign', at: [-24.33,34.23], deg: 45, y: 7.2, h: 1.3, text: 'WARNORS', color: 'e0483a', w: 7.2 },
    {
      t: 'sign',
      at: [-25.05,34.949999999999996],
      deg: 45,
      y: 4.9,
      h: 0.65,
      text: 'WARNORS THEATRE\nLIVE ON STAGE',
      color: '26221e',
      w: 7.8
    },
    { t: 'door', at: [-23.16,33.06], deg: 45, w: 5, h: 3.8, lights: [4,3], color: '3a2a22' },
    { t: 'bands', mass: 0, edges: [1,9], ys: [10.55], h: 0.3, out: 0.6, color: '9a5a42' },
    { t: 'turned', near: 2, at: [-12,33.6], color: 'd2bc96', layers: [[9.9,0.1],[10.3,0.55],[10.7,0.1]] },
    { t: 'turned', near: 2, at: [-5,33.6], color: 'd2bc96', layers: [[9.9,0.1],[10.3,0.55],[10.7,0.1]] },
    { t: 'turned', near: 2, at: [2,33.6], color: 'd2bc96', layers: [[9.9,0.1],[10.3,0.55],[10.7,0.1]] },
    { t: 'turned', near: 2, at: [9,33.6], color: 'd2bc96', layers: [[9.9,0.1],[10.3,0.55],[10.7,0.1]] },
    { t: 'turned', near: 2, at: [16,33.6], color: 'd2bc96', layers: [[9.9,0.1],[10.3,0.55],[10.7,0.1]] },
    {
      t: 'rods',
      color: '4a4a4c',
      near: 1,
      lines: [[[2,28.05,-24],[2,40,-24],0.18],[[2,34,-25.5],[2,34,-22.5],0.1],[[2,37,-25],[2,37,-23],0.1]]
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
