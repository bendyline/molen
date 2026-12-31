// Leeds Art Gallery: Leeds Art Gallery on The Headrow: the arched stone entrance beside the tall Victorian library block, and the blank sandstone front of the newer wing hung with red banners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leeds_art_gallery',
  title: 'Leeds Art Gallery',
  anchor: [-1.54838139,53.80016737],
  heading: 0,
  description: 'Leeds Art Gallery on The Headrow: the arched stone entrance beside the tall Victorian library block, and the blank sandstone front of the newer wing hung with red banners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'bfa77f', trim: 'd5c4a0', roof: '5f6066', base: 'a18b68', glass: '333c44', door: '2e2620', wall2: 'b7a17c' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-21,-5,36,52,0] },
      h: 18,
      floors: [5,4.6,4.4,4],
      face: { style: 'arched', bay: 3.6, w: 1.5 },
      base: { h: 1.4 },
      courses: [1,2,3],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { rect: [16.9,-4,40.2,52,0] },
      h: 11.4,
      floors: 2,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [21.5,26.200000000000003,23,8.8,0] },
      h: 10.6,
      floors: 1,
      face: { style: 'slits', bay: 7.6, w: 0.8, h: 0.7 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [2.5,24.65,11,5.699999999999999,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 3.5, w: 1.5 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 },
      y: 0.04
    }
  ],
  parts: [
    { t: 'portico', mass: 3, edge: 0, w: 8, depth: 1.4, h: 6, n: 4, order: 'doric', ped: 0, steps: 3 },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 4.2, head: 'round' },
    { t: 'boxes', color: '39314a', at: [[18.5,5.4,31.1,1.8,5,0.5]] },
    { t: 'boxes', color: 'c2364e', at: [[20.8,5.4,31.200000000000003,1.8,5,0.5]] },
    { t: 'boxes', color: '39314a', at: [[23.1,5.4,31.1,1.8,5,0.5]] },
    { t: 'boxes', color: 'c2364e', at: [[25.4,5.4,31.200000000000003,1.8,5,0.5]] },
    { t: 'steps', mass: 2, edge: 0, w: 22, n: 3 },
    { t: 'boxes', slot: 'trim', at: [[21.5,0,33.6,23,1.1,0.6]] },
    { t: 'boxes', slot: 'glass', at: [[10,11.6,-4,8,1.2,30],[22,11.6,-4,8,1.2,30]] },
    { t: 'chimneys', at: [[-33,-20,25,2,1],[-33,8,25,2,1],[-9,-20,25,2,1],[-9,8,25,2,1]] }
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
