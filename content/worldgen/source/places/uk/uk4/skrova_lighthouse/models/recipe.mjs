// Skrova Lighthouse: Skrova Lighthouse in Lofoten: a round iron tower banded dark oxblood and white, with a dark corbelled gallery, a watch drum with a second gallery and a small lantern, behind the grey-white keepers’ house with a steep gable and a small red-roofed house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'skrova_lighthouse',
  title: 'Skrova Lighthouse',
  anchor: [14.64908201,68.15310946],
  heading: 46,
  description: 'Skrova Lighthouse in Lofoten: a round iron tower banded dark oxblood and white, with a dark corbelled gallery, a watch drum with a second gallery and a small lantern, behind the grey-white keepers’ house with a steep gable and a small red-roofed house.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.6,
    z: -23.2,
    step: 6,
    nx: 8,
    h: [-1.5,-1.3,-1.3,-1.5,-1.6,-1.9,-2.4,-3,-0.8,-0.5,-0.5,-0.7,-0.9,-1.2,-1.8,-2.4,-0.1,-0.1,0,0,-0.4,-0.9,-1.4,-2,0.2,0.3,0.3,0.2,-0.2,-0.7,-1.2,-1.9,0.1,0.4,0.3,0,-0.2,-0.6,-1.3,-2,0,0.1,0,-0.2,-0.5,-1,-1.5,-2.2,-0.3,-0.4,-0.5,-0.6,-1,-1.5,-2,-2.6]
  }
};

const design = {
  tone: { wall: '72302c', trim: 'e8e7e1', roof: '55595c', base: '85817a', glass: '34424a', door: '4a2724' },
  mat: { wall: 'metal_painted', trim: 'wood_painted_lap', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-9.6,-13.5,9.5,11,0] },
      h: 5.6,
      color: 'c9cac6',
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '3c444a' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: '3c444a',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.3, color: '55595c' }
    },
    {
      of: { rect: [12.5,-12,8,6,0] },
      h: 2.8,
      color: 'c9cac6',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'e8e7e1' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'e8e7e1',
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.3, color: '8d3c30' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 19,
      r: 3.4,
      top: 2.15,
      color: '72302c',
      marks: [[6.6,9.6,"e6e4dd"],[12.8,15.8,"e6e4dd"]],
      door: { deg: 270, w: 1, h: 2.1 },
      windows: false,
      gallery: { out: 0.85, style: 'corbel', color: '4c2624', deck: '4c2624' },
      watch: { r: 1.75, h: 2.3, out: 0.55, color: '5c2826' },
      lantern: { r: 1.45, h: 1.6, sill: 0.45, n: 10, color: '6a3430', roof: '8a3c32', top: 'dome', rise: 0.85, vane: true }
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '3a3d40',
      lines: [[[1.6,23.6,0],[1.6,28.6,0],0.05],[[-1.5,23.6,0.4],[-1.5,27.8,0.4],0.05]]
    },
    { t: 'chimneys', at: [[-9.6,-13.5,10.6,0.8,0.8,0]], color: '55595c' }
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
