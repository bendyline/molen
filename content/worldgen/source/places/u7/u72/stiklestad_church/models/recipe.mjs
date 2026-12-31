// Stiklestad Church: Stiklestad Church: a stone church with rough grey walls, very steep orange-red tile roofs, a lower chancel, dark timbered gables and a slender dark wooden spire over the west end of the nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stiklestad_church',
  title: 'Stiklestad Church',
  anchor: [11.56021768,63.79692785],
  heading: 108.43494882,
  description: 'Stiklestad Church: a stone church with rough grey walls, very steep orange-red tile roofs, a lower chancel, dark timbered gables and a slender dark wooden spire over the west end of the nave.',
  estimates: ["Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[9.01,-12.1],[-6.25,-11.19],[-4.7,16.38],[10.55,15.46]] },
    { ring: [[6.3,-11.89],[5.71,-21.15],[-4.12,-20.65],[-3.54,-11.4]] },
    { ring: [[7.01,15.67],[-1.03,16.12],[-0.74,21.17],[7.3,20.71]] },
    { ring: [[-5.75,-0.93],[-10.54,-0.72],[-10.25,5.99],[-5.33,5.74]] },
    { ring: [[10.51,-12.19],[10.26,-16.69],[6.05,-16.39],[6.3,-11.89]] }
  ]
};

const design = {
  ground: false,
  tone: { wall: '99958a', trim: 'c9c2b4', roof: 'b05a38', base: '77736a', glass: '2a2e30', door: '3a2a20' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'part:0',
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 5.4, w: 1, h: 0.3, sillAt: 0.5, surround: 'arch', frame: 'e8e4da' },
      base: { h: 0.6 },
      cornice: 'eaves',
      corniceColor: '4a3226',
      roof: { type: 'gable', pitch: 52, dir: 88, over: 0.35, gableColor: '4a3226', verge: 'board' }
    },
    {
      of: 'part:1',
      h: 5.8,
      floors: 1,
      face: { style: 'romanesque', bay: 5.4, w: 1, h: 0.3, sillAt: 0.5, surround: 'arch', frame: 'e8e4da' },
      cornice: 'eaves',
      corniceColor: '4a3226',
      roof: { type: 'gable', pitch: 52, dir: 88, over: 0.35, gableColor: '4a3226', verge: 'board' },
      y: 0.02
    },
    {
      of: 'part:2',
      h: 4,
      floors: 1,
      face: 'slits',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 88, over: 0.3, gableColor: '99958a' },
      y: 0.02
    },
    {
      of: 'part:3',
      h: 2.9,
      floors: 1,
      face: 'slits',
      color: 'e4e0d4',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4 },
      y: 0.02
    },
    {
      of: 'part:4',
      h: 2.8,
      floors: 1,
      face: 'slits',
      color: 'e4e0d4',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [2.7,10.5],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: '4a3226',
      layers: [[14,2.1920310216782974],[19.6,2.1920310216782974]]
    },
    {
      t: 'turned',
      at: [2.7,10.5],
      n: 4,
      deg: 43,
      slot: 'wall',
      color: '2c2a2a',
      layers: [[19.6,2.8284271247461903],[20.3,2.4041630560342617],[20.5,1.697056274847714]]
    },
    {
      t: 'turned',
      at: [2.7,10.5],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: '302e30',
      layers: [[20.4,1.3],[22.4,0.75],[26,0.07]]
    },
    { t: 'finial', at: [2.7,26,10.5], h: 1.8, kind: 'vane' },
    { t: 'door', mass: 3, edge: 3, w: 1.1, h: 2 },
    { t: 'door', mass: 0, edge: 1, x: 7, w: 1.4, h: 2.4, head: 'round', surround: 'arch' }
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
