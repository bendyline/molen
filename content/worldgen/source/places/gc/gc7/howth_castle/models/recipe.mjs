// Howth Castle: Howth Castle near Dublin: ranges of dark grey stone round an entrance court, white sash windows, square towers with tall stepped Irish battlements, a great gate tower, a round turret and a small white cupola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'howth_castle',
  title: 'Howth Castle',
  anchor: [-6.07940537,53.38619251],
  heading: -21.80140949,
  description: 'Howth Castle near Dublin: ranges of dark grey stone round an entrance court, white sash windows, square towers with tall stepped Irish battlements, a great gate tower, a round turret and a small white cupola.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7f7d77', trim: 'b9b5aa', roof: '50545a', base: '6c6a63', glass: '303a44', door: '4a3a2e' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_granite', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-5,-34.6],[31.5,-39.8],[32.6,-31],[-3.6,-26]] },
      y: 0,
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [32.6,-18,7.6,29,0] },
      y: 0.01,
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [-7.5,-19,9,38,0] },
      y: 0.02,
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.2 }
    },
    {
      of: { rect: [2.6,12,12.4,22,0] },
      y: 0.03,
      h: 9.4,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [-25.6,10,34,11.6,0] },
      y: 0.04,
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [19.6,29,31,7,0] },
      y: 0.05,
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 32, over: 0.2 }
    },
    {
      of: { rect: [-0.2,29.5,10.4,11,0] },
      y: 0.06,
      h: 7.5,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [39.4,35.4,8.2,8,0] },
      y: 0.07,
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [-17.4,-11,13,9,0] },
      y: 0.08,
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], surround: 'flat', trim: 'b9b5aa', frame: 'e4e2da' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [0.4,-30.4,5.2,5.2,0] },
      y: 0.05,
      h: 15.5,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1,
        h: 0.45,
        lights: [3,4],
        surround: 'flat',
        trim: 'b9b5aa',
        frame: 'e4e2da',
        n: 1
      },
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [25.6,-32,5.2,5.2,0] },
      y: 0.05,
      h: 15.5,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1,
        h: 0.45,
        lights: [3,4],
        surround: 'flat',
        trim: 'b9b5aa',
        frame: 'e4e2da',
        n: 1
      },
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [35.6,-4,9.4,9.4,0] },
      y: 0.05,
      h: 16,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1,
        h: 0.45,
        lights: [3,4],
        surround: 'flat',
        trim: 'b9b5aa',
        frame: 'e4e2da',
        n: 1
      },
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 1 } }
    }
  ],
  parts: [
    { t: 'box', at: [-1.9000000000000004,16.4,-32.699999999999996], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [-1.25,16.4,-32.699999999999996], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [-1.9000000000000004,16.4,-32.05], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [2.7,16.4,-32.699999999999996], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    {
      t: 'box',
      at: [2.0500000000000003,16.4,-32.699999999999996],
      size: [0.6,1.45,0.6],
      color: '7f7d77',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.7,16.4,-32.05], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [2.7,16.4,-28.099999999999998], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    {
      t: 'box',
      at: [2.0500000000000003,16.4,-28.099999999999998],
      size: [0.6,1.45,0.6],
      color: '7f7d77',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [2.7,16.4,-28.75], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [-1.9000000000000004,16.4,-28.099999999999998], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [-1.25,16.4,-28.099999999999998], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [-1.9000000000000004,16.4,-28.75], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [23.3,16.4,-34.3], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [23.950000000000003,16.4,-34.3], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [23.3,16.4,-33.65], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [27.900000000000002,16.4,-34.3], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [27.25,16.4,-34.3], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [27.900000000000002,16.4,-33.65], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [27.900000000000002,16.4,-29.7], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [27.25,16.4,-29.7], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [27.900000000000002,16.4,-30.35], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [23.3,16.4,-29.7], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [23.950000000000003,16.4,-29.7], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [23.3,16.4,-30.35], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [31.200000000000003,16.9,-8.4], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [31.85,16.9,-8.4], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [31.200000000000003,16.9,-7.75], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [40,16.9,-8.4], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [39.35,16.9,-8.4], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [40,16.9,-7.75], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [40,16.9,0.40000000000000036], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [39.35,16.9,0.40000000000000036], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [40,16.9,-0.25], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [31.200000000000003,16.9,0.40000000000000036], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [31.85,16.9,0.40000000000000036], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [31.200000000000003,16.9,-0.25], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [-0.6999999999999993,11.8,-35.5], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [-0.05000000000000071,11.8,-35.5], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [-0.6999999999999993,11.8,-34.85], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [28.7,11.8,-35.5], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [28.05,11.8,-35.5], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [28.7,11.8,-34.85], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [28.7,11.8,-29.700000000000003], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    { t: 'box', at: [28.05,11.8,-29.700000000000003], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [28.7,11.8,-30.35], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'box', at: [-0.6999999999999993,11.8,-29.700000000000003], size: [0.66,2.2,0.66], color: '7f7d77', deg: 0 },
    {
      t: 'box',
      at: [-0.05000000000000071,11.8,-29.700000000000003],
      size: [0.6,1.45,0.6],
      color: '7f7d77',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-0.6999999999999993,11.8,-30.35], size: [0.6,1.45,0.6], color: '7f7d77', deg: 0, near: 1 },
    { t: 'door', mass: 0, edge: 2, y: 1.8, w: 1.8, h: 3, head: 'round' },
    { t: 'relief', mass: 0, edge: 2, y: 4.9, w: 3, h: 0.5, d: 0.35, color: 'd8d4c8' },
    { t: 'steps', mass: 0, edge: 2, n: 8, w: 5, h: 1.8, out: 3.4 },
    { t: 'balustrade', mass: 0, edge: 2, y: 1.8, h: 1 },
    {
      t: 'turned',
      at: [-24.5,-12.5],
      slot: 'wall',
      color: '8b887f',
      layers: [[-2,3.564],[2,3.3],[14.5,3.2009999999999996]]
    },
    {
      t: 'wall',
      path: [[-21.53,-12.5],[-21.82,-11.21],[-22.65,-10.18],[-23.84,-9.6],[-25.16,-9.6],[-26.35,-10.18],[-27.18,-11.21],[-27.47,-12.5],[-27.18,-13.79],[-26.35,-14.82],[-25.16,-15.4],[-23.84,-15.4],[-22.65,-14.82],[-21.82,-13.79]],
      h: 14.65,
      thick: 0.45,
      closed: true,
      color: '8b887f',
      crenel: { w: 0.7, gap: 0.595, h: 0.95 }
    },
    { t: 'box', at: [-24.5,9,-9.233], size: [0.6,1.4,0.3], deg: 0, color: '23201b', slot: 'trim' },
    { t: 'box', at: [-27.32930499416376,5,-10.8665], size: [0.6,1.4,0.3], deg: 60, color: '23201b', slot: 'trim' },
    {
      t: 'box',
      at: [-22.400012879154076,12,-9.997332804330298],
      size: [0.6,1.4,0.3],
      deg: -40,
      color: '23201b',
      slot: 'trim'
    },
    { t: 'cupola', at: [-7.5,-20], y: 10.6, r: 1.5, drum: 2.4, rise: 1.2, columns: 8, color: 'e2e0d8', dome: '9aa4aa' },
    {
      t: 'chimneys',
      at: [[6,-33,15,1.6,1],[20,-35,15,1.6,1],[-25,10,13.6,1.8,0.9],[19,29,10.6,1.4,0.9],[-7.5,-8,13,1,1.4]],
      color: '8b887f'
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
