// St. Elijah Church, Chernihiv: The Elijah Church of Chernihiv: a small whitewashed church on a slope with a tall west block, two receding octagonal tiers with grey-green bell caps and a small gilded onion with a cross, and a low side wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_elijah_church_chernihiv',
  title: 'St. Elijah Church, Chernihiv',
  anchor: [31.28430434,51.47779095],
  heading: 80.90972308,
  description: 'The Elijah Church of Chernihiv: a small whitewashed church on a slope with a tall west block, two receding octagonal tiers with grey-green bell caps and a small gilded onion with a cross, and a low side wing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.3,
    z: -15.1,
    step: 6,
    nx: 6,
    h: [1.7,0.1,-1.1,-2.2,-3.2,-4.3,2.1,0.5,-0.7,-1.8,-2.9,-3.9,2.6,1.2,-0.2,-1.5,-2.5,-3.6,3.1,1.9,0.3,-1.2,-2.2,-3.3,3.7,2.3,0.9,-0.5,-1.8,-3,4,2.7,1.6,0.2,-1.3,-2.6,4.3,3,1.9,0.7,-0.8,-2.1]
  }
};

const design = {
  tone: { wall: 'eeeee8', trim: 'f6f5ee', roof: '7f9a8a', base: 'd6d3c8', glass: '333b40', door: '24503c', gold: 'd8ac45' },
  mat: { wall: 'plaster_lime', roof: 'metal_copper', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-0.6,12],[-1.6,10.6],[-1.6,4],[-0.6,3],[7,3],[8,4],[8,10.8],[7,12]], holes: [] },
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 0.8, h: 0.34, surround: 'arch', rows: { "0": { h: 0.2, sillAt: 0.6 } } },
      faces: { "0": 'blank' },
      base: { h: 0.6 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [3.2,-2.3,7.6,11.4,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 0.8, h: 0.34, surround: 'arch' },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, gableColor: 'eeeee8' }
    },
    {
      of: { apse: [3.2,-7.8,3,270,8,1] },
      h: 5.5,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 0.8, h: 0.34, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'pointed', rise: 2.4 }
    },
    {
      of: { rect: [-4.6,4.5,6.8,11,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1, h: 0.45, surround: 'arch' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 7, w: 1.8, h: 3, head: 'round', surround: 'arch', hood: 'pediment' },
    { t: 'rose', mass: 0, edge: 7, y: 5.4, r: 0.8, petals: 4 },
    {
      t: 'cupola',
      at: [3.2,7.5],
      y: 11.2,
      r: 3.5,
      n: 8,
      drum: 3.6,
      wins: 8,
      shape: 'bell',
      rise: 2.6,
      ribs: 8,
      finial: false,
      color: 'eeeee8',
      dome: '7f9a8a'
    },
    {
      t: 'cupola',
      at: [3.2,7.5],
      y: 17.2,
      r: 2,
      n: 8,
      drum: 2.6,
      wins: 8,
      shape: 'bell',
      rise: 1.8,
      finial: false,
      color: 'eeeee8',
      dome: '7f9a8a'
    },
    {
      t: 'cupola',
      at: [3.2,7.5],
      y: 21.4,
      r: 0.9,
      n: 8,
      drum: 1.3,
      shape: 'onion',
      rise: 1.9,
      color: 'eeeee8',
      dome: 'd8ac45',
      roofSlot: 'trim',
      finial: 'cross',
      finialH: 1.4
    },
    {
      t: 'cupola',
      at: [3.2,-3],
      y: 8.6,
      r: 1.1,
      n: 8,
      drum: 1.6,
      shape: 'onion',
      rise: 1.8,
      color: 'eeeee8',
      dome: 'd8ac45',
      roofSlot: 'trim',
      finial: 'cross',
      finialH: 1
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
