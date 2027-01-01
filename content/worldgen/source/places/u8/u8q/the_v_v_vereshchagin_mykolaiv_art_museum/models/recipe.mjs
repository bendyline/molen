// The V. V. Vereshchagin Mykolaiv Art Museum: Three-storey eclectic house on Velyka Morska Street: lilac-pink walls with cream pilasters, a grooved lilac ground storey with shop windows, a central porch with balcony and an arched window above it, and slightly projecting end bays.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_v_v_vereshchagin_mykolaiv_art_museum',
  title: 'The V. V. Vereshchagin Mykolaiv Art Museum',
  anchor: [31.98593855,46.97321538],
  heading: -64.983,
  description: 'Three-storey eclectic house on Velyka Morska Street: lilac-pink walls with cream pilasters, a grooved lilac ground storey with shop windows, a central porch with balcony and an arched window above it, and slightly projecting end bays.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.99,-4.33],[-14.99,-4.29],[-15.02,-3.39],[-19.3,-3.41],[-19.38,-0.68],[-24.11,-0.71],[-24.31,13.32],[-14.38,13.41],[-14.4,10.95],[7.38,10.89],[7.4,13.35],[24.09,13.45],[24.05,8.07],[23.59,8.05],[23.64,-7.26],[24.09,-7.25],[24.17,-13.35],[7.68,-13.53],[7.64,-8.79],[5.36,-8.85],[5.4,-6.85],[4.57,-6.68],[4.59,-7.14],[-13.01,-7.25]]
    }
  ],
  parts: []
};

