// PS Speicher: PS.Speicher in Einbeck: a tall red brick grain warehouse with arched windows, gable ends and a corner tower with a small cupola, a smooth grey new wing and stacked red shipping containers with a glazed front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ps_speicher',
  title: 'PS Speicher',
  anchor: [9.86010085,51.81960542],
  heading: -75.964,
  description: 'PS.Speicher in Einbeck: a tall red brick grain warehouse with arched windows, gable ends and a corner tower with a small cupola, a smooth grey new wing and stacked red shipping containers with a glazed front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '96523e', trim: 'c9a68a', roof: '5c4e4a', base: '8a6e60', glass: '2c343a', door: '3a2a24', wall2: '6e7076' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-34.8,7.6],[24.9,7.6],[24.9,-8.8],[-34.8,-8.8]] },
      h: 20,
      floors: [3.8,3.2,3.2,3.2,3.3,3.3],
      face: {
        bay: 3.3,
        w: 1.1,
        h: 0.55,
        head: 'segment',
        surround: 'hood',
        trim: 'b4765c',
        rows: { "0": { w: 1.8, h: 0.7, head: 'round' } }
      },
      pilasters: { bay: 6.6, w: 0.7, d: 0.2, color: '96523e' },
      courses: [1,5],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, gables: [1,3], verge: 'stepped', gableColor: '96523e' }
    },
    {
      of: { ring: [[-35.3,6.5],[-29,6.5],[-29,-0.5],[-35.3,-0.5]] },
      y: 0.02,
      h: 28,
      floors: [4,4,4,4,4,4,4],
      face: { bay: 2.2, w: 1, h: 0.55, head: 'round', rows: { "0": 'blank' } },
      courses: [5,6],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { ring: [[24.9,8],[34.4,8],[34.4,-9.4],[24.9,-9.4]] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.4 },
      roof: { type: 'gable', pitch: 22 }
    },
    {
      of: { ring: [[-36.5,-13.5],[-20,-13.5],[-20,-27],[-36.5,-27]] },
      y: 0.02,
      h: 23,
      floors: 5,
      slot: 'wall2',
      face: 'blank',
      faces: { "3": { style: 'ribbon', h: 0.3 } },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-38,-17],[-36.4,-17],[-36.4,-25],[-38,-25]] },
      y: 0.02,
      h: 15,
      floors: 4,
      face: { style: 'curtain', bay: 1.6 },
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'cupola', at: [-32.1,3], y: 29.6, r: 1.4, drum: 2, rise: 1.3, shape: 'dome', n: 8, dome: '555c66' },
    { t: 'box', at: [-42,0,-10.5], size: [7,3,9], color: '8e2f33' },
    { t: 'box', at: [-41.4,3,-9.8], size: [6,3,8], color: '7c2a30' },
    { t: 'box', at: [-42.4,6,-10.8], size: [8,4.6,11], color: '8e2f33' },
    { t: 'box', at: [-46.4,6.6,-10.8], size: [0.1,3.4,9], color: '4a5660' },
    { t: 'box', at: [-37.4,8,-15], size: [3,2.6,2.6], color: '4a5660' },
    { t: 'box', at: [-36.55,19.4,-20], size: [0.08,1.2,7], color: 'd8d8d8', near: 1 },
    { t: 'box', at: [-36.58,20.8,-20], size: [0.08,0.8,3.4], color: 'b02c34', near: 1 }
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
