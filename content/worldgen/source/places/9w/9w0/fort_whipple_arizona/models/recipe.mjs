// Fort Whipple, Arizona: The white former post hospital: two storeys on a raised basement, a low dark hipped roof with a central gabled dormer, two tall white chimneys and a flat-roofed entrance porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_whipple_arizona',
  title: 'Fort Whipple, Arizona',
  anchor: [-112.4517961,34.554848],
  heading: 96,
  description: 'The white former post hospital: two storeys on a raised basement, a low dark hipped roof with a central gabled dormer, two tall white chimneys and a flat-roofed entrance porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.75,-3.86],[-18.81,-4.03],[-18.78,-1.31],[-13.83,-1.33],[-13.76,13.49],[14.15,13.27],[14.09,-1.55],[17.32,-1.4],[17.52,-4.13],[21.94,-4.36],[21.83,-12.5],[-22.65,-12.28]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'e6e4dc', trim: 'f4f2ea', roof: '45474a', base: 'b0aca0', glass: '39434b', door: '3a332c' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: [1.6,3.9,3.9],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.15,
        h: 0.66,
        rows: { "0": { style: 'cottage', bay: 3.1, w: 1.1, h: 0.5 }, "1": { head: 'segment' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    }
  ],
  parts: [
    { t: 'gable', edge: 4, w: 4.6, h: 2.4, rise: 1.1, window: true },
    { t: 'portico', edge: 4, w: 9.4, depth: 2.8, h: 3.5, y: 1.5, n: 6, r: 0.14, order: 'doric', ped: 0, rail: true },
    { t: 'door', edge: 4, w: 1.6, h: 2.8, y: 1.5 },
    { t: 'steps', edge: 4, w: 3, h: 1.5 },
    { t: 'boxes', color: 'ece9e0', at: [[-8,9,4,1.5,7.6,1.1,0],[8,9,4,1.5,7.6,1.1,0]] },
    { t: 'boxes', color: 'c9c6bc', at: [[-8,16.6,4,1.8,0.25,1.4,0],[8,16.6,4,1.8,0.25,1.4,0]] }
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
