// Garde Church: Garde Church on Gotland: a whitewashed medieval country church with steep wooden roofs, a narrower chancel and a high west tower with paired arched openings, gables on each face and a thin dark spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'garde_church',
  title: 'Garde Church',
  anchor: [18.5823565,57.3171559],
  heading: 87,
  description: 'Garde Church on Gotland: a whitewashed medieval country church with steep wooden roofs, a narrower chancel and a high west tower with paired arched openings, gables on each face and a thin dark spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e5da', trim: 'b9b09c', roof: '6c5c4e', base: 'a8a49a', glass: '2c3440', door: '4a2e20' },
  mat: { wall: 'plaster_lime', roof: 'shingle_cedar', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,1,9.2,16,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 0.9, h: 0.3, sillAt: 0.45, frame: 'b9b09c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.4, gableColor: 'e8e5da' }
    },
    {
      of: { rect: [0,-11.8,8,10,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 0.9, h: 0.3, sillAt: 0.45, frame: 'b9b09c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.4, gableColor: 'e8e5da' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0,12.8],
      w: 8.2,
      d: 8,
      h: 22,
      stages: [2,1],
      shrink: 0.98,
      color: 'e8e5da',
      belfry: { n: 2, w: 1.1, h: 0.55, head: 'round' },
      top: 'gable',
      topH: 6,
      topColor: '6c5c4e',
      buttress: false,
      quoins: false
    },
    {
      t: 'tower',
      at: [0,12.8],
      r: 0.9,
      n: 8,
      y: 26,
      h: 2.4,
      color: '34312e',
      belfry: false,
      top: 'spire',
      topH: 12,
      topColor: '34312e',
      finial: 'vane'
    },
    { t: 'door', mass: 0, edge: 1, w: 1.5, h: 3, head: 'round' },
    { t: 'door', mass: 1, edge: 1, w: 1, h: 2.2, head: 'round' },
    { t: 'window', mass: 1, edge: 2, y: 2, w: 1.3, h: 2.8, head: 'round', frame: 'b9b09c' }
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
