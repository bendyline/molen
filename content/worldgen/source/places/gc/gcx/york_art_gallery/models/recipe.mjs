// York Art Gallery: York Art Gallery on Exhibition Square: an Italian Renaissance front of buff stone with a loggia of five round arches, a row of panelled upper bays, a central pediment and raised end blocks, and a statue before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'york_art_gallery',
  title: 'York Art Gallery',
  anchor: [-1.08635032,53.96302023],
  heading: 39.472,
  description: 'York Art Gallery on Exhibition Square: an Italian Renaissance front of buff stone with a loggia of five round arches, a row of panelled upper bays, a central pediment and raised end blocks, and a statue before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[23.59,16.83],[23.52,9.84],[28.16,9.67],[27.98,-6.58],[23.23,-6.54],[23.06,-15.04],[-14.16,-14.65],[-14.15,-17.39],[-22.52,-17.33],[-22.3,-7.95],[-27.9,-8.11],[-27.69,14.24],[-22.02,13.67],[-22.14,17.4]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c2a474', trim: 'd3b989', roof: '6f6a62', base: '8f7a58', glass: '2b3036', door: '2f4442' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: [5,4.6],
      face: { style: 'modern', bay: 6, w: 1.2, h: 0.4 },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6, coping: 'd3b989' }
    },
    {
      of: { rect: [23.225,1.6,10.45,16.6,0] },
      h: 12,
      floors: [5.6,5],
      face: 'blank',
      faces: { "1": 'blank' },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 0.3, coping: 'd3b989' },
      y: 0.02
    },
    {
      of: { rect: [20.4,13.4,6.800000000000001,7.199999999999999,0] },
      h: 12.6,
      floors: [5.6,5],
      face: { style: 'arched', bay: 6, w: 2.2, h: 0.66, surround: 'arch' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, coping: 'd3b989' },
      y: 0.02
    },
    {
      of: { rect: [20.05,-10.899999999999999,6.899999999999999,8.6,0] },
      h: 12.6,
      floors: [5.6,5],
      face: { style: 'arched', bay: 7, w: 2.2, h: 0.66, surround: 'arch' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, coping: 'd3b989' },
      y: 0.02
    },
    {
      of: { rect: [2,1,24,18,0] },
      y: 9.6,
      h: 2.2,
      floors: 1,
      face: 'blank',
      color: '6d665c',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [-19.5,3,15,18,0] },
      y: 9.6,
      h: 3.4,
      floors: 1,
      face: 'blank',
      color: '8fb4c6',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 0.8,
      thick: 0.5,
      h: 5.5,
      bay: 3.16,
      w: 2.5,
      open: 4.8,
      head: 'round',
      color: 'd3b989',
      roof: 0
    },
    { t: 'boxes', color: 'd3b989', at: [[28.9,5.5,1.6,0.95,0.35,16.6,0]] },
    { t: 'relief', mass: 1, edge: 1, x: 1.98, y: 0.1, w: 2.2, h: 3.4, d: 0.05, color: '2b2a28' },
    { t: 'relief', mass: 1, edge: 1, x: 5.140000000000001, y: 0.1, w: 2.2, h: 3.4, d: 0.05, color: '2b2a28' },
    { t: 'relief', mass: 1, edge: 1, x: 8.3, y: 0.1, w: 2.2, h: 3.4, d: 0.05, color: '2b2a28' },
    { t: 'relief', mass: 1, edge: 1, x: 11.46, y: 0.1, w: 2.2, h: 3.4, d: 0.05, color: '2b2a28' },
    { t: 'relief', mass: 1, edge: 1, x: 14.620000000000001, y: 0.1, w: 2.2, h: 3.4, d: 0.05, color: '2b2a28' },
    { t: 'relief', mass: 1, edge: 1, x: 1.98, y: 6.2, w: 2.3, h: 2.1, d: 0.08, color: 'd9d2c0' },
    { t: 'relief', mass: 1, edge: 1, x: 5.140000000000001, y: 6.2, w: 2.3, h: 2.1, d: 0.08, color: 'd9d2c0' },
    { t: 'relief', mass: 1, edge: 1, x: 8.3, y: 6.2, w: 2.3, h: 2.1, d: 0.08, color: 'd9d2c0' },
    { t: 'relief', mass: 1, edge: 1, x: 11.46, y: 6.2, w: 2.3, h: 2.1, d: 0.08, color: 'd9d2c0' },
    { t: 'relief', mass: 1, edge: 1, x: 14.620000000000001, y: 6.2, w: 2.3, h: 2.1, d: 0.08, color: 'd9d2c0' },
    { t: 'relief', mass: 1, edge: 1, x: 1.98, y: 8.35, w: 2.5, h: 0.22, d: 0.2 },
    { t: 'relief', mass: 1, edge: 1, x: 5.140000000000001, y: 8.35, w: 2.5, h: 0.22, d: 0.2 },
    { t: 'relief', mass: 1, edge: 1, x: 8.3, y: 8.35, w: 2.5, h: 0.22, d: 0.2 },
    { t: 'relief', mass: 1, edge: 1, x: 11.46, y: 8.35, w: 2.5, h: 0.22, d: 0.2 },
    { t: 'relief', mass: 1, edge: 1, x: 14.620000000000001, y: 8.35, w: 2.5, h: 0.22, d: 0.2 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8f7a58',
      faces: [
        [[28.53,8.65,9.07],[28.53,9.090085947219853,8.98246146238798],[28.53,9.46317279836453,8.73317279836453],[28.53,9.71246146238798,8.360085947219853],[28.53,9.8,7.92],[28.53,9.71246146238798,7.479914052780146],[28.53,9.46317279836453,7.10682720163547],[28.53,9.090085947219853,6.857538537612021],[28.53,8.65,6.77]],
        [[28.53,8.65,5.91],[28.53,9.090085947219853,5.822461462387979],[28.53,9.46317279836453,5.57317279836453],[28.53,9.71246146238798,5.200085947219853],[28.53,9.8,4.76],[28.53,9.71246146238798,4.319914052780146],[28.53,9.46317279836453,3.9468272016354704],[28.53,9.090085947219853,3.6975385376120204],[28.53,8.65,3.61]],
        [[28.53,8.65,2.7499999999999996],[28.53,9.090085947219853,2.662461462387979],[28.53,9.46317279836453,2.4131727983645295],[28.53,9.71246146238798,2.040085947219853],[28.53,9.8,1.5999999999999996],[28.53,9.71246146238798,1.1599140527801466],[28.53,9.46317279836453,0.7868272016354702],[28.53,9.090085947219853,0.5375385376120201],[28.53,8.65,0.44999999999999973]],
        [[28.53,8.65,-0.4100000000000006],[28.53,9.090085947219853,-0.49753853761202094],[28.53,9.46317279836453,-0.7468272016354709],[28.53,9.71246146238798,-1.1199140527801472],[28.53,9.8,-1.5600000000000005],[28.53,9.71246146238798,-2.0000859472198536],[28.53,9.46317279836453,-2.37317279836453],[28.53,9.090085947219853,-2.62246146238798],[28.53,8.65,-2.7100000000000004]],
        [[28.53,8.65,-3.5700000000000007],[28.53,9.090085947219853,-3.6575385376120213],[28.53,9.46317279836453,-3.906827201635471],[28.53,9.71246146238798,-4.279914052780147],[28.53,9.8,-4.720000000000001],[28.53,9.71246146238798,-5.160085947219854],[28.53,9.46317279836453,-5.5331727983645305],[28.53,9.090085947219853,-5.78246146238798],[28.53,8.65,-5.870000000000001]]
      ]
    },
    { t: 'relief', mass: 1, edge: 1, x: 0.25, y: 5.9, w: 0.42, h: 5.2, d: 0.22 },
    { t: 'relief', mass: 1, edge: 1, x: 3.41, y: 5.9, w: 0.42, h: 5.2, d: 0.22 },
    { t: 'relief', mass: 1, edge: 1, x: 6.57, y: 5.9, w: 0.42, h: 5.2, d: 0.22 },
    { t: 'relief', mass: 1, edge: 1, x: 9.73, y: 5.9, w: 0.42, h: 5.2, d: 0.22 },
    { t: 'relief', mass: 1, edge: 1, x: 12.89, y: 5.9, w: 0.42, h: 5.2, d: 0.22 },
    { t: 'relief', mass: 1, edge: 1, x: 16.05, y: 5.9, w: 0.42, h: 5.2, d: 0.22 },
    { t: 'front', mass: 1, edge: 1, shape: 'triangle', w: 10, h: 2.9, thick: 0.6, out: 0.15 },
    { t: 'boxes', color: 'd3b989', at: [[20.4,12.55,13.4,4.6,2.15,4.6,0]] },
    { t: 'boxes', color: 'd3b989', at: [[20,12.55,-10.9,4.6,2.15,4.6,0]] },
    { t: 'boxes', color: 'a8936c', at: [[37,0,1.6,2.8,3.6,2.8,0],[37,0,1.6,4,1,4,0]] },
    { t: 'statue', at: [37,1.6], y: 3.6, h: 2.8, pedestal: [0.8,0.2], color: 'd8d4ca' }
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