const design = {
  front: 13,
  ground: false,
  tone: { wall: 'bda9b2', wall2: 'a39fb0', trim: 'e3dbce', roof: '7d7f82', base: '8a8590', glass: '36414a', door: 'b98a4a' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { bay: 2.9, w: 1.25, h: 0.55, surround: 'none', head: 'flat' },
      faces: { "11": 'blank', "13": 'blank', "15": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 5,
      h: 9.6,
      floors: [5,4.6],
      face: { bay: 2.9, w: 1.25, h: 0.62, surround: 'flat', head: 'flat' },
      faces: { "11": 'blank', "13": 'blank', "15": 'blank' },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 13,
      x: 1.75,
      y: 0.9,
      w: 1.9,
      h: 3,
      lights: [3,3],
      surround: 'flat',
      frame: '6b3a30',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 13,
      x: 4.050000000000001,
      y: 0.9,
      w: 1.9,
      h: 3,
      lights: [3,3],
      surround: 'flat',
      frame: '6b3a30',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 13,
      x: 11.25,
      y: 0.9,
      w: 1.9,
      h: 3,
      lights: [3,3],
      surround: 'flat',
      frame: '6b3a30',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 13,
      x: 13.55,
      y: 0.9,
      w: 1.9,
      h: 3,
      lights: [3,3],
      surround: 'flat',
      frame: '6b3a30',
      head: 'flat'
    },
    { t: 'door', mass: 0, edge: 13, x: 7.65, w: 1.9, h: 3.4, color: '5a2f2a' },
    { t: 'window', mass: 0, edge: 13, x: 5.9, y: 0.9, w: 0.8, h: 2.9, surround: 'none', head: 'flat' },
    { t: 'window', mass: 0, edge: 13, x: 9.4, y: 0.9, w: 0.8, h: 2.9, surround: 'none', head: 'flat' },
    { t: 'door', mass: 0, edge: 11, x: 2.6, w: 1.8, h: 3.6, surround: 'flat', lights: [2,2] },
    { t: 'door', mass: 0, edge: 15, x: 3, w: 1.6, h: 3.5, color: '3b2622' },
    { t: 'sign', mass: 0, edge: 11, x: 2.6, y: 4, h: 0.34, text: '1914', board: '7d2f35', color: 'f0e6d0' },
    {
      t: 'window',
      mass: 1,
      edge: 13,
      x: 1.3500000000000005,
      y: 0.9,
      w: 1.2,
      h: 2.9,
      lights: [2,3],
      surround: 'flat',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 1,
      edge: 13,
      x: 1.3500000000000005,
      y: 5.7,
      w: 1.2,
      h: 2.6,
      lights: [2,3],
      surround: 'flat',
      head: 'flat'
    },
    { t: 'window', mass: 1, edge: 13, x: 3.45, y: 0.9, w: 1.2, h: 2.9, lights: [2,3], surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 13, x: 3.45, y: 5.7, w: 1.2, h: 2.6, lights: [2,3], surround: 'flat', head: 'flat' },
    {
      t: 'window',
      mass: 1,
      edge: 13,
      x: 11.850000000000001,
      y: 0.9,
      w: 1.2,
      h: 2.9,
      lights: [2,3],
      surround: 'flat',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 1,
      edge: 13,
      x: 11.850000000000001,
      y: 5.7,
      w: 1.2,
      h: 2.6,
      lights: [2,3],
      surround: 'flat',
      head: 'flat'
    },
    { t: 'window', mass: 1, edge: 13, x: 13.95, y: 0.9, w: 1.2, h: 2.9, lights: [2,3], surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 13, x: 13.95, y: 5.7, w: 1.2, h: 2.6, lights: [2,3], surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 13, x: 5.800000000000001, y: 0.9, w: 0.95, h: 2.9, surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 13, x: 5.800000000000001, y: 5.7, w: 0.95, h: 2.6, surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 13, x: 9.5, y: 0.9, w: 0.95, h: 2.9, surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 13, x: 9.5, y: 5.7, w: 0.95, h: 2.6, surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 13, x: 7.65, y: 0.9, w: 1.5, h: 3.5, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'window', mass: 1, edge: 13, x: 7.65, y: 5.7, w: 1.1, h: 2.6, surround: 'flat', head: 'flat' },
    { t: 'window', mass: 1, edge: 11, x: 2.65, y: 0.7, w: 1.6, h: 3.5, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'window', mass: 1, edge: 11, x: 2.65, y: 5.6, w: 1.5, h: 2.8, surround: 'flat', lights: [2,3], head: 'flat' },
    { t: 'balcony', mass: 1, edge: 11, x: 2.65, y: 4.9, w: 2.8, depth: 0.7 },
    { t: 'window', mass: 1, edge: 15, x: 3, y: 0.7, w: 1.6, h: 3.5, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'window', mass: 1, edge: 15, x: 3, y: 5.6, w: 1.5, h: 2.8, surround: 'flat', lights: [2,3], head: 'flat' },
    { t: 'balcony', mass: 1, edge: 15, x: 3, y: 4.9, w: 2.8, depth: 0.7 },
    {
      t: 'relief',
      mass: 1,
      edge: 13,
      x: 0.20000000000000018,
      y: 0.3,
      w: 0.34,
      h: 8.6,
      d: 0.2,
      color: 'e3dbce',
      slot: 'trim'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 13,
      x: 2.4000000000000004,
      y: 0.3,
      w: 0.34,
      h: 8.6,
      d: 0.2,
      color: 'e3dbce',
      slot: 'trim'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 13,
      x: 4.6000000000000005,
      y: 0.3,
      w: 0.8,
      h: 8.6,
      d: 0.2,
      color: 'b39aa6',
      slot: 'trim'
    },
    { t: 'relief', mass: 1, edge: 13, x: 6.65, y: 0.3, w: 0.34, h: 8.6, d: 0.2, color: 'e3dbce', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 13, x: 8.65, y: 0.3, w: 0.34, h: 8.6, d: 0.2, color: 'e3dbce', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 13, x: 10.7, y: 0.3, w: 0.8, h: 8.6, d: 0.2, color: 'b39aa6', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 13, x: 12.9, y: 0.3, w: 0.34, h: 8.6, d: 0.2, color: 'e3dbce', slot: 'trim' },
    {
      t: 'relief',
      mass: 1,
      edge: 13,
      x: 15.100000000000001,
      y: 0.3,
      w: 0.34,
      h: 8.6,
      d: 0.2,
      color: 'e3dbce',
      slot: 'trim'
    },
    { t: 'relief', mass: 1, edge: 11, x: 0.35, y: 0.3, w: 0.6, h: 8.6, d: 0.18, color: 'e3dbce', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 11, x: 4.95, y: 0.3, w: 0.6, h: 8.6, d: 0.18, color: 'e3dbce', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 15, x: 0.4, y: 0.3, w: 0.6, h: 8.6, d: 0.18, color: 'e3dbce', slot: 'trim' },
    { t: 'relief', mass: 1, edge: 15, x: 5.6, y: 0.3, w: 0.6, h: 8.6, d: 0.18, color: 'e3dbce', slot: 'trim' },
    { t: 'portico', mass: 1, edge: 13, x: 7.65, w: 5.4, depth: 1.5, h: 4.6, n: 4, r: 0.2, order: 'doric', ped: 0 },
    { t: 'balcony', mass: 1, edge: 13, x: 7.65, y: 0.05, w: 5.8, depth: 1.6 }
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
