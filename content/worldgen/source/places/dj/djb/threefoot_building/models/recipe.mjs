// Threefoot Building: The Threefoot Building in Meridian: a dark brown brick Art Deco tower over a two-storey cream terracotta base, with vertical piers and a stepped crown trimmed in cream.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'threefoot_building',
  title: 'Threefoot Building',
  anchor: [-88.70069913,32.36461512],
  heading: 1.302,
  description: 'The Threefoot Building in Meridian: a dark brown brick Art Deco tower over a two-storey cream terracotta base, with vertical piers and a stepped crown trimmed in cream.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-21.81,11.26],[22.08,11.26],[21.81,-11.69],[-22.08,-11.7]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '6e4d3c', trim: 'cfc2a4', base: 'c6b99c', roof: '57524c', glass: '2a3036', door: '2c241c' },
  mat: { wall: 'brick', trim: 'stone_limestone', base: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [4.6,3.8],
      slot: 'base',
      face: { style: 'classical', bay: 3.7, w: 2.2, h: 0.72, surround: 'flat', rows: { "0": { style: 'shop' } } },
      pilasters: { bay: 3.7, w: 0.7, d: 0.3, under: -0.9, caps: false, color: 'c6b99c' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.15,
      y: 8.4,
      h: 34,
      floors: 10,
      face: { bay: 3.1, w: 1.5, h: 0.58, surround: 'none', lights: [2,1] },
      pilasters: { bay: 6.2, w: 0.75, d: 0.3, under: -0.5, caps: false },
      base: false,
      courses: [9],
      roof: { type: 'flat', parapet: 1, coping: 'cfc2a4' }
    },
    {
      of: { ring: [[-6,10.2],[21,10.2],[21,-10.6],[-6,-10.6]] },
      y: 42.4,
      h: 11,
      floors: 3,
      face: { bay: 3.1, w: 1.5, h: 0.6, surround: 'none' },
      pilasters: { bay: 4.5, w: 0.8, d: 0.35, under: -1.1, caps: false },
      base: false,
      roof: { type: 'flat', parapet: 0.9, coping: 'cfc2a4' }
    },
    {
      of: { ring: [[-1,7.6],[17.6,7.6],[17.6,-8],[-1,-8]] },
      y: 53.4,
      h: 7,
      floors: 2,
      face: { bay: 2.6, w: 1.2, h: 0.66, surround: 'none', rows: { "1": { head: 'round' } } },
      pilasters: { bay: 3.1, w: 0.7, d: 0.35, under: -1.3, caps: false, color: 'cfc2a4' },
      base: false,
      courses: [1],
      roof: { type: 'flat', parapet: 1.1, coping: 'cfc2a4' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[-0.6,61.2,-8,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[-0.6,61.2,7.6,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[2.4,61.2,-8,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[2.4,61.2,7.6,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[5.4,61.2,-8,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[5.4,61.2,7.6,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[8.4,61.2,-8,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[8.4,61.2,7.6,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[11.4,61.2,-8,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[11.4,61.2,7.6,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[14.4,61.2,-8,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[14.4,61.2,7.6,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[17.4,61.2,-8,0.7,1.4,0.5,0]] },
    { t: 'boxes', slot: 'trim', color: 'cfc2a4', near: 1, at: [[17.4,61.2,7.6,0.7,1.4,0.5,0]] },
    { t: 'door', mass: 0, edge: 1, w: 3.6, h: 4.2, head: 'round', surround: 'arch' },
    {
      t: 'rods',
      color: '8a8c8e',
      near: 2,
      lines: [[[2,60.4,0],[2,65,0],0.12],[[8,60.4,0],[8,65,0],0.12],[[13,60.4,0],[13,65,0],0.12]]
    }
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
