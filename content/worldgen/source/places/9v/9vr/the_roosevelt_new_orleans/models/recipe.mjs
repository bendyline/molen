// The Roosevelt New Orleans: The Roosevelt, begun as the Grunewald: tall pale brick towers with close rows of windows and a heavy projecting cornice over a stone base, with the older red-brown block behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_roosevelt_new_orleans',
  title: 'The Roosevelt New Orleans',
  anchor: [-90.07224547,29.95392021],
  heading: -45.69,
  description: 'The Roosevelt, begun as the Grunewald: tall pale brick towers with close rows of windows and a heavy projecting cornice over a stone base, with the older red-brown block behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-62.46,-46.02],[-58.41,-32.61],[-57.32,-32.6],[-34.66,45.42],[62.65,46.97],[54.75,-26.67],[56.58,-26.66],[54.26,-46.44],[-4.09,-47.32],[-4.12,-45.13]]
    },
    {
      ring: [[12.64,6.48],[18.87,5.82],[18.42,-2.05],[23.17,-2.36],[20.38,-28.55],[32.47,-29.87],[35.99,-3.3],[47.54,-4.44],[45.02,-23.32],[55.08,-23.37],[54.75,-26.67],[56.58,-26.66],[54.26,-46.44],[-4.09,-47.32],[-4.12,-45.13],[-2.86,-43.1],[8.54,-2.53],[11.29,-2.32]]
    },
    {
      ring: [[42.92,-1.39],[42.22,-3.96],[40.03,-3.62],[40.36,-1.06],[33.21,-0.22],[35.63,27.06],[23.92,26.93],[23.69,46.31],[62.65,46.97],[60.68,27.91],[53,27.82],[51.85,16.64],[53.69,16.3],[52.03,2.38],[47.99,3.07],[46.96,-2.44]]
    },
    {
      ring: [[-62.46,-46.02],[-58.41,-32.61],[-57.32,-32.6],[-43.61,14.04],[-24.33,8.23],[-35.07,-27.2],[-5.61,-27.04],[1,-28.78],[-2.86,-43.1],[-4.12,-45.13]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: {
    wall: 'ded6c2',
    wall2: 'c3b69c',
    trim: 'eee8d8',
    roof: '6a6a68',
    base: 'b9ac94',
    glass: '2b333c',
    door: '35261c',
    gold: 'c9a14c'
  },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: [5.5,4,4],
      slot: 'wall2',
      face: { style: 'classical', bay: 4.6, w: 2.2, h: 0.62, rows: { "0": { style: 'shop' } } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'plan:1',
      grow: -0.05,
      y: 13.5,
      h: 46.5,
      floors: 13,
      base: false,
      face: { style: 'georgian', bay: 3.2, w: 1.25, h: 0.62, surround: 'lintel', trim: 'eee8d8', frame: '6d6a62' },
      courses: [1,11],
      cornice: 'classical',
      corniceScale: 2.1,
      dentils: true,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'plan:2',
      grow: -0.09,
      y: 13.5,
      h: 42.5,
      floors: 12,
      base: false,
      face: { style: 'georgian', bay: 3.2, w: 1.25, h: 0.62, surround: 'lintel', trim: 'eee8d8', frame: '6d6a62' },
      courses: [1,10],
      cornice: 'classical',
      corniceScale: 2.1,
      dentils: true,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'plan:3',
      grow: -0.3,
      y: 13.5,
      h: 30.5,
      floors: 8,
      base: false,
      color: 'a06f58',
      face: { style: 'georgian', bay: 3.3, w: 1.2, h: 0.6 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'canopy', edge: 3, u: 0.62, w: 16, depth: 3.6, y: 4.6, color: '2a2623' },
    { t: 'door', edge: 3, u: 0.62, w: 4, h: 4, steps: 0, color: '35261c' },
    { t: 'door', edge: 3, u: 0.585, w: 2.4, h: 3.8, steps: 0, color: '35261c' },
    { t: 'door', edge: 3, u: 0.655, w: 2.4, h: 3.8, steps: 0, color: '35261c' },
    { near: 1, t: 'flag', at: [20,49.5], y: 5.4, h: 4 },
    { near: 1, t: 'flag', at: [30,49.5], y: 5.4, h: 4 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
