// Tun Sakaran Museum: The Tun Sakaran Museum in Semporna on the east coast of Sabah, about the life of the state’s former governor: a white hall with tall dark windows between red-brown posts under a steep rust-red roof, with a gabled porch on posts. It stands at its mapped point; no outline is mapped, so its direction and exact size are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tun_sakaran_museum',
  title: 'Tun Sakaran Museum',
  anchor: [118.6036442,4.4758616],
  heading: -2.519,
  description: 'The Tun Sakaran Museum in Semporna on the east coast of Sabah, about the life of the state’s former governor: a white hall with tall dark windows between red-brown posts under a steep rust-red roof, with a gabled porch on posts. It stands at its mapped point; no outline is mapped, so its direction and exact size are estimates.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  stack: false,
  tone: { wall: 'ece8df', trim: 'a34a33', roof: 'a34a33', base: '9c968c', glass: '2f353a', door: '2f353a' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'wood_painted_lap', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-14.5,6],[14.5,6],[14.5,-6],[-14.5,-6]] },
      h: 5.3,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.7,
        h: 0.56,
        sillAt: 0.1,
        lights: [2,3],
        surround: 'none',
        sill: false,
        frame: '43494d'
      },
      faces: { "0": 'blank' },
      base: { h: 0.4 },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.1, over: 1.5, lift: 0.05, gablet: 0.55, gableColor: 'ece8df' }
    },
    {
      of: { rect: [-6.8,9.1,7.6,6.4,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      skip: [0,1,2,3],
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 43, over: 0.7, verge: 'board', gableColor: 'ece8df' }
    }
  ],
  parts: [
    { t: 'column', at: [-10.3,12], h: 3.75, r: 0.16, order: 'square', color: 'a34a33' },
    { t: 'column', at: [-10.3,8.8], h: 3.75, r: 0.16, order: 'square', color: 'a34a33' },
    { t: 'column', at: [-3.3,12], h: 3.75, r: 0.16, order: 'square', color: 'a34a33' },
    { t: 'column', at: [-3.3,8.8], h: 3.75, r: 0.16, order: 'square', color: 'a34a33' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a34a33',
      at: [[-6.8,3.45,12.1,7.6,0.28,0.2],[-10.3,3.45,9.1,0.2,0.28,6.2],[-3.3,3.45,9.1,0.2,0.28,6.2],[0,0.4,6.04,29,0.2,0.1],[4.5,3.62,6.04,20,0.16,0.1]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a34a33',
      at: [[-14.4,0.4,6.05,0.2,4.9,0.12],[-11.2,0.4,6.05,0.2,4.9,0.12],[-2.4,0.4,6.05,0.2,4.9,0.12],[0.1,0.4,6.05,0.2,4.9,0.12],[2.7,0.4,6.05,0.2,4.9,0.12],[5.4,0.4,6.05,0.2,4.9,0.12],[7.8,0.4,6.05,0.2,4.9,0.12],[10.1,0.4,6.05,0.2,4.9,0.12],[12.3,0.4,6.05,0.2,4.9,0.12],[14.4,0.4,6.05,0.2,4.9,0.12]]
    },
    {
      t: 'window',
      at: [-12.8,6.03],
      deg: 0,
      y: 0.7,
      w: 2.6,
      h: 2.8,
      head: 'flat',
      lights: [4,3],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    { t: 'door', at: [-6.8,6.04], deg: 0, w: 3.6, h: 3, color: '2f353a', surround: 'none', lights: [4,3] },
    {
      t: 'window',
      at: [-1.15,6.03],
      deg: 0,
      y: 0.75,
      w: 1.9,
      h: 2.7,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'window',
      at: [1.4,6.03],
      deg: 0,
      y: 0.75,
      w: 2,
      h: 2.7,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'window',
      at: [-1.15,6.03],
      deg: 0,
      y: 3.85,
      w: 1.9,
      h: 1.2,
      head: 'flat',
      lights: [2,1],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'window',
      at: [1.4,6.03],
      deg: 0,
      y: 3.85,
      w: 2,
      h: 1.2,
      head: 'flat',
      lights: [2,1],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'window',
      at: [6.6,6.03],
      deg: 0,
      y: 0.75,
      w: 1.9,
      h: 2.75,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'window',
      at: [8.95,6.03],
      deg: 0,
      y: 0.75,
      w: 1.9,
      h: 2.75,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'window',
      at: [11.2,6.03],
      deg: 0,
      y: 0.75,
      w: 1.8,
      h: 2.75,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'window',
      at: [13.35,6.03],
      deg: 0,
      y: 0.75,
      w: 1.7,
      h: 2.75,
      head: 'flat',
      lights: [2,3],
      surround: 'none',
      sill: false,
      frame: '43494d'
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a34a33',
      near: 1,
      faces: [
        [[-6.826,4.204966679003209,12.34],[-6.774,4.295033320996791,12.34],[-7.9041342951089915,5.037583302491977,12.34],[-8.034134295108991,4.812416697508023,12.34]],
        [[-6.845033320996791,4.224,12.34],[-6.754966679003209,4.276,12.34],[-7.3624166975080225,5.484134295108992,12.34],[-7.587583302491977,5.354134295108992,12.34]],
        [[-6.851999999999999,4.25,12.34],[-6.748,4.25,12.34],[-6.67,5.6,12.34],[-6.93,5.6,12.34]],
        [[-6.845033320996791,4.276,12.34],[-6.754966679003209,4.224,12.34],[-6.012416697508023,5.354134295108992,12.34],[-6.237583302491977,5.484134295108992,12.34]],
        [[-6.826,4.295033320996791,12.34],[-6.774,4.204966679003209,12.34],[-5.565865704891007,4.812416697508023,12.34],[-5.695865704891008,5.037583302491977,12.34]]
      ]
    },
    { t: 'boxes', slot: 'base', color: 'b9b2a5', at: [[-6.8,0,9.3,8,0.14,7]] },
    { t: 'sign', text: 'MUZIUM TUN SAKARAN', at: [-6.8,12.22], deg: 0, y: 3.5, h: 0.24, w: 6.2, color: 'f1ead8' }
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
