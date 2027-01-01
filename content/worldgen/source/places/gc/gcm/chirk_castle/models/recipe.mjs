// Chirk Castle: Chirk Castle in Wales, begun in 1295: a square of heavy stone ranges round a court with squat, broad drum towers that are hardly higher than the walls and spread at the foot, wide low battlements, large stone-framed windows of later centuries, a pointed gate in the north front, chapel windows at the southeast corner and rows of stone chimneys. Outline and towers are mapped; heights are estimates from the photographs. The inner division of the southern service wing is not known and is shown as plain ranges with slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chirk_castle',
  title: 'Chirk Castle',
  anchor: [-3.0896753,52.9350539],
  heading: 10,
  description: 'Chirk Castle in Wales, begun in 1295: a square of heavy stone ranges round a court with squat, broad drum towers that are hardly higher than the walls and spread at the foot, wide low battlements, large stone-framed windows of later centuries, a pointed gate in the north front, chapel windows at the southeast corner and rows of stone chimneys. Outline and towers are mapped; heights are estimates from the photographs. The inner division of the southern service wing is not known and is shown as plain ranges with slate roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-35.74,-2.11],[-34.41,0.22],[-32.06,2.18],[-27.7,3.06],[-22.93,44.61],[26.86,40.95],[27.98,53.53],[36.07,52.84],[33.55,30.26],[8.96,31.68],[7.19,10.24],[32.53,8.88],[31.72,-1.94],[34.17,-2.55],[37.48,-5.51],[38.59,-7.54],[38.92,-9.79],[38.55,-11.91],[37.79,-14.16],[35.78,-16.18],[33.26,-17.01],[30.54,-16.9],[28.7,-39.79],[31.18,-40.23],[33.68,-41.58],[35.58,-44.29],[36.17,-47.14],[35.47,-50.11],[33.73,-52.73],[31.08,-54.27],[27.55,-54.56],[24.78,-53.71],[22.23,-51.61],[21.48,-48.56],[22.13,-45.94],[6.11,-44.57],[5.71,-46.87],[4.74,-49.26],[3.33,-51.02],[0.83,-52.78],[-1.75,-52.87],[-4.23,-52.43],[-6.82,-50.51],[-8.28,-48.43],[-8.93,-45.94],[-8.7,-43.6],[-23.7,-42.6],[-24.55,-45.38],[-26.29,-47.99],[-28.41,-49.63],[-31.61,-50.16],[-34.59,-49.45],[-37.38,-47.68],[-39.39,-44.59],[-39.68,-41.06],[-38.29,-37.29],[-35.48,-34.87],[-33.17,-34.18],[-30.81,-34.23],[-28.65,-12.68],[-30.66,-12.69],[-32.87,-11.75],[-34.75,-9.96],[-35.79,-7.58],[-36.21,-4.77]],
      holes: [[[-19.82,-0.89],[22.17,-3.18],[19.63,-31.06],[-22.55,-27.83]]]
    }
  ],
  parts: [],
  ground: {
    x: -45.4,
    z: -60.4,
    step: 6,
    nx: 16,
    h: [-1.9,-1.4,-0.9,-0.5,-0.2,0,0.1,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.7,-1,-1.3,-1.7,-1.2,-0.6,-0.2,0.1,0.3,0.4,0.4,0.3,0.1,-0.1,-0.2,-0.4,-0.6,-0.9,-1.3,-1.7,-1,-0.4,0.1,0.4,0.6,0.7,0.6,0.5,0.3,0.1,-0.1,-0.4,-0.6,-0.9,-1.2,-1.6,-0.9,-0.2,0.2,0.6,0.8,0.9,0.8,0.7,0.5,0.2,0,-0.3,-0.5,-0.8,-1.1,-1.6,-0.9,-0.1,0.4,0.8,0.9,1,0.9,0.8,0.6,0.3,0.1,-0.2,-0.5,-0.8,-1.1,-1.7,-0.9,-0.1,0.4,0.8,1,1.1,1,0.9,0.6,0.4,0.1,-0.1,-0.4,-0.8,-1.1,-2,-1.1,-0.3,0.3,0.8,1,1.1,1,0.8,0.6,0.4,0.1,-0.1,-0.5,-0.8,-1.1,-2.4,-1.4,-0.6,0,0.5,0.8,0.9,0.9,0.8,0.6,0.3,0.1,-0.2,-0.5,-0.8,-1.1,-2.9,-1.9,-1.1,-0.3,0.2,0.6,0.7,0.7,0.6,0.4,0.3,0,-0.2,-0.5,-0.8,-1.1,-3.4,-2.4,-1.6,-0.9,-0.3,0.2,0.3,0.4,0.4,0.3,0.2,0,-0.3,-0.6,-0.9,-1.1,-4.2,-3.1,-2.3,-1.5,-0.8,-0.3,-0.1,0,0,0,-0.1,-0.3,-0.5,-0.7,-0.9,-1.2,-4.9,-3.9,-3,-2.2,-1.6,-1,-0.7,-0.5,-0.4,-0.3,-0.4,-0.6,-0.7,-0.9,-1.1,-1.3,-5.8,-4.7,-3.8,-3,-2.3,-1.8,-1.4,-1.1,-1,-0.9,-0.9,-1,-1.1,-1.1,-1.3,-1.4,-6.7,-5.7,-4.8,-4,-3.3,-2.7,-2.2,-1.9,-1.7,-1.5,-1.4,-1.4,-1.5,-1.6,-1.7,-1.7,-7.7,-6.7,-5.8,-5,-4.3,-3.7,-3.2,-2.8,-2.5,-2.3,-2.2,-2.1,-2,-2.1,-2.1,-2.1,-8.7,-7.8,-6.9,-6.2,-5.4,-4.8,-4.2,-3.8,-3.4,-3.2,-3,-2.8,-2.7,-2.7,-2.7,-2.7,-10,-9,-8.1,-7.3,-6.6,-6,-5.4,-5,-4.5,-4.3,-4,-3.8,-3.6,-3.5,-3.5,-3.4,-11.2,-10.3,-9.4,-8.7,-7.9,-7.3,-6.6,-6.2,-5.7,-5.4,-5.1,-4.9,-4.7,-4.6,-4.5,-4.5,-12.5,-11.6,-10.8,-10,-9.3,-8.6,-8,-7.5,-7.1,-6.7,-6.4,-6.2,-6,-5.9,-5.7,-5.6,-13.8,-13,-12.2,-11.5,-10.8,-10.1,-9.5,-8.9,-8.5,-8.1,-7.8,-7.6,-7.5,-7.3,-7.2,-7.1,-15.2,-14.4,-13.7,-13,-12.3,-11.6,-11,-10.5,-10.1,-9.8,-9.5,-9.3,-9.1,-8.9,-8.8,-8.7]
  }
};

