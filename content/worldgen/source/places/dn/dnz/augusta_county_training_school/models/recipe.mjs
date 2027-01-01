// Augusta County Training School: A one-storey Rosenwald-era school in pale yellow clapboard near Staunton: two gabled cross wings facing the road, a small gabled entrance porch between them and a gray metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'augusta_county_training_school',
  title: 'Augusta County Training School',
  anchor: [-79.13174135,38.14700308],
  heading: 69.228,
  description: 'A one-storey Rosenwald-era school in pale yellow clapboard near Staunton: two gabled cross wings facing the road, a small gabled entrance porch between them and a gray metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'dccf9a', trim: 'eeeade', roof: '9aa0a1', base: 'a89c7a', glass: '2f373d', door: '6a4434' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-0.9499999999999993,8.9,31.9,10.2,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.55, lights: [3,4], trim: 'eeeade', frame: 'eeeade', edge: 1 },
      base: { h: 0.7, out: 0.06 },
      roof: { type: 'gable', pitch: 33, over: 0.35, dir: 0, gableColor: 'dccf9a' },
      faces: { "1": 'blank' }
    },
    {
      of: { rect: [2.3499999999999996,-8.9,24.7,9,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.55, lights: [3,4], trim: 'eeeade', frame: 'eeeade' },
      base: { h: 0.7, out: 0.06 },
      roof: { type: 'gable', pitch: 33, over: 0.35, dir: 0, gableColor: 'dccf9a' },
      faces: { "1": 'blank' }
    },
    {
      of: { rect: [7.3,-0.3,9.4,8.6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.06 },
      roof: { type: 'gable', pitch: 27, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [-3.7,-0.3,12.6,8.6,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.06 },
      roof: { type: 'gable', pitch: 18, over: 0.2, dir: 0 }
    },
    {
      of: { rect: [13.9,-0.1,5,4.2,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 36, over: 0.3, dir: 0, gableColor: 'dccf9a' }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 1, w: 1.9, h: 3, color: '6a4434' },
    { t: 'steps', at: [17.3,-0.1], deg: -90, w: 2.6, n: 4, h: 0.7, out: 0.2 },
    { t: 'window', at: [16.47,-0.1], deg: -90, y: 4.6, w: 0.7, h: 0.7, head: 'round' },
    { t: 'window', at: [15.03,8.9], deg: -90, y: 5, w: 0.9, h: 1.1, head: 'flat', frame: 'eeeade' },
    { t: 'box', at: [15.069999999999999,4.95,8.22], size: [0.06,1.2,0.34], color: '3f6a4a' },
    { t: 'box', at: [15.069999999999999,4.95,9.58], size: [0.06,1.2,0.34], color: '3f6a4a' },
    { t: 'window', at: [14.73,-8.9], deg: -90, y: 5, w: 0.9, h: 1.1, head: 'flat', frame: 'eeeade' },
    { t: 'box', at: [14.77,4.95,-9.58], size: [0.06,1.2,0.34], color: '3f6a4a' },
    { t: 'box', at: [14.77,4.95,-8.22], size: [0.06,1.2,0.34], color: '3f6a4a' },
    { t: 'box', at: [12.07,1.6,-3.2], size: [0.06,2.2,1.5], color: 'eeeade', near: 1 },
    { t: 'box', at: [12.11,2.55,-3.2], size: [0.06,0.22,1.3], color: '33322e', near: 2 },
    { t: 'box', at: [12.12,2.35,-3.2], size: [0.06,0.5,0.3], color: '33322e', near: 2 },
    { t: 'box', at: [12.07,1.6,3.1], size: [0.06,2.2,1.5], color: 'eeeade', near: 1 },
    { t: 'box', at: [12.11,2.55,3.1], size: [0.06,0.22,1.3], color: '33322e', near: 2 },
    { t: 'box', at: [12.12,2.35,3.1], size: [0.06,0.5,0.3], color: '33322e', near: 2 },
    { t: 'boxes', color: 'b9bcbd', at: [[-1,4.4,-2.6,1.2,1,1.2,0],[-1,4.4,2.2,1.2,1,1.2,0]] }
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
