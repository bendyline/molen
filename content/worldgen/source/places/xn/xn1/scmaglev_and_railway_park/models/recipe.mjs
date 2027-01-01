// SCMaglev and Railway Park: Railway museum at Kinjo Pier in Nagoya: one large white hall of about 150 by 75 meters with a glazed entrance front near the station and skylight bands on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scmaglev_and_railway_park',
  title: 'SCMaglev and Railway Park',
  anchor: [136.8510635,35.0489836],
  heading: -0.754235,
  description: 'Railway museum at Kinjo Pier in Nagoya: one large white hall of about 150 by 75 meters with a glazed entrance front near the station and skylight bands on the roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-76.31,37.47],[76.4,37.22],[76.47,-37.31],[-76.22,-37.4]] },
    { ring: [[-40.6,-37.32],[38.95,-37.26],[38.96,-48.68],[-40.59,-48.74]] },
    {
      ring: [[-80.88,-37.72],[-81.08,35.25],[-89.21,35.52],[-89.72,34.98],[-112.21,35.32],[-112.13,38.27],[-76.31,37.47],[-76.22,-37.4]]
    }
  ],
  parts: [],
  ground: {
    x: -116.2,
    z: -52.9,
    step: 9,
    nx: 23,
    h: [-1.2,-1.7,-1.8,-1.7,-1.7,-1.8,-1.8,-1.8,-2.3,-2.5,-3.1,-3.5,-3.7,-3.9,-4.5,-5.1,-5.9,-6.8,-8.3,-10.2,-11.7,-12.3,-11.6,-2.6,-2.7,-2.8,-2.5,-2.5,-2.5,-2.4,-2.4,-2.5,-2.7,-3.2,-3.5,-3.1,-3,-3.7,-4.5,-5.4,-6.7,-8.2,-10.7,-13.1,-13.7,-14.8,-4.1,-4,-4.1,-3.6,-3.3,-3.2,-3.2,-3.3,-2.7,-2.6,-3,-3,-2.6,-2.5,-2.9,-3.8,-4.6,-5.9,-8.3,-11.2,-14,-16.2,-17.3,-5.2,-5.2,-4.6,-4.3,-3.9,-3.6,-3.6,-3.2,-2.7,-2.5,-2.6,-2.6,-2.2,-2.1,-2.3,-3,-3.8,-5.1,-7.8,-11.2,-13.8,-16.9,-19.3,-5.6,-5.1,-4.6,-4.4,-3.9,-3.6,-3.2,-2.7,-2.5,-2.5,-2.5,-2.2,-1.8,-1.4,-1.7,-2.2,-3.1,-4.4,-6.3,-9.4,-12.9,-15.1,-18.2,-5.5,-5.1,-4.5,-4.3,-3.7,-3.1,-2.7,-2.4,-2.3,-2.5,-1.9,-1.6,-1.3,-0.8,-0.6,-1.4,-2.3,-3.4,-5,-7.3,-9.6,-11.8,-14.7,-5.6,-5.2,-4.7,-4.4,-3.4,-2.7,-2.3,-1.9,-1.7,-1.5,-0.9,-0.7,-0.3,0.2,-0.2,-0.6,-1.5,-2.3,-3.7,-4.8,-6.1,-8.2,-9.8,-5.3,-4.8,-4.4,-3.8,-2.8,-2.3,-1.9,-1.5,-1,-0.7,-0.3,0,0.4,0.4,0.2,-0.3,-0.7,-1.5,-2.1,-2.9,-3.7,-5,-6.6,-4.8,-4.4,-4.1,-3.5,-2.5,-1.9,-1.5,-0.7,-0.2,-0.1,0.1,0.4,0.4,0.4,0.1,-0.3,-0.6,-1.1,-1.6,-1.8,-2.8,-3.4,-4.4,-4.1,-4,-3.7,-3,-2.1,-1.4,-0.6,0.1,0.7,0.7,0.6,0.4,0.4,-0.1,-0.6,-0.8,-1.3,-1.6,-2,-2.5,-2.6,-3.2,-3.6,-3.7,-3.6,-3.2,-2.5,-1.6,-0.9,0,0.7,1.1,1.4,1,0.6,-0.2,-1,-1.7,-2,-2.3,-2.7,-3.1,-3.5,-3.4,-3.4,-3.8,-3.2,-3.2,-2.8,-2.3,-1.6,-0.7,0.1,0.9,1.4,1.4,1.4,0.4,-0.8,-1.7,-2.4,-3.3,-3.5,-3.9,-4.3,-4.2,-4.2,-4.1,-4.2,-2.2,-2.6,-2.5,-2.2,-1.6,-0.7,0.1,0.7,1.2,1.4,0.8,0,-1.2,-2,-2.7,-3.6,-4.2,-4.6,-5,-5.1,-4.7,-4.4,-4.6]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'e6e8e8',
    wall2: 'c9cecf',
    roof: 'c3c8c9',
    trim: 'f3f4f3',
    base: 'a9acab',
    glass: '3b5260',
    door: '4a5a64',
    gold: 'e07a1f'
  },
  mat: {
    wall: 'metal_painted',
    wall2: 'metal_painted',
    roof: 'metal_standing_seam',
    trim: 'metal_painted',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, out: 0.05 },
      cornice: 'band',
      corniceColor: 'f3f4f3',
      roof: { type: 'flat', parapet: 0.9, coping: 'f3f4f3' }
    },
    {
      of: 'plan:1',
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'ribbon', ribbon: true, h: 0.3 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-55.8,36.7,39.599999999999994,5.399999999999999,0] },
      h: 11.2,
      floors: 1,
      face: {
        style: 'modern',
        bay: 4.35,
        w: 3.95,
        h: 0.84,
        sillAt: 0.06,
        lights: [3,5],
        surround: 'none',
        edge: 0.3,
        frame: 'dfe3e4'
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0.5,-25,145,11.200000000000003,0] },
      y: 15,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 9, over: 0.1 }
    },
    {
      of: { rect: [0.5,-8.4,145,11.2,0] },
      y: 15,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 9, over: 0.1 }
    },
    {
      of: { rect: [0.5,8.4,145,11.2,0] },
      y: 15,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 9, over: 0.1 }
    },
    {
      of: { rect: [0.5,25,145,11.200000000000003,0] },
      y: 15,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 9, over: 0.1 }
    },
    {
      of: 'plan:2',
      y: 4.2,
      h: 0.5,
      floors: 1,
      slot: 'trim',
      color: 'f3f4f3',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'relief', edge: 0, x: 98, y: 9.6, w: 104, h: 1, d: 0.1, slot: 'glass', color: '3b5260' },
    { t: 'relief', edge: 0, x: 98, y: 3, w: 104, h: 2.6, d: 0.1, slot: 'glass', color: '3b5260' },
    { t: 'relief', edge: 0, x: 98, y: 8.4, w: 104, h: 0.35, d: 0.14, color: 'e07a1f' },
    { t: 'fins', edge: 0, bay: 6, y: 1.2, h: 13.6, w: 0.3, d: 0.35, color: 'f3f4f3' },
    { t: 'fins', edge: 1, bay: 6, y: 1.2, h: 13.6, w: 0.3, d: 0.35, color: 'f3f4f3' },
    { t: 'fins', edge: 2, bay: 6, y: 8.6, h: 6.2, w: 0.3, d: 0.3, color: 'f3f4f3' },
    { t: 'canopy', mass: 2, edge: 0, w: 14, depth: 5, y: 4.4, thick: 0.5, color: 'f3f4f3', posts: 4, r: 0.2 },
    { t: 'door', mass: 2, edge: 0, w: 6, h: 3.2, lights: [4,1], surround: 'none', color: '4a5a64' },
    {
      t: 'colonnade',
      mass: 7,
      edges: [0],
      y: -4.2,
      h: 4.2,
      depth: 0.5,
      inset: 1,
      bay: 6,
      r: 0.16,
      beam: 0.1,
      roof: 0,
      color: 'c9cecf'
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
