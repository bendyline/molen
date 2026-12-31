// Uppsala Castle: Uppsala Castle: two joined wings of the castle that Gustav Vasa began in 1549, plastered salmon pink over a grey base, under long dark sheet-metal roofs, with a round domed tower at each outer corner. The low ruins of the older castle continue the south wing to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'uppsala_castle',
  title: 'Uppsala Castle',
  anchor: [17.6354209,59.8537555],
  heading: 157,
  description: 'Uppsala Castle: two joined wings of the castle that Gustav Vasa began in 1549, plastered salmon pink over a grey base, under long dark sheet-metal roofs, with a round domed tower at each outer corner. The low ruins of the older castle continue the south wing to the west.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[88.43,-57.33],[88.85,-57.16],[90.83,-57.62],[92.47,-58.39],[94.59,-59.94],[96.71,-62.62],[97.53,-64.56],[97.91,-68.14],[97.72,-70.01],[97.15,-71.72],[95.86,-74.06],[94.55,-75.59],[92.24,-77.06],[89.9,-78.06],[87.59,-78.39],[85.05,-78.16],[82.69,-77.21],[80.74,-76.08],[79.67,-75.07],[78.06,-72.82],[77,-70.33],[62.95,-70.6],[62.85,-69.99],[0.43,-71.07],[-0.08,-72.92],[-1.06,-74.47],[-2.42,-75.87],[-3.96,-76.85],[-5.67,-77.41],[-7.57,-77.56],[-9.44,-77.38],[-11.21,-76.66],[-13.88,-74.21],[-14.91,-72.53],[-15.34,-70.76],[-14.97,-67.02],[-14.2,-65.39],[-11.55,-62.8],[-9.95,-61.95],[-8.18,-61.53],[-5.64,-61.75],[-6.05,-43.52],[-7,64.24],[-9.14,64.31],[-11.13,64.77],[-13.02,65.76],[-15.69,68.21],[-16.88,70.63],[-17.14,73.94],[-16.4,77.19],[-14.56,79.76],[-11.82,81.74],[-8.55,82.48],[-5.22,81.93],[-2.23,80.27],[-0.11,77.58],[0.82,74.24],[0.85,72.63],[0.45,70.5],[4.96,70.62],[6.15,-38.51],[14.9,-38.38],[15.14,-43.17],[42.05,-42.49],[42.34,-55.07],[62.73,-54.73],[62.64,-37.66],[87.9,-36.88]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  bury: 5,
  tone: {
    wall: 'd99677',
    wall2: 'b9b3a6',
    trim: 'e3d8c6',
    roof: '4a5059',
    base: 'b3ada0',
    glass: '3a434b',
    door: '5a4032',
    gold: '3f4348'
  },
  mat: { wall: 'stucco', wall2: 'plaster_lime', roof: 'metal_painted', base: 'stone_granite', trim: 'plaster_lime' },
  masses: [
    { of: 'plan', h: 1, floors: 1, hidden: true },
    {
      of: { ring: [[5,70.6],[6.2,-43],[-6.05,-43.5],[-7,70.4]] },
      h: 18.5,
      floors: [4.6,2.9,5.6,4.4],
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.45,
        h: 0.62,
        lights: [3,4],
        surround: 'flat',
        trim: 'cf8a6c',
        rows: { "1": { w: 1.1, h: 0.5, lights: [2,2] }, "3": { w: 1.25, h: 0.5, lights: [3,3] } }
      },
      faces: {
        "3": {
          style: 'classical',
          bay: 4,
          w: 1.45,
          h: 0.62,
          lights: [3,4],
          surround: 'flat',
          trim: 'cf8a6c',
          rows: { "0": { skip: [1] }, "1": { w: 1.1, h: 0.5, lights: [2,2] }, "3": { w: 1.25, h: 0.5, lights: [3,3] } }
        }
      },
      base: { h: 1, out: 0.14 },
      cornice: 'classical',
      corniceColor: 'd9d2c2',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 34, over: 0.3, verge: 'board', trim: '4a5059' }
    },
    {
      of: { ring: [[42.05,-42.49],[42.55,-70.13],[-5.5,-71.31],[-6.05,-42.5]] },
      h: 18.9,
      floors: [4.6,2.9,5.6,4.4],
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.45,
        h: 0.62,
        lights: [3,4],
        surround: 'flat',
        trim: 'cf8a6c',
        rows: { "1": { w: 1.1, h: 0.5, lights: [2,2] }, "3": { w: 1.25, h: 0.5, lights: [3,3] } }
      },
      base: { h: 1, out: 0.14 },
      cornice: 'classical',
      corniceColor: 'd9d2c2',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 33, over: 0.3 }
    },
    {
      of: { circle: [-8.2,73.3,9.1,18,0] },
      h: 22,
      floors: [4.6,2.9,5.6,4.4,4.5],
      face: {
        style: 'classical',
        bay: 4.7,
        w: 1.3,
        h: 0.62,
        lights: [3,4],
        surround: 'flat',
        trim: 'cf8a6c',
        rows: { "1": { w: 1.1, h: 0.5, lights: [2,2] }, "3": { w: 1.25, h: 0.5, lights: [3,3] } }
      },
      cornice: 'classical',
      corniceColor: 'd9d2c2',
      corniceScale: 0.8,
      roof: { type: 'dome', rise: 5.8, over: 0.2 }
    },
    {
      of: { circle: [-7.3,-69.5,8.6,18,0] },
      h: 22,
      floors: [4.6,2.9,5.6,4.4,4.5],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.3,
        h: 0.62,
        lights: [3,4],
        surround: 'flat',
        trim: 'cf8a6c',
        rows: { "1": { w: 1.1, h: 0.5, lights: [2,2] }, "3": { w: 1.25, h: 0.5, lights: [3,3] } }
      },
      cornice: 'classical',
      corniceColor: 'd9d2c2',
      corniceScale: 0.8,
      roof: { type: 'dome', rise: 5.6, over: 0.2 }
    },
    {
      of: { ring: [[42.9,-70.7],[0.5,-71.85],[0.5,-70.6],[42.9,-69.4]] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 5.4, w: 1.9, h: 0.6, surround: 'none' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: 'b9b3a6' }
    },
    {
      of: { ring: [[-6.75,-61],[-7.7,64.5],[-6.6,64.5],[-5.6,-61]] },
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.6, surround: 'none' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: 'b9b3a6' }
    },
    {
      of: { rect: [52.6,-62.4,20.6,15,1] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      color: 'a9866a',
      face: { style: 'arched', bay: 5, w: 1.8, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, color: '9a9488' }
    }
  ],
  parts: [
    { t: 'finial', at: [-8.2,27.7,73.3], h: 2, kind: 'ball', color: '3f4348' },
    { t: 'finial', at: [-7.3,27.5,-69.5], h: 2, kind: 'ball', color: '3f4348' },
    {
      t: 'chimneys',
      near: 1,
      at: [[-0.6,50,26.2,1.6,1,90],[-0.4,22,26.2,1.6,1,90],[-0.2,-8,26.2,1.6,1,90],[0,-32,26.2,1.6,1,90],[10,-57,30,1.6,1.2],[28,-56.6,30,1.6,1.2]],
      color: 'c98a6e'
    },
    { t: 'portal', near: 1, mass: 1, edge: 0, x: 57, w: 4.6, h: 6, d: 0.7, doorW: 2.2, doorH: 3.6, rise: 1.1 },
    { t: 'portal', near: 1, mass: 1, edge: 0, x: 95, w: 3.6, h: 4.6, d: 0.5, doorW: 1.7, doorH: 2.9 },
    { t: 'door', mass: 1, edge: 2, x: 6, w: 1.8, h: 3.1, steps: 4 },
    { t: 'door', mass: 2, edge: 3, x: 20, w: 2, h: 3.2, steps: 3, hood: 'pediment' },
    { t: 'dormers', near: 1, mass: 2, edge: 3, n: 3, w: 1.6, h: 1.7, in: 2.4 },
    { t: 'dormers', near: 1, mass: 1, edge: 0, n: 8, w: 1.4, h: 1.5, in: 2 },
    {
      t: 'wall',
      y: 0,
      path: [[63.2,-70.4],[76.6,-70.2],[79.5,-74.6],[84.2,-77.6],[90.2,-77.6],[95.4,-74],[97.2,-68],[95.6,-62],[91,-58.2],[87,-57.4],[86,-38.6],[63.4,-39.6],[63.2,-55]],
      closed: true,
      thick: 1.8,
      h: [5.5,7,6,8,5,7.5,4.5,6,3,5,4,6,3],
      ragged: 0.35,
      step: 2.2,
      color: 'b08468',
      slot: 'wall2'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
