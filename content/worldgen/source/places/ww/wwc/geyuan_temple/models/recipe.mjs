// Geyuan Temple: The Manjusri Hall of Geyuan Temple, a Liao timber hall: a brick terrace with narrow steps, dark red walls, a wooden lattice door under a plaque, heavy bracket sets and a wide low hip-and-gable roof of pale grey tiles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'geyuan_temple',
  title: 'Geyuan Temple',
  anchor: [114.68190959,39.35292151],
  heading: 0,
  description: 'The Manjusri Hall of Geyuan Temple, a Liao timber hall: a brick terrace with narrow steps, dark red walls, a wooden lattice door under a plaque, heavy bracket sets and a wide low hip-and-gable roof of pale grey tiles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a4636', trim: '6f665a', roof: '8a877e', base: '8e6456', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'brick' },
  masses: [
    {
      of: { rect: [0.2,-0.3,22,19.8,0] },
      h: 1.3,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: '8e6456' }
    },
    {
      of: { rect: [0.2,-2.1,15.8,13.6,0] },
      y: 1.3,
      h: 4.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.6, over: 2.7, lift: 0.8, gablet: 0.4, gableColor: '6d4634' }
    }
  ],
  parts: [
    { t: 'box', at: [0.2,1.3,4.78], size: [5,3.6,0.12], color: '6d4634', deg: 0 },
    { t: 'box', at: [0.2,1.35,4.88], size: [2.2,3,0.1], color: '4a2f24', deg: 0 },
    { t: 'box', at: [0.2,1.35,4.95], size: [0.14,3,0.04], color: '2a1b14', deg: 0, near: 1 },
    { t: 'box', at: [-1.65,2.3,4.87], size: [1,2,0.06], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [2.05,2.3,4.87], size: [1,2,0.06], color: '3a3028', deg: 0, near: 1 },
    { t: 'box', at: [-7.6,1.3,4.8], size: [0.5,3.6,0.5], color: '6d4634', deg: 0 },
    { t: 'box', at: [-2.4,1.3,4.8], size: [0.5,3.6,0.5], color: '6d4634', deg: 0 },
    { t: 'box', at: [2.8,1.3,4.8], size: [0.5,3.6,0.5], color: '6d4634', deg: 0 },
    { t: 'box', at: [8,1.3,4.8], size: [0.5,3.6,0.5], color: '6d4634', deg: 0 },
    { t: 'box', at: [0.2,4.9,4.82], size: [16,0.3,0.24], color: '514a3c', deg: 0 },
    { t: 'box', at: [0.2,5.28,4.82], size: [16,0.62,0.22], color: '514a3c', deg: 0 },
    { t: 'box', at: [0.2,5.1000000000000005,4.84], size: [16,0.18,0.24], color: '7d735a', deg: 0 },
    { t: 'box', at: [-7.5,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [-5.789,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [-4.078,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [-2.367,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [-0.656,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [1.056,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [2.767,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [4.478,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [6.189,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [7.9,5.4,5.04], size: [0.34,0.42,0.3], color: '7d735a', deg: 0, near: 2 },
    { t: 'box', at: [0.2,4.6,5.45], size: [3.6,1.05,0.14], color: '3c3322', deg: 0 },
    { t: 'box', at: [0.2,4.75,5.54], size: [3.2,0.75,0.05], color: '8a7440', deg: 0 },
    { t: 'box', at: [0.2,10.2,-2.1], size: [11.8,0.5225,0.45], color: '6e6b63', deg: 0 },
    { t: 'box', at: [-5.7,10.25,-2.1], size: [0.5225,0.9974999999999999,0.55], color: '6e6b63', deg: 0, near: 1 },
    { t: 'box', at: [-5.377,11.205,-2.1], size: [0.323,0.4275,0.4], color: '6e6b63', deg: 0, near: 1 },
    { t: 'box', at: [6.1,10.25,-2.1], size: [0.5225,0.9974999999999999,0.55], color: '6e6b63', deg: 0, near: 1 },
    { t: 'box', at: [5.777,11.205,-2.1], size: [0.323,0.4275,0.4], color: '6e6b63', deg: 0, near: 1 },
    { t: 'steps', mass: 0, edge: 0, w: 3, h: 1.3, n: 7, out: 0.34, color: '8e6456' },
    { t: 'box', at: [-6.2,1.3,9.3], size: [9.2,0.55,0.35], color: '8e6456', deg: 0 },
    { t: 'box', at: [6.6,1.3,9.3], size: [9.2,0.55,0.35], color: '8e6456', deg: 0 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
