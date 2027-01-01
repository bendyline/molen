// Lithuanian National Museum of Art: The Chodkevičiai Palace in Vilnius, home of the Vilnius Picture Gallery of the Lithuanian National Museum of Art: cream three-storey wings with white trim and red tile roofs round a long courtyard, with a pilastered block at its head.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lithuanian_national_museum_of_art',
  title: 'Lithuanian National Museum of Art',
  anchor: [25.28928314,54.68059358],
  heading: -9.462,
  description: 'The Chodkevičiai Palace in Vilnius, home of the Vilnius Picture Gallery of the Lithuanian National Museum of Art: cream three-storey wings with white trim and red tile roofs round a long courtyard, with a pilastered block at its head.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[35.09,-23.78],[26.29,-10.9],[3.11,-14.59],[-14.66,-15.1],[-28.42,-22.81],[-35.17,-12.74],[-39.97,-3.91],[-45.82,8.07],[-27.01,15.93],[-9.66,21.09],[1.72,23.16],[15.17,24.36],[15.82,22.54],[5.86,17.2],[-27.4,7.81],[-18.35,-8.7],[15.39,1.99],[16.13,0.71],[36.4,0.94],[36.65,-11.1],[45.65,-12.57],[43.35,-17.67],[38.21,-22.56]]
    }
  ],
  parts: []
};

const design = {
  front: 14,
  tone: { wall: 'd9c3a3', trim: 'f2eee2', roof: 'a0563f', base: '8f877a', glass: '44515c', door: '5a4634' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [4.2,4,3.4],
      face: {
        style: 'classical',
        bay: 3.3,
        w: 1.2,
        h: 0.62,
        surround: 'flat',
        trim: 'f4f1e8',
        frame: 'f0ede4',
        rows: { "0": { style: 'arched', w: 1.4, h: 0.6 }, "2": { surround: 'hood' } }
      },
      faces: { "14": { style: 'classical', bay: 2.7, w: 1.15, h: 0.62 } },
      base: { h: 0.8, out: 0.08 },
      courses: [1,2],
      cornice: 'classical',
      pilasters: { bay: 3.3, w: 0.5, d: 0.2, color: 'f4f1e8', edges: [14] },
      roof: { type: 'hip', pitch: 32, over: 0.45 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 14, w: 1.8, h: 3.1, head: 'flat', hood: 'pediment' },
    { t: 'door', mass: 0, edge: 5, w: 2.6, h: 3.4, head: 'round' },
    { t: 'dormers', mass: 0, edges: [14,2,13], bay: 4.6, w: 1.1, h: 1.1, in: 0.9, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-32,-5,16.2,1.4,0.7,60],[-12,-13,16,1.4,0.7,0],[-22,13,16,1.4,0.7,20],[18,-6,15.4,1.2,0.7,0]]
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
