// Palace of the Marqués de Dos Aguas: The palace of the Marquis of Dos Aguas in Valencia: walls painted in ochre and grey marbling, windows in heavy white stone frames, square corner towers, and a carved alabaster doorway with a niche above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_the_marques_de_dos_aguas',
  title: 'Palace of the Marqués de Dos Aguas',
  anchor: [-0.37482859,39.47252642],
  heading: -79.69515353,
  description: 'The palace of the Marquis of Dos Aguas in Valencia: walls painted in ochre and grey marbling, windows in heavy white stone frames, square corner towers, and a carved alabaster doorway with a niche above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[30.16,-4.5],[26.24,-5.42],[27.94,-14.17],[17.09,-17.11],[15.22,-10.67],[10.8,-11.75],[12.35,-17.42],[8.35,-18.8],[6.49,-10.97],[-12.89,-14.47],[-19.79,-15.09],[-19.85,-14.14],[-29.95,-13.01],[-26.8,0.47],[-21.1,16.31],[-14.51,13.94],[-12.78,18.31],[21.52,18.86]]
    }
  ],
  parts: []
};

const design = {
  front: 16,
  ground: false,
  tone: { wall: 'c38a54', wall2: '9d9a95', trim: 'e9e1cf', roof: 'a5694a', base: '9d9a95', glass: '3c4348', door: '3a2a1e' },
  mat: { wall: 'stucco', wall2: 'stone_marble', roof: 'tile_ceramic', trim: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 17.5,
      floors: [5,4.6,4.6,3.3],
      face: {
        bay: 4.6,
        w: 1.5,
        h: 0.66,
        surround: 'pediment',
        head: 'segment',
        trim: 'e9e1cf',
        frame: 'e9e1cf',
        glass: '3c4348',
        lights: [2,3],
        rows: { "0": { h: 0.5, w: 1.3, surround: 'flat', head: 'flat' }, "3": { h: 0.45, w: 1.2, surround: 'flat' } }
      },
      base: { h: 3.4, out: 0.14, color: '9d9a95' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9, coping: 'e9e1cf' }
    },
    {
      of: { rect: [-19.6,13.4,6.4,6.4,-17] },
      y: 17.5,
      h: 5.6,
      floors: 1,
      face: {
        bay: 6,
        w: 1.5,
        h: 0.62,
        surround: 'pediment',
        head: 'segment',
        trim: 'e9e1cf',
        frame: 'e9e1cf',
        glass: '3c4348',
        lights: [2,3],
        n: 1
      },
      quoins: 'e9e1cf',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { rect: [19.4,15.4,6.4,6.4,8] },
      y: 17.5,
      h: 5.6,
      floors: 1,
      face: {
        bay: 6,
        w: 1.5,
        h: 0.62,
        surround: 'pediment',
        head: 'segment',
        trim: 'e9e1cf',
        frame: 'e9e1cf',
        glass: '3c4348',
        lights: [2,3],
        n: 1
      },
      quoins: 'e9e1cf',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { rect: [24.2,-9.4,5.8,5.8,12] },
      y: 17.5,
      h: 5.6,
      floors: 1,
      face: {
        bay: 6,
        w: 1.5,
        h: 0.62,
        surround: 'pediment',
        head: 'segment',
        trim: 'e9e1cf',
        frame: 'e9e1cf',
        glass: '3c4348',
        lights: [2,3],
        n: 1
      },
      quoins: 'e9e1cf',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    }
  ],
  parts: [
    { t: 'balcony', mass: 0, edge: 16, u: 0.14, y: 5.1, w: 2.8, depth: 0.8 },
    { t: 'balcony', mass: 0, edge: 16, u: 0.3, y: 5.1, w: 2.8, depth: 0.8 },
    { t: 'balcony', mass: 0, edge: 16, u: 0.72, y: 5.1, w: 2.8, depth: 0.8 },
    { t: 'balcony', mass: 0, edge: 16, u: 0.86, y: 5.1, w: 2.8, depth: 0.8 },
    { t: 'relief', mass: 0, edge: 16, u: 0.52, w: 7.4, y: 0, h: 6.8, d: 0.3, color: 'e9e1cf' },
    { t: 'relief', mass: 0, edge: 16, u: 0.52, w: 5, y: 6.8, h: 5.4, d: 0.34, color: 'e9e1cf' },
    {
      t: 'front',
      mass: 0,
      edge: 16,
      u: 0.52,
      y: 12.2,
      w: 5,
      h: 2.6,
      shape: 'baroque',
      thick: 0.4,
      out: 0.4,
      color: 'e9e1cf'
    },
    { t: 'door', mass: 0, edge: 16, u: 0.52, w: 2.8, h: 5.2, head: 'round', color: '2e231a' },
    { t: 'relief', mass: 0, edge: 16, u: 0.52, w: 1.7, y: 8, h: 3.4, d: 0.5, slot: 'glass', color: '4a3b30' },
    { t: 'balcony', mass: 0, edge: 16, u: 0.52, y: 7.2, w: 3.4, depth: 1 },
    {
      t: 'turned',
      at: [2.4359999999999977,19.062],
      layers: [[0.2,0.69],[1.3499999999999999,0.8624999999999999],[2.73,0.40249999999999997],[3.42,0.05]],
      color: 'e9e1cf',
      slot: 'trim',
      n: 7
    },
    {
      t: 'turned',
      at: [7.6359999999999975,19.062],
      layers: [[0.2,0.69],[1.3499999999999999,0.8624999999999999],[2.73,0.40249999999999997],[3.42,0.05]],
      color: 'e9e1cf',
      slot: 'trim',
      n: 7
    },
    {
      t: 'turned',
      at: [2.8359999999999976,19.062],
      layers: [[5.6,0.48],[6.3999999999999995,0.6000000000000001],[7.359999999999999,0.27999999999999997],[7.84,0.05]],
      color: 'e9e1cf',
      slot: 'trim',
      n: 7
    },
    {
      t: 'turned',
      at: [7.235999999999998,19.062],
      layers: [[5.6,0.48],[6.3999999999999995,0.6000000000000001],[7.359999999999999,0.27999999999999997],[7.84,0.05]],
      color: 'e9e1cf',
      slot: 'trim',
      n: 7
    },
    {
      t: 'turned',
      at: [5.035999999999998,19.062],
      layers: [[11.6,0.48],[12.4,0.6000000000000001],[13.36,0.27999999999999997],[13.84,0.05]],
      color: 'e9e1cf',
      slot: 'trim',
      n: 7
    },
    { t: 'statue', at: [5.1,19.3], y: 8.1, h: 2.6, pedestal: [0.8,0.3], color: 'e9e1cf' }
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
