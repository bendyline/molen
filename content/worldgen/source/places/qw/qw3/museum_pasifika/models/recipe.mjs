// Museum Pasifika: Art museum at Nusa Dua, Bali: orange-red tiled hip roofs over gallery pavilions round a garden, with a tall open entrance pavilion on square terracotta columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_pasifika',
  title: 'Museum Pasifika',
  anchor: [115.23057205,-8.79993789],
  heading: 59.744,
  description: 'Art museum at Nusa Dua, Bali: orange-red tiled hip roofs over gallery pavilions round a garden, with a tall open entrance pavilion on square terracotta columns.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -48.5,
    z: -33,
    step: 6,
    nx: 19,
    h: [3,2.6,2.2,1.8,1.4,0.9,0.5,0,-0.9,-1.7,-2.3,-2.7,-3.1,-3.6,-3.9,-4,-4,-4,-4,2.9,2.6,2.4,1.9,1.5,1.1,0.6,0.1,-0.6,-1.4,-2.1,-2.5,-2.9,-3.3,-3.9,-4,-4,-4,-4,2.7,2.5,2.2,1.9,1.6,1.2,0.7,0.2,-0.5,-1.3,-2,-2.2,-2.5,-2.9,-3.4,-3.7,-4,-4,-4,2.6,2.3,2.1,1.8,1.5,1.2,0.8,0.3,-0.3,-1,-1.5,-1.9,-2.1,-2.5,-2.9,-3.3,-3.6,-3.9,-4,2.3,2.2,1.9,1.6,1.3,1,0.8,0.5,0,-0.6,-1.1,-1.5,-1.8,-2.1,-2.6,-3.1,-3.4,-3.6,-3.7,1.8,1.7,1.6,1.4,1.1,0.9,0.6,0.4,0.1,-0.2,-0.8,-1.2,-1.5,-1.9,-2.3,-2.8,-3.1,-3.3,-3.4,1.4,1.2,1,0.9,0.9,0.7,0.5,0.2,-0.1,-0.4,-0.6,-1,-1.3,-1.6,-1.9,-2.4,-2.7,-3,-3.1,0.8,0.5,0.3,0.1,0.2,0.2,0.3,0.1,-0.2,-0.5,-0.8,-1,-1,-1.2,-1.5,-2,-2.4,-2.7,-2.9,0.2,-0.2,-0.5,-0.6,-0.6,-0.5,-0.4,-0.3,-0.4,-0.7,-1,-1,-1,-1,-1.1,-1.6,-2.1,-2.4,-2.8,-0.4,-0.8,-1.1,-1.3,-1.3,-1.2,-1.1,-1,-0.9,-1,-1,-1,-1,-1,-1.2,-1.5,-1.9,-2.3,-2.7,-1,-1.4,-1.6,-1.7,-1.9,-2,-1.7,-1.5,-1.4,-1.3,-1.1,-1,-1,-1,-1.2,-1.4,-1.8,-2.2,-2.6,-1.5,-2,-2.1,-2.2,-2.3,-2.3,-2.1,-2,-1.8,-1.5,-1.2,-1,-1,-1,-1.1,-1.3,-1.6,-2.1,-2.5]
  }
};

const design = {
  front: 12,
  tone: { wall: 'a9603c', wall2: 'ece7dc', trim: 'ece7dc', roof: 'b45a34', base: 'd8d3c8', glass: '2f3432', door: '4a2e1e' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { rect: [26.7,19.1,21,15.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'classical', bay: 5, w: 3.4, h: 0.5, sillAt: 0.28, glass: 'd9d5ca', surround: 'flat' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 1.1 }
    },
    {
      of: { rect: [26.8,-19.2,21,15.4,0] },
      h: 4.38,
      floors: 1,
      face: { style: 'classical', bay: 5, w: 3.4, h: 0.5, sillAt: 0.28, glass: 'd9d5ca', surround: 'flat' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 1.1 }
    },
    {
      of: { rect: [-2.7,18.8,37.8,14.6,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.6, h: 0.55 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 0.9 }
    },
    {
      of: { rect: [-2.4,-19.6,37.8,14,0] },
      h: 3.78,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.6, h: 0.55 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 0.9 }
    },
    {
      of: { rect: [-32.5,18.3,21.6,15.4,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.6, h: 0.55 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 1 }
    },
    {
      of: { rect: [-32.3,-20,22,15.6,0] },
      h: 4.18,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.6, h: 0.55 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 1 }
    },
    {
      of: { rect: [-32.6,-0.6,18.8,20,0] },
      h: 4,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.6, h: 0.55 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 0.8 }
    },
    {
      of: { rect: [32.2,-1.2,11,13,0] },
      y: 0.02,
      h: 6.6,
      floors: [3.6,3],
      face: { style: 'classical', bay: 4, w: 1.4, h: 0.6 },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [34.9,-1.2,17,16.4,0] },
      y: 6.6,
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'hip', pitch: 34, over: 0.9 }
    }
  ],
  parts: [
    { t: 'box', at: [42.6,0.7,-8.6], size: [0.95,5.9,0.95], color: 'b45f36' },
    { t: 'box', at: [42.6,0.7,-4.9], size: [0.95,5.9,0.95], color: 'b45f36' },
    { t: 'box', at: [42.6,0.7,-1.2], size: [0.95,5.9,0.95], color: 'b45f36' },
    { t: 'box', at: [42.6,0.7,2.5], size: [0.95,5.9,0.95], color: 'b45f36' },
    { t: 'box', at: [42.6,0.7,6.2], size: [0.95,5.9,0.95], color: 'b45f36' },
    { t: 'box', at: [39.7,0,-1.2], size: [7,0.35,17], color: 'e4e0d6' },
    { t: 'box', at: [39.4,0.35,-1.2], size: [6.4,0.35,16], color: 'e4e0d6' },
    { t: 'door', mass: 7, edge: 1, w: 2.4, h: 3.4, steps: 0 },
    { t: 'relief', mass: 7, edge: 1, u: 0.2, y: 1.2, w: 2.6, h: 2.6, d: 0.08, color: 'ece7dc' },
    { t: 'relief', mass: 7, edge: 1, u: 0.8, y: 1.2, w: 2.6, h: 2.6, d: 0.08, color: 'ece7dc' },
    { t: 'relief', mass: 7, edge: 1, u: 0.5, y: 4.6, w: 12.4, h: 1.9, d: 0.1, color: 'ece7dc' },
    { t: 'finial', at: [34.9,-1.2], y: 12.9, kind: 'spire', h: 1.1, color: '5a3a2a' },
    { t: 'flag', at: [52,9], h: 9, color: 'c4302b' }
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
