// Willard Library: The 1885 Willard Library in Evansville: a Victorian Gothic block of red brick with many white stone bands and arched windows, steep slate roofs with white-edged gables, and a central entrance tower with a tall pointed gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'willard_library',
  title: 'Willard Library',
  anchor: [-87.57404164,37.97835546],
  heading: 0,
  description: 'The 1885 Willard Library in Evansville: a Victorian Gothic block of red brick with many white stone bands and arched windows, steep slate roofs with white-edged gables, and a central entrance tower with a tall pointed gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[13.22,11.4],[13.22,-11.67],[-11.96,-11.67],[-11.96,-2.49],[-12.9,0.34],[-12.2,2.69],[-12.2,11.16]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: '96584a', trim: 'e0dbcd', roof: '6a6c72', base: 'a9a395', glass: '2e3841', door: '4a2e22' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [1.6,4.8,4.6],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.1,
        h: 0.7,
        head: 'round',
        surround: 'arch',
        frame: 'eeeade',
        edge: 0.6,
        rows: { "0": { style: 'georgian', w: 1, h: 0.5, surround: 'none' } }
      },
      base: { h: 1.6, out: 0.14 },
      cornice: 'corbel',
      corniceColor: 'e0dbcd',
      dentils: true,
      roof: { type: 'hip', pitch: 46, over: 0.35 }
    },
    {
      of: { rect: [-11.6,0,6.4,3.8,270] },
      y: 0.02,
      h: 15.6,
      floors: [1.6,4.8,4.6,4.6],
      face: { style: 'arched', n: 2, w: 1, h: 0.68, head: 'round', surround: 'arch', frame: 'eeeade', edge: 0.5 },
      base: { h: 1.6, out: 0.14 },
      courses: [2,3],
      cornice: 'corbel',
      corniceColor: 'e0dbcd',
      roof: { type: 'gable', pitch: 66, dir: 0, over: 0.25, verge: 'coped', gableColor: '96584a' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [2.9,4.5,7.5,9.1], h: 0.22, out: 0.05, color: 'e0dbcd' },
    { t: 'bands', mass: 1, ys: [2.9,4.5,7.5,9.1,12.2,13.8], h: 0.22, out: 0.05, color: 'e0dbcd' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 15.9,
      w: 1.4,
      h: 2.6,
      head: 'pointed',
      frame: 'eeeade',
      lights: [2,2],
      surround: 'arch'
    },
    {
      t: 'gate',
      at: [-15.4,0],
      deg: 270,
      y: 1.6,
      w: 4,
      h: 3.8,
      thick: 0.5,
      color: '96584a',
      arches: [{"w":2.5,"h":3.4,"head":"pointed"}],
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.3, color: '6a6c72' },
      trim: 'e0dbcd'
    },
    { t: 'box', at: [-14.4,0,-1.75], size: [2.2,5.4,0.45], color: '96584a' },
    { t: 'box', at: [-14.4,0,1.75], size: [2.2,5.4,0.45], color: '96584a' },
    { t: 'box', at: [-14.6,0,0], size: [2.6,1.6,4], color: 'a9a395' },
    { t: 'door', mass: 1, edge: 0, y: 1.6, w: 1.9, h: 3, head: 'pointed' },
    { t: 'box', at: [-16.4,0,0], size: [1,1.2,2.6], color: 'a9a395' },
    { t: 'box', at: [-17.4,0,0], size: [1,0.8,2.6], color: 'a9a395' },
    { t: 'box', at: [-18.4,0,0], size: [1,0.4,2.6], color: 'a9a395' },
    { t: 'rods', color: 'd8d4c8', lines: [[[-18.8,1,-1.3],[-15.8,2.6,-1.3],0.06],[[-18.8,1,1.3],[-15.8,2.6,1.3],0.06]] },
    { t: 'gable', mass: 0, edge: 5, u: 0.5, w: 3.8, h: 1.2, rise: 2.8, out: 0.12, window: true, trim: 'eeeade' },
    { t: 'gable', mass: 0, edge: 5, u: 0.5, w: 3.8, h: 1.2, rise: 2.8, out: 0.12, window: true, trim: 'eeeade' },
    { t: 'gable', mass: 0, edge: 6, u: 0.5, w: 3.8, h: 1.2, rise: 2.8, out: 0.12, window: true, trim: 'eeeade' },
    { t: 'gable', mass: 0, edge: 0, u: 0.5, w: 3.8, h: 1.2, rise: 2.8, out: 0.12, window: true, trim: 'eeeade' },
    { t: 'gable', mass: 0, edge: 2, u: 0.5, w: 3.8, h: 1.2, rise: 2.8, out: 0.12, window: true, trim: 'eeeade' },
    { t: 'gable', mass: 0, edge: 2, u: 0.5, w: 3.6, h: 1.2, rise: 2.6, out: 0.12, window: true, trim: 'eeeade' },
    {
      t: 'chimneys',
      at: [[-6,-7,17.6,0.9,0.9],[6,-5,17.8,0.9,0.9],[6,6,17.8,0.9,0.9],[-6,7,17.4,0.9,0.9]],
      color: '8c5244'
    },
    { t: 'finial', at: [-11.6,0], y: 22.6, h: 1.4, kind: 'spire' }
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
