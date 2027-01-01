// Ira F. Brilliant Center for Beethoven Studies: The Martin Luther King Jr. Library at San Jose State, which houses the Beethoven Center on its fifth floor: a large eight-storey block of buff panels and green-blue glass with lower wings and rooftop plant rooms.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ira_f_brilliant_center_for_beethoven_studies',
  title: 'Ira F. Brilliant Center for Beethoven Studies',
  anchor: [-121.88504423,37.33548293],
  heading: 38.66,
  description: 'The Martin Luther King Jr. Library at San Jose State, which houses the Beethoven Center on its fifth floor: a large eight-storey block of buff panels and green-blue glass with lower wings and rooftop plant rooms.',
  estimates: ["Outline and wall positions follow the mapped building and 13 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-36.58,15.05],[-35.61,29.17],[-6.66,26.99],[22.82,38.37],[28.27,24.28],[48.99,23.21],[57.15,1.48],[41.32,2.58],[40.54,-5.61],[41.06,-5.71],[49.55,-27.41],[11.92,-24.66],[12.55,-16.65],[1.5,-16.02],[0.95,-23.18],[-40.28,-38.23],[-46.85,-20.21],[-51.44,-19.88],[-48.51,-15.83],[-57.3,7]]
    }
  ],
  parts: [
    {
      ring: [[-6.66,26.99],[3.54,30.99],[3.13,27.06],[28.05,24.77],[28.27,24.28],[48.99,23.21],[57.15,1.48],[35.16,3.26],[34.57,-5.08],[41.06,-5.71],[49.55,-27.41],[11.92,-24.66],[12.55,-16.65],[13.07,-16.77],[12.95,-17.28],[16.37,-17.58],[16.81,-10.94],[1.17,-9.97],[0.99,-15.91],[1.5,-16.02],[0.95,-23.18],[-10.92,-27.37],[-10.58,-22.77],[-51.44,-19.88],[-38.47,-1.38],[-7.32,-3.49],[-6.51,7.41],[-36.99,9.6],[-35.61,29.17]],
      holes: [
        [[-25.15,26.28],[-12.03,25.21],[-12.4,19.42],[-25.72,20.65]],
        [[-28.31,-12.24],[-13.15,-13.43],[-13.74,-20.24],[-28.9,-19.06]],
        [[7.47,22.98],[23.3,21.87],[22.93,14.56],[6.91,15.83]],
        [[3.32,5.63],[30.9,3.63],[30.31,-4.71],[2.72,-2.71]],
        [[25.08,22.57],[33.6,21.83],[32.5,10.56],[23.96,11.31]],
        [[20.45,-14.76],[33.72,-15.65],[33.28,-20.77],[20.15,-19.7]]
      ]
    },
    { ring: [[-40.28,-38.23],[-46.85,-20.21],[-10.58,-22.77],[-10.92,-27.37]] },
    { ring: [[-57.3,7],[-36.58,15.05],[-36.99,9.6],[-44.11,-0.82],[-38.47,-1.38],[-48.51,-15.83]] },
    { ring: [[22.82,38.37],[28.05,24.77],[3.13,27.06],[3.54,30.99]] },
    { ring: [[30.9,3.63],[30.31,-4.71],[27.6,-4.67],[27.38,-4.5],[2.72,-2.71],[3.32,5.63]] },
    { ring: [[41.32,2.58],[40.54,-5.61],[34.57,-5.08],[35.16,3.26]] },
    { ring: [[-44.11,-0.82],[-36.99,9.6],[-6.51,7.41],[-7.32,-3.49],[-38.47,-1.38]] },
    { ring: [[23.3,21.87],[22.93,14.56],[6.91,15.83],[7.47,22.98]] },
    { ring: [[-13.74,-20.24],[-28.9,-19.06],[-28.31,-12.24],[-13.15,-13.43]] },
    { ring: [[33.6,21.83],[32.5,10.56],[23.96,11.31],[25.08,22.57]] },
    { ring: [[0.99,-15.91],[1.17,-9.97],[16.81,-10.94],[16.37,-17.58],[12.95,-17.28],[13.07,-16.77]] },
    { ring: [[-12.4,19.42],[-25.72,20.65],[-25.15,26.28],[-12.03,25.21]] },
    { ring: [[33.28,-20.77],[20.15,-19.7],[20.45,-14.76],[33.72,-15.65]] }
  ]
};

const design = {
  tone: { wall: 'c9ab7e', wall2: '8f9a98', trim: 'e0d2b4', roof: '83807a', base: '9a8668', glass: '3d5a62', door: '33383c' },
  mat: { wall: 'stone_sandstone', wall2: 'metal_painted', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'part:0',
      h: 34.6,
      floors: [6.2,4.05,4.05,4.05,4.05,4.05,4.05,4.05],
      face: { style: 'modern', bay: 4.2, w: 2.8, h: 0.62, lights: [2,2], trim: 'c8bfae' },
      roof: { type: 'flat', parapet: 0.8 },
      cornice: 'band',
      courses: [1,7]
    },
    {
      of: 'part:1',
      h: 20,
      floors: 4,
      face: { style: 'modern', bay: 4.2, w: 2.8, h: 0.62, lights: [2,2], trim: 'c8bfae' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:2',
      h: 19.6,
      floors: 4,
      face: { style: 'modern', bay: 4.2, w: 2.8, h: 0.62, lights: [2,2], trim: 'c8bfae' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:3',
      h: 19.9,
      floors: 4,
      face: { style: 'modern', bay: 4.2, w: 2.8, h: 0.62, lights: [2,2], trim: 'c8bfae' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    { of: 'part:4', h: 39.6, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.8 }, slot: 'wall2' },
    {
      of: 'part:5',
      h: 19.5,
      floors: 4,
      face: { style: 'modern', bay: 4.2, w: 2.8, h: 0.62, lights: [2,2], trim: 'c8bfae' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:6',
      y: 34.6,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:7',
      y: 34.6,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:8',
      y: 34.6,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:9',
      y: 34.6,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:10',
      y: 34.6,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:11',
      y: 34.6,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'part:12',
      y: 34.6,
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'curtain', bay: 3.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [{"t":"door","mass":13,"edge":1,"w":5,"h":3.6}],
  bury: 1.8
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
