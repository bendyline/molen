// Stanford Mausoleum: Stanford Mausoleum temple front with four fluted columns, triangular pediment and guardian sphinxes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stanford_mausoleum',
  title: 'Stanford Mausoleum',
  anchor: [-122.1699485,37.4365094],
  heading: 50.194,
  description: 'Stanford Mausoleum temple front with four fluted columns, triangular pediment and guardian sphinxes.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'd3d2cc', trim: 'dedcd6', roof: 'bdbcb6', base: 'bfbeb8', door: '5d6257', glass: '3a4048' },
  mat: {
    wall: 'stone_granite',
    trim: 'stone_granite',
    roof: 'stone_granite',
    base: 'stone_granite',
    door: 'metal_bronze_cast'
  },
  masses: [
    {
      of: { rect: [0.2,-0.6,13.2,6.9,1] },
      h: 6,
      floors: 1,
      face: 'blank',
      base: { h: 1.5, out: 0.5 },
      pilasters: { bay: 2.6, w: 0.6, d: 0.14, y: 1.5 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', rise: 1.7, over: 0.25, verge: 'none' }
    }
  ],
  parts: [
    {
      t: 'portico',
      edge: 1,
      w: 6.6,
      depth: 1.5,
      y: 1.5,
      h: 4.5,
      n: 4,
      r: 0.3,
      order: 'ionic',
      ped: 1.75,
      back: 1.2,
      roofColor: 'bdbcb6'
    },
    { t: 'door', edge: 1, y: 1.5, w: 1.5, h: 2.9, surround: 'flat' },
    { t: 'steps', edge: 1, n: 6, w: 4.2, h: 1.5, out: 1.6 },
    { t: 'box', at: [8.1,-0.4,2.15], size: [2.6,1.7,1.4], slot: 'base', color: 'base', deg: 1 },
    { t: 'box', at: [8,1.3,2.15], size: [1.7,0.62,0.72], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [8.55,1.9,2.15], size: [0.42,0.75,0.5], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [8.6,2.55,2.15], size: [0.4,0.42,0.56], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [9.05,1.3,1.91], size: [0.8,0.22,0.2], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [9.05,1.3,2.3899999999999997], size: [0.8,0.22,0.2], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [8.1,-0.4,-3.35], size: [2.6,1.7,1.4], slot: 'base', color: 'base', deg: 1 },
    { t: 'box', at: [8,1.3,-3.35], size: [1.7,0.62,0.72], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [8.55,1.9,-3.35], size: [0.42,0.75,0.5], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [8.6,2.55,-3.35], size: [0.4,0.42,0.56], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [9.05,1.3,-3.59], size: [0.8,0.22,0.2], slot: 'trim', color: 'trim', deg: 1 },
    { t: 'box', at: [9.05,1.3,-3.1100000000000003], size: [0.8,0.22,0.2], slot: 'trim', color: 'trim', deg: 1 }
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
