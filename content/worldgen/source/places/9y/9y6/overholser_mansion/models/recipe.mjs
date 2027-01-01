// Overholser Mansion: The Overholser Mansion of 1903 in Oklahoma City: a tall house of red-orange brick with a round corner turret under a pointed red cap, a curved central bay, steep red roofs with gabled dormers and finials, tall chimneys and a wide columned porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'overholser_mansion',
  title: 'Overholser Mansion',
  anchor: [-97.5193311,35.4851994],
  heading: 1.5707963267948966,
  description: 'The Overholser Mansion of 1903 in Oklahoma City: a tall house of red-orange brick with a round corner turret under a pointed red cap, a curved central bay, steep red roofs with gabled dormers and finials, tall chimneys and a wide columned porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'b0654a', trim: 'd9b79c', roof: '8c3d36', base: '8a5143', glass: '2b343b', door: '4a2b22' },
  mat: { wall: 'brick', roof: 'tile_flat', base: 'stone_sandstone', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0.5,13,20,0] },
      h: 9.6,
      floors: [3.6,3.3,2.7],
      face: { style: 'victorian', bay: 3, w: 1.05, h: 0.6, lights: [1,2], surround: 'lintel', frame: 'e8ddcc' },
      base: { h: 1, out: 0.12 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 43, over: 0.4 }
    },
    {
      of: { rect: [9.4,6,6.2,9,0] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: { style: 'victorian', bay: 3, w: 1.05, h: 0.6, lights: [1,2], surround: 'lintel', frame: 'e8ddcc' },
      base: { h: 1, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.35, gableColor: 'b0654a' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-6,-9],
      r: 2.1,
      n: 'round',
      h: 12,
      stages: [1.15,1,0.9],
      belfry: { n: 8, w: 0.65, h: 0.6, head: 'round' },
      top: 'cone',
      topH: 4.8,
      topColor: '8c3d36',
      finial: 'spire'
    },
    { t: 'bay', mass: 0, edge: 3, u: 0.55, w: 4, depth: 1.1, y: 0, h: 9.4, floors: 2, shape: 'bow' },
    { t: 'gable', mass: 0, edge: 3, u: 0.55, w: 4.2, h: 3.9, out: 0.9, window: true },
    { t: 'gable', mass: 0, edge: 3, u: 0.89, w: 2.4, h: 2.7, out: 0.2, window: true },
    { t: 'gable', mass: 0, edge: 2, u: 0.5, w: 3.6, h: 3.3, out: 0.2, window: true },
    { t: 'gable', mass: 0, edge: 0, u: 0.3, w: 2.8, h: 2.9, out: 0.2, window: true },
    { t: 'gable', mass: 0, edge: 0, u: 0.72, w: 2.8, h: 2.9, out: 0.2, window: true },
    { t: 'gable', mass: 0, edge: 1, u: 0.5, w: 3, h: 3, out: 0.2, window: true },
    {
      t: 'veranda',
      depth: 2.6,
      h: 3.2,
      y: 1,
      bay: 2.3,
      r: 0.17,
      order: 'doric',
      color: '9a5848',
      roof: 0.5,
      rise: 0.4,
      beam: 0.3,
      rail: 1,
      roofColor: '8c3d36',
      mass: 0,
      edge: 3
    },
    {
      t: 'veranda',
      depth: 2.2,
      h: 3.2,
      y: 1,
      bay: 2.5,
      r: 0.17,
      order: 'doric',
      color: '9a5848',
      roof: 0.5,
      rise: 0.4,
      beam: 0.3,
      rail: 1,
      roofColor: '8c3d36',
      mass: 1,
      edge: 0
    },
    { t: 'door', mass: 0, edge: 3, u: 0.5, y: 1, w: 1.6, h: 2.6 },
    { t: 'steps', mass: 0, edge: 3, u: 0.5, w: 2.8, n: 6, h: 1, out: 0.9 },
    {
      t: 'chimneys',
      at: [[-1,-3,16.4,0.9,0.9],[3,-6,15.8,0.9,0.9],[3,5,15.2,0.8,0.8],[9.4,6,12.6,0.8,0.8]],
      color: 'a85c42'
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
