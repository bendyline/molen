// Bergen Cathedral: Bergen Cathedral: a tall pale square west tower with small stacked openings, a green copper cap and lantern spire, beside a long whitewashed nave with a gray roof and a green-capped stair turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bergen_cathedral',
  title: 'Bergen Cathedral',
  anchor: [5.3308647,60.393835],
  heading: 103,
  description: 'Bergen Cathedral: a tall pale square west tower with small stacked openings, a green copper cap and lantern spire, beside a long whitewashed nave with a gray roof and a green-capped stair turret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd4d0c4', trim: 'bcb5a4', roof: '7f8a86', base: '8c8476', glass: '2b3340', door: '4a2c1e' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-4.7,-0.2,12,40.2,0] },
      h: 10.5,
      floors: 1,
      face: { style: 'lancet', bay: 6, w: 1.3, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.4, gableColor: 'd4d0c4' }
    },
    {
      of: { rect: [5.2,-2,8,36.4,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.3, w: 1.3, h: 0.56, sillAt: 0.25 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 30 }
    },
    {
      of: { ring: [[-10.6,-20.2],[-7.7,-30],[-2.7,-30.3],[1.3,-24.5],[1.3,-20.2]] },
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 4.5, w: 1.4, h: 0.6 },
      roof: { type: 'hip', pitch: 44 }
    },
    {
      of: { rect: [-13.6,-19,6,8,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.9, h: 0.5 },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4 }
    }
  ],
  parts: [
    { t: 'tower', at: [-4.2,24.6], w: 12, d: 10.6, h: 13, belfry: false, top: 'none', color: '9d937f', stages: [1] },
    {
      t: 'tower',
      at: [-4.2,24.6],
      w: 11.6,
      d: 10.2,
      y: 13,
      h: 20,
      stages: [1.1,1,1],
      shrink: 0.98,
      belfry: { n: 2, w: 0.8, h: 0.4, head: 'round' },
      top: 'none',
      color: 'cbc6b8'
    },
    { t: 'clock', at: [-4.2,29.82], y: 27.5, r: 1.2, deg: 0 },
    {
      t: 'dome',
      at: [-4.2,24.6],
      y: 33,
      r: 6.2,
      n: 4,
      drum: 0,
      rise: 5,
      shape: 'kicked',
      dome: '6fa592',
      roofSlot: 'wall',
      wins: 0
    },
    {
      t: 'tower',
      at: [-4.2,24.6],
      r: 2.3,
      n: 8,
      y: 36.4,
      h: 5.4,
      belfry: { n: 1, w: 0.9, h: 0.65 },
      top: 'bell',
      topH: 3,
      topColor: '6fa592',
      color: '6fa592'
    },
    {
      t: 'tower',
      at: [-4.2,24.6],
      r: 1,
      n: 8,
      y: 44,
      h: 2,
      belfry: false,
      top: 'spire',
      topH: 5.5,
      topColor: '6fa592',
      color: '6fa592',
      finial: 'vane'
    },
    { t: 'window', at: [-4.2,29.95], deg: 0, y: 7, w: 2.6, h: 4.8, head: 'pointed' },
    { t: 'door', at: [-4.2,29.98], w: 2.4, h: 4.2, head: 'pointed' },
    {
      t: 'tower',
      at: [8.4,18],
      r: 2,
      n: 8,
      h: 14,
      belfry: false,
      stages: [2,1],
      top: 'spire',
      topH: 6.4,
      topColor: '6fa592',
      color: 'cbc6b8'
    },
    { t: 'rose', mass: 1, edge: 1, x: 31, y: 3.8, r: 1.2, petals: 8 }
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
