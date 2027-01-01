// Taichung Military Kindred Village Museum: A single-storey military village house: weathered grey walls, mint green bargeboards, eaves and window frames, a low tiled roof and the red entrance gates on the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taichung_military_kindred_village_museum',
  title: 'Taichung Military Kindred Village Museum',
  anchor: [120.69519166,24.16131343],
  heading: 11.31,
  description: 'A single-storey military village house: weathered grey walls, mint green bargeboards, eaves and window frames, a low tiled roof and the red entrance gates on the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'b4b2a2', wall2: 'c9bf8e', trim: '8cc7a2', roof: 'a69a86', base: '8a877c', glass: '39443e', door: '5f9270' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_flat', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-13.8,-5],[13.7,-5.2],[13.8,5.1],[-5,5.2],[-5.1,0.5],[-13.7,0.6]] },
      h: 2.9,
      floors: 1,
      face: { bay: 3, w: 1.3, h: 0.4, lights: [2,1], frame: '8cc7a2', surround: 'flat', trim: '8cc7a2' },
      faces: {
        "4": { bay: 2.4, w: 1.2, h: 0.26, sillAt: 0.5, n: 2, frame: '8cc7a2', trim: '8cc7a2', lights: [2,1], surround: 'flat' }
      },
      base: { h: 0.3 },
      cornice: 'eaves',
      corniceColor: '8cc7a2',
      corniceScale: 0.5,
      roof: { type: 'gable', pitch: 25, over: 0.7, verge: 'board', dir: 0 }
    }
  ],
  parts: [
    { t: 'box', at: [-9.4,2.5,1], size: [8.6,0.14,1.2], color: 'a69a86' },
    { t: 'box', at: [-9.4,2.38,1.62], size: [8.7,0.14,0.08], color: '8cc7a2' },
    { t: 'box', at: [-13.75,0.15,1.65], size: [0.12,2.1,2], color: 'f1ede4' },
    { t: 'box', at: [-13.84,0.27,1.65], size: [0.08,1.86,1.76], color: 'c4332b' },
    { t: 'box', at: [-13.9,0.9,1.65], size: [0.05,0.1,1.6], color: 'f1ede4', near: 2 },
    { t: 'box', at: [-13.9,0.55,1.65], size: [0.05,1.3,0.1], color: 'f1ede4', near: 2 },
    { t: 'box', at: [-13.75,0.15,3.95], size: [0.12,2.1,2], color: 'f1ede4' },
    { t: 'box', at: [-13.84,0.27,3.95], size: [0.08,1.86,1.76], color: 'c4332b' },
    { t: 'box', at: [-13.9,0.9,3.95], size: [0.05,0.1,1.6], color: 'f1ede4', near: 2 },
    { t: 'box', at: [-13.9,0.55,3.95], size: [0.05,1.3,0.1], color: 'f1ede4', near: 2 },
    { t: 'box', at: [-13.75,0,0.55], size: [0.2,2.4,0.2], color: '8a877c' },
    { t: 'box', at: [-13.75,0,5.05], size: [0.2,2.4,0.2], color: '8a877c' },
    { t: 'box', at: [-14.3,0,-2.3], size: [0.5,0.55,5.2], color: 'a5a294' },
    { t: 'box', at: [-14.3,0.55,-2.3], size: [0.36,0.18,5], color: 'c7a53a', near: 2 },
    { t: 'box', at: [-9.3,0.1,0.62], size: [7.4,2.5,0.06], color: 'c9bf8e' },
    { t: 'door', at: [-7.6,0.7], w: 1.1, h: 2.2, color: '5f9270' },
    { t: 'window', at: [-10.8,0.7], w: 1.5, h: 1.1, y: 1, frame: '8cc7a2' }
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
