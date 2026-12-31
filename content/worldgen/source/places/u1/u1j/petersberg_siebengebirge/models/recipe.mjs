// Petersberg (Siebengebirge): The Grandhotel Petersberg, former guest house of the German government, on the flat top of the Petersberg above the Rhine: a long cream building with steep slate roofs and dormers, a round hall and a terrace restaurant on the river side, and the small chapel of Saint Peter in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'petersberg_siebengebirge',
  title: 'Petersberg (Siebengebirge)',
  anchor: [7.2076602,50.6859414],
  heading: 0.248713,
  description: 'The Grandhotel Petersberg, former guest house of the German government, on the flat top of the Petersberg above the Rhine: a long cream building with steep slate roofs and dormers, a round hall and a terrace restaurant on the river side, and the small chapel of Saint Peter in the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-54.02,-55.1],[-50.25,-56.88],[-46.89,-46.27],[-53.05,-44.31],[-52.15,-41.74],[-56.1,-40.01],[-43.97,-7.86],[-26.28,-14.49],[-34.18,-36.39],[-30.27,-37.94],[-41.85,-70.75],[-57.43,-64.75]]
    },
    { ring: [[63.67,4.07],[68.18,1.7],[69.34,-2.89],[66.23,-7.58],[48.59,-11.87],[45.65,-0.31]] },
    { ring: [[18.03,2.43],[22.75,2.26],[22.58,-3.24],[17.9,-3.26]] }
  ],
  parts: [],
  ground: {
    x: -61.7,
    z: -75,
    step: 7,
    nx: 21,
    h: [-9.1,-7.5,-6.1,-4.9,-3.9,-3,-2.4,-1.7,-1.2,-0.7,-0.2,0.4,0.9,1.3,1.7,2.1,2.4,2.7,2.8,2.8,2.7,-9.1,-7.5,-6.2,-4.9,-4,-3.1,-2.4,-1.7,-1.1,-0.5,0.1,0.6,1.2,1.7,2.1,2.6,2.9,3.3,3.5,3.5,3.5,-9.1,-7.5,-6.2,-5,-4.1,-3.2,-2.4,-1.7,-1,-0.4,0.2,0.9,1.5,2.1,2.6,3,3.4,3.8,4,4.2,4.1,-9.3,-7.7,-6.3,-5.2,-4.1,-3.2,-2.4,-1.6,-0.9,-0.3,0.4,1.1,1.8,2.4,2.9,3.4,3.9,4.3,4.6,4.7,4.8,-9.4,-7.9,-6.5,-5.3,-4.2,-3.3,-2.4,-1.6,-0.8,-0.1,0.6,1.3,2,2.7,3.3,3.8,4.4,4.8,5.1,5.3,5.4,-9.5,-8,-6.6,-5.4,-4.3,-3.4,-2.5,-1.6,-0.8,0,0.8,1.6,2.3,3,3.7,4.2,4.8,5.2,5.6,5.7,5.9,-9.7,-8.2,-6.7,-5.5,-4.4,-3.4,-2.5,-1.6,-0.7,0.1,1,1.8,2.5,3.2,4,4.6,5.2,5.6,6,6.2,6.4,-10,-8.4,-7,-5.7,-4.6,-3.5,-2.6,-1.6,-0.7,0.2,1.1,2,2.8,3.5,4.3,4.9,5.5,6,6.4,6.7,6.8,-10.2,-8.7,-7.3,-6,-4.8,-3.7,-2.7,-1.7,-0.7,0.3,1.2,2.1,3,3.8,4.5,5.2,5.8,6.4,6.7,7,7.2,-10.5,-8.9,-7.6,-6.3,-5.1,-3.9,-2.9,-1.7,-0.7,0.3,1.3,2.2,3.1,4,4.8,5.6,6.2,6.7,7,7.3,7.5,-11,-9.4,-8,-6.6,-5.3,-4.2,-3,-1.9,-0.8,0.3,1.3,2.4,3.3,4.2,5.1,5.9,6.4,7,7.4,7.6,7.8,-11.5,-9.9,-8.5,-7.1,-5.8,-4.5,-3.3,-2.1,-0.9,0.2,1.3,2.4,3.4,4.4,5.3,6.1,6.7,7.2,7.6,7.8,8.1,-12.2,-10.6,-9,-7.7,-6.3,-4.9,-3.6,-2.4,-1.2,0,1.2,2.4,3.5,4.5,5.4,6.2,6.8,7.3,7.7,8,8.2,-12.9,-11.3,-9.7,-8.2,-6.8,-5.4,-4.1,-2.7,-1.4,-0.1,1.1,2.3,3.4,4.5,5.5,6.3,7,7.4,7.8,8.1,8.4,-13.8,-12.1,-10.5,-9,-7.5,-6,-4.6,-3.2,-1.8,-0.5,0.8,2.1,3.4,4.5,5.4,6.2,6.9,7.4,7.8,8.2,8.5,-14.7,-13,-11.4,-9.8,-8.2,-6.7,-5.2,-3.7,-2.3,-0.9,0.5,1.8,3.1,4.2,5.3,6.2,6.8,7.4,7.8,8.1,8.4,-15.7,-13.9,-12.3,-10.6,-9,-7.4,-5.9,-4.3,-2.8,-1.4,0.1,1.5,2.8,4,5,5.9,6.6,7.1,7.6,8,8.3,-16.8,-15,-13.2,-11.5,-9.8,-8.2,-6.7,-5.1,-3.5,-1.9,-0.4,1,2.3,3.6,4.6,5.6,6.3,6.9,7.4,7.8,8.1,-17.9,-16,-14.2,-12.5,-10.8,-9.1,-7.4,-5.8,-4.1,-2.5,-1,0.5,1.8,3.1,4.2,5.1,5.9,6.5,7,7.5,7.9,-19,-17.1,-15.3,-13.5,-11.8,-10,-8.3,-6.6,-4.9,-3.2,-1.7,-0.1,1.3,2.6,3.6,4.6,5.4,6,6.6,7,7.4,-20.2,-18.3,-16.4,-14.6,-12.8,-10.9,-9.1,-7.4,-5.7,-4,-2.4,-0.8,0.7,1.9,3,4,4.8,5.4,6,6.4,6.9,-21.4,-19.5,-17.5,-15.6,-13.7,-11.8,-10,-8.3,-6.5,-4.8,-3.1,-1.5,0,1.3,2.4,3.3,4.1,4.8,5.3,5.8,6.3,-22.7,-20.7,-18.7,-16.7,-14.8,-12.9,-11,-9.2,-7.3,-5.5,-3.9,-2.3,-0.7,0.5,1.6,2.6,3.4,4,4.6,5.1,5.6]
  }
};

