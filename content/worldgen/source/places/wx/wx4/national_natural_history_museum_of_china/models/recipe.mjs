// National Natural History Museum of China: The National Natural History Museum of China on Tianqiao South Street in Beijing: a sandy stone block with a tall central porch of square piers under a deep flat cornice, pale lattice panels beside the piers and lower window wings to each side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_natural_history_museum_of_china',
  title: 'National Natural History Museum of China',
  anchor: [116.39371682,39.88187039],
  heading: 87.23,
  description: 'The National Natural History Museum of China on Tianqiao South Street in Beijing: a sandy stone block with a tall central porch of square piers under a deep flat cornice, pale lattice panels beside the piers and lower window wings to each side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-40.13,30.83],[-40.13,21.43],[-12.16,21.86],[-12.37,26.2],[11.7,26.46],[11.72,21.41],[40.37,21.88],[40.4,30.6],[54.84,30.84],[55.72,-29.91],[-55.7,-31.41],[-56.41,30.73]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'a89880', trim: 'd3cbb8', roof: '7c786e', base: '8a8072', glass: '3c4b55', door: '4a4038' },
  mat: { wall: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [5,4.5,4.5],
      face: { style: 'classical', bay: 4.4, w: 1.9, h: 0.62, lights: [2,3], frame: '7a8286' },
      base: { h: 1.4, out: 0.15 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c4baa4',
      roof: { type: 'flat', parapet: 1, coping: true }
    },
    {
      of: { rect: [-47.6,26,14.4,9,0] },
      y: 0.02,
      h: 15,
      floors: [5,5,5],
      face: { style: 'classical', bay: 4.4, w: 1.9, h: 0.62, frame: '7a8286' },
      faces: { "2": 'blank' },
      base: { h: 1.4, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c4baa4',
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [47.6,26,14.4,9,0] },
      y: 0.02,
      h: 15,
      floors: [5,5,5],
      face: { style: 'classical', bay: 4.4, w: 1.9, h: 0.62, frame: '7a8286' },
      faces: { "2": 'blank' },
      base: { h: 1.4, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'c4baa4',
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [0,19,26,14,0] },
      y: 0.02,
      h: 17,
      floors: [6,5.5,5.5],
      color: '8f8272',
      face: { style: 'curtain', bay: 2.6, h: 0.8, frame: '5a564c' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,21.5,28,14,0] },
      y: 18.4,
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 2.6, w: 1.2, h: 0.5 },
      base: false,
      cornice: 'classical',
      corniceColor: 'd3cbb8',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-13.2,0,28], size: [1.7,17,2], color: 'b0a088' },
    { t: 'box', at: [-7.6,0,28], size: [1.7,17,2], color: 'b0a088' },
    { t: 'box', at: [-2.7,0,28], size: [1.7,17,2], color: 'b0a088' },
    { t: 'box', at: [2.7,0,28], size: [1.7,17,2], color: 'b0a088' },
    { t: 'box', at: [7.6,0,28], size: [1.7,17,2], color: 'b0a088' },
    { t: 'box', at: [13.2,0,28], size: [1.7,17,2], color: 'b0a088' },
    { t: 'box', at: [0,17,24.5], size: [30,1.5,10.4], color: 'd3cbb8' },
    { t: 'box', near: 1, at: [-10.4,1.6,27.4], size: [3.6,15.4,0.8], color: 'b0a088' },
    { t: 'box', near: 1, at: [-10.4,4.5,27.86], size: [1.7,11,0.1], color: 'e6e1d4' },
    { t: 'box', near: 2, at: [-10.4,5.1,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,6.25,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,7.3999999999999995,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,8.549999999999999,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,9.7,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,10.85,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,12,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,13.149999999999999,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [-10.4,14.299999999999999,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 1, at: [10.4,1.6,27.4], size: [3.6,15.4,0.8], color: 'b0a088' },
    { t: 'box', near: 1, at: [10.4,4.5,27.86], size: [1.7,11,0.1], color: 'e6e1d4' },
    { t: 'box', near: 2, at: [10.4,5.1,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,6.25,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,7.3999999999999995,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,8.549999999999999,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,9.7,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,10.85,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,12,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,13.149999999999999,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 2, at: [10.4,14.299999999999999,27.94], size: [0.8,0.8,0.08], color: '5a564c' },
    { t: 'box', near: 1, at: [3.9,5,29.1], size: [1,7,0.15], color: '2f6a50' },
    { t: 'door', at: [0,26.2], w: 3.6, h: 4.2 },
    { t: 'steps', at: [0,32], w: 30, n: 7, h: 1.2, out: 2 }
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
