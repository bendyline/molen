// Union Bay Post Office: The wooden post office of Union Bay on Vancouver Island, built in 1913 when the village was a busy coal port and still in use: a plain two-storey house with painted siding and a gabled shingle roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'union_bay_post_office',
  title: 'Union Bay Post Office',
  anchor: [-124.88626403,49.58354577],
  heading: -12.095,
  description: 'The wooden post office of Union Bay on Vancouver Island, built in 1913 when the village was a busy coal port and still in use: a plain two-storey house with painted siding and a gabled shingle roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.53,4.55],[6.8,-4.11],[-7.12,-4.72],[-7.39,3.94]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e9e6dc', roof: '6a6560', trim: '4f6a58', base: '9a968c', glass: '3d484e', door: '6d3a2c' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.52, head: 'flat', lights: [1,2], frame: '4f6a58', surround: 'flat' },
      base: { h: 0.6, out: 0.05 },
      cornice: 'none',
      quoins: false,
      roof: { type: 'gable', pitch: 36, over: 0.55 }
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edges: [0], depth: 1.9, h: 2.8, bay: 3.4, r: 0.1, color: '4f6a58', slot: 'trim' },
    { t: 'door', mass: 0, edge: 0, w: 1.2, h: 2.2, color: '6d3a2c' },
    { t: 'bands', mass: 0, ys: [3.2], h: 0.2, d: 0.06, slot: 'trim', near: 1 }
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
