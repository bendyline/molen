// Gurdwara Sahib of San Jose: Gurdwara Sahib of San Jose — long Sikh assembly hall with gold central dome, four small domes and arched portico.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gurdwara_sahib_of_san_jose',
  title: 'Gurdwara Sahib of San Jose',
  anchor: [-121.7652603,37.3259192],
  heading: 254,
  description: 'Gurdwara Sahib of San Jose — long Sikh assembly hall with gold central dome, four small domes and arched portico.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[33.76,-10.97],[29.86,-14.55],[18.99,-3.35],[13.8,-3.36],[13.42,-14.09],[-15.25,-13.16],[-14.88,-2.43],[-19.6,-2.31],[-31.04,-13.25],[-34.86,-9.4],[-39.71,-14],[-51.6,-1.85],[-46.97,2.69],[-50.13,5.98],[-40.04,15.55],[-37.1,12.19],[-32.4,16.5],[-20.68,4.05],[-14.75,4.02],[-14.43,14.98],[14.24,14.06],[13.92,3.11],[20.38,2.98],[32.83,14.7],[37.07,10.24],[40.36,13.4],[49.92,3.3],[46.64,0.14],[50.89,-4.33],[38.43,-16.05]]
    }
  ],
  parts: []
};

const design = {
  front: 19,
  tone: { wall: 'e9dcc0', trim: 'f4f1ea', roof: 'cfc6b2', base: 'c9bfa9', glass: '39434d', door: '5b3324', gold: 'd8a63a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    { of: 'plan', h: 7.6, hidden: true },
    {
      of: 'plan',
      grow: -3.2,
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.8, h: 0.5 },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 1.3,
      y: 7.6,
      h: 1.7,
      floors: 1,
      face: 'blank',
      color: 'cf8f3e',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, coping: 'f4f1ea' }
    },
    {
      of: { rect: [-0.6,0.4,17,15,0] },
      y: 9.3,
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.6 },
      color: 'f0eee6',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edges: 'all',
      depth: 0,
      thick: 0.45,
      h: 7.6,
      bay: 4.6,
      w: 3.3,
      open: 5.9,
      head: 'ogee',
      color: 'f2efe8',
      roof: 0
    },
    {
      t: 'dome',
      at: [-0.6,0.4],
      y: 12.3,
      r: 5,
      drum: 1.4,
      rise: 6,
      shape: 'onion',
      ribs: 20,
      ribColor: 'e4e0d6',
      dome: 'f3f1ec',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 3
    },
    {
      t: 'dome',
      at: [-7.6,-5.6],
      y: 12.3,
      r: 1.3,
      drum: 0.5,
      rise: 1.8,
      shape: 'onion',
      dome: 'f3f1ec',
      roofSlot: 'wall',
      wins: 0,
      finialH: 1
    },
    {
      t: 'dome',
      at: [6.4,-5.6],
      y: 12.3,
      r: 1.3,
      drum: 0.5,
      rise: 1.8,
      shape: 'onion',
      dome: 'f3f1ec',
      roofSlot: 'wall',
      wins: 0,
      finialH: 1
    },
    {
      t: 'dome',
      at: [-7.6,6.4],
      y: 12.3,
      r: 1.3,
      drum: 0.5,
      rise: 1.8,
      shape: 'onion',
      dome: 'f3f1ec',
      roofSlot: 'wall',
      wins: 0,
      finialH: 1
    },
    {
      t: 'dome',
      at: [6.4,6.4],
      y: 12.3,
      r: 1.3,
      drum: 0.5,
      rise: 1.8,
      shape: 'onion',
      dome: 'f3f1ec',
      roofSlot: 'wall',
      wins: 0,
      finialH: 1
    },
    {
      t: 'dome',
      at: [-41.5,0.8],
      y: 9.3,
      r: 3.4,
      drum: 1.8,
      rise: 4.4,
      shape: 'onion',
      ribs: 16,
      ribColor: 'e4e0d6',
      dome: 'f3f1ec',
      roofSlot: 'wall',
      finialH: 2.2
    },
    {
      t: 'dome',
      at: [40.7,-0.2],
      y: 9.3,
      r: 3.4,
      drum: 1.8,
      rise: 4.4,
      shape: 'onion',
      ribs: 16,
      ribColor: 'e4e0d6',
      dome: 'f3f1ec',
      roofSlot: 'wall',
      finialH: 2.2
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
