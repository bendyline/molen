// El Pueblo de Los Ángeles Historical Monument: Pico House, the 1870 hotel at El Pueblo: three storeys of pale stucco with round headed windows on every floor, a bracketed blue grey cornice and a curved name gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'el_pueblo_de_los_angeles_historical_monument',
  title: 'El Pueblo de Los Ángeles Historical Monument',
  anchor: [-118.23941,34.05613],
  heading: -148,
  description: 'Pico House, the 1870 hotel at El Pueblo: three storeys of pale stucco with round headed windows on every floor, a bracketed blue grey cornice and a curved name gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.39,-16.9],[-13.98,20.18],[12.2,19.58],[15.82,-17.1]],
      holes: [[[-6.48,5.58],[-0.37,5.55],[1.5,-13.41],[-6.6,-13.3]]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd6dad9', trim: 'e4e4de', roof: '77756f', base: '8a8f94', glass: '33343a', door: '642a2e' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 14.6,
      floors: [5.2,4.7,4.7],
      face: {
        style: 'arched',
        bay: 2.65,
        w: 1.25,
        h: 0.66,
        sillAt: 0.18,
        head: 'round',
        surround: 'arch',
        trim: 'e6e6e0',
        frame: '642a2e',
        glass: '33343a',
        lights: [2,3],
        edge: 0.5,
        rows: {
          "0": {
            style: 'arched',
            bay: 2.65,
            w: 1.75,
            h: 0.84,
            sillAt: 0.03,
            head: 'round',
            surround: 'arch',
            trim: 'e6e6e0',
            frame: '642a2e',
            glass: '33343a',
            lights: [2,4],
            edge: 0.5
          }
        }
      },
      courtFace: { style: 'arched', bay: 3, w: 1.1 },
      base: { h: 0.4, out: 0.08 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: '8d98a2',
      corniceScale: 1.35,
      dentils: true,
      pilasters: { bay: 2.65, w: 0.4, d: 0.12, color: 'dfe0dc' },
      roof: { type: 'flat', parapet: 0.8, coping: '8d98a2' }
    }
  ],
  parts: [
    { t: 'bands', ys: [5.05], h: 0.4, d: 0.22, edges: [1], color: '8d98a2', near: 1 },
    { t: 'bands', ys: [9.75], h: 0.3, d: 0.18, edges: [1], color: '8d98a2', near: 1 },
    { t: 'bands', ys: [5.05], h: 0.4, d: 0.22, edges: [2], color: '8d98a2', near: 1 },
    { t: 'bands', ys: [9.75], h: 0.3, d: 0.18, edges: [2], color: '8d98a2', near: 1 },
    {
      t: 'front',
      edge: 1,
      w: 5.2,
      shape: [[0,1],[0.3,0.95],[0.5,0.75],[0.62,0.5],[0.72,0.36],[1,0.34],[1,0]],
      h: 2.1,
      thick: 0.4,
      out: 0.1,
      color: 'dfe0dc'
    },
    { t: 'relief', edge: 1, y: 15.35, w: 2.6, h: 0.42, d: 0.55, color: '8a7a4a' },
    { t: 'relief', edge: 1, y: 15.95, w: 1.9, h: 0.38, d: 0.55, color: '8a7a4a' },
    { t: 'chimneys', at: [[-13,19,16.6,0.8,0.8],[11.2,18.6,16.6,0.8,0.8]], color: 'dfe0dc', pots: false }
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
