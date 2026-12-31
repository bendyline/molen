// Drachenfels (Siebengebirge): The castle ruin on the summit of the Drachenfels above the Rhine: the broken shell of the keep with two walls still standing high, on a trachyte crag, and low remains of the ring wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drachenfels_siebengebirge',
  title: 'Drachenfels (Siebengebirge)',
  anchor: [7.2101757,50.6653227],
  heading: 0,
  description: 'The castle ruin on the summit of the Drachenfels above the Rhine: the broken shell of the keep with two walls still standing high, on a trachyte crag, and low remains of the ring wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 2.5,
  tone: { wall: '9b8b76', wall2: '8d7f6d', trim: '9b8b76', base: '84786a', roof: '7a6f61' },
  mat: { wall: 'stone_ashlar', wall2: 'stone_drywall', trim: 'stone_ashlar', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [-0.5,2],
      w: 21,
      d: 26,
      h: 3.4,
      shape: [[0,1.02],[0.45,0.93],[1,0.84]],
      rough: 0.09,
      seed: 4,
      color: '84786a'
    },
    {
      t: 'rock',
      at: [-9.6,5],
      w: 8,
      d: 13,
      h: 5.6,
      shape: [[0,1.02],[0.3,0.98],[0.6,0.84],[0.85,0.66],[1,0.46]],
      rough: 0.1,
      seed: 8,
      color: '7d7264'
    },
    {
      t: 'rock',
      at: [5.5,12],
      w: 8,
      d: 9,
      h: 5,
      shape: [[0,1.02],[0.3,0.96],[0.6,0.86],[0.85,0.68],[1,0.48]],
      rough: 0.1,
      seed: 11,
      color: '80756a'
    },
    {
      t: 'wall',
      path: [[-5,6.4],[-5,-4.6],[5,-4.6],[5,1.4]],
      y: 2.6,
      thick: 2.1,
      ragged: 0.34,
      step: 0.95,
      h: [13.5,19.5,17,5.5],
      holes: [
        { edge: 0, at: 5.6, w: 1.9, h: 3.2, sill: 6.2, head: 'round' },
        { edge: 0, at: 5.4, w: 1.2, h: 2, sill: 12.3, head: 'round' },
        { edge: 1, at: 5.4, w: 1.6, h: 2.8, sill: 6.4, head: 'round' },
        { edge: 1, at: 4.2, w: 1.1, h: 1.9, sill: 12.2, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-3.8,6.9],[2.2,6.9]], y: 2.6, thick: 2, ragged: 0.55, step: 1.2, h: [6.5,1.8], slot: 'wall2' },
    {
      t: 'wall',
      path: [[-13.5,-10],[-4,-14.5],[8,-13.5]],
      thick: 1.3,
      ragged: 0.5,
      step: 1.8,
      h: [4.5,3.2,1.4],
      slot: 'wall2'
    },
    {
      t: 'wall',
      path: [[9.5,4],[10.5,14],[4,20.5]],
      thick: 1.3,
      ragged: 0.5,
      step: 1.8,
      h: [2,5.2,2.4],
      slot: 'wall2',
      holes: [{"edge":0,"at":6.4,"w":1.2,"h":1.7,"sill":1.1,"head":"round"}]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
