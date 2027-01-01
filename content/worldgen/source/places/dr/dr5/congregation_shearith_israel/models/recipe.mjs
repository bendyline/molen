// Congregation Shearith Israel: Congregation Shearith Israel on Central Park West: a pale stone synagogue with three arched doors in the base, four giant Corinthian columns framing three tall arched windows, a paneled attic storey and a pediment on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'congregation_shearith_israel',
  title: 'Congregation Shearith Israel',
  anchor: [-73.9773593,40.7748461],
  heading: 299,
  description: 'Congregation Shearith Israel on Central Park West: a pale stone synagogue with three arched doors in the base, four giant Corinthian columns framing three tall arched windows, a paneled attic storey and a pediment on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c2bdb0', trim: 'd5d0c3', roof: '6e7176', base: 'a8a296', glass: '2f3942', door: '2c3a30' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [3.65,-1.4,24.3,33,0] },
      h: 19,
      floors: [6,13],
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.66, lights: [3,5], surround: 'arch' },
      faces: { "0": 'blank' },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [3.65,-1.4,23.6,32.4,0] },
      y: 19,
      h: 3.8,
      floors: 1,
      face: { style: 'modern', bay: 4.6, w: 2.2, h: 0.4 },
      faces: { "0": 'blank' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [3.65,14.4,16.4,1.6,0] },
      y: 22.8,
      h: 0.5,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', rise: 3, dir: 90, over: 0.4, gables: [0,2] }
    },
    {
      of: { rect: [-12,-0.4,7.2,28.4,0] },
      h: 14.4,
      floors: 4,
      face: { style: 'classical', bay: 2.6, w: 1.1, h: 0.55, lights: [2,2], surround: 'lintel' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1, lowerRise: 2.4, deck: true, color: '6e8578' }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 0,
      edge: 0,
      x: 7.550000000000001,
      w: 2.5,
      h: 4.6,
      head: 'round',
      surround: 'arch',
      color: '24302a'
    },
    { t: 'door', mass: 0, edge: 0, x: 12.15, w: 2.5, h: 4.6, head: 'round', surround: 'arch', color: '24302a' },
    { t: 'door', mass: 0, edge: 0, x: 16.75, w: 2.5, h: 4.6, head: 'round', surround: 'arch', color: '24302a' },
    { t: 'window', mass: 0, edge: 0, x: 7.550000000000001, y: 7.6, w: 2.3, h: 8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 12.15, y: 7.6, w: 2.3, h: 8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 16.75, y: 7.6, w: 2.3, h: 8, head: 'round' },
    { t: 'column', at: [-3.2500000000000004,15.75], y: 6.4, h: 11.4, r: 0.6, color: 'd5d0c3', order: 'corinthian' },
    { t: 'column', at: [1.35,15.75], y: 6.4, h: 11.4, r: 0.6, color: 'd5d0c3', order: 'corinthian' },
    { t: 'column', at: [5.949999999999999,15.75], y: 6.4, h: 11.4, r: 0.6, color: 'd5d0c3', order: 'corinthian' },
    { t: 'column', at: [10.55,15.75], y: 6.4, h: 11.4, r: 0.6, color: 'd5d0c3', order: 'corinthian' },
    { t: 'box', at: [3.65,5.7,15.7], size: [16.4,0.7,1.4], color: 'd5d0c3', deg: 0 },
    { t: 'box', at: [3.65,17.8,15.55], size: [16.2,1,1.3], color: 'd5d0c3', deg: 0 },
    { t: 'relief', mass: 1, edge: 0, x: 7.200000000000001, w: 3, y: 0.9, h: 2, d: 0.14, color: 'aba598' },
    { t: 'relief', mass: 1, edge: 0, x: 11.8, w: 3, y: 0.9, h: 2, d: 0.14, color: 'aba598' },
    { t: 'relief', mass: 1, edge: 0, x: 16.4, w: 3, y: 0.9, h: 2, d: 0.14, color: 'aba598' },
    { t: 'window', mass: 0, edge: 0, x: 1.8499999999999996, y: 2, w: 1.1, h: 2.4 },
    { t: 'window', mass: 0, edge: 0, x: 1.8499999999999996, y: 10.5, w: 1.2, h: 3.2 },
    { t: 'window', mass: 0, edge: 0, x: 22.450000000000003, y: 2, w: 1.1, h: 2.4 },
    { t: 'window', mass: 0, edge: 0, x: 22.450000000000003, y: 10.5, w: 1.2, h: 3.2 },
    { t: 'steps', mass: 0, edge: 0, x: 12.15, w: 14, h: 0.6, out: 1.6, n: 4 }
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
