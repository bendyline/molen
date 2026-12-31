// Herbesthal railway station: The preserved remains of the old frontier station: three standing brick arches with stone imposts, benches and two goods wagons.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'herbesthal_railway_station',
  title: 'Herbesthal railway station',
  anchor: [5.9850104,50.6604097],
  heading: 0.40142572795869574,
  description: 'The preserved remains of the old frontier station: three standing brick arches with stone imposts, benches and two goods wagons.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 0.37,
  tone: { wall: '9a6450', trim: 'c9bda8', roof: '4a4440', base: '8d8578', wall2: '6e3b30', glass: '20262a' },
  mat: { wall: 'brick', roof: 'metal_painted', wall2: 'wood_vertical' },
  masses: [{"of":{"rect":[0,9,1,1,0]},"h":0.3,"hidden":true}],
  parts: [
    { t: 'gate', at: [-4.6,0], w: 3.7, h: 5.2, thick: 0.7, arches: [{"w":2.5,"h":4.6}] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9bda8',
      at: [[-6.1499999999999995,3.1,0,0.72,0.28,0.86],[-6.1499999999999995,0,0,0.72,0.5,0.86],[-3.05,3.1,0,0.72,0.28,0.86],[-3.05,0,0,0.72,0.5,0.86]]
    },
    { t: 'gate', at: [0,0], w: 3.7, h: 5.2, thick: 0.7, arches: [{"w":2.5,"h":4.6}] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9bda8',
      at: [[-1.55,3.1,0,0.72,0.28,0.86],[-1.55,0,0,0.72,0.5,0.86],[1.55,3.1,0,0.72,0.28,0.86],[1.55,0,0,0.72,0.5,0.86]]
    },
    { t: 'gate', at: [4.6,0], w: 3.7, h: 5.2, thick: 0.7, arches: [{"w":2.5,"h":4.6}] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9bda8',
      at: [[3.05,3.1,0,0.72,0.28,0.86],[3.05,0,0,0.72,0.5,0.86],[6.1499999999999995,3.1,0,0.72,0.28,0.86],[6.1499999999999995,0,0,0.72,0.5,0.86]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '8d8578',
      at: [[-10,0,1.5,4.4,0.5,0.6],[10,0,1.5,4.4,0.5,0.6],[14,0,-3,0.6,0.5,6]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6a4a34',
      at: [[-9,0.45,2.6,1.8,0.12,0.55],[-9,0.55,2.35,1.8,0.55,0.08],[-9.7,0,2.6,0.12,0.45,0.5],[-8.3,0,2.6,0.12,0.45,0.5],[-2.3,0.45,2.6,1.8,0.12,0.55],[-2.3,0.55,2.35,1.8,0.55,0.08],[-3,0,2.6,0.12,0.45,0.5],[-1.5999999999999999,0,2.6,0.12,0.45,0.5],[2.3,0.45,2.6,1.8,0.12,0.55],[2.3,0.55,2.35,1.8,0.55,0.08],[1.5999999999999999,0,2.6,0.12,0.45,0.5],[3,0,2.6,0.12,0.45,0.5],[9,0.45,2.6,1.8,0.12,0.55],[9,0.55,2.35,1.8,0.55,0.08],[8.3,0,2.6,0.12,0.45,0.5],[9.7,0,2.6,0.12,0.45,0.5]]
    },
    { t: 'boxes', slot: 'wall2', color: '6e3b30', at: [[9,1.15,14.7,8.6,2.4,2.8]] },
    { t: 'boxes', slot: 'roof', color: '3e3a36', at: [[9,3.55,14.7,8.9,0.3,2.5],[9,3.85,14.7,8.9,0.18,1.5]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2a29',
      at: [[9,0.8,14.7,9,0.35,2.4],[6.1,0,14.7,1,0.8,2.1],[11.9,0,14.7,1,0.8,2.1]]
    },
    { t: 'boxes', slot: 'wall2', color: '4e4a40', at: [[22.4,1.15,13.8,8.6,2.4,2.8]] },
    { t: 'boxes', slot: 'roof', color: '3e3a36', at: [[22.4,3.55,13.8,8.9,0.3,2.5],[22.4,3.85,13.8,8.9,0.18,1.5]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2a29',
      at: [[22.4,0.8,13.8,9,0.35,2.4],[19.5,0,13.8,1,0.8,2.1],[25.299999999999997,0,13.8,1,0.8,2.1]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
