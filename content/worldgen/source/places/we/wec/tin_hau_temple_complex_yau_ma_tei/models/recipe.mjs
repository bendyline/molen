// Tin Hau Temple Complex, Yau Ma Tei: The Tin Hau Temple complex in Yau Ma Tei: a row of grey-brick halls with green tiled roofs and figured ridges, behind a low red-brick wall with a green tile coping and a gate on two brick piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tin_hau_temple_complex_yau_ma_tei',
  title: 'Tin Hau Temple Complex, Yau Ma Tei',
  anchor: [114.17068859,22.30993711],
  heading: -11.30993247,
  description: 'The Tin Hau Temple complex in Yau Ma Tei: a row of grey-brick halls with green tiled roofs and figured ridges, behind a low red-brick wall with a green tile coping and a gate on two brick piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9aca6', trim: 'cfc8b8', roof: '3c7a66', base: '8c877c', glass: '2a2420', door: '9a2018' },
  mat: { wall: 'brick', roof: 'tile_glazed', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0.15,19,13.6,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a9aca6', color: '3c7a66' },
      y: 0.02,
      color: 'a9aca6'
    },
    {
      of: { rect: [0,-12.2,19,11.3,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a9aca6', color: '3c7a66' },
      y: 0.02,
      color: 'a9aca6'
    },
    {
      of: { rect: [0,10.95,19,8.2,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a9aca6', color: '3c7a66' },
      y: 0.02,
      color: 'a9aca6'
    },
    {
      of: { rect: [0,17.85,19,5.8,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a9aca6', color: '3c7a66' },
      y: 0.02,
      color: 'a9aca6'
    },
    {
      of: { rect: [0,-20.9,19,6,0] },
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a9aca6', color: '3c7a66' },
      y: 0.02,
      color: 'a9aca6'
    },
    {
      of: { rect: [0,24.7,19,8.2,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a9aca6', color: '3c7a66' },
      y: 0.02,
      color: 'a9aca6'
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 2.2, h: 3.2, color: '9a2018' },
    { t: 'door', mass: 1, edge: 1, w: 1.3, h: 2.5, color: '9a2018' },
    { t: 'door', mass: 2, edge: 1, w: 1.3, h: 2.5, color: '9a2018' },
    { t: 'door', mass: 3, edge: 1, w: 1.3, h: 2.5, color: '9a2018' },
    { t: 'door', mass: 4, edge: 1, w: 1.3, h: 2.5, color: '9a2018' },
    { t: 'door', mass: 5, edge: 1, w: 1.3, h: 2.5, color: '9a2018' },
    { t: 'ridge', at: [0,0.15], w: 13.1, y: 10.440491770197074, h: 0.6, tail: 0.9, deg: 90, color: '2f7a5c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-3.334100910678669e-16,10.990491770197075,5.595000000000001,0.45,0.35,0.3,90],[0,10.990491770197075,0.15,0.45,1.1,0.3,90],[3.334100910678669e-16,10.990491770197075,-5.295,0.45,0.5,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-2.667280728542935e-16,10.990491770197075,4.506,0.45,0.5,0.3,90],[6.668201821357336e-17,10.990491770197075,-0.9389999999999997,0.45,0.35,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-2.0004605464072014e-16,10.990491770197075,3.417,0.45,0.6499999999999999,0.3,90],[1.3336403642714673e-16,10.990491770197075,-2.0279999999999996,0.45,0.5,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-1.3336403642714675e-16,10.990491770197075,2.328,0.45,0.35,0.3,90],[2.0004605464072017e-16,10.990491770197075,-3.1170000000000004,0.45,0.6499999999999999,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[-6.668201821357336e-17,10.990491770197075,1.2389999999999997,0.45,0.5,0.3,90],[2.667280728542935e-16,10.990491770197075,-4.2059999999999995,0.45,0.35,0.3,90]]
    },
    { t: 'ridge', at: [0,-12.2], w: 10.8, y: 9.640491770197073, h: 0.6, tail: 0.9, deg: 90, color: '2f7a5c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-2.700346192119914e-16,10.190491770197074,-7.789999999999999,0.45,0.35,0.3,90],[6.750865480299785e-17,10.190491770197074,-13.302499999999998,0.45,0.6499999999999999,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-2.0252596440899354e-16,10.190491770197074,-8.892499999999998,0.45,0.5,0.3,90],[1.350173096059957e-16,10.190491770197074,-14.405,0.45,0.35,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-1.350173096059957e-16,10.190491770197074,-9.995,0.45,0.6499999999999999,0.3,90],[2.0252596440899354e-16,10.190491770197074,-15.5075,0.45,0.5,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-6.750865480299785e-17,10.190491770197074,-11.0975,0.45,0.35,0.3,90],[2.700346192119914e-16,10.190491770197074,-16.61,0.45,0.6499999999999999,0.3,90]]
    },
    { t: 'boxes', near: 1, color: 'e8e0cc', slot: 'trim', at: [[0,10.190491770197074,-12.2,0.45,1.1,0.3,90]] },
    {
      t: 'ridge',
      at: [0,10.95],
      w: 7.699999999999999,
      y: 9.040491770197074,
      h: 0.6,
      tail: 0.9,
      deg: 90,
      color: '2f7a5c',
      d: 0.45
    },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-1.8461550497146348e-16,9.590491770197074,13.965,0.45,0.35,0.3,90],[1.8461550497146348e-16,9.590491770197074,7.935,0.45,0.6499999999999999,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-1.1076930298287809e-16,9.590491770197074,12.758999999999999,0.45,0.5,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-3.692310099429269e-17,9.590491770197074,11.552999999999999,0.45,0.6499999999999999,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[3.692310099429269e-17,9.590491770197074,10.347,0.45,1.1,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[1.107693029828781e-16,9.590491770197074,9.140999999999998,0.45,0.5,0.3,90]]
    },
    { t: 'ridge', at: [0,17.85], w: 5.3, y: 8.740491770197073, h: 0.6, tail: 0.9, deg: 90, color: '2f7a5c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-1.1848457781750643e-16,9.290491770197074,19.785,0.45,0.35,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-3.949485927250214e-17,9.290491770197074,18.495,0.45,0.5,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[3.949485927250213e-17,9.290491770197074,17.205000000000002,0.45,1.1,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[1.1848457781750643e-16,9.290491770197074,15.915000000000001,0.45,0.35,0.3,90]]
    },
    { t: 'ridge', at: [0,-20.9], w: 5.5, y: 8.940491770197074, h: 0.6, tail: 0.9, deg: 90, color: '2f7a5c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-1.2399548841366951e-16,9.490491770197075,-18.875,0.45,0.35,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-4.133182947122318e-17,9.490491770197075,-20.224999999999998,0.45,0.5,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[4.133182947122316e-17,9.490491770197075,-21.575,0.45,1.1,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[1.2399548841366951e-16,9.490491770197075,-22.924999999999997,0.45,0.35,0.3,90]]
    },
    {
      t: 'ridge',
      at: [0,24.7],
      w: 7.699999999999999,
      y: 8.740491770197073,
      h: 0.6,
      tail: 0.9,
      deg: 90,
      color: '2f7a5c',
      d: 0.45
    },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-1.8461550497146348e-16,9.290491770197074,27.715,0.45,0.35,0.3,90],[1.8461550497146348e-16,9.290491770197074,21.685,0.45,0.6499999999999999,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-1.1076930298287809e-16,9.290491770197074,26.509,0.45,0.5,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-3.692310099429269e-17,9.290491770197074,25.303,0.45,0.6499999999999999,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[3.692310099429269e-17,9.290491770197074,24.096999999999998,0.45,1.1,0.3,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[1.107693029828781e-16,9.290491770197074,22.891,0.45,0.5,0.3,90]]
    },
    { t: 'canopy', mass: 0, edge: 1, w: 8, depth: 1.8, y: 4.1, thick: 0.35, color: '3c7a66' },
    { t: 'box', at: [9.56,3.7,0.15], size: [0.14,0.8,3], color: 'd8b050', slot: 'trim', deg: 0 },
    { t: 'wall', path: [[13.5,-24],[13.5,-1.9]], thick: 0.45, h: 2.5, color: '9c5340' },
    { t: 'wall', path: [[13.5,2.2],[13.5,28.5]], thick: 0.45, h: 2.5, color: '9c5340' },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof',
      color: '3c7a66',
      at: [[13.5,2.5,-12.95,0.8,0.35,22.1],[13.5,2.5,15.35,0.8,0.35,26.3]]
    },
    { t: 'boxes', color: '9c5340', slot: 'wall', at: [[13.5,0,-2.3,0.9,3.6,0.9],[13.5,0,2.6,0.9,3.6,0.9]] },
    {
      t: 'turned',
      at: [13.5,-2.3],
      n: 8,
      slot: 'trim',
      color: '2f7a5c',
      layers: [[3.6,0.7],[3.9,0.7],[4.1,0.3],[4.7,0.38],[5,0.05]]
    },
    {
      t: 'turned',
      at: [13.5,2.6],
      n: 8,
      slot: 'trim',
      color: '2f7a5c',
      layers: [[3.6,0.7],[3.9,0.7],[4.1,0.3],[4.7,0.38],[5,0.05]]
    }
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
