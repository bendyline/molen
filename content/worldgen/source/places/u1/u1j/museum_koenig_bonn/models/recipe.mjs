// Museum Koenig Bonn: Museum Koenig in Bonn: a long sandstone neo-Renaissance front with rows of arched windows and a taller central pavilion with giant columns, gold lettering, a pediment and a figure on the gable, with the glass-roofed hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_koenig_bonn',
  title: 'Museum Koenig Bonn',
  anchor: [7.11332506,50.7220303],
  heading: 61.39,
  description: 'Museum Koenig in Bonn: a long sandstone neo-Renaissance front with rows of arched windows and a taller central pavilion with giant columns, gold lettering, a pediment and a figure on the gable, with the glass-roofed hall behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b9a57f', trim: 'cdbc97', roof: '56585c', base: '8d7c60', glass: '2f383e', door: '4a3526', gold: 'c9a64a' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-4,-35.25,66,12.5,0] },
      h: 16.2,
      floors: [5.4,6.2,4.6],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', h: 0.62, w: 2.2, surround: 'flat' }, "2": { h: 0.6, w: 1.5 } }
      },
      base: { h: 1.4, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 }
    },
    {
      of: { rect: [-42.5,-35,13,16,0] },
      h: 17.4,
      floors: [5.4,6.2,4.6],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', h: 0.62, w: 2.2, surround: 'flat' }, "2": { h: 0.6, w: 1.5 } }
      },
      base: { h: 1.4, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [23.25,-34.9,12.5,13.799999999999997,0] },
      h: 17.4,
      floors: [5.4,6.2,4.6],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', h: 0.62, w: 2.2, surround: 'flat' }, "2": { h: 0.6, w: 1.5 } }
      },
      base: { h: 1.4, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-3.85,-37.25,17.3,16.5,0] },
      h: 19.4,
      floors: [5.4,9,5],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', w: 2.2 }, "1": { h: 0.72, w: 2.1 }, "2": { h: 0.55, w: 1.3 } }
      },
      base: { h: 1.4, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.5 },
      faces: { "0": 'blank' },
      y: 0.02
    },
    {
      of: { rect: [-43.099999999999994,-13.2,11.399999999999999,31.6,0] },
      h: 15,
      floors: [5,5.6,4.4],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', h: 0.62, w: 2.2, surround: 'flat' }, "2": { h: 0.6, w: 1.5 } }
      },
      base: { h: 1.4, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 }
    },
    {
      of: { rect: [11.2,-10,12.399999999999999,40,0] },
      h: 15,
      floors: [5,5.6,4.4],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', h: 0.62, w: 2.2, surround: 'flat' }, "2": { h: 0.6, w: 1.5 } }
      },
      base: { h: 1.4, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-11.5,-10,33,40,0] },
      h: 15.4,
      floors: 3,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', h: 0.62, w: 2.2, surround: 'flat' }, "2": { h: 0.6, w: 1.5 } }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-11.5,-9.5,25,29,0] },
      y: 16,
      h: 0.8,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      roof: { type: 'hip', pitch: 20, color: '9fb6bc', slot: 'roof2' }
    },
    {
      of: { rect: [37,-30,16,22,0] },
      h: 11,
      floors: [5,6],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2,
        h: 0.66,
        surround: 'arch',
        trim: 'cdbc97',
        lights: [2,3],
        frame: 'd8d0c0',
        rows: { "0": { style: 'arched', h: 0.62, w: 2.2, surround: 'flat' }, "2": { h: 0.6, w: 1.5 } }
      },
      base: { h: 1.4, out: 0.25 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24 },
      y: 0.02
    },
    {
      of: { rect: [-4,30.5,32,29,0] },
      h: 11,
      floors: 3,
      face: 'modern',
      color: 'c9bda6',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 3, edge: 2, y: 0, h: 0.1, depth: 0.1, roof: 0, bay: 40 },
    { t: 'column', at: [-10.25,-46.1], y: 5.6, h: 8.8, r: 0.55, order: 'corinthian', color: 'cdbc97' },
    { t: 'box', at: [-10.25,0,-46.2], size: [1.5,5.6,1.1], slot: 'trim' },
    { t: 'column', at: [-6.050000000000001,-46.1], y: 5.6, h: 8.8, r: 0.55, order: 'corinthian', color: 'cdbc97' },
    { t: 'box', at: [-6.050000000000001,0,-46.2], size: [1.5,5.6,1.1], slot: 'trim' },
    { t: 'column', at: [-1.65,-46.1], y: 5.6, h: 8.8, r: 0.55, order: 'corinthian', color: 'cdbc97' },
    { t: 'box', at: [-1.65,0,-46.2], size: [1.5,5.6,1.1], slot: 'trim' },
    { t: 'column', at: [2.5500000000000003,-46.1], y: 5.6, h: 8.8, r: 0.55, order: 'corinthian', color: 'cdbc97' },
    { t: 'box', at: [2.5500000000000003,0,-46.2], size: [1.5,5.6,1.1], slot: 'trim' },
    { t: 'box', at: [-3.85,14.4,-46.1], size: [15.4,0.9,1.4], slot: 'trim' },
    { t: 'box', at: [-3.85,16,-45.75], size: [11,1.1,0.2], slot: 'trim', color: 'c9a64a' },
    { t: 'front', mass: 3, edge: 2, shape: 'triangle', w: 14.5, h: 4.2, thick: 0.6, out: 0.3 },
    { t: 'statue', at: [-3.85,-45.5], y: 23.2, h: 4, color: '6f9283', pedestal: [1.2,0.8] },
    { t: 'finial', at: [-10.8,-45], y: 20, h: 2.6, kind: 'spire' },
    { t: 'finial', at: [3,-45], y: 20, h: 2.6, kind: 'spire' },
    { t: 'portal', mass: 3, edge: 2, w: 5, h: 5.4, d: 0.9, rise: 0.3, doorW: 2.4, doorH: 4 }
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
