// Perak Museum: The Perak Museum in Taiping: a white colonial building with red tiled roofs, an ornate end front with two square towers under red pyramid caps around a curved gable, and an open arched porch for carriages.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'perak_museum',
  title: 'Perak Museum',
  anchor: [100.7450984,4.8605311],
  heading: 49.635,
  description: 'The Perak Museum in Taiping: a white colonial building with red tiled roofs, an ornate end front with two square towers under red pyramid caps around a curved gable, and an open arched porch for carriages.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'e9e7e0', trim: 'f4f2ec', roof: 'a5453f', base: 'c9c5ba', glass: '37434a', door: '6a3f30' },
  mat: { wall: 'stucco', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [1.3,-0.2,27.4,14.4,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.5, sillAt: 0.28, surround: 'hood', frame: '6d6a62' },
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.6, gableColor: 'e9e7e0' }
    },
    {
      of: { rect: [13.6,-5.2,3.8,3.8,0] },
      y: 0.02,
      h: 11.8,
      floors: 3,
      face: { style: 'arched', n: 2, w: 0.8, h: 0.55, frame: '6d6a62', edge: 0.3 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 2.6, over: 0.4, finial: 'ball' }
    },
    {
      of: { rect: [13.6,4.8,3.8,3.8,0] },
      y: 0.02,
      h: 11.8,
      floors: 3,
      face: { style: 'arched', n: 2, w: 0.8, h: 0.55, frame: '6d6a62', edge: 0.3 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 2.6, over: 0.4, finial: 'ball' }
    },
    {
      of: { rect: [13.4,-0.2,3.6,6,0] },
      y: 0.02,
      h: 9.6,
      floors: 3,
      face: 'blank',
      faces: { "1": { style: 'arched', n: 3, w: 1.2, h: 0.65, frame: '6d6a62', surround: 'arch', edge: 0.25 } },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-13.6,-0.2,3.2,9,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.5, frame: '6d6a62' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: { rect: [13.6,11.2,7,8.4,0] },
      y: 4.3,
      h: 2,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [13.6,-9.2,4,3.6,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      face: { style: 'georgian', n: 2, w: 0.9, h: 0.6, frame: '6d6a62' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    }
  ],
  parts: [
    { t: 'front', mass: 3, edge: 1, y: 9.6, shape: 'dutch', w: 6, h: 3.6, thick: 0.5, finial: 'ball', color: 'eeece5' },
    { t: 'window', mass: 3, edge: 1, y: 10, w: 1.4, h: 1.5, head: 'round', color: 'f4f2ec' },
    { t: 'door', mass: 3, edge: 1, w: 1.8, h: 2.8, head: 'round', surround: 'arch' },
    { t: 'box', at: [10.5,2.15,7.4], size: [0.9,4.3,0.9], color: 'e9e7e0' },
    { t: 'box', at: [16.7,2.15,7.4], size: [0.9,4.3,0.9], color: 'e9e7e0' },
    { t: 'box', at: [10.5,2.15,15], size: [0.9,4.3,0.9], color: 'e9e7e0' },
    { t: 'box', at: [16.7,2.15,15], size: [0.9,4.3,0.9], color: 'e9e7e0' },
    { t: 'gate', at: [13.6,15], w: 7.1, h: 4.3, thick: 0.7, arches: [{"x":0,"w":4.6,"h":3.6}], color: 'e9e7e0', deg: 0 },
    {
      t: 'gate',
      at: [16.75,11.2],
      w: 6.6,
      h: 4.3,
      thick: 0.7,
      arches: [{"x":0,"w":4,"h":3.6}],
      color: 'e9e7e0',
      deg: 90
    },
    { t: 'flag', at: [19,3], h: 9 },
    { t: 'flag', at: [19,0.5], h: 9 }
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
