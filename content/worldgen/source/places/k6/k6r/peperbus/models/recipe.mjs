// Peperbus: The Peperbus (pepper pot) in Fraserburg, South Africa: a white six-sided market house with a bell-shaped cap carrying a small arched belfry.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peperbus',
  title: 'Peperbus',
  anchor: [21.51227349,-31.91343188],
  heading: 75.964,
  description: 'The Peperbus (pepper pot) in Fraserburg, South Africa: a white six-sided market house with a bell-shaped cap carrying a small arched belfry.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-1.76,-2.82],[-3.42,-0.37],[-1.52,3.51],[2.48,3.2],[3.89,0.67],[1.98,-3.19]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e9e6dc', trim: 'f3f1ea', roof: 'ddd9ce', base: '8a8072', glass: '22282c', door: '3b3029' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime', base: 'stone_sandstone' },
  masses: [
    { of: 'plan', grow: 0.7, h: 0.7, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: -0.15,
      y: 0.7,
      h: 5.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'saucer', rise: 1.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, w: 0.95, h: 2.4 },
    { t: 'rose', mass: 1, edge: 2, y: 3.9, r: 0.4, petals: 6 },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      y: 0.9,
      w: 1.25,
      h: 3.6,
      head: 'round',
      lights: [1,1],
      glass: 'dcd8cd',
      frame: 'f3f1ea',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 0.9,
      w: 1.25,
      h: 3.6,
      head: 'round',
      lights: [1,1],
      glass: 'dcd8cd',
      frame: 'f3f1ea',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 1,
      edge: 5,
      y: 0.9,
      w: 1.25,
      h: 3.6,
      head: 'round',
      lights: [1,1],
      glass: 'dcd8cd',
      frame: 'f3f1ea',
      surround: 'arch'
    },
    {
      t: 'tower',
      at: [0,0],
      y: 7.15,
      n: 6,
      r: 1.5,
      h: 2.9,
      stages: [1],
      belfry: { n: 1, w: 0.6, h: 0.72, head: 'round' },
      cornice: 'classical',
      top: 'saucer',
      topH: 0.75,
      topColor: 'ddd9ce',
      finial: 'ball'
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
