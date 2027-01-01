// Spectacle Reef Light: Spectacle Reef Light in Lake Huron: a tapering grey limestone tower with a red-brown gallery and lantern on a large square crib with a rusty side, with a small white red-roofed keeper’s house against the tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'spectacle_reef_light',
  title: 'Spectacle Reef Light',
  anchor: [-84.1366667,45.7733333],
  heading: 0,
  description: 'Spectacle Reef Light in Lake Huron: a tapering grey limestone tower with a red-brown gallery and lantern on a large square crib with a rusty side, with a small white red-roofed keeper’s house against the tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9d988a', trim: 'e8e6de', roof: '8e4234', base: 'c5c2b8', glass: '303c45', door: '3a3430' },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0,0,28,28,0] },
      h: 3.4,
      floors: 1,
      slot: 'trim',
      color: '7d4a3a',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'c5c2b8',
      roof: { type: 'flat', color: 'c5c2b8' }
    },
    {
      of: { ring: [[-5.5,4.699999999999999],[2.5,4.699999999999999],[2.5,11.7],[-5.5,11.7]] },
      h: 3.6,
      floors: 1,
      color: 'eceae3',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3, color: '8e4234' },
      y: 3.4
    },
    {
      of: { ring: [[4.1,-4.75],[9.1,-4.75],[9.1,0.75],[4.1,0.75]] },
      h: 3,
      floors: 1,
      color: 'e2e0d8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 },
      y: 3.4
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      y: 3.4,
      h: 18.4,
      r: 4.85,
      top: 2.6,
      curve: 0.3,
      color: '9d988a',
      door: false,
      windows: { n: 4, deg: [0,90], from: 5.5, to: 16, w: 0.6, h: 0.95, frame: 'c9c5b8' },
      gallery: { out: 0.85, style: 'corbel', color: '6e2f27', deck: '9d988a' },
      watch: { r: 2.2, h: 1.9, out: 0.35, color: '8e4234' },
      lantern: { r: 1.75, h: 2.3, sill: 0.35, n: 10, color: '6e2f27', roof: '8e4234', top: 'dome', rise: 1, vane: true, ball: 0.28 }
    },
    { t: 'chimneys', at: [[-4,8.2,11,0.9,0.9,0]], color: '8a4a3c' }
  ],
  bury: 2
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
