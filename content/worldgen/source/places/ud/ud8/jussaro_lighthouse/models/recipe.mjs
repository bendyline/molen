// Jussarö Lighthouse: The white round beacon tower with one broad red band on the bare Sundharu skerry off Jussarö, with a gallery and a small lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jussaro_lighthouse',
  title: 'Jussarö Lighthouse',
  anchor: [23.54966667,59.79016667],
  heading: 0,
  description: 'The white round beacon tower with one broad red band on the bare Sundharu skerry off Jussarö, with a gallery and a small lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'efeee8', trim: 'e6e4dc', roof: 'd8d6ce', base: 'a89088', glass: '39454d', door: '5a3a30' },
  mat: { wall: 'plaster_lime', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [0,0],
      w: 62,
      d: 36,
      deg: 25,
      h: 10.2,
      y: -7,
      shape: [[0,1.12],[0.5,1.03],[0.72,0.94],[0.88,0.74],[1,0.42]],
      seed: 5,
      rough: 0.05,
      color: 'b39a8f'
    },
    {
      t: 'beacon',
      at: [0,0],
      h: 14.5,
      r: 2.4,
      top: 1.95,
      color: 'efeee8',
      marks: [[4.6,9.4,"b8362c"]],
      door: { w: 1, h: 2.1, color: '5a3a30' },
      windows: { n: 3, from: 3, to: 11.8, w: 0.5, h: 0.8, deg: [0] },
      gallery: { out: 0.75, style: 'corbel', color: 'd8d6ce' },
      iron: '6a6e72',
      watch: false,
      lantern: { r: 1.15, h: 2.2, n: 10, color: 'e6e4dc', sillColor: 'efeee8', roof: 'e6e4dc', top: 'dome', rise: 0.8, vane: false },
      y: 3.4
    },
    { t: 'turned', at: [0,0], n: 16, slot: 'base', layers: [[1.4,3.6],[3.75,3.2],[3.8,2.3]] },
    { t: 'rods', slot: 'trim', color: '55595c', lines: [[[0.3,20.4,0],[0.3,23.799999999999997,0],0.07]] }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
