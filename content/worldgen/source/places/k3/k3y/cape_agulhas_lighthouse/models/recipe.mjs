// Cape Agulhas Lighthouse: Cape Agulhas Lighthouse at the southern tip of Africa: a round red tower with a broad white middle band rising from the front of a single-storey keepers’ building that ends in two round stone turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_agulhas_lighthouse',
  title: 'Cape Agulhas Lighthouse',
  anchor: [20.0090109,-34.8293775],
  heading: 0,
  description: 'Cape Agulhas Lighthouse at the southern tip of Africa: a round red tower with a broad white middle band rising from the front of a single-storey keepers’ building that ends in two round stone turrets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.5,
    z: -12.3,
    step: 6,
    nx: 8,
    h: [2.8,2.4,1.6,0.7,0,-0.4,-0.9,-1.2,2,1.7,1,0.3,-0.2,-0.6,-0.9,-1.3,1.1,0.9,0.5,0.2,-0.2,-0.6,-0.9,-1.3,0.2,0.2,0.1,0,-0.2,-0.6,-0.9,-1.3,-0.4,-0.3,-0.3,-0.3,-0.5,-0.8,-1.2,-1.6,-0.9,-0.7,-0.7,-0.7,-0.8,-1.2,-1.6,-2]
  }
};

const design = {
  tone: { wall: 'e8ddc4', wall2: 'cdbd9a', trim: 'e4d8bc', roof: '70747a', base: 'a89c84', glass: '2a3238', door: '4a3a30' },
  mat: { wall: 'stucco', wall2: 'stone_sandstone', trim: 'stucco', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.2,-1.7,28.7,12,0] },
      h: 5.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.2, w: 1.15, h: 0.56, sillAt: 0.24, lights: [2,4], surround: 'flat', trim: 'e4d8bc' },
      base: { h: 0.7 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-0.2,-2.4,27,9.6,0] },
      y: 5.8,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-0.4,4.4],
      h: 18.2,
      r: 3.45,
      top: 2.75,
      curve: 0,
      color: 'b4302a',
      marks: [[9.6,13.8,"f2f0ea"]],
      door: { deg: 0, w: 1.2, h: 2.4 },
      windows: { n: 1, deg: 0, from: 11, to: 12, w: 0.7, h: 1.2 },
      gallery: { out: 0.75, style: 'corbel', color: 'b4302a' },
      lantern: { r: 1.75, h: 2.3, sill: 0.8, n: 14, color: 'e8e8e2', roof: 'f0efea', top: 'dome', rise: 1.3, rod: 0.8, vane: true }
    },
    {
      t: 'turned',
      at: [-0.4,4.4],
      n: 24,
      slot: 'trim',
      color: 'b4302a',
      layers: [[15.8,3.0500000000000003],[15.82,3.2],[16.25,3.2],[16.27,3.0500000000000003]]
    },
    { t: 'box', at: [-0.4,0,7.9], size: [2.6,3.4,0.8], slot: 'wall2' },
    { t: 'boxes', slot: 'door', color: '4a3a30', at: [[-0.4,0,8.35,1.3,2.5,0.12,0]] },
    {
      t: 'turned',
      at: [-14.6,4.2],
      n: 10,
      slot: 'wall2',
      layers: [[-1,1.95],[1,1.9],[10.2,1.55],[10.35,1.95],[10.85,1.95],[11,1.6],[12,1.6],[12.05,1.85],[12.4,1.85],[12.45,0.1]]
    },
    { near: 1, t: 'boxes', slot: 'glass', color: '2a3238', at: [[-14.6,3,5.88,0.45,1,0.3,0]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '2a3238', at: [[-14.6,6.5,5.88,0.45,1,0.3,0]] },
    {
      t: 'turned',
      at: [14.1,4.6],
      n: 10,
      slot: 'wall2',
      layers: [[-1,1.95],[1,1.9],[10.2,1.55],[10.35,1.95],[10.85,1.95],[11,1.6],[12,1.6],[12.05,1.85],[12.4,1.85],[12.45,0.1]]
    },
    { near: 1, t: 'boxes', slot: 'glass', color: '2a3238', at: [[14.1,3,6.279999999999999,0.45,1,0.3,0]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '2a3238', at: [[14.1,6.5,6.279999999999999,0.45,1,0.3,0]] },
    { t: 'chimneys', at: [[-9,-4,8.6,1,0.8,0],[8.5,-4,8.6,1,0.8,0]], color: 'e8ddc4', near: 1 }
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
