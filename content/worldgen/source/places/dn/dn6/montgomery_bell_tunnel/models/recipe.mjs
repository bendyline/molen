// Montgomery Bell Tunnel: Montgomery Bell Tunnel at the Narrows of the Harpeth: the river cut-through of 1820, a low, wide and rough bore through a limestone ridge, with water from wall to wall and bedded rock above both mouths.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'montgomery_bell_tunnel',
  title: 'Montgomery Bell Tunnel',
  anchor: [-87.1223675,36.1469228],
  heading: 0,
  description: 'Montgomery Bell Tunnel at the Narrows of the Harpeth: the river cut-through of 1820, a low, wide and rough bore through a limestone ridge, with water from wall to wall and bedded rock above both mouths.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { base: '8b8474', wall: '56663c', trim: '5c6f5f' },
  mat: { base: 'stone_limestone_raw', wall: 'gravel' },
  ground: false,
  masses: [],
  parts: [
    {
      t: 'cave',
      at: [-0.6,-2.4],
      toward: [-1,-0.46],
      w: 5.2,
      h: 2.7,
      arch: 4.5,
      wide: 46,
      high: 21,
      detail: 0.6,
      depth: 12,
      batter: 0.2,
      taper: 0.45,
      beds: 0.9,
      bed: 0.8,
      ledges: 0.35,
      rough: 0.5,
      color: '8b8474',
      stain: '4b463d',
      cap: '56663c',
      floor: '5c6f5f',
      seed: 4
    },
    {
      t: 'cave',
      at: [57,25],
      toward: [1,0.45],
      w: 5.2,
      h: 6.4,
      arch: 4.5,
      wide: 38,
      high: 18,
      detail: 0.6,
      depth: 12,
      batter: 0.2,
      taper: 0.45,
      beds: 0.9,
      bed: 0.8,
      ledges: 0.35,
      rough: 0.5,
      color: '8b8474',
      stain: '4b463d',
      cap: '56663c',
      floor: '5c6f5f',
      seed: 9
    },
    {
      t: 'crag',
      at: [-7,5],
      w: 3.4,
      d: 2.4,
      deg: 30,
      h: 1.2,
      shape: 'boulder',
      color: '8b8474',
      seed: 3,
      detail: 0.3,
      near: 1
    },
    {
      t: 'crag',
      at: [-8.5,-10],
      w: 2.6,
      d: 2,
      deg: 70,
      h: 0.9,
      shape: 'boulder',
      color: '8b8474',
      seed: 8,
      detail: 0.3,
      near: 1
    },
    {
      t: 'crag',
      at: [66,21],
      w: 2.8,
      d: 2.2,
      deg: 10,
      h: 5,
      shape: 'boulder',
      color: '8b8474',
      seed: 5,
      detail: 0.3,
      near: 1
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
