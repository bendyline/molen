// Nezu Museum: The Nezu Museum in Minami-Aoyama, Tokyo, by Kengo Kuma: low dark tiled gable roofs with very deep thin eaves over glass walls and dark louvred walls, with a taller louvred block above the entrance side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nezu_museum',
  title: 'Nezu Museum',
  anchor: [139.71730313,35.66207054],
  heading: 35.096,
  description: 'The Nezu Museum in Minami-Aoyama, Tokyo, by Kengo Kuma: low dark tiled gable roofs with very deep thin eaves over glass walls and dark louvred walls, with a taller louvred block above the entrance side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[14.7,8.29],[29.42,10.69],[31.25,-2.76],[16.72,-5.29]]}], parts: [] };

const design = {
  ground: false,
  front: 9,
  tone: { wall: '6e6c64', wall2: '6b6c68', trim: '55585a', roof: '474b50', base: '6a675f', glass: '6f878a', door: '33332f' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-7.2,-28.9],[-36.3,-33],[-43.6,16.1],[-20.7,19.5],[-22.6,31.2],[-11.6,33],[-8.8,15],[-5.6,-11.3]] },
      h: 7.2,
      floors: 2,
      face: { style: 'slits', bay: 1.6, w: 0.25, h: 0.8 },
      faces: {
        "2": { style: 'curtain', bay: 2.2, frame: '8a8f90', h: 0.85 },
        "3": { style: 'curtain', bay: 2.2, frame: '8a8f90', h: 0.85 },
        "6": { style: 'curtain', bay: 2.2, frame: '8a8f90', h: 0.85 }
      },
      cornice: 'none',
      base: { h: 0.3, out: 0.1 },
      roof: { type: 'gable', pitch: 17, over: 2.2, dir: 'z' }
    },
    {
      of: { ring: [[-7.3,-11.3],[43.1,-11],[43,-32.4],[-1.3,-32.6],[-7.3,-30.9]] },
      h: 6.6,
      floors: 2,
      face: { style: 'slits', bay: 1.6, w: 0.25, h: 0.8 },
      faces: { "0": { style: 'curtain', bay: 2.2, frame: '8a8f90', h: 0.85 } },
      cornice: 'none',
      base: { h: 0.3, out: 0.1 },
      roof: { type: 'gable', pitch: 17, over: 2 }
    },
    {
      of: 'plan',
      h: 3.4,
      floors: 1,
      face: { style: 'curtain', bay: 2.2, frame: '8a8f90', h: 0.85 },
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 14, over: 2 }
    },
    {
      of: { rect: [-25,3,19,15,-8.5] },
      y: 0.02,
      h: 14.6,
      floors: 1,
      color: '7b7c78',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 7, down: 180, over: 1.4 }
    }
  ],
  parts: [
    { t: 'box', near: 2, at: [-33.199999999999996,9,10.52], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-32.379999999999995,9,10.398], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-31.559999999999995,9,10.276], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-30.739999999999995,9,10.154], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-29.919999999999995,9,10.032], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-29.099999999999994,9,9.91], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-28.279999999999994,9,9.788], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-27.459999999999997,9,9.666], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-26.639999999999997,9,9.544], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-25.819999999999997,9,9.422], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    {
      t: 'box',
      near: 2,
      at: [-24.999999999999996,9,9.299999999999999],
      size: [0.2,5.4,0.14],
      deg: -8.5,
      color: '3f403e'
    },
    {
      t: 'box',
      near: 2,
      at: [-24.179999999999996,9,9.177999999999999],
      size: [0.2,5.4,0.14],
      deg: -8.5,
      color: '3f403e'
    },
    { t: 'box', near: 2, at: [-23.359999999999996,9,9.056], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-22.539999999999996,9,8.934], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-21.72,9,8.812], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-20.9,9,8.69], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-20.08,9,8.568], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-19.259999999999998,9,8.446], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-18.439999999999998,9,8.324], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-17.619999999999997,9,8.202], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-16.799999999999997,9,8.08], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'box', near: 2, at: [-15.979999999999999,9,7.958], size: [0.2,5.4,0.14], deg: -8.5, color: '3f403e' },
    { t: 'rods', near: 1, color: '2f3233', lines: [[[-40,0,19.6],[-40,6.3,19.6],0.12]] },
    { t: 'rods', near: 1, color: '2f3233', lines: [[[-33,0,20.6],[-33,6.3,20.6],0.12]] },
    { t: 'rods', near: 1, color: '2f3233', lines: [[[-26,0,21.6],[-26,6.3,21.6],0.12]] },
    { t: 'door', mass: 0, edge: 2, w: 2.6, h: 2.8, steps: 1 },
    { t: 'box', near: 1, at: [20,0,-35.6], size: [44,2.6,0.25], color: 'a98f58' }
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
