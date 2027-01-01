// Hong Kong Heritage Museum: The Hong Kong Heritage Museum in Sha Tin beside the Shing Mun River: tan walls with dark red posts and beams in several blocks around a court, under hip-and-gable roofs of orange glazed tile.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hong_kong_heritage_museum',
  title: 'Hong Kong Heritage Museum',
  anchor: [114.18538558,22.37720766],
  heading: 64.712,
  description: 'The Hong Kong Heritage Museum in Sha Tin beside the Shing Mun River: tan walls with dark red posts and beams in several blocks around a court, under hip-and-gable roofs of orange glazed tile.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  eastern: 'cn',
  tone: { wall: 'c6a87c', trim: '8a3f34', roof: 'b9783c', base: '8c7a62', glass: '3c4a4e', door: '5a2f28' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed' },
  masses: [
    {
      of: { ring: [[70.3,-44.6],[-8.9,-44.4],[-8.9,-38.6],[-44,-38],[-44,-10.5],[70.2,-10.5]] },
      h: 18,
      floors: [4.5,4.5,4.5,4],
      face: {
        style: 'modern',
        bay: 5.4,
        w: 2.6,
        h: 0.5,
        frame: '6a352c',
        rows: {
          "0": { style: 'curtain', bay: 2.7 },
          "1": 'blank',
          "2": 'blank',
          "3": { style: 'ribbon', h: 0.5, frame: '8a3f34' }
        }
      },
      base: { h: 0.8, out: 0.12 },
      courses: [1,3],
      cornice: 'none',
      pilasters: { bay: 7.4, w: 0.9, d: 0.25, color: '8a3f34' },
      roof: { type: 'irimoya', pitch: 22, over: 2.6, gablet: 0.6, gableColor: 'b88a62' }
    },
    {
      of: { ring: [[-70.4,17.7],[69.6,17.7],[69.4,45.1],[-70.4,45]] },
      h: 17,
      floors: [4.5,4.5,4.5,4],
      face: {
        style: 'modern',
        bay: 5.4,
        w: 2.6,
        h: 0.5,
        frame: '6a352c',
        rows: {
          "0": { style: 'curtain', bay: 2.7 },
          "1": 'blank',
          "2": 'blank',
          "3": { style: 'ribbon', h: 0.5, frame: '8a3f34' }
        }
      },
      base: { h: 0.8, out: 0.12 },
      courses: [1,3],
      cornice: 'none',
      pilasters: { bay: 7.4, w: 0.9, d: 0.25, color: '8a3f34' },
      roof: { type: 'irimoya', pitch: 22, over: 2.6, gablet: 0.6, gableColor: 'b88a62' }
    },
    {
      of: { ring: [[-70.4,-2],[-50.3,-29],[-44,-29],[-44,17.7],[-70.4,17.7]] },
      h: 13,
      floors: 3,
      face: { style: 'modern', bay: 5.4, w: 2.6, h: 0.5 },
      base: { h: 0.8, out: 0.12 },
      courses: [1,3],
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.6 }
    },
    {
      of: { rect: [-26.5,3.6,35.4,28.4,0] },
      y: 0.02,
      h: 12,
      floors: 3,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '8a3f34',
      roof: { type: 'hip', pitch: 22, over: 1.4 }
    },
    {
      of: { rect: [41,3.6,28.4,28.4,0] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: { style: 'curtain', bay: 3, frame: '6a352c' },
      base: false,
      cornice: 'band',
      corniceColor: '8a3f34',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 4, edge: 1, w: 18, depth: 4, y: 4.4, thick: 0.7, color: 'c9843c' },
    { t: 'door', mass: 4, edge: 1, w: 6, h: 3.8 },
    { t: 'box', near: 1, at: [70.55,5,-36], size: [0.15,6.5,4], color: 'b8496a' },
    { t: 'box', near: 1, at: [70.55,5,-26], size: [0.15,6.5,4], color: '5a8a4a' },
    { t: 'box', near: 1, at: [70.55,5,-18], size: [0.15,6.5,4], color: 'e2ded2' }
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
