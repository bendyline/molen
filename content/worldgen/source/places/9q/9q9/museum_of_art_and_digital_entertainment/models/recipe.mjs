// Museum of Art and Digital Entertainment: The museum has a unit in Swan's Market in Old Oakland, a long market hall of 1917 with walls of white glazed brick, tall shop windows between piers and small colored tiles under the parapet. The entrance is on Washington Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_art_and_digital_entertainment',
  title: 'Museum of Art and Digital Entertainment',
  anchor: [-122.2748762,37.8020595],
  heading: -0.460896,
  description: 'The museum has a unit in Swan\'s Market in Old Oakland, a long market hall of 1917 with walls of white glazed brick, tall shop windows between piers and small colored tiles under the parapet. The entrance is on Washington Street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-46.49,-15.64],[-46.47,15.69],[-12.7,15.79],[-12.68,4.71],[-32.62,4.87],[-32.6,-0.4],[27.74,-0.34],[27.73,4.41],[-2.87,4.32],[-2.79,15.61],[46.49,15.64],[46.47,-15.69]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  tone: { wall: 'ebe7dc', trim: 'd9d3c2', roof: '9b978d', base: '6f6a60', glass: '36454c', door: '35506a', wall2: 'b9836a' },
  mat: { wall: 'brick_glazed', wall2: 'stucco', trim: 'tile_ceramic', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 8.8,
      floors: [5.4,3.4],
      face: {
        style: 'modern',
        bay: 5.2,
        w: 3.9,
        h: 0.56,
        lights: [4,2],
        surround: 'flat',
        rows: { "0": { style: 'shop', w: 4.1, h: 0.74, lights: [4,2] } }
      },
      base: { h: 0.5, out: 0.1 },
      pilasters: { bay: 5.2, w: 0.8, d: 0.18, caps: true },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-23,-8.25,34,7.5,0] },
      y: 8.8,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.2, w: 2.2, h: 0.6 },
      roof: { type: 'shed', down: 90, pitch: 9, over: 0.4 }
    },
    {
      of: { rect: [18,-8.25,36,7.5,0] },
      y: 8.8,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.2, w: 2.2, h: 0.6 },
      roof: { type: 'shed', down: 90, pitch: 9, over: 0.4 }
    },
    {
      of: { rect: [25,9.7,30,5.4,0] },
      y: 8.8,
      h: 1.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.6 },
      roof: { type: 'gable', pitch: 20, over: 0.2 }
    }
  ],
  parts: [
    { t: 'relief', edge: 11, x: 5.166666666666667, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 11, x: 10.333333333333334, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'b5523c' },
    { t: 'relief', edge: 11, x: 15.5, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'd2a046' },
    { t: 'relief', edge: 11, x: 20.666666666666668, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '4f7f4c' },
    { t: 'relief', edge: 11, x: 25.833333333333332, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 11, x: 31, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'b5523c' },
    { t: 'relief', edge: 11, x: 36.166666666666664, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'd2a046' },
    { t: 'relief', edge: 11, x: 41.333333333333336, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '4f7f4c' },
    { t: 'relief', edge: 11, x: 46.5, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 11, x: 51.666666666666664, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'b5523c' },
    { t: 'relief', edge: 11, x: 56.833333333333336, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'd2a046' },
    { t: 'relief', edge: 11, x: 62, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '4f7f4c' },
    { t: 'relief', edge: 11, x: 67.16666666666667, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 11, x: 72.33333333333333, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'b5523c' },
    { t: 'relief', edge: 11, x: 77.5, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'd2a046' },
    { t: 'relief', edge: 11, x: 82.66666666666667, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '4f7f4c' },
    { t: 'relief', edge: 11, x: 87.83333333333333, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 10, x: 5.216666666666667, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 10, x: 10.433333333333334, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'b5523c' },
    { t: 'relief', edge: 10, x: 15.65, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'd2a046' },
    { t: 'relief', edge: 10, x: 20.866666666666667, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '4f7f4c' },
    { t: 'relief', edge: 10, x: 26.083333333333332, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 9, x: 5.477777777777778, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 9, x: 10.955555555555556, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'b5523c' },
    { t: 'relief', edge: 9, x: 16.43333333333333, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'd2a046' },
    { t: 'relief', edge: 9, x: 21.91111111111111, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '4f7f4c' },
    { t: 'relief', edge: 9, x: 27.38888888888889, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '3f7f93' },
    { t: 'relief', edge: 9, x: 32.86666666666666, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'b5523c' },
    { t: 'relief', edge: 9, x: 38.34444444444444, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: 'd2a046' },
    { t: 'relief', edge: 9, x: 43.82222222222222, w: 0.72, y: 7.05, h: 0.72, d: 0.3, color: '4f7f4c' },
    { t: 'canopy', edge: 10, x: 25.6, w: 6, depth: 1.7, y: 4.3, thick: 0.5, color: '2f5a80' },
    { t: 'door', edge: 10, x: 25.6, w: 2.2, h: 3.2, lights: [2,3] },
    { t: 'canopy', edge: 9, x: 6, w: 7, depth: 1.8, y: 4.4, thick: 0.4, color: '8a3a30' }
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
