// Coast Guard Station Cobb Island: A white shingled life-saving station house with black shutters, a dark gable roof with three dormers, a railed porch and a square glazed lookout with a low cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'coast_guard_station_cobb_island',
  title: 'Coast Guard Station Cobb Island',
  anchor: [-75.92221694,37.29012695],
  heading: -90,
  description: 'A white shingled life-saving station house with black shutters, a dark gable roof with three dormers, a railed porch and a square glazed lookout with a low cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'ebe9e2', trim: 'f4f3ee', roof: '3b332d', base: '8b8278', glass: '2c343c', door: '27302c' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,0,20.8,10.6,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.7, w: 1.1, surround: 'flat', shutters: { color: '24272b', kind: 'louvre' } },
      base: { h: 1.3, out: 0.05 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-0.9,6.7,9.4,3,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shop', bay: 2.4, w: 1.5 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.9,-6.6,9.4,3,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', shutters: { color: '24272b', kind: 'louvre' } },
      roof: { type: 'shed', down: 270, pitch: 18 }
    },
    { of: { rect: [-0.9,0,6,6,0] }, y: 9, h: 3.2, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-0.9,0,4.4,4.4,0] },
      y: 12.2,
      h: 2.3,
      face: { style: 'georgian', bay: 1.1, w: 0.8, h: 0.66, sillAt: 0.2, surround: 'none' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.6 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [0], n: 3, w: 1.5, h: 1.5, in: 0.5, roof: 'gable' },
    {
      t: 'boxes',
      color: '1d2420',
      at: [[-9.14,4.45,5.34,0.42,1.75,0.08,0],[-7.5,4.45,5.34,0.42,1.75,0.08,0],[-4.98,4.45,5.34,0.42,1.75,0.08,0],[-3.3400000000000003,4.45,5.34,0.42,1.75,0.08,0],[-0.82,4.45,5.34,0.42,1.75,0.08,0],[0.82,4.45,5.34,0.42,1.75,0.08,0],[3.3400000000000003,4.45,5.34,0.42,1.75,0.08,0],[4.98,4.45,5.34,0.42,1.75,0.08,0],[7.5,4.45,5.34,0.42,1.75,0.08,0],[9.14,4.45,5.34,0.42,1.75,0.08,0]]
    },
    { t: 'balustrade', mass: 3, edges: 'all', h: 1, color: '2a2c2e' },
    { t: 'veranda', mass: 0, edge: 0, depth: 2.6, h: 3, y: 1.3, roof: 0, bay: 2.4, rail: 0.9 },
    { t: 'balustrade', mass: 1, edges: 'all', h: 0.9 },
    { t: 'steps', mass: 0, edge: 0, u: 0.12, w: 2, h: 1.3 }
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
