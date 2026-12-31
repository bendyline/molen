// Fred M. Vinson Museum and Welcome Center: The Vinson birthplace: a small two-storey house of white painted brick with a red front door, hooded windows and a low hipped roof with wide eaves, joined to a log cabin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fred_m_vinson_museum_and_welcome_center',
  title: 'Fred M. Vinson Museum and Welcome Center',
  anchor: [-82.60214425,38.11518346],
  heading: -30.069,
  description: 'The Vinson birthplace: a small two-storey house of white painted brick with a red front door, hooded windows and a low hipped roof with wide eaves, joined to a log cabin.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e4e2dc', wall2: '8a7458', trim: 'f4f1ea', roof: '5b554f', base: '9a9488', door: 'a8281f', glass: '35404a' },
  mat: { wall: 'brick', wall2: 'wood_log', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [4.6,1.6,8,11,0] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'arched',
        head: 'segment',
        bay: 3.4,
        w: 1.1,
        h: 0.62,
        sillAt: 0.18,
        surround: 'hood',
        lights: [2,3],
        trim: 'f4f1ea',
        frame: 'f4f1ea'
      },
      base: { h: 0.6 },
      cornice: 'classical',
      corniceColor: 'f4f1ea',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 24, over: 0.8 }
    },
    {
      of: { rect: [-4.9,0,11,9,0] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.6, w: 0.9, h: 0.4 },
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.2, h: 2.7, color: 'a8281f', head: 'segment', hood: true, lights: 0, steps: 2 },
    { t: 'chimneys', at: [[7,-1.5,10.4,0.8,1.1],[-9.6,0,8,1,1.4]], color: '9a5a48' },
    {
      t: 'veranda',
      mass: 0,
      edge: 1,
      depth: 2.2,
      h: 3,
      bay: 2.8,
      r: 0.1,
      order: 'square',
      color: 'f4f1ea',
      roofColor: '5b554f'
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
