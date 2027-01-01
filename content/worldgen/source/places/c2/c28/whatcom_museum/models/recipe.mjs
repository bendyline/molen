// Whatcom Museum: The Old City Hall in Bellingham: red brick with white trim, red roofs, four corner turrets and a tall central clock tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'whatcom_museum',
  title: 'Whatcom Museum',
  anchor: [-122.48137613,48.7526428],
  heading: -90,
  description: 'The Old City Hall in Bellingham: red brick with white trim, red roofs, four corner turrets and a tall central clock tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.91,-10.48],[-6.84,-10.48],[-6.84,-9.11],[-9.99,-9.11],[-9.99,-6.35],[-13.54,-6.15],[-13.54,-2.61],[-14.13,-2.61],[-14.13,3.3],[-13.54,3.3],[-13.54,6.84],[-9.8,6.84],[-9.8,9.79],[-6.65,9.79],[-6.65,10.97],[-2.51,10.97],[-2.51,12.35],[3.39,12.35],[3.39,10.78],[7.53,10.78],[7.53,9.59],[10.68,9.59],[10.48,6.84],[14.22,6.64],[14.22,2.9],[14.81,2.9],[14.61,-2.81],[14.22,-2.81],[14.22,-6.55],[10.48,-6.55],[10.48,-9.3],[7.33,-9.3],[7.33,-10.68],[3,-10.68],[3,-11.86],[-2.91,-11.86]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: '9b4436', trim: 'e9e2d4', roof: '8a332e', base: '7d6a5e', glass: '333c44', door: '4a2a22' },
  mat: { wall: 'brick', roof: 'metal_painted', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [4.6,4.6,3.8],
      face: { style: 'victorian', bay: 3, w: 1.25, h: 0.62, head: 'segment', surround: 'hood', trim: 'e9e2d4', frame: 'e9e2d4' },
      base: { h: 1.4 },
      courses: [1,2],
      cornice: 'corbel',
      corniceColor: 'e9e2d4',
      quoins: 'e9e2d4',
      roof: { type: 'mansard', lower: 3, lowerRise: 4, deck: true, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-8.3,-8],
      w: 3.9,
      h: 18,
      stages: [3,1],
      shrink: 0.94,
      belfry: { n: 1, w: 1, h: 0.55, head: 'round' },
      cornice: 'classical',
      top: 'pyramid',
      topH: 5,
      topColor: '8a332e',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [8.3,-8],
      w: 3.9,
      h: 18,
      stages: [3,1],
      shrink: 0.94,
      belfry: { n: 1, w: 1, h: 0.55, head: 'round' },
      cornice: 'classical',
      top: 'pyramid',
      topH: 5,
      topColor: '8a332e',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [8.4,8.2],
      w: 3.9,
      h: 18,
      stages: [3,1],
      shrink: 0.94,
      belfry: { n: 1, w: 1, h: 0.55, head: 'round' },
      cornice: 'classical',
      top: 'pyramid',
      topH: 5,
      topColor: '8a332e',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-8.3,8.2],
      w: 3.9,
      h: 18,
      stages: [3,1],
      shrink: 0.94,
      belfry: { n: 1, w: 1, h: 0.55, head: 'round' },
      cornice: 'classical',
      top: 'pyramid',
      topH: 5,
      topColor: '8a332e',
      finial: 'ball'
    },
    {
      t: 'gable',
      mass: 0,
      edge: 16,
      w: 8,
      h: 3.2,
      rise: 3.8,
      out: 0.6,
      color: '9b4436',
      window: { w: 2.4, h: 2, head: 'round' }
    },
    { t: 'gable', mass: 0, edge: 34, w: 7, h: 2.6, rise: 3.2, out: 0.5 },
    {
      t: 'tower',
      at: [0,0],
      w: 7,
      h: 28,
      stages: [4.6,1.4,1],
      shrink: 0.9,
      belfry: { n: 3, w: 1, h: 0.55, head: 'round' },
      cornice: 'classical',
      quoins: 'e9e2d4',
      top: 'none'
    },
    {
      t: 'tower',
      at: [0,0],
      y: 28,
      w: 5,
      h: 4.6,
      stages: [1],
      belfry: false,
      clock: { r: 1.5 },
      cornice: 'classical',
      top: 'pyramid',
      topH: 4.6,
      topColor: '8a332e'
    },
    {
      t: 'cupola',
      at: [0,0],
      y: 36,
      r: 1.2,
      n: 8,
      drum: 1.6,
      wins: 8,
      rise: 1.8,
      shape: 'cone',
      finial: 'spire',
      color: 'e9e2d4'
    },
    { t: 'door', mass: 0, edge: 16, w: 2.6, h: 3.6, head: 'round', steps: 5 }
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
