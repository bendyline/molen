// Selimiye Barracks: The Selimiye Barracks in Üsküdar, Istanbul: an immense cream-colored quadrangle of four storeys under red tile roofs, with a tall stepped tower capped by a small dome at each corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'selimiye_barracks',
  title: 'Selimiye Barracks',
  anchor: [29.01594919,41.00813608],
  heading: 28.957,
  description: 'The Selimiye Barracks in Üsküdar, Istanbul: an immense cream-colored quadrangle of four storeys under red tile roofs, with a tall stepped tower capped by a small dome at each corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-126.09,92.26],[-125.95,95.78],[129.14,96.53],[129.35,-93.89],[93.44,-94.1],[93.36,-74.23],[111.92,-74.2],[109.99,82.4],[-112.75,78.69],[-110.74,-71.25],[-105.71,-71.47],[-105.62,-95.97],[-128.93,-96.22],[-129.12,92.39]]
    },
    { ring: [[-105.71,-71.47],[76.62,-74.24],[93.36,-74.23],[93.44,-94.1],[-105.62,-95.97]] },
    { ring: [[-74.13,20.5],[-75.62,-15.24],[-89.51,-14.76],[-88.03,20.98]] },
    { ring: [[80.4,14.05],[93.62,14.2],[93.7,-17.77],[80.48,-17.93]] },
    { ring: [[72.28,-30.9],[82.06,-30.9],[82.03,-38.86],[72.25,-38.86]] }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd9c89c', trim: 'e8e0cc', roof: 'a8503a', base: 'b5a887', glass: '39424a', door: '4a3424' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 18,
      floors: [5,4.6,4.4,4],
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      courtFace: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      base: { h: 1.6 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: 'plan:1',
      h: 17.9,
      floors: [5,4.6,4.4,4],
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      courtFace: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      base: { h: 1.6 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: 'plan:2',
      h: 10,
      floors: 2,
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      courtFace: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      base: { h: 1.6 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: 'plan:3',
      h: 10,
      floors: 2,
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      courtFace: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      base: { h: 1.6 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: 'plan:4',
      h: 7,
      floors: 1,
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      courtFace: {
        style: 'classical',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        surround: 'flat',
        lights: [2,3],
        glass: '39424a',
        trim: 'e8e0cc',
        rows: { "0": { style: 'arched', w: 1.8, h: 0.55, surround: 'arch' } }
      },
      base: { h: 1.6 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-117.5,-84],
      w: 14,
      h: 33,
      stages: [18,5,5,5],
      shrink: 0.99,
      deg: 0,
      faces: {
        "1": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' },
        "2": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' }
      },
      belfry: { n: 2, w: 1.8, h: 0.62 },
      quoins: true,
      cornice: 'classical',
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-117.5,-84],
      y: 33,
      w: 9.4,
      h: 8,
      stages: 1,
      n: 8,
      belfry: { n: 1, w: 1.8, h: 0.68 },
      cornice: 'classical',
      top: 'dome',
      topH: 4.6,
      topColor: '8c949a',
      finial: false
    },
    {
      t: 'dome',
      at: [-117.5,-84],
      y: 45,
      r: 1.7,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 2,
      dome: '8c949a',
      color: 'e8e0cc',
      finial: 'spire',
      finialH: 2.8,
      near: 1
    },
    {
      t: 'tower',
      at: [117.5,-83],
      w: 14,
      h: 33,
      stages: [18,5,5,5],
      shrink: 0.99,
      deg: 0,
      faces: {
        "1": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' },
        "2": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' }
      },
      belfry: { n: 2, w: 1.8, h: 0.62 },
      quoins: true,
      cornice: 'classical',
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [117.5,-83],
      y: 33,
      w: 9.4,
      h: 8,
      stages: 1,
      n: 8,
      belfry: { n: 1, w: 1.8, h: 0.68 },
      cornice: 'classical',
      top: 'dome',
      topH: 4.6,
      topColor: '8c949a',
      finial: false
    },
    {
      t: 'dome',
      at: [117.5,-83],
      y: 45,
      r: 1.7,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 2,
      dome: '8c949a',
      color: 'e8e0cc',
      finial: 'spire',
      finialH: 2.8,
      near: 1
    },
    {
      t: 'tower',
      at: [117.5,85.5],
      w: 14,
      h: 33,
      stages: [18,5,5,5],
      shrink: 0.99,
      deg: 0,
      faces: {
        "1": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' },
        "2": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' }
      },
      belfry: { n: 2, w: 1.8, h: 0.62 },
      quoins: true,
      cornice: 'classical',
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [117.5,85.5],
      y: 33,
      w: 9.4,
      h: 8,
      stages: 1,
      n: 8,
      belfry: { n: 1, w: 1.8, h: 0.68 },
      cornice: 'classical',
      top: 'dome',
      topH: 4.6,
      topColor: '8c949a',
      finial: false
    },
    {
      t: 'dome',
      at: [117.5,85.5],
      y: 45,
      r: 1.7,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 2,
      dome: '8c949a',
      color: 'e8e0cc',
      finial: 'spire',
      finialH: 2.8,
      near: 1
    },
    {
      t: 'tower',
      at: [-117.5,84],
      w: 14,
      h: 33,
      stages: [18,5,5,5],
      shrink: 0.99,
      deg: 0,
      faces: {
        "1": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' },
        "2": { style: 'classical', bay: 4, w: 1.6, h: 0.6, surround: 'hood' }
      },
      belfry: { n: 2, w: 1.8, h: 0.62 },
      quoins: true,
      cornice: 'classical',
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-117.5,84],
      y: 33,
      w: 9.4,
      h: 8,
      stages: 1,
      n: 8,
      belfry: { n: 1, w: 1.8, h: 0.68 },
      cornice: 'classical',
      top: 'dome',
      topH: 4.6,
      topColor: '8c949a',
      finial: false
    },
    {
      t: 'dome',
      at: [-117.5,84],
      y: 45,
      r: 1.7,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 2,
      dome: '8c949a',
      color: 'e8e0cc',
      finial: 'spire',
      finialH: 2.8,
      near: 1
    },
    {
      t: 'portal',
      mass: 0,
      edge: 1,
      w: 14,
      h: 13,
      d: 2.4,
      doorW: 5,
      doorH: 7,
      head: 'round',
      rise: 2.4,
      roofColor: 'a8503a'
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
