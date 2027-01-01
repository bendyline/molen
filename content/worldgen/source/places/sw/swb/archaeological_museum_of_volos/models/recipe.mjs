// Archaeological Museum of Volos: The Athanasakeion museum of Volos: an ochre building with a tall entrance block under a shallow pediment, white corner pilasters, a half-round balcony over white columns and a pink recess, beside lower ochre wings with tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_volos',
  title: 'Archaeological Museum of Volos',
  anchor: [22.96146543,39.3519661],
  heading: 42.51,
  description: 'The Athanasakeion museum of Volos: an ochre building with a tall entrance block under a shallow pediment, white corner pilasters, a half-round balcony over white columns and a pink recess, beside lower ochre wings with tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'dcc27e', trim: 'ece6d6', roof: 'a86048', base: 'b0a48a', glass: '2a3440', door: '3c3a36' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { rect: [10.3,3,28.6,12,0] },
      h: 12.6,
      floors: [5,3.8,3.8],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1,
        h: 0.55,
        sillAt: 0.24,
        surround: 'flat',
        frame: '3c4a58',
        trim: 'e8e2d0',
        glass: '2a3440',
        rows: { "0": 'blank' }
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 15, dir: 0, over: 0.3, gableColor: 'dcc27e', maxGable: 14 }
    },
    {
      of: { rect: [-0.9000000000000004,15.3,44.2,12.600000000000001,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1,
        h: 0.55,
        sillAt: 0.24,
        surround: 'flat',
        frame: '3c4a58',
        trim: 'e8e2d0',
        glass: '2a3440'
      },
      base: { h: 0.9, out: 0.08, color: 'b0a48a' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 21, over: 0.4 }
    },
    {
      of: { rect: [-0.25,-16,49.5,11,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1,
        h: 0.55,
        sillAt: 0.24,
        surround: 'flat',
        frame: '3c4a58',
        trim: 'e8e2d0',
        glass: '2a3440'
      },
      base: { h: 0.9, out: 0.08, color: 'b0a48a' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 21, over: 0.4 }
    },
    {
      of: { rect: [-13.3,-0.75,18.6,19.5,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1,
        h: 0.55,
        sillAt: 0.24,
        surround: 'flat',
        frame: '3c4a58',
        trim: 'e8e2d0',
        glass: '2a3440'
      },
      base: { h: 0.9, out: 0.08, color: 'b0a48a' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 21, over: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [24.66,0,1.2], size: [0.1,4.8,6], color: 'c8847a', deg: 0 },
    { t: 'box', at: [24.74,0,1.2], size: [0.08,3,2.2], deg: 0, slot: 'glass' },
    { t: 'box', at: [25.6,0,-1.6], size: [0.6,5,0.6], color: 'ece6d6', deg: 0 },
    { t: 'box', at: [25.6,0,4.2], size: [0.6,5,0.6], color: 'ece6d6', deg: 0 },
    { t: 'turned', at: [24.7,3], n: 12, color: 'ece6d6', layers: [[5,1.9],[5.3,1.9],[5.3,0.05]] },
    { t: 'turned', at: [24.7,3], n: 12, color: '50565a', near: 1, layers: [[6.15,1.85],[6.25,1.85],[6.25,0.05]] },
    { t: 'box', at: [24.7,5.3,1.2], size: [0.07,0.9,0.07], color: '50565a', deg: 0, near: 1 },
    { t: 'box', at: [25.388830178257162,5.3,1.337016841479684], size: [0.07,0.9,0.07], color: '50565a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [25.972792206135786,5.3,1.7272077938642145],
      size: [0.07,0.9,0.07],
      color: '50565a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [26.362983158520315,5.3,2.3111698217428382],
      size: [0.07,0.9,0.07],
      color: '50565a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [26.5,5.3,3], size: [0.07,0.9,0.07], color: '50565a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [26.362983158520315,5.3,3.6888301782571618],
      size: [0.07,0.9,0.07],
      color: '50565a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [25.972792206135786,5.3,4.272792206135786], size: [0.07,0.9,0.07], color: '50565a', deg: 0, near: 1 },
    { t: 'box', at: [25.388830178257162,5.3,4.662983158520316], size: [0.07,0.9,0.07], color: '50565a', deg: 0, near: 1 },
    { t: 'box', at: [24.7,5.3,4.8], size: [0.07,0.9,0.07], color: '50565a', deg: 0, near: 1 },
    { t: 'box', at: [24.72,0,-2.6], size: [0.3,12.6,0.8], color: 'ece6d6', deg: 0 },
    { t: 'box', at: [24.72,0,8.6], size: [0.3,12.6,0.8], color: 'ece6d6', deg: 0 },
    { t: 'window', mass: 0, edge: 2, y: 13, w: 1, h: 1, head: 'round' },
    { t: 'box', at: [24.9,5.3,-0.4], size: [0.1,3,0.9], color: 'ece6d6', deg: 0, near: 1 },
    { t: 'box', at: [25.3,7.4,-0.9], size: [0.05,1.2,1.8], color: '3a5a9a', deg: 0, near: 1 }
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
