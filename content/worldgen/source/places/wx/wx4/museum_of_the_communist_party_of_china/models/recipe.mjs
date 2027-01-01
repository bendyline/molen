// Museum of the Communist Party of China: The Museum of the Communist Party of China in Beijing: a huge pale stone hall with giant square columns and dark glass between solid corners, a deep attic and cornice, red flag emblems over the colonnades and a row of red flags round the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_communist_party_of_china',
  title: 'Museum of the Communist Party of China',
  anchor: [116.39307556,40.00239527],
  heading: 88.002,
  description: 'The Museum of the Communist Party of China in Beijing: a huge pale stone hall with giant square columns and dark glass between solid corners, a deep attic and cornice, red flag emblems over the colonnades and a row of red flags round the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-66.34,41.11],[-66.47,38.14],[64.43,38.13],[64.56,41.11],[101.63,41.26],[101.76,-41.13],[65.83,-41.24],[65.95,-38.03],[-68.16,-38.13],[-68.3,-40.89],[-101.25,-40.88],[-101.36,41.04]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd6ccbb', trim: 'e2dacb', roof: 'a8a296', base: 'a99a8a', glass: '303a40', door: '4a342a' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 45,
      floors: 1,
      face: 'blank',
      base: { h: 2.4, out: 0.5 },
      cornice: 'classical',
      corniceScale: 2.6,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [0,0,187,66,0] },
      y: 45,
      h: 6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 1, x: 65.45, w: 120, y: 2.4, h: 29.6, d: 0.2, slot: 'glass' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 65.45, w: 120, y: 2.4, h: 5.5, d: 0.35, color: '8a5a48' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 65.45, w: 120, y: 17, h: 0.8, d: 0.4, color: '6d6a66' },
    { t: 'relief', mass: 0, edge: 1, x: 5.450000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 12.950000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 20.450000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 27.950000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 35.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 42.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 50.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 57.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 65.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 72.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 80.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 87.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 95.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 102.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 110.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 117.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 125.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 65.45, w: 125, y: 32, h: 2.4, d: 2.3, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 1, x: 56.85, w: 3.9, y: 35.699999999999996, h: 4.2, d: 0.7, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 1, x: 61.150000000000006, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 1, x: 65.45, w: 3.9, y: 36.8, h: 4.2, d: 0.9, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 1, x: 69.75, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 1, x: 74.05, w: 3.9, y: 35.699999999999996, h: 4.2, d: 0.7, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 1, x: 65.45, w: 24, y: 35.2, h: 1.1, d: 1.1, color: 'b98a3a' },
    { t: 'relief', mass: 0, edge: 7, x: 67.05, w: 120, y: 2.4, h: 29.6, d: 0.2, slot: 'glass' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 67.05, w: 120, y: 2.4, h: 5.5, d: 0.35, color: '8a5a48' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 67.05, w: 120, y: 17, h: 0.8, d: 0.4, color: '6d6a66' },
    { t: 'relief', mass: 0, edge: 7, x: 7.049999999999997, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 14.549999999999997, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 22.049999999999997, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 29.549999999999997, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 37.05, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 44.55, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 52.05, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 59.55, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 67.05, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 74.55, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 82.05, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 89.55, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 97.05, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 104.55, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 112.05, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 119.55, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 127.05, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 7, x: 67.05, w: 125, y: 32, h: 2.4, d: 2.3, color: 'e2dacb' },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 58.449999999999996,
      w: 3.9,
      y: 35.699999999999996,
      h: 4.2,
      d: 0.7,
      color: 'b8332b'
    },
    { t: 'relief', mass: 0, edge: 7, x: 62.75, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 7, x: 67.05, w: 3.9, y: 36.8, h: 4.2, d: 0.9, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 7, x: 71.35, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    {
      t: 'relief',
      mass: 0,
      edge: 7,
      x: 75.64999999999999,
      w: 3.9,
      y: 35.699999999999996,
      h: 4.2,
      d: 0.7,
      color: 'b8332b'
    },
    { t: 'relief', mass: 0, edge: 7, x: 67.05, w: 24, y: 35.2, h: 1.1, d: 1.1, color: 'b98a3a' },
    { t: 'relief', mass: 0, edge: 4, x: 41.2, w: 54, y: 2.4, h: 29.6, d: 0.2, slot: 'glass' },
    { t: 'relief', near: 1, mass: 0, edge: 4, x: 41.2, w: 54, y: 2.4, h: 5.5, d: 0.35, color: '8a5a48' },
    { t: 'relief', near: 1, mass: 0, edge: 4, x: 41.2, w: 54, y: 17, h: 0.8, d: 0.4, color: '6d6a66' },
    { t: 'relief', mass: 0, edge: 4, x: 14.200000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 20.950000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 27.700000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 34.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 41.2, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 47.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 54.7, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 61.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 68.2, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 41.2, w: 59, y: 32, h: 2.4, d: 2.3, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 4, x: 32.6, w: 3.9, y: 35.699999999999996, h: 4.2, d: 0.7, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 4, x: 36.900000000000006, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 4, x: 41.2, w: 3.9, y: 36.8, h: 4.2, d: 0.9, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 4, x: 45.5, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    {
      t: 'relief',
      mass: 0,
      edge: 4,
      x: 49.800000000000004,
      w: 3.9,
      y: 35.699999999999996,
      h: 4.2,
      d: 0.7,
      color: 'b8332b'
    },
    { t: 'relief', mass: 0, edge: 4, x: 41.2, w: 24, y: 35.2, h: 1.1, d: 1.1, color: 'b98a3a' },
    { t: 'relief', mass: 0, edge: 10, x: 40.95, w: 54, y: 2.4, h: 29.6, d: 0.2, slot: 'glass' },
    { t: 'relief', near: 1, mass: 0, edge: 10, x: 40.95, w: 54, y: 2.4, h: 5.5, d: 0.35, color: '8a5a48' },
    { t: 'relief', near: 1, mass: 0, edge: 10, x: 40.95, w: 54, y: 17, h: 0.8, d: 0.4, color: '6d6a66' },
    { t: 'relief', mass: 0, edge: 10, x: 13.950000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 20.700000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 27.450000000000003, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 34.2, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 40.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 47.7, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 54.45, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 61.2, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 67.95, w: 2.9, y: 2.4, h: 29.6, d: 1.9, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 40.95, w: 59, y: 32, h: 2.4, d: 2.3, color: 'e2dacb' },
    { t: 'relief', mass: 0, edge: 10, x: 32.35, w: 3.9, y: 35.699999999999996, h: 4.2, d: 0.7, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 10, x: 36.650000000000006, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 10, x: 40.95, w: 3.9, y: 36.8, h: 4.2, d: 0.9, color: 'b8332b' },
    { t: 'relief', mass: 0, edge: 10, x: 45.25, w: 3.9, y: 36.25, h: 4.2, d: 0.8, color: 'b8332b' },
    {
      t: 'relief',
      mass: 0,
      edge: 10,
      x: 49.550000000000004,
      w: 3.9,
      y: 35.699999999999996,
      h: 4.2,
      d: 0.7,
      color: 'b8332b'
    },
    { t: 'relief', mass: 0, edge: 10, x: 40.95, w: 24, y: 35.2, h: 1.1, d: 1.1, color: 'b98a3a' },
    { t: 'steps', mass: 0, edge: 1, n: 8, w: 110, h: 2.4, out: 8 },
    { t: 'sign', mass: 0, edge: 4, x: 8, text: '1921', h: 3, y: 22, color: '8a6a38' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-94,45,39.2],[-94,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-92.5,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-86.16666666666667,45,39.2],[-86.16666666666667,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-84.66666666666667,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-78.33333333333333,45,39.2],[-78.33333333333333,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-76.83333333333333,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-70.5,45,39.2],[-70.5,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-69,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-62.66666666666667,45,39.2],[-62.66666666666667,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-61.16666666666667,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-54.833333333333336,45,39.2],[-54.833333333333336,51.5,39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-53.333333333333336,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-47,45,39.2],[-47,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-45.5,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-39.166666666666664,45,39.2],[-39.166666666666664,51.5,39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-37.666666666666664,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-31.333333333333336,45,39.2],[-31.333333333333336,51.5,39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-29.833333333333336,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-23.5,45,39.2],[-23.5,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-22,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-15.666666666666671,45,39.2],[-15.666666666666671,51.5,39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-14.166666666666671,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-7.833333333333329,45,39.2],[-7.833333333333329,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [-6.333333333333329,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[0,45,39.2],[0,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [1.5,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[7.833333333333329,45,39.2],[7.833333333333329,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [9.333333333333329,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[15.666666666666671,45,39.2],[15.666666666666671,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [17.16666666666667,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[23.5,45,39.2],[23.5,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [25,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[31.33333333333333,45,39.2],[31.33333333333333,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [32.83333333333333,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[39.16666666666666,45,39.2],[39.16666666666666,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [40.66666666666666,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[47,45,39.2],[47,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [48.5,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[54.83333333333334,45,39.2],[54.83333333333334,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [56.33333333333334,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[62.66666666666666,45,39.2],[62.66666666666666,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [64.16666666666666,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[70.5,45,39.2],[70.5,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [72,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[78.33333333333334,45,39.2],[78.33333333333334,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [79.83333333333334,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[86.16666666666666,45,39.2],[86.16666666666666,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [87.66666666666666,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[94,45,39.2],[94,51.5,39.2],0.16]] },
    { t: 'box', near: 1, at: [95.5,49.3,39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-94,45,-39.2],[-94,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [-92.5,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-86.16666666666667,45,-39.2],[-86.16666666666667,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-84.66666666666667,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-78.33333333333333,45,-39.2],[-78.33333333333333,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-76.83333333333333,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-70.5,45,-39.2],[-70.5,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [-69,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-62.66666666666667,45,-39.2],[-62.66666666666667,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-61.16666666666667,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-54.833333333333336,45,-39.2],[-54.833333333333336,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-53.333333333333336,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-47,45,-39.2],[-47,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [-45.5,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-39.166666666666664,45,-39.2],[-39.166666666666664,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-37.666666666666664,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-31.333333333333336,45,-39.2],[-31.333333333333336,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-29.833333333333336,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-23.5,45,-39.2],[-23.5,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [-22,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-15.666666666666671,45,-39.2],[-15.666666666666671,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-14.166666666666671,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-7.833333333333329,45,-39.2],[-7.833333333333329,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [-6.333333333333329,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[0,45,-39.2],[0,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [1.5,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[7.833333333333329,45,-39.2],[7.833333333333329,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [9.333333333333329,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[15.666666666666671,45,-39.2],[15.666666666666671,51.5,-39.2],0.16]]
    },
    { t: 'box', near: 1, at: [17.16666666666667,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[23.5,45,-39.2],[23.5,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [25,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[31.33333333333333,45,-39.2],[31.33333333333333,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [32.83333333333333,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[39.16666666666666,45,-39.2],[39.16666666666666,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [40.66666666666666,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[47,45,-39.2],[47,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [48.5,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[54.83333333333334,45,-39.2],[54.83333333333334,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [56.33333333333334,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[62.66666666666666,45,-39.2],[62.66666666666666,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [64.16666666666666,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[70.5,45,-39.2],[70.5,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [72,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[78.33333333333334,45,-39.2],[78.33333333333334,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [79.83333333333334,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[86.16666666666666,45,-39.2],[86.16666666666666,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [87.66666666666666,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[94,45,-39.2],[94,51.5,-39.2],0.16]] },
    { t: 'box', near: 1, at: [95.5,49.3,-39.2], size: [3,2.1,0.12], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[99.5,45,-34],[99.5,51.5,-34],0.16]] },
    { t: 'box', near: 1, at: [99.5,49.3,-32.5], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[99.5,45,-26.444444444444443],[99.5,51.5,-26.444444444444443],0.16]]
    },
    { t: 'box', near: 1, at: [99.5,49.3,-24.944444444444443], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[99.5,45,-18.88888888888889],[99.5,51.5,-18.88888888888889],0.16]] },
    { t: 'box', near: 1, at: [99.5,49.3,-17.38888888888889], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[99.5,45,-11.333333333333332],[99.5,51.5,-11.333333333333332],0.16]]
    },
    { t: 'box', near: 1, at: [99.5,49.3,-9.833333333333332], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[99.5,45,-3.7777777777777786],[99.5,51.5,-3.7777777777777786],0.16]]
    },
    { t: 'box', near: 1, at: [99.5,49.3,-2.2777777777777786], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[99.5,45,3.7777777777777786],[99.5,51.5,3.7777777777777786],0.16]] },
    { t: 'box', near: 1, at: [99.5,49.3,5.277777777777779], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[99.5,45,11.333333333333336],[99.5,51.5,11.333333333333336],0.16]] },
    { t: 'box', near: 1, at: [99.5,49.3,12.833333333333336], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[99.5,45,18.888888888888886],[99.5,51.5,18.888888888888886],0.16]] },
    { t: 'box', near: 1, at: [99.5,49.3,20.388888888888886], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[99.5,45,26.444444444444443],[99.5,51.5,26.444444444444443],0.16]] },
    { t: 'box', near: 1, at: [99.5,49.3,27.944444444444443], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[99.5,45,34],[99.5,51.5,34],0.16]] },
    { t: 'box', near: 1, at: [99.5,49.3,35.5], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-99.5,45,-34],[-99.5,51.5,-34],0.16]] },
    { t: 'box', near: 1, at: [-99.5,49.3,-32.5], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,-26.444444444444443],[-99.5,51.5,-26.444444444444443],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,-24.944444444444443], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,-18.88888888888889],[-99.5,51.5,-18.88888888888889],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,-17.38888888888889], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,-11.333333333333332],[-99.5,51.5,-11.333333333333332],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,-9.833333333333332], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,-3.7777777777777786],[-99.5,51.5,-3.7777777777777786],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,-2.2777777777777786], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,3.7777777777777786],[-99.5,51.5,3.7777777777777786],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,5.277777777777779], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,11.333333333333336],[-99.5,51.5,11.333333333333336],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,12.833333333333336], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,18.888888888888886],[-99.5,51.5,18.888888888888886],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,20.388888888888886], size: [0.12,2.1,3], color: 'b8332b' },
    {
      t: 'rods',
      near: 1,
      color: 'd8d4ca',
      lines: [[[-99.5,45,26.444444444444443],[-99.5,51.5,26.444444444444443],0.16]]
    },
    { t: 'box', near: 1, at: [-99.5,49.3,27.944444444444443], size: [0.12,2.1,3], color: 'b8332b' },
    { t: 'rods', near: 1, color: 'd8d4ca', lines: [[[-99.5,45,34],[-99.5,51.5,34],0.16]] },
    { t: 'box', near: 1, at: [-99.5,49.3,35.5], size: [0.12,2.1,3], color: 'b8332b' }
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