const design = {
  front: 26,
  tone: {
    wall: 'efe2c4',
    wall2: 'ebdfc6',
    trim: 'f3ead6',
    roof: '4c4f58',
    roof2: '6f7678',
    base: 'b9ab92',
    glass: '36424c',
    door: '5a4636'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stucco',
    roof: 'slate',
    roof2: 'metal_standing_seam',
    trim: 'stucco',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: {
        ring: [[-34.09,-34],[-13.04,-34.35],[-0.79,-21.87],[-0.4,31.22],[-10.18,48.16],[24.52,68.3],[32.93,53.65],[15,43.39],[16.42,12.5],[17.2,11.6],[17.17,-13.41],[14.28,-13.55],[14.24,-28.78],[21.98,-36.97],[29.41,-37.03],[29.39,-54.61],[11.22,-54.54],[11.19,-47.52],[6.67,-42.8],[0.07,-42.92],[-5.23,-48.95],[-34.09,-49.06]]
      },
      h: 11.8,
      floors: [4.2,3.8,3.8],
      face: { style: 'classical', bay: 3.6, w: 1.4, h: 0.56, lights: [2,3], surround: 'flat' },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 43, top: 6.6, over: 0.5 }
    },
    {
      of: { circle: [-16.2,-1.3,14.4,16,0] },
      h: 7.6,
      floors: [4,3.6],
      slot: 'wall2',
      face: { style: 'arched', bay: 3.2, w: 1.9, h: 0.68, rows: { "1": { head: 'flat', h: 0.5 } } },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'cone', rise: 3.4, slot: 'roof' }
    },
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.4, w: 2.6, h: 0.66 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: 'plan:1',
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.6, w: 1.2, h: 0.56 },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.4 }
    },
    {
      of: 'plan:2',
      near: 1,
      h: 4.2,
      floors: 1,
      face: 'blank',
      faces: {  },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 2, bay: 4.2, w: 1.5, h: 1.7, in: 0.8, roof: 'hip', near: 1 },
    { t: 'dormers', mass: 0, edge: 7, bay: 4.2, w: 1.5, h: 1.7, in: 0.8, roof: 'hip', near: 1 },
    { t: 'dormers', mass: 0, edge: 9, bay: 4.2, w: 1.5, h: 1.7, in: 0.8, roof: 'hip', near: 1 },
    { t: 'dormers', mass: 0, edge: 4, bay: 4.2, w: 1.5, h: 1.7, in: 0.8, roof: 'hip', near: 1 },
    { t: 'dormers', mass: 0, edge: 20, bay: 4.2, w: 1.5, h: 1.7, in: 0.8, roof: 'hip', near: 1 },
    { t: 'dormers', mass: 0, edge: 0, bay: 4.2, w: 1.5, h: 1.7, in: 0.8, roof: 'hip', near: 1 },
    {
      t: 'tower',
      at: [59.4,-4],
      w: 2.4,
      h: 13,
      n: 6,
      stages: [1],
      face: 'blank',
      belfry: { n: 1, w: 0.7, h: 0.3 },
      top: 'onion',
      topH: 2.6,
      topColor: '4c4f58',
      finial: 'cross'
    },
    { t: 'chimneys', near: 1, at: [[3,-10,20.4,1.5,0.9],[13,6,20.4,1.5,0.9],[3,25,20.4,1.5,0.9]], color: 'cfc2a8' },
    { t: 'door', mass: 4, edge: 0, w: 2.4, h: 2.8, near: 1 },
    { t: 'balustrade', mass: 1, edges: 'all', kind: 'stone', y: 7.6, d: -0.2, near: 2 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
