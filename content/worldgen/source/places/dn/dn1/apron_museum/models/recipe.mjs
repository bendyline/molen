// Apron Museum: The Apron Museum in Iuka, Mississippi, open since 2006 and the only museum in the country about aprons: a low brick building with a gray shingle roof and a porch along its front toward the side lane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'apron_museum',
  title: 'Apron Museum',
  anchor: [-88.19237782,34.81265133],
  heading: -77.471,
  description: 'The Apron Museum in Iuka, Mississippi, open since 2006 and the only museum in the country about aprons: a low brick building with a gray shingle roof and a porch along its front toward the side lane.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b06a4e', wall2: 'd9d3c6', roof: '6b7077', trim: 'e9e6dd', base: '9b958a', glass: '3f4a50', door: 'e4e0d5' },
  mat: {
    wall: 'brick',
    wall2: 'wood_painted_lap',
    roof: 'shingle_asphalt',
    trim: 'wood_painted_lap',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [0.9,-4.6,16.8,14.4,0] },
      h: 3.5,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.1, h: 0.42, head: 'flat', lights: [2,2], frame: 'e9e6dd', surround: 'none' },
      faces: { "0": 'blank' },
      base: { h: 0.25, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 21, over: 0.35, gableSlot: 'wall2' }
    },
    {
      of: { rect: [6.4,-10.6,7.2,6.2,0] },
      h: 3.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 21, over: 0.35, gableSlot: 'wall2' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', at: [[0.9,0,2.72,16.4,3.5,0.2,0]] },
    { t: 'boxes', slot: 'roof', color: 'a8563f', at: [[0.9,3.15,3.7,16.9,0.22,2.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e9e6dd',
      at: [[0.9,2.9,4.65,16.9,0.28,0.16,0],[-7.2,0,4.4,0.42,3.1,0.42,0],[9,0,4.4,0.42,3.1,0.42,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e9e6dd',
      near: 1,
      at: [[-3.2,0,4.5,0.18,3,0.18,0],[0.9,0,4.5,0.18,3,0.18,0],[5,0,4.5,0.18,3,0.18,0]]
    },
    { t: 'boxes', slot: 'base', color: 'bdb7aa', at: [[0.9,-0.3,3.7,16.9,0.42,2.2,0]] },
    { t: 'boxes', slot: 'glass', at: [[-4.6,0.8,2.84,3,1.7,0.1,0],[6.4,0.8,2.84,3,1.7,0.1,0]] },
    { t: 'boxes', slot: 'door', at: [[0.9,0.12,2.84,1.8,2.15,0.12,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e9e6dd',
      near: 1,
      at: [[-4.6,2.5,2.86,3.2,0.12,0.14,0],[-4.6,0.68,2.86,3.2,0.12,0.14,0],[6.4,2.5,2.86,3.2,0.12,0.14,0],[6.4,0.68,2.86,3.2,0.12,0.14,0],[-0.1,0.12,2.86,0.14,2.3,0.14,0],[1.9,0.12,2.86,0.14,2.3,0.14,0],[0.9,2.28,2.86,2.1,0.14,0.14,0]]
    }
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
