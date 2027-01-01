// Odani Castle: The dark stone stele of the Odani Castle site on its boulder base, with the Kubisue stone and its wooden notice board a little way south-west on the mountain path.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'odani_castle',
  title: 'Odani Castle',
  anchor: [136.277,35.45907739],
  heading: 0,
  description: 'The dark stone stele of the Odani Castle site on its boulder base, with the Kubisue stone and its wooden notice board a little way south-west on the mountain path.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '5b5c60', base: 'a5a399', trim: '7a6248', roof: '7a6248' },
  mat: { wall: 'stone_granite', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'rock', at: [0,0], w: 2.6, d: 1.9, h: 0.8, shape: 'boulder', rough: 0.1, seed: 3, color: 'a5a399' },
    { t: 'box', at: [0,0.6,0], size: [0.95,2.4,0.36], color: '5b5c60', deg: 0 },
    { t: 'box', at: [0,3,0], size: [0.78,0.2,0.34], color: '5b5c60', deg: 0 },
    { t: 'box', at: [0,3.2,0], size: [0.48,0.13,0.32], color: '5b5c60', deg: 0 },
    { t: 'box', at: [0,1,0.195], size: [0.16,1.8,0.03], color: 'b9b8b0', deg: 0 },
    { t: 'rock', at: [-15,48], w: 2.4, d: 1.8, h: 1.7, shape: 'boulder', rough: 0.12, seed: 8, color: '9a988a' },
    { t: 'box', at: [-16.6,0,48.3], size: [0.34,1.2,0.34], color: 'a5a399', deg: 0 },
    { t: 'box', at: [-18,0,48.3], size: [0.09,1.9,0.09], color: '7a6248', deg: 0 },
    { t: 'box', at: [-18,1.1,48.37], size: [1.1,0.75,0.06], color: 'c2ad88', deg: 0 },
    {
      t: 'sheet',
      color: '6a543e',
      faces: [
        [[-18.7,1.9,48.55],[-18,2.15,48.55],[-18,2.15,48.15],[-18.7,1.9,48.15]],
        [[-18,2.15,48.55],[-17.3,1.9,48.55],[-17.3,1.9,48.15],[-18,2.15,48.15]]
      ]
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
