// Isles of Scilly Museum: The former home of the Isles of Scilly Museum on Church Street in Hugh Town, a narrow three-storey block of 1967 with flats over the exhibition floor. The building was closed in 2019 and the collection has moved to the old town hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isles_of_scilly_museum',
  title: 'Isles of Scilly Museum',
  anchor: [-6.3132642,49.9147365],
  heading: 0.286479,
  description: 'The former home of the Isles of Scilly Museum on Church Street in Hugh Town, a narrow three-storey block of 1967 with flats over the exhibition floor. The building was closed in 2019 and the collection has moved to the old town hall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[13.95,4],[13.91,-4.02],[9.9,-4.01],[9.93,-4.79],[-9.48,-4.9],[-9.39,-3.87],[-13.95,-4.02],[-13.91,4.01]] }
  ],
  parts: []
};

const design = {
  front: 7,
  tone: { wall: 'aaa294', wall2: '9c958a', roof: '77777a', trim: 'eeeee9', base: '8e8676', glass: '3a474e', door: 'd8d2c0' },
  mat: { wall: 'stucco', wall2: 'stone_granite', roof: 'membrane', trim: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: [3,2.8,2.8],
      face: {
        style: 'modern',
        bay: 5.35,
        n: 5,
        w: 4.3,
        h: 0.46,
        sillAt: 0.42,
        lights: [4,1],
        surround: 'flat',
        trim: 'eeeee9',
        frame: 'eeeee9',
        edge: 0.6,
        rows: { "0": { h: 0.24, sillAt: 0.7, surround: 'none' }, "1": { h: 0.74, sillAt: 0.08 } }
      },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": 'blank',
        "3": { style: 'modern', bay: 3.2, w: 1.5, h: 0.44, lights: [2,1], surround: 'none', frame: 'eeeee9' },
        "4": 'blank',
        "5": 'blank',
        "6": 'blank'
      },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25, coping: '49637a' }
    }
  ],
  parts: [
    { t: 'relief', edge: 7, x: 0.45, w: 0.7, y: 0, h: 2.95, d: 0.22, slot: 'wall2', color: '9c8d76' },
    { t: 'relief', edge: 7, x: 5.95, w: 0.8, y: 0, h: 2.95, d: 0.22, slot: 'wall2', color: '9c8d76' },
    { t: 'relief', edge: 7, x: 11.25, w: 0.8, y: 0, h: 2.95, d: 0.22, slot: 'wall2', color: '9c8d76' },
    { t: 'relief', edge: 7, x: 16.65, w: 0.8, y: 0, h: 2.95, d: 0.22, slot: 'wall2', color: '9c8d76' },
    { t: 'relief', edge: 7, x: 21.95, w: 0.8, y: 0, h: 2.95, d: 0.22, slot: 'wall2', color: '9c8d76' },
    { t: 'relief', edge: 7, x: 27.45, w: 0.7, y: 0, h: 2.95, d: 0.22, slot: 'wall2', color: '9c8d76' },
    { t: 'relief', edge: 7, x: 0.3, w: 0.3, y: 3, h: 5.4, d: 0.16, color: 'eeeee9' },
    { t: 'relief', edge: 7, x: 5.95, w: 0.3, y: 3, h: 5.4, d: 0.16, color: 'eeeee9' },
    { t: 'relief', edge: 7, x: 11.25, w: 0.3, y: 3, h: 5.4, d: 0.16, color: 'eeeee9' },
    { t: 'relief', edge: 7, x: 16.65, w: 0.3, y: 3, h: 5.4, d: 0.16, color: 'eeeee9' },
    { t: 'relief', edge: 7, x: 21.95, w: 0.3, y: 3, h: 5.4, d: 0.16, color: 'eeeee9' },
    { t: 'relief', edge: 7, x: 27.6, w: 0.3, y: 3, h: 5.4, d: 0.16, color: 'eeeee9' },
    { t: 'relief', edge: 7, x: 3.2, w: 4.5, y: 0.3, h: 1.6, d: 0.06, slot: 'wall', color: 'dccdaa' },
    { t: 'relief', edge: 7, x: 8.57, w: 4.5, y: 0.3, h: 1.6, d: 0.06, slot: 'wall', color: 'dccdaa' },
    { t: 'relief', edge: 7, x: 13.940000000000001, w: 4.5, y: 0.3, h: 1.6, d: 0.06, slot: 'wall', color: 'dccdaa' },
    { t: 'relief', edge: 7, x: 19.31, w: 4.5, y: 0.3, h: 1.6, d: 0.06, slot: 'wall', color: 'dccdaa' },
    { t: 'relief', edge: 7, x: 24.68, w: 4.5, y: 0.3, h: 1.6, d: 0.06, slot: 'wall', color: 'dccdaa' },
    { t: 'balcony', edge: 7, x: 3.2, w: 4.4, depth: 0.95, y: 3.05, color: 'dedcd4', rail: 'eeeee9' },
    { t: 'balcony', edge: 7, x: 8.57, w: 4.4, depth: 0.95, y: 3.05, color: 'dedcd4', rail: 'eeeee9' },
    { t: 'balcony', edge: 7, x: 13.940000000000001, w: 4.4, depth: 0.95, y: 3.05, color: 'dedcd4', rail: 'eeeee9' },
    { t: 'balcony', edge: 7, x: 19.31, w: 4.4, depth: 0.95, y: 3.05, color: 'dedcd4', rail: 'eeeee9' },
    { t: 'balcony', edge: 7, x: 24.68, w: 4.4, depth: 0.95, y: 3.05, color: 'dedcd4', rail: 'eeeee9' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f1f1ec',
      at: [[-10.7,3.1,4.97,2,0.85,0.08],[-5.329999999999999,3.1,4.97,2,0.85,0.08],[5.41,3.1,4.97,2,0.85,0.08]]
    },
    { t: 'bands', ys: [8.3], h: 0.28, out: 0.12, color: '49637a' },
    { t: 'door', edge: 0, x: 4.6, w: 2.6, h: 2.5, surround: 'none', color: 'b4ab95', lights: [1,1] },
    { t: 'relief', edge: 0, x: 0.25, w: 0.14, y: 0.2, h: 8.2, d: 0.14, color: '5c5e5e' },
    { t: 'door', edge: 3, x: 10, w: 1.1, h: 2.2, surround: 'none', color: '6d7478' }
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
