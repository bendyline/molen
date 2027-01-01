// St. Marks Light: St. Marks Light on Apalachee Bay, Florida: a tall tapering white brick tower with a small black lantern, joined to the white two-storey keepers’ house with a red metal roof and a long raised veranda with white railings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_marks_light',
  title: 'St. Marks Light',
  anchor: [-84.1796393,30.0738316],
  heading: 45,
  description: 'St. Marks Light on Apalachee Bay, Florida: a tall tapering white brick tower with a small black lantern, joined to the white two-storey keepers’ house with a red metal roof and a long raised veranda with white railings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.7,-1.32],[2.62,-6.25],[-7.07,-24.71],[-16.39,-19.77]]}], parts: [] };

const design = {
  tone: { wall: 'f1f0ea', trim: 'eeede7', roof: '93463c', base: 'd8d6ce', glass: '2f3a40', door: '6b4a38' },
  mat: { wall: 'plaster_lime', trim: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      grow: -0.6,
      h: 6.4,
      floors: 2,
      color: 'f1f0ea',
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.55, lights: [2,2], surround: 'flat', trim: '6f8078' },
      base: { h: 1.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 18.2,
      r: 3.9,
      top: 2.05,
      color: 'f1f0ea',
      door: false,
      windows: { n: 3, deg: [330,150], from: 6, to: 14.5, w: 0.5, h: 0.9 },
      gallery: { out: 0.55, style: 'corbel', color: '202326' },
      lantern: { r: 1.3, h: 1.8, sill: 0.8, n: 10, color: '1f2226', roof: '1f2226', top: 'dome', rise: 0.9, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'e6e5de',
      layers: [[16.7,2.35],[16.72,2.5],[16.98,2.5],[17,2.35]]
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 3,
      depth: 2.6,
      h: 3,
      y: 1.4,
      bay: 2.8,
      color: 'f1f0ea',
      rail: true,
      roofColor: '93463c'
    },
    { t: 'chimneys', at: [[-4.8,-8,11,0.8,0.7,62],[-10,-17.5,11,0.8,0.7,62]], color: '9a5443' }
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
