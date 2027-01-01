// Ponce City Market: Ponce City Market, the 1926 Sears, Roebuck building in Atlanta: a vast U of red brick with a grid of broad industrial windows between piers, a square tower with arched top windows and a low green hip roof, a red vertical PONCE sign and the rooftop PONCE CITY MARKET letters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ponce_city_market',
  title: 'Ponce City Market',
  anchor: [-84.36580405,33.77242417],
  heading: 3.731,
  description: 'Ponce City Market, the 1926 Sears, Roebuck building in Atlanta: a vast U of red brick with a grid of broad industrial windows between piers, a square tower with arched top windows and a low green hip roof, a red vertical PONCE sign and the rooftop PONCE CITY MARKET letters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[81.16,-80.79],[27.68,-81.03],[27.67,-84.76],[10.76,-84.9],[10.75,-81.17],[-89.78,-81.83],[-90.41,15.22],[-54.59,15.36],[-54.13,-38.64],[20.26,-38.27],[19.55,84.4],[80.77,84.88],[80.75,73.2],[90.22,73.32],[90.68,-18.73],[80.73,-18.83]]
    },
    { ring: [[5.94,16.64],[6.14,-10.73],[-43.14,-11.25],[-43.61,15.89]] },
    { ring: [[-48.72,-35.76],[-49.04,-21.56],[20.17,-20.61],[20.24,-34.78]] }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: '925a44', trim: 'c6bba6', roof: '6e6a62', base: '6a5a4e', glass: '41505a', door: '33332f' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 42,
      floors: [5.4,4.6,4.6,4.6,4.6,4.6,4.6,4.6,4.4],
      face: {
        style: 'mill',
        bay: 6.2,
        w: 5.1,
        h: 0.68,
        lights: [4,3],
        head: 'flat',
        surround: 'flat',
        trim: 'c6bba6',
        frame: '4a4a46',
        edge: 0.8,
        rows: { "0": { style: 'shop', bay: 6.2, w: 4.8, h: 0.7, frame: '33332f' } }
      },
      courses: [1,8],
      cornice: 'band',
      corniceColor: 'c6bba6',
      pilasters: { bay: 6.2, w: 1.1, d: 0.35, y: 0, caps: false, under: -1.2, color: '925a44' },
      roof: { type: 'flat', parapet: 1.2 },
      base: { h: 0.6, color: '6a5a4e' }
    },
    {
      of: { rect: [19.2,-76,17.199999999999996,17.19999999999999,0] },
      h: 55,
      floors: 12,
      face: {
        style: 'mill',
        bay: 5.4,
        w: 2.6,
        h: 0.68,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        trim: 'c6bba6',
        frame: '4a4a46',
        edge: 0.8,
        rows: { "0": 'blank', "1": 'blank' }
      },
      courses: [10],
      cornice: 'classical',
      corniceColor: 'c6bba6',
      pilasters: { bay: 17, w: 1.6, d: 0.3, y: 42, color: '925a44', caps: false },
      roof: { type: 'flat', parapet: 0 },
      y: 0.02
    },
    {
      of: { rect: [19.2,-76,17.199999999999996,17.19999999999999,0] },
      y: 55,
      h: 10,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 2.4,
      corniceColor: 'd8d0bc',
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 1.1, color: '6f8a76', cap: '5a7262' }
    },
    {
      of: 'plan:1',
      h: 8,
      floors: 1,
      face: { style: 'shop', bay: 5.4, w: 4.2, h: 0.5, frame: '33332f' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.04
    },
    {
      of: 'plan:2',
      h: 5.5,
      floors: 1,
      face: { style: 'shop', bay: 6, w: 4.6, h: 0.6, frame: '33332f' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, color: '6f7a4e' },
      y: 0.06
    }
  ],
  parts: [
    {
      t: 'window',
      at: [14.6,-67.38],
      deg: 0,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [19.2,-67.38],
      deg: 0,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [23.799999999999997,-67.38],
      deg: 0,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [27.82,-71.4],
      deg: -90,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [27.82,-76],
      deg: -90,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [27.82,-80.6],
      deg: -90,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [23.799999999999997,-84.62],
      deg: 180,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [19.2,-84.62],
      deg: 180,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [14.6,-84.62],
      deg: 180,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [10.58,-80.6],
      deg: 90,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [10.58,-76],
      deg: 90,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    {
      t: 'window',
      at: [10.58,-71.4],
      deg: 90,
      y: 57,
      w: 2.4,
      h: 5.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: '4a4a46',
      trim: 'c6bba6'
    },
    { t: 'flag', at: [19.2,-76], y: 68.4, h: 10 },
    { t: 'box', at: [28.5,22,-83.4], size: [1.2,22,3.4], color: 'b23a30' },
    { t: 'sign', at: [27.84,-83.4], deg: 90, y: 24, h: 3, text: 'P\nO\nN\nC\nE', color: 'f0e8d8' },
    { t: 'sign', at: [29.16,-83.4], deg: -90, y: 24, h: 3, text: 'P\nO\nN\nC\nE', color: 'f0e8d8' },
    {
      t: 'rods',
      lines: [
        [[-46,42,-40.8],[-46,48.4,-40.8],0.12],
        [[-42,42,-40.8],[-42,48.4,-40.8],0.12],
        [[-38,42,-40.8],[-38,48.4,-40.8],0.12],
        [[-34,42,-40.8],[-34,48.4,-40.8],0.12],
        [[-30,42,-40.8],[-30,48.4,-40.8],0.12],
        [[-26,42,-40.8],[-26,48.4,-40.8],0.12],
        [[-22,42,-40.8],[-22,48.4,-40.8],0.12],
        [[-18,42,-40.8],[-18,48.4,-40.8],0.12],
        [[-14,42,-40.8],[-14,48.4,-40.8],0.12],
        [[-10,42,-40.8],[-10,48.4,-40.8],0.12],
        [[-6,42,-40.8],[-6,48.4,-40.8],0.12],
        [[-2,42,-40.8],[-2,48.4,-40.8],0.12],
        [[2,42,-40.8],[2,48.4,-40.8],0.12],
        [[-46,42,-43.5],[-46,46.5,-40.9],0.12],
        [[-42,42,-43.5],[-42,46.5,-40.9],0.12],
        [[-38,42,-43.5],[-38,46.5,-40.9],0.12],
        [[-34,42,-43.5],[-34,46.5,-40.9],0.12],
        [[-30,42,-43.5],[-30,46.5,-40.9],0.12],
        [[-26,42,-43.5],[-26,46.5,-40.9],0.12],
        [[-22,42,-43.5],[-22,46.5,-40.9],0.12],
        [[-18,42,-43.5],[-18,46.5,-40.9],0.12],
        [[-14,42,-43.5],[-14,46.5,-40.9],0.12],
        [[-10,42,-43.5],[-10,46.5,-40.9],0.12],
        [[-6,42,-43.5],[-6,46.5,-40.9],0.12],
        [[-2,42,-43.5],[-2,46.5,-40.9],0.12],
        [[2,42,-43.5],[2,46.5,-40.9],0.12],
        [[-46,44.2,-40.8],[2,44.2,-40.8],0.12]
      ],
      color: '4a4a48'
    },
    { t: 'sign', at: [-22,-40.3], deg: 0, y: 44.6, h: 4.2, text: 'PONCE CITY MARKET', color: 'b23a30', w: 50 },
    { t: 'sign', at: [-18,16.34], deg: 0.9, y: 6, h: 1.6, text: 'CITY MARKET', color: 'ece4d4', w: 20 },
    { t: 'box', at: [-72,43.2,-62], size: [16,5,12], color: '925a44' },
    { t: 'box', at: [55,43.2,-55], size: [22,5,14], color: '925a44' },
    { t: 'box', at: [52,43.2,40], size: [14,4.5,20], color: '925a44' }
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
