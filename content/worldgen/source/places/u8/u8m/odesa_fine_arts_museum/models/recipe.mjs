// Odesa Fine Arts Museum: The Odesa National Fine Arts Museum in the Potocki palace: terracotta-red walls with cream pilasters and window surrounds, a two-storey central block behind a giant Corinthian portico with a pediment, curved low wings round the forecourt and end pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'odesa_fine_arts_museum',
  title: 'Odesa Fine Arts Museum',
  anchor: [30.72850303,46.49333384],
  heading: 49.399,
  description: 'The Odesa National Fine Arts Museum in the Potocki palace: terracotta-red walls with cream pilasters and window surrounds, a two-storey central block behind a giant Corinthian portico with a pediment, curved low wings round the forecourt and end pavilions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.38,26.01],[-18.27,14.2],[-17.78,3.52],[-17.31,2.02],[-14.93,-1.07],[-13.27,-2.37],[-10.88,-3.57],[-7.74,-4.4],[-4.54,-4.35],[-4.57,-3.04],[27.37,-2.72],[31.07,-1.99],[34.82,1.22],[38.92,-2.31],[39.12,-11.07],[39.9,-23.66],[25.79,-23.31],[25.65,-25.04],[17.34,-25.13],[17.27,-20.31],[4.14,-20.47],[4.25,-24.71],[-17.94,-25.04],[-18.05,-17.02],[-4.47,-16.75],[-4.4,-12.09],[-9.64,-11.98],[-13.65,-11.08],[-17.85,-8.73],[-21.41,-5.83],[-37.62,-6.18],[-37.96,2.74],[-21.46,3.08],[-22.35,14.22],[-39.28,14.06],[-39.54,25.74]]
    },
    { ring: [[63.64,29.18],[63.62,15.62],[44.88,14.44],[43.58,10.9],[37.56,10.34],[37.2,28.45]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a25a4a', trim: 'e0c99a', roof: '7c4c40', base: '8e6a5c', glass: '303a42', door: '4a2c20' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: { style: 'classical', bay: 3.3, w: 1.3, h: 0.58, lights: [2,3], frame: 'ead9b4', surround: 'flat', trim: 'e0c99a' },
      base: { h: 1, out: 0.12 },
      cornice: 'classical',
      pilasters: { bay: 3.3, w: 0.5, d: 0.2, color: 'e0c99a' },
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    },
    {
      of: { rect: [11,-13.5,30,21.4,0] },
      y: 0.02,
      h: 11,
      floors: [5.4,5],
      face: { style: 'classical', bay: 3.6, w: 1.4, h: 0.62, lights: [2,3], frame: 'ead9b4', surround: 'flat', trim: 'e0c99a' },
      base: { h: 1, out: 0.12 },
      courses: true,
      quoins: 'e0c99a',
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 21, over: 0.4 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 6,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.58, frame: 'ead9b4', surround: 'flat', trim: 'e0c99a' },
      base: { h: 1, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 17,
      depth: 5.2,
      h: 10.6,
      n: 6,
      r: 0.55,
      order: 'corinthian',
      ped: 3.4,
      y: 0,
      color: 'e0c99a'
    },
    { t: 'door', mass: 1, edge: 0, w: 2.4, h: 4, hood: 'pediment' },
    { t: 'steps', mass: 1, edge: 0, n: 3, w: 15, h: 0.5, out: 5.8 },
    { t: 'chimneys', at: [[2,-16,14.6,0.8,0.8],[20,-16,14.6,0.8,0.8]], color: 'e0c99a' }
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
