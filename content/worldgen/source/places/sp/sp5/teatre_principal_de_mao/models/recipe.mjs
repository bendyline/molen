// Teatre Principal de Maó: Maó's Teatre Principal of 1829, one of the oldest opera houses in Spain: a narrow pale stone front with three rusticated arches, two floors of windows with balconies and a small crowned attic, beside a plain ochre wall, with a dark statue before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teatre_principal_de_mao',
  title: 'Teatre Principal de Maó',
  anchor: [4.2635349,39.8882662],
  heading: 8.13,
  description: 'Maó\'s Teatre Principal of 1829, one of the oldest opera houses in Spain: a narrow pale stone front with three rusticated arches, two floors of windows with balconies and a small crowned attic, beside a plain ochre wall, with a dark statue before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.72,13.12],[-10.46,20.74],[-1.17,24.27],[19.08,21.84],[18.3,14.78],[13.28,15.27],[12.86,10.69],[17.92,10.43],[16.75,-2.6],[13.77,-2.4],[14.19,-5.93],[16.59,-5.35],[17.69,-10.6],[13.86,-11.44],[14.36,-22.62],[8.55,-24.33],[7.84,-22.84],[6.68,-22.9],[6.12,-20.28],[3.04,-20.77],[2.31,-19.5],[-4.37,-20.86],[-9.78,-23.1],[-12.22,-17.43],[-1.04,-12.08],[-4.93,-3.66],[-7.87,1.62]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd9b884', wall2: 'ddd4bc', trim: 'eee8d6', roof: 'a8654a', base: 'b8ac94', glass: '2c3036', door: '2a2420' },
  mat: { wall: 'stucco', wall2: 'stone_limestone', roof: 'tile_ceramic', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [5,4.3,4.3],
      face: { style: 'georgian', bay: 4, w: 1.2 },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, top: 2.2 }
    },
    {
      of: { ring: [[-10.75,21.1],[-1.45,24.7],[0.6,19.4],[-8.7,15.8]] },
      y: 0.02,
      h: 15.2,
      floors: [6,4.8,4.4],
      slot: 'wall2',
      face: 'blank',
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 1, edge: 0, depth: 0.1, h: 5.8, n: 3, bay: 3.2, open: 4.7, w: 2.1, thick: 0.3, color: 'd2c8ae' },
    { t: 'relief', mass: 1, edge: 0, u: 0.195, y: 0, w: 2, h: 4.5, d: 0.05, color: '33291f' },
    { t: 'relief', mass: 1, edge: 0, u: 0.5, y: 0, w: 2, h: 4.5, d: 0.05, color: '33291f' },
    { t: 'relief', mass: 1, edge: 0, u: 0.805, y: 0, w: 2, h: 4.5, d: 0.05, color: '33291f' },
    { t: 'window', mass: 1, edge: 0, u: 0.2, y: 6.6, w: 1.3, h: 3.1, head: 'flat', surround: 'hood' },
    { t: 'window', mass: 1, edge: 0, u: 0.2, y: 11.4, w: 1.2, h: 2.4, head: 'flat', surround: 'lintel' },
    { t: 'balcony', mass: 1, edge: 0, u: 0.2, w: 2, depth: 0.6, y: 6.4 },
    { t: 'window', mass: 1, edge: 0, u: 0.5, y: 6.6, w: 1.3, h: 3.1, head: 'flat', surround: 'hood' },
    { t: 'window', mass: 1, edge: 0, u: 0.5, y: 11.4, w: 1.2, h: 2.4, head: 'flat', surround: 'lintel' },
    { t: 'balcony', mass: 1, edge: 0, u: 0.5, w: 2, depth: 0.6, y: 6.4 },
    { t: 'window', mass: 1, edge: 0, u: 0.8, y: 6.6, w: 1.3, h: 3.1, head: 'flat', surround: 'hood' },
    { t: 'window', mass: 1, edge: 0, u: 0.8, y: 11.4, w: 1.2, h: 2.4, head: 'flat', surround: 'lintel' },
    { t: 'balcony', mass: 1, edge: 0, u: 0.8, w: 2, depth: 0.6, y: 6.4 },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: [[0,1],[0.4,1],[0.45,0.6],[0.7,0.55],[0.72,0.25],[1,0.25]],
      w: 9.8,
      h: 2.4,
      thick: 0.4,
      finial: 'ball'
    },
    { t: 'window', mass: 0, edge: 2, u: 0.2, y: 6.4, w: 1.8, h: 6, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.36, y: 6.4, w: 1.8, h: 6, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.55, y: 6.6, w: 1.1, h: 2.4, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.72, y: 6.6, w: 1.1, h: 2.4, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.88, y: 6.6, w: 1.1, h: 2.4, head: 'flat' },
    { t: 'statue', at: [-1.6,26], h: 3, pedestal: [1.4,1.2], color: '2c2a28' },
    { t: 'boxes', slot: 'trim', color: '6a2a22', at: [[-0.3,1.4,25.3,0.9,3.4,0.16,22]] }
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
