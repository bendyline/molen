// Kumu (museum): Kumu, the Art Museum of Estonia in Tallinn: a long curved block cut into the limestone slope of Kadriorg, pale limestone below and green copper above on the curve, a straight glazed side behind, a separate narrow wing and low skylight strips.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kumu_museum',
  title: 'Kumu (museum)',
  anchor: [24.79617166,59.43624242],
  heading: 51.843,
  description: 'Kumu, the Art Museum of Estonia in Tallinn: a long curved block cut into the limestone slope of Kadriorg, pale limestone below and green copper above on the curve, a straight glazed side behind, a separate narrow wing and low skylight strips.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-26.93,22.25],[-21.66,22.92],[-15.44,23.36],[2.67,22.92],[11.22,21.14],[19.85,18.26],[26.81,15.05],[34.32,10.9],[41.57,5.6],[47.62,0.11],[51.31,-4.33],[46.83,-8.23],[50.02,-12.28],[55.25,-20.15],[-39.41,2.99],[-45.31,-23.66],[-55.57,-20.91],[-49.17,5.35],[-45.55,7.62],[-39.84,10.18],[-32.34,14.14],[-33.72,20.58]]
    },
    { ring: [[1.51,-11.98],[0.79,-15.24],[-26.02,-8.88],[-25.18,-5.53]] },
    { ring: [[-0.38,-19.65],[-1.22,-23],[-27.82,-16.67],[-27.1,-13.41]] },
    { ring: [[-2.02,-26.91],[-2.85,-30.27],[-29.66,-23.92],[-28.82,-20.55]] }
  ],
  parts: [],
  ground: {
    x: -59.9,
    z: -34.6,
    step: 6,
    nx: 21,
    h: [-3.6,-3,-2.4,-1.8,-1.2,-0.6,-0.1,0.4,0.9,1.3,1.8,2.1,2.5,2.7,2.9,3.1,3.2,3.2,3.2,3.2,3.3,-3.9,-3.3,-2.7,-2.1,-1.5,-0.9,-0.4,0.1,0.6,1.1,1.5,1.9,2.3,2.5,2.7,2.9,3.1,3.2,3.1,3.1,3.2,-4.2,-3.6,-3,-2.4,-1.8,-1.2,-0.7,-0.2,0.3,0.8,1.3,1.6,2,2.3,2.6,2.8,2.9,3,3.1,3.1,3.1,-4.5,-3.9,-3.3,-2.7,-2.2,-1.6,-1.1,-0.6,-0.1,0.4,0.9,1.3,1.7,2.1,2.4,2.6,2.8,2.9,2.9,3,3,-4.7,-4.2,-3.6,-3,-2.4,-1.9,-1.4,-0.9,-0.4,0.1,0.6,1,1.4,1.8,2.1,2.3,2.5,2.7,2.9,2.9,3,-5,-4.4,-3.9,-3.3,-2.7,-2.2,-1.7,-1.2,-0.7,-0.2,0.3,0.7,1.1,1.5,1.8,2.1,2.3,2.5,2.7,2.8,2.8,-5.3,-4.7,-4.1,-3.6,-3,-2.5,-2,-1.5,-1,-0.5,-0.1,0.4,0.8,1.2,1.6,1.9,2.1,2.3,2.4,2.6,2.7,-5.5,-5,-4.4,-3.8,-3.3,-2.8,-2.3,-1.8,-1.3,-0.8,-0.3,0.1,0.6,1,1.3,1.6,1.8,2,2.2,2.4,2.5,-5.8,-5.2,-4.7,-4.1,-3.5,-3,-2.5,-2,-1.5,-1,-0.6,-0.1,0.3,0.7,1,1.3,1.5,1.9,2.1,2.2,2.4,-6,-5.4,-4.9,-4.4,-3.7,-3.2,-2.7,-2.2,-1.8,-1.3,-0.8,-0.4,0,0.4,0.7,1,1.3,1.6,1.9,2.1,2.2,-6.2,-5.6,-5.1,-4.5,-3.9,-3.4,-2.9,-2.3,-1.9,-1.5,-1.1,-0.6,-0.2,0.1,0.5,0.8,1.1,1.4,1.7,1.9,2,-6.4,-5.8,-5.2,-4.6,-4.1,-3.5,-3.1,-2.5,-2.1,-1.7,-1.3,-0.8,-0.4,-0.1,0.2,0.5,0.8,1.1,1.4,1.7,1.8]
  }
};

const design = {
  front: 2,
  tone: { wall: 'bdb6a4', wall2: '5f8377', trim: 'a9a79c', roof: '8a8d8a', base: '8e887a', glass: '3f535c', door: '3c4447' },
  mat: { wall: 'stone_limestone', wall2: 'metal_copper', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 7.5,
      floors: 2,
      face: { style: 'slits', bay: 6.5, w: 0.7, h: 0.6 },
      faces: { "13": { style: 'curtain', bay: 2.6 }, "14": { style: 'curtain', bay: 2.6 } },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.15,
      y: 7.5,
      h: 10.5,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2, frame: '46555a' },
      faces: {
        "13": { style: 'curtain', bay: 2.6 },
        "14": { style: 'ribbon', h: 0.45 },
        "15": { style: 'ribbon', h: 0.45 },
        "16": { style: 'ribbon', h: 0.45 }
      },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: 'plan:1',
      h: 2.4,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: 'plan:2',
      h: 2.4,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: 'plan:3',
      h: 2.4,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'box', near: 1, at: [-2,18.1,7], size: [44,1.4,6], slot: 'glass' },
    { t: 'box', near: 1, at: [24,18.1,-5], size: [30,1.2,4], slot: 'glass' },
    { t: 'box', near: 1, at: [-20,18.1,17], size: [18,2.6,5], color: '5f8377' },
    { t: 'door', mass: 0, edge: 19, w: 4, h: 3.6, steps: 2 },
    { t: 'sign', mass: 0, edge: 2, x: 9, text: 'KUMU', h: 1.6, y: 3.6, w: 8, color: '33302a' }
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
