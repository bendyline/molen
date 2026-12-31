// University of California Museum of Paleontology: The Valley Life Sciences Building at Berkeley, home of the Museum of Paleontology: a very long pale stone block with a central giant order of piers framing tall dark window bays, an inscribed frieze, a dentil cornice and an attic storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'university_of_california_museum_of_paleontology',
  title: 'University of California Museum of Paleontology',
  anchor: [-122.26211531,37.87147947],
  heading: -16.699,
  description: 'The Valley Life Sciences Building at Berkeley, home of the Museum of Paleontology: a very long pale stone block with a central giant order of piers framing tall dark window bays, an inscribed frieze, a dentil cornice and an attic storey.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-73.75,-21.27],[-73.72,21.31],[-55.53,21.35],[-55.5,36.87],[-3.31,36.77],[51.66,37.27],[51.64,21.75],[70.19,21.42],[70.4,13.36],[72.57,8.6],[72.59,4.42],[74.08,4.37],[74.1,-4.73],[72.62,-4.68],[72.75,-7.59],[70.18,-13.78],[70.04,-20.71],[51.75,-21.27],[51.63,-37.3],[-55.57,-36.74],[-55.49,-21.45]],
      holes: [
        [[5.25,-10.61],[5.05,4.82],[17.73,5.18],[17.39,16.16],[30.08,16.52],[31.12,-23.03],[19.18,-23.42],[18.9,-10.21]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'd4d0c4', trim: 'e0dcd0', roof: '8b877e', base: 'b7b3a8', glass: '33424c', door: '2c2f33' },
  mat: { wall: 'concrete_plain', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 21,
      floors: [4.6,11.6,4.8],
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 2,
        h: 0.6,
        lights: [3,3],
        rows: {
          "1": { style: 'georgian', bay: 4.6, w: 2.1, h: 0.84, sillAt: 0.06, lights: [3,9], surround: 'flat', frame: '3a3d40' }
        }
      },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-1.8,36,50,3.4,0] },
      y: 0.02,
      h: 21.4,
      floors: [4.6,12,4.8],
      face: 'blank',
      base: { h: 1.2, out: 0.15 },
      cornice: 'classical',
      corniceScale: 1.8,
      dentils: true,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-1.8,14,30,22,0] },
      y: 21,
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, x: 3.4, y: 5.4, w: 3, h: 10.2, head: 'flat', frame: '3a3d40', lights: [3,8] },
    { t: 'window', mass: 1, edge: 0, x: 3.4, y: 1.5, w: 2.2, h: 2.4, head: 'flat', frame: '3a3d40', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 8.8, y: 5.4, w: 3, h: 10.2, head: 'flat', frame: '3a3d40', lights: [3,8] },
    { t: 'window', mass: 1, edge: 0, x: 8.8, y: 1.5, w: 2.2, h: 2.4, head: 'flat', frame: '3a3d40', lights: [2,2] },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 14.200000000000001,
      y: 5.4,
      w: 3,
      h: 10.2,
      head: 'flat',
      frame: '3a3d40',
      lights: [3,8]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 14.200000000000001,
      y: 1.5,
      w: 2.2,
      h: 2.4,
      head: 'flat',
      frame: '3a3d40',
      lights: [2,2]
    },
    { t: 'window', mass: 1, edge: 0, x: 19.6, y: 5.4, w: 3, h: 10.2, head: 'flat', frame: '3a3d40', lights: [3,8] },
    { t: 'window', mass: 1, edge: 0, x: 19.6, y: 1.5, w: 2.2, h: 2.4, head: 'flat', frame: '3a3d40', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 25, y: 5.4, w: 3, h: 10.2, head: 'flat', frame: '3a3d40', lights: [3,8] },
    { t: 'window', mass: 1, edge: 0, x: 25, y: 1.5, w: 2.2, h: 2.4, head: 'flat', frame: '3a3d40', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 30.4, y: 5.4, w: 3, h: 10.2, head: 'flat', frame: '3a3d40', lights: [3,8] },
    { t: 'window', mass: 1, edge: 0, x: 30.4, y: 1.5, w: 2.2, h: 2.4, head: 'flat', frame: '3a3d40', lights: [2,2] },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 35.800000000000004,
      y: 5.4,
      w: 3,
      h: 10.2,
      head: 'flat',
      frame: '3a3d40',
      lights: [3,8]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 35.800000000000004,
      y: 1.5,
      w: 2.2,
      h: 2.4,
      head: 'flat',
      frame: '3a3d40',
      lights: [2,2]
    },
    { t: 'window', mass: 1, edge: 0, x: 41.2, y: 5.4, w: 3, h: 10.2, head: 'flat', frame: '3a3d40', lights: [3,8] },
    { t: 'window', mass: 1, edge: 0, x: 41.2, y: 1.5, w: 2.2, h: 2.4, head: 'flat', frame: '3a3d40', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 46.6, y: 5.4, w: 3, h: 10.2, head: 'flat', frame: '3a3d40', lights: [3,8] },
    { t: 'window', mass: 1, edge: 0, x: 46.6, y: 1.5, w: 2.2, h: 2.4, head: 'flat', frame: '3a3d40', lights: [2,2] },
    { t: 'relief', mass: 1, edge: 0, x: 0.7, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 6.1000000000000005, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 11.5, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 16.900000000000002, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 22.3, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 27.7, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 33.10000000000001, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 38.50000000000001, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 43.900000000000006, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'relief', mass: 1, edge: 0, x: 49.300000000000004, w: 1.3, y: 4.9, h: 11.4, d: 0.5, color: 'dcd8cc' },
    { t: 'window', mass: 1, edge: 0, x: 2.6, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 7.1, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 11.6, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 16.1, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 20.6, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 25.1, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 29.6, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 34.1, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 38.6, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 43.1, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'window', mass: 1, edge: 0, x: 47.6, y: 18.4, w: 1.4, h: 1.6, head: 'flat', lights: [2,2] },
    { t: 'box', at: [-19.8,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-18.55,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-17.3,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-16.05,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-13.55,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-12.3,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-11.05,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-9.8,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-8.55,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-6.050000000000001,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-4.800000000000001,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-3.5500000000000007,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-2.3000000000000007,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [-1.0500000000000007,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [1.4499999999999993,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [2.6999999999999993,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [3.9499999999999993,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [5.199999999999999,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [6.449999999999999,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [8.95,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [10.2,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [11.45,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [12.7,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [13.95,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'box', at: [16.45,16.85,37.8], size: [0.7,0.8,0.1], color: '8f8b80' },
    { t: 'door', mass: 1, edge: 0, w: 3, h: 3.8, lights: [3,2] },
    { t: 'canopy', mass: 1, edge: 0, w: 9, depth: 2.2, y: 4.1, color: '26282b' },
    { t: 'steps', mass: 1, edge: 0, w: 14, n: 7, h: 1.2, out: 0.45 }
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
