// Maison Saint-Gabriel: The Maison Saint-Gabriel farmhouse in Pointe-Saint-Charles, Montreal: dark fieldstone walls with white windows, a very steep pale roof with two rows of small dormers, tall gable chimneys, a little white belfry and a lower wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maison_saint_gabriel',
  title: 'Maison Saint-Gabriel',
  anchor: [-73.5559725,45.47595554],
  heading: -51.34,
  description: 'The Maison Saint-Gabriel farmhouse in Pointe-Saint-Charles, Montreal: dark fieldstone walls with white windows, a very steep pale roof with two rows of small dormers, tall gable chimneys, a little white belfry and a lower wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '796a5c', trim: 'e8e4da', roof: 'a5a29b', base: '6b6158', glass: '354049', door: 'e2ded4' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-3.5,-0.1,17.6,10.2,-0.7] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1, h: 0.56, lights: [2,4], surround: 'flat', frame: 'f2efe6' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, over: 0.35, verge: 'coped', gableColor: '796a5c' }
    },
    {
      of: { rect: [10.7,0.15,10.8,9.4,-0.7] },
      h: 3.3,
      floors: 1,
      face: { style: 'georgian', bay: 3.3, w: 1.1, h: 0.6, lights: [2,4], frame: 'f2efe6' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, over: 0.35, gableColor: '796a5c' }
    },
    {
      of: { rect: [-14,-0.2,3.6,8,-0.7] },
      h: 2.8,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 0.9, frame: 'f2efe6' },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 38, down: 180 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.56, w: 1.3, h: 2.4 },
    { t: 'door', mass: 1, edge: 0, u: 0.48, w: 1.1, h: 2.2 },
    { t: 'dormers', mass: 0, edges: [0,2], n: 3, w: 1.2, h: 1.3, in: 1, roof: 'gable' },
    { t: 'dormers', mass: 0, edges: [0,2], n: 2, w: 0.7, h: 0.7, in: 3.1, roof: 'gable' },
    { t: 'dormers', mass: 1, edges: [0], n: 2, w: 1.1, h: 1.2, in: 0.9, roof: 'gable' },
    { t: 'chimneys', at: [[-11.8,-0.1,13.8,1,2,0],[4.8,-0.3,13.8,1,2,0],[15.6,0.1,9.6,0.8,1.4,0]], color: '6f6358' },
    {
      t: 'cupola',
      at: [-4.5,-0.1],
      y: 12,
      r: 0.8,
      n: 8,
      drum: 1.5,
      columns: 8,
      rise: 0.9,
      shape: 'bell',
      dome: 'b8b5ae',
      color: 'f0ede4',
      finial: 'cross'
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
