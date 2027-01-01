// Stephen Hui Geological Museum: The James Hsioung Lee Science Building at the University of Hong Kong, home of the Stephen Hui Geological Museum: a block of dark mauve-brown tile with long window strips, a two-storey glazed bay and a pale granite wall carrying the museum name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stephen_hui_geological_museum',
  title: 'Stephen Hui Geological Museum',
  anchor: [114.13774752,22.28280212],
  heading: 2.437,
  description: 'The James Hsioung Lee Science Building at the University of Hong Kong, home of the Stephen Hui Geological Museum: a block of dark mauve-brown tile with long window strips, a two-storey glazed bay and a pale granite wall carrying the museum name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-23.41,12.3],[23.35,12.8],[23.08,-12.91],[-23.1,-12.88]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: '6e5860', wall2: 'd6d2c8', trim: 'b8b6b0', roof: '7a7876', base: '8a8680', glass: '2e3a3c', door: '26282a' },
  mat: { wall: 'brick', wall2: 'stone_granite', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 23,
      floors: [3.8,3.8,3.8,3.8,3.8,4],
      face: {
        bay: 8.4,
        w: 7,
        h: 0.52,
        sillAt: 0.3,
        surround: 'none',
        head: 'flat',
        lights: [10,1],
        frame: '2a2c2c',
        glass: '2e3a3c',
        edge: 0.8,
        rows: { "0": 'blank' }
      },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'box', at: [23.5,0,0.5], size: [0.5,3.9,14], color: 'd6d2c8', slot: 'wall2' },
    { t: 'sign', at: [23.77,-1], deg: -90, y: 2.2, h: 0.45, text: 'STEPHEN HUI\nGEOLOGICAL MUSEUM', color: '3a3a3a' },
    { t: 'box', at: [23.6,3.9,0.5], size: [0.4,6.2,14], slot: 'glass', color: '2e3a3c' },
    { t: 'box', at: [24.1,8.4,0.5], size: [1.2,0.16,14.6], color: 'b8b6b0', slot: 'trim' },
    { t: 'box', at: [23.85,3.9,-6.4], size: [0.1,6.2,0.14], color: '6a6c6c', slot: 'trim' },
    { t: 'box', at: [23.85,3.9,-2.9], size: [0.1,6.2,0.14], color: '6a6c6c', slot: 'trim' },
    { t: 'box', at: [23.85,3.9,0.5], size: [0.1,6.2,0.14], color: '6a6c6c', slot: 'trim' },
    { t: 'box', at: [23.85,3.9,3.9], size: [0.1,6.2,0.14], color: '6a6c6c', slot: 'trim' },
    { t: 'box', at: [23.85,3.9,7.4], size: [0.1,6.2,0.14], color: '6a6c6c', slot: 'trim' },
    { t: 'door', mass: 0, edge: 1, x: 22.5, w: 3, h: 3.2, lights: [2,1], color: '26282a' }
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