const design = {
  front: 0,
  bury: 2.4,
  tone: { wall: 'a3957f', wall2: 'aa9b84', trim: 'b8a88c', roof: '6d7074', base: '877b69', glass: '4a4f50', door: '4a3a2c' },
  mat: { wall: 'stone_ashlar', wall2: 'stone_ashlar', trim: 'stone_sandstone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: {
        ring: [[-27.7,3.1],[7,10.2],[32.5,8.9],[28.3,-45.8],[-31,-42.2]],
        holes: [[[-19.8,-0.9],[22.2,-3.2],[19.6,-31.1],[-22.6,-27.8]]]
      },
      h: 12.8,
      floors: [5,4.2,3.6],
      face: {
        style: 'tudor',
        bay: 6.4,
        w: 1.7,
        h: 0.42,
        head: 'flat',
        lights: [3,2],
        surround: 'hood',
        trim: 'b8a88c',
        frame: 'b8a88c',
        glass: '4a4f50',
        rows: { "0": { n: 0 } }
      },
      courtFace: {
        style: 'tudor',
        bay: 5.4,
        w: 1.7,
        h: 0.42,
        head: 'flat',
        lights: [3,2],
        surround: 'hood',
        trim: 'b8a88c',
        frame: 'b8a88c',
        glass: '4a4f50'
      },
      base: { h: 1.6, out: 0.35 },
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'flat', parapet: 0.7, color: '85827a', crenel: { w: 2.6, gap: 0.85, h: 0.95, t: 0.55 } }
    },
    {
      of: { circle: [-31.7,-42.2,8.1,16,11.25] },
      h: 17,
      floors: [5.4,5.2,5.4],
      face: 'blank',
      faces: {
        "0": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "2": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "5": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        },
        "7": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "10": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "13": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        }
      },
      base: false,
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'flat', parapet: 0.7, color: '85827a', crenel: { w: 2, gap: 0.85, h: 1.2, t: 0.55 } }
    },
    {
      of: { circle: [-1.6,-45.2,7.6,16,11.25] },
      h: 16.4,
      floors: [5.4,5.2,5.4],
      face: 'blank',
      faces: {
        "0": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "2": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "5": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        },
        "7": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "10": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "13": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        }
      },
      base: false,
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'flat', parapet: 0.7, color: '85827a', crenel: { w: 2, gap: 0.85, h: 1.2, t: 0.55 } }
    },
    {
      of: { circle: [28.7,-47.2,7.6,16,11.25] },
      h: 17,
      floors: [5.4,5.2,5.4],
      face: 'blank',
      faces: {
        "0": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "2": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "5": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        },
        "7": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "10": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "13": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        }
      },
      base: false,
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'flat', parapet: 0.7, color: '85827a', crenel: { w: 2, gap: 0.85, h: 1.2, t: 0.55 } }
    },
    {
      of: { circle: [31.3,-9.5,7.6,16,11.25] },
      h: 17,
      floors: [5.4,5.2,5.4],
      face: 'blank',
      faces: {
        "0": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "2": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "5": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        },
        "7": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "10": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "13": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        }
      },
      base: false,
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'flat', parapet: 0.7, color: '85827a', crenel: { w: 2, gap: 0.85, h: 1.2, t: 0.55 } }
    },
    {
      of: { circle: [-28.6,-4.8,7.6,16,11.25] },
      h: 16.4,
      floors: [5.4,5.2,5.4],
      face: 'blank',
      faces: {
        "0": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "2": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "5": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        },
        "7": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 } }
        },
        "10": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "2": { n: 0 } }
        },
        "13": {
          style: 'tudor',
          bay: 6.4,
          w: 1.8,
          h: 0.36,
          head: 'flat',
          lights: [3,2],
          surround: 'hood',
          trim: 'b8a88c',
          frame: 'b8a88c',
          glass: '4a4f50',
          n: 1,
          rows: { "0": { n: 0 }, "1": { n: 0 } }
        }
      },
      base: false,
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'flat', parapet: 0.7, color: '85827a', crenel: { w: 2, gap: 0.85, h: 1.2, t: 0.55 } }
    },
    {
      near: 1,
      of: { ring: [[-20.4,5.2],[28.4,4.4],[27.4,-1.4],[-20.6,1.6]] },
      y: 12.6,
      h: 0.5,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, color: '6d7074', over: 0.1 }
    },
    {
      near: 1,
      of: { ring: [[-22,-29.6],[19.6,-32.8],[18.6,-42],[-23.6,-39.6]] },
      y: 12.6,
      h: 0.5,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, color: '6d7074', over: 0.1 }
    },
    {
      of: { ring: [[-23,44.6],[27.4,41.2],[26.4,31.4],[-10,33.4],[-14,3.2],[-27.7,3.1]] },
      h: 7.6,
      floors: [4,3.6],
      face: {
        style: 'tudor',
        bay: 5,
        w: 1.7,
        h: 0.42,
        head: 'flat',
        lights: [3,2],
        surround: 'hood',
        trim: 'b8a88c',
        frame: 'b8a88c',
        glass: '4a4f50'
      },
      base: { h: 0.9 },
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'hip', pitch: 32, color: '6d7074', over: 0.3 }
    },
    {
      of: { ring: [[-13.4,33.2],[9,31.7],[7.2,10.2],[-15,9.6]] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'tudor',
        bay: 5,
        w: 1.7,
        h: 0.42,
        head: 'flat',
        lights: [3,2],
        surround: 'hood',
        trim: 'b8a88c',
        frame: 'b8a88c',
        glass: '4a4f50'
      },
      base: { h: 0.9 },
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'hip', pitch: 22, color: '6d7074', over: 0.3 }
    },
    {
      of: { ring: [[28,53.5],[36.1,52.8],[33.5,30.3],[25.4,31]] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.6,
        w: 1.7,
        h: 0.42,
        head: 'flat',
        lights: [3,2],
        surround: 'hood',
        trim: 'b8a88c',
        frame: 'b8a88c',
        glass: '4a4f50'
      },
      base: { h: 0.9 },
      cornice: 'simple',
      corniceColor: 'b8a88c',
      roof: { type: 'gable', pitch: 38, color: '6d7074', over: 0.3 }
    },
    { of: 'plan', grow: 4, hidden: true, h: 0.5, y: 0.02 }
  ],
  parts: [
    {
      t: 'turned',
      at: [-31.7,-42.2],
      slot: 'wall',
      color: 'a3957f',
      n: 8,
      deg: 11.25,
      capBottom: false,
      layers: [[-3,9.6],[6.4,8.16]]
    },
    {
      t: 'turned',
      at: [-31.7,-42.2],
      slot: 'wall',
      color: 'a3957f',
      n: 16,
      deg: 11.25,
      layers: [[-3,9.85],[1,9.25],[6.2,8.2],[6.6,7.8999999999999995]],
      near: 1
    },
    {
      t: 'turned',
      at: [-1.6,-45.2],
      slot: 'wall',
      color: 'a3957f',
      n: 8,
      deg: 11.25,
      capBottom: false,
      layers: [[-3,9.1],[6.4,7.659999999999999]]
    },
    {
      t: 'turned',
      at: [-1.6,-45.2],
      slot: 'wall',
      color: 'a3957f',
      n: 16,
      deg: 11.25,
      layers: [[-3,9.35],[1,8.75],[6.2,7.699999999999999],[6.6,7.3999999999999995]],
      near: 1
    },
    {
      t: 'turned',
      at: [28.7,-47.2],
      slot: 'wall',
      color: 'a3957f',
      n: 8,
      deg: 11.25,
      capBottom: false,
      layers: [[-3,9.1],[6.4,7.659999999999999]]
    },
    {
      t: 'turned',
      at: [28.7,-47.2],
      slot: 'wall',
      color: 'a3957f',
      n: 16,
      deg: 11.25,
      layers: [[-3,9.35],[1,8.75],[6.2,7.699999999999999],[6.6,7.3999999999999995]],
      near: 1
    },
    {
      t: 'turned',
      at: [31.3,-9.5],
      slot: 'wall',
      color: 'a3957f',
      n: 8,
      deg: 11.25,
      capBottom: false,
      layers: [[-3,9.1],[6.4,7.659999999999999]]
    },
    {
      t: 'turned',
      at: [31.3,-9.5],
      slot: 'wall',
      color: 'a3957f',
      n: 16,
      deg: 11.25,
      layers: [[-3,9.35],[1,8.75],[6.2,7.699999999999999],[6.6,7.3999999999999995]],
      near: 1
    },
    {
      t: 'turned',
      at: [-28.6,-4.8],
      slot: 'wall',
      color: 'a3957f',
      n: 8,
      deg: 11.25,
      capBottom: false,
      layers: [[-3,9.1],[6.4,7.659999999999999]]
    },
    {
      t: 'turned',
      at: [-28.6,-4.8],
      slot: 'wall',
      color: 'a3957f',
      n: 16,
      deg: 11.25,
      layers: [[-3,9.35],[1,8.75],[6.2,7.699999999999999],[6.6,7.3999999999999995]],
      near: 1
    },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 15.6, w: 6.4, h: 8.4, y: 0, d: 0.5, color: 'a3957f' },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 3,
      x: 15.6,
      y: 0,
      d: 0.52,
      w: 3.6,
      h: 5.8,
      head: 'pointed',
      lights: [1,1],
      glass: '3a332b',
      trim: 'b8a88c'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.2,
      y: 4,
      w: 2.3,
      h: 6,
      head: 'pointed',
      lights: [3,3],
      trim: 'b8a88c',
      glass: '4a4f50'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 2,
      x: 8.4,
      y: 4,
      w: 2.3,
      h: 6,
      head: 'pointed',
      lights: [3,3],
      trim: 'b8a88c',
      glass: '4a4f50'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 1,
      x: 17,
      y: 4,
      w: 1.6,
      h: 6.2,
      head: 'pointed',
      lights: [2,3],
      trim: 'b8a88c',
      glass: '4a4f50'
    },
    {
      near: 1,
      t: 'window',
      mass: 0,
      edge: 1,
      x: 22,
      y: 4,
      w: 1.6,
      h: 6.2,
      head: 'pointed',
      lights: [2,3],
      trim: 'b8a88c',
      glass: '4a4f50'
    },
    { near: 1, t: 'door', mass: 1, edge: 15, w: 1.2, h: 2.4, y: 1.2, head: 'round' },
    {
      near: 1,
      t: 'chimneys',
      at: [[-14,2,16.6,2.4,1.2,-4],[-4,1.6,17,2.4,1.2,-4],[7,1,16.6,2.4,1.2,-4],[18,0.6,17,2.4,1.2,-4],[27.4,4,16.4,1.2,2.2,-4],[26.2,-22,16.4,1.2,2.4,-5],[25.2,-33,16.4,1.2,2.4,-5],[10,-37.6,16.4,2.4,1.2,-4],[-14,-35.8,16.4,2.4,1.2,-4],[-26,-16,16.2,1.2,2.4,-5],[-27,-28,16.2,1.2,2.4,-5],[-21,24,13.6,1,2,-5],[2,38,13,2,1,-4],[-16,40,13,2,1,-4]],
      color: 'aa9b84',
      pots: 0
    },
    { t: 'flag', at: [31.3,17,-9.5], h: 8, color: 'c23a3a' },
    {
      near: 2,
      t: 'turned',
      at: [19.4,-4.4],
      slot: 'wall',
      color: 'a3957f',
      n: 8,
      deg: 0,
      layers: [[-1,1.9],[15.4,1.9],[15.5,2.1],[16.2,2.1]]
    },
    { near: 2, t: 'bands', mass: 0, ys: [9], h: 0.22, out: 0.08, color: 'b8a88c' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
