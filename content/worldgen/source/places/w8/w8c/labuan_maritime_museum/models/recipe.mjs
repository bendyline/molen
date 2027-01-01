// Labuan Maritime Museum: The Labuan Marine Museum in the sea sports complex: a white building with curved teal glass walls, tall white columns and a row of white shell-shaped arched roofs over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'labuan_maritime_museum',
  title: 'Labuan Maritime Museum',
  anchor: [115.25489174,5.2742078],
  heading: -29,
  description: 'The Labuan Marine Museum in the sea sports complex: a white building with curved teal glass walls, tall white columns and a row of white shell-shaped arched roofs over the entrance.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.2,
    z: -21.2,
    step: 6,
    nx: 12,
    h: [1.1,1.1,1,0.7,0.5,0.2,-0.2,-0.5,-0.7,-0.9,-0.9,-0.9,1.1,1.1,0.9,0.6,0.3,0,-0.2,-0.5,-0.8,-0.9,-0.9,-0.9,1.1,1,0.7,0.4,0.1,0,-0.2,-0.4,-0.8,-0.9,-0.9,-0.9,1.1,0.8,0.6,0.3,0,0,-0.1,-0.3,-0.6,-0.8,-0.9,-0.9,1,0.7,0.4,0.1,0,-0.1,0,-0.1,-0.5,-0.7,-0.9,-0.9,0.5,0.4,0.2,0,-0.2,-0.2,-0.2,-0.3,-0.4,-0.7,-0.9,-0.9,-0.1,-0.1,-0.1,-0.2,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.9,-0.9,-0.6,-0.5,-0.5,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.1,-0.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'f1f0ea', trim: 'f4f3ee', roof: 'e9e8e2', base: 'b8b4aa', glass: '2f6a72' },
  mat: { wall: 'stucco', roof: 'metal_painted', trim: 'stucco' },
  masses: [
    {
      of: { rect: [0,-8,46,18,0] },
      h: 9,
      floors: 2,
      face: { style: 'curtain', bay: 2.2, glass: '2f6a72', frame: 'e8ece8' },
      base: { h: 0.6 },
      cornice: 'band',
      corniceScale: 2,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { apse: [-16,1,10,90,12,2] },
      h: 14,
      floors: 3,
      face: { style: 'curtain', bay: 2.2, glass: '2f6a72', frame: 'e8ece8' },
      courses: [1,2],
      cornice: 'band',
      corniceScale: 2.4,
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { apse: [16,1,10,90,12,2] },
      h: 11,
      floors: 2,
      face: { style: 'curtain', bay: 2.2, glass: '2f6a72', frame: 'e8ece8' },
      courses: [1],
      cornice: 'band',
      corniceScale: 2.4,
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.03
    },
    {
      of: { rect: [-16,-1,16,12,0] },
      y: 14.6,
      h: 0.4,
      face: 'blank',
      color: 'f1f0ea',
      slot: 'trim',
      roof: { type: 'barrel', rise: 4.2, over: 0.6, dir: 90, color: 'f1f0ea', gableColor: '2f6a72' }
    },
    {
      of: { rect: [0,-6,14,14,0] },
      y: 11.6,
      h: 0.4,
      face: 'blank',
      color: 'f1f0ea',
      slot: 'trim',
      roof: { type: 'barrel', rise: 5, over: 0.6, dir: 90, color: 'f1f0ea', gableColor: '2f6a72' }
    },
    {
      of: { rect: [16,-1,14,12,0] },
      y: 11.6,
      h: 0.4,
      face: 'blank',
      color: 'f1f0ea',
      slot: 'trim',
      roof: { type: 'barrel', rise: 3.6, over: 0.6, dir: 90, color: 'f1f0ea', gableColor: '2f6a72' }
    }
  ],
  parts: [
    { t: 'column', at: [-6.5,9.5], h: 11, r: 0.55, color: 'f1f0ea' },
    { t: 'column', at: [-2.4,9.5], h: 11, r: 0.55, color: 'f1f0ea' },
    { t: 'column', at: [2.4,9.5], h: 11, r: 0.55, color: 'f1f0ea' },
    { t: 'column', at: [6.5,9.5], h: 11, r: 0.55, color: 'f1f0ea' },
    { t: 'box', at: [0,11,5.5], size: [15.6,0.8,9.4], color: 'f1f0ea', deg: 0 },
    { t: 'box', at: [0,3.8,1.3], size: [11,1.2,0.6], color: 'f1f0ea', deg: 0 },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 4.4, h: 3.4, color: '24383c' },
    { t: 'column', at: [-24.5,8.5], h: 9.4, r: 0.35, color: 'f1f0ea' },
    { t: 'column', at: [-7.5,9], h: 9.4, r: 0.35, color: 'f1f0ea' },
    { t: 'column', at: [8,8.5], h: 9.4, r: 0.35, color: 'f1f0ea' },
    { t: 'column', at: [24.5,8.5], h: 9.4, r: 0.35, color: 'f1f0ea' }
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
