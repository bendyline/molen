// Science North: Science North in Sudbury: faceted snowflake-shaped halls on the rock above Ramsey Lake, with tall blue-green glass walls, pale stepped hexagonal roofs and a small crowning lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'science_north',
  title: 'Science North',
  anchor: [-80.99580202,46.47090607],
  heading: -5.711,
  description: 'Science North in Sudbury: faceted snowflake-shaped halls on the rock above Ramsey Lake, with tall blue-green glass walls, pale stepped hexagonal roofs and a small crowning lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-45.7,7.85],[-48.79,16.01],[-54.48,12.97],[-63.3,37.1],[-55.38,38.5],[-56.19,42.56],[-45.23,44.48],[-44.32,47.88],[-33.19,46.1],[-32.17,48.27],[-25.19,46.69],[-25.13,39.88],[-24.15,36.26],[-22.6,33.11],[-19.22,30.34],[-15.56,28.85],[-8.85,27.87],[-5.25,29.05],[7.83,-4.56],[47.55,-4.93],[50.43,-0.72],[57.45,-0.64],[58.78,-3.61],[64.96,-3.4],[66.37,-0.99],[72.39,-1.21],[73.92,-4.15],[76.17,-3.93],[76.33,-5.57],[72.62,-7.59],[75.72,-7.69],[79.67,-14.12],[82.15,-14.09],[84.5,-19.02],[81.2,-25.34],[79.24,-24.3],[75.64,-31.68],[76.95,-32.37],[73.84,-38.47],[67.6,-38.06],[65.74,-35.98],[58.49,-35.88],[57.26,-38.06],[52.32,-38.14],[49.41,-33.89],[27.47,-33.6],[27.43,-26.99],[37.38,-27.24],[37.62,-23.49],[39.87,-23.27],[39.65,-12.75],[11.76,-12.85],[-29.84,-37.06],[-35.26,-28.3],[-68.47,-47.54],[-72.81,-39.29],[-71.07,-38.08],[-84.92,-15.29]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: 'b8b4aa', trim: 'e2e4e2', base: '6a625a', roof: 'e2e4e2', glass: '4f8890', door: '2a3438' },
  mat: { wall: 'concrete_panel', roof: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 7,
      floors: 1,
      face: { style: 'ribbon', h: 0.45 },
      base: { h: 2.2, out: 0.3 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { circle: [-34,-4,29,6,30] },
      y: 7.02,
      h: 13,
      floors: 3,
      face: { style: 'curtain', bay: 2.4, frame: 'e6e8e4', glass: '4f8890' },
      cornice: 'modern',
      roof: { type: 'hip', rise: 5, top: 23, over: 0.8 }
    },
    {
      of: { circle: [-34,-4,16,6,0] },
      y: 23,
      h: 3.4,
      color: 'e2e4e2',
      face: { style: 'ribbon', h: 0.45 },
      cornice: 'modern',
      roof: { type: 'hip', rise: 4, over: 0.6 }
    },
    {
      of: { circle: [-34,-4,4.6,6,0] },
      y: 26.6,
      h: 3.6,
      face: { style: 'curtain', bay: 2.4, frame: 'e6e8e4', glass: '4f8890' },
      cornice: 'modern',
      roof: { type: 'cone', rise: 2.6, finial: 'spire' }
    },
    {
      of: { circle: [60,-18,16.5,6,0] },
      h: 14,
      floors: 3,
      y: 0.02,
      face: { style: 'curtain', bay: 2.4, frame: 'e6e8e4', glass: '4f8890' },
      cornice: 'modern',
      base: { h: 2, out: 0.3 },
      roof: { type: 'hip', rise: 4, top: 17, over: 0.7 }
    },
    {
      of: { circle: [60,-18,7,6,30] },
      y: 17,
      h: 2,
      color: 'e2e4e2',
      face: 'blank',
      cornice: 'modern',
      roof: { type: 'hip', rise: 2.4 }
    }
  ],
  parts: [{"t":"door","mass":0,"edge":17,"u":0.5,"w":4,"h":3.4,"head":"flat","steps":0}],
  stack: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
