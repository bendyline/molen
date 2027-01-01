// Denny Chimes: Denny Chimes on the Quad of the University of Alabama: a slim red brick campanile on a white stone base with a door and the name over it, a white belfry with three tall openings on each side and a stepped cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'denny_chimes',
  title: 'Denny Chimes',
  anchor: [-87.5463135,33.2099066],
  heading: 8.13,
  description: 'Denny Chimes on the Quad of the University of Alabama: a slim red brick campanile on a white stone base with a door and the name over it, a white belfry with three tall openings on each side and a stepped cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c5a41', trim: 'd9d3c4', base: 'd9d3c4', roof: 'cfc9ba', door: '2f3336', glass: '1d1c1a' },
  mat: { wall: 'brick', trim: 'stone_limestone', base: 'stone_limestone', roof: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,0,6.4,6.4,0] },
      h: 7.2,
      face: 'blank',
      slot: 'base',
      base: { h: 0.9, out: 0.3 },
      cornice: 'classical'
    },
    {
      of: { rect: [0,0,4.8,4.8,0] },
      y: 7.2,
      h: 23.3,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'd9d3c4'
    }
  ],
  parts: [
    { t: 'turned', at: [0,0], n: 4, deg: 45, slot: 'trim', color: 'd9d3c4', layers: [[7.2,4.1],[8.2,4],[8.9,3.45]] },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 3.4, y: 0.3, surround: 'flat' },
    { t: 'sign', mass: 0, edge: 0, text: 'DENNY CHIMES', h: 0.48, y: 4.9, w: 4.6, color: '57534a' },
    { t: 'steps', w: 3.4, n: 2, h: 0.3, out: 0.6, mass: 0, edge: 0 },
    { t: 'box', at: [0,11.5,2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [0,16.2,2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [0,20.9,2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [0,25.6,2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.42,11.5,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.42,16.2,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.42,20.9,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [2.42,25.6,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [0,11.5,-2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [0,16.2,-2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [0,20.9,-2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [0,25.6,-2.42], size: [0.32,1.1,0.08], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-2.42,11.5,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-2.42,16.2,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-2.42,20.9,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-2.42,25.6,0], size: [0.08,1.1,0.32], color: 'd9d3c4', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-0.5,31.3,2.2], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.5,31.3,2.2], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.82,31.3,2.15], size: [0.95,4.6,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.82,31.3,2.15], size: [0.95,4.6,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,30.5,2.15], size: [4.6,0.8,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,35.9,2.15], size: [4.6,0.9,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.2,31.3,0.5], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.2,31.3,-0.5], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.15,31.3,1.82], size: [0.5,4.6,0.95], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.15,31.3,-1.82], size: [0.5,4.6,0.95], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.15,30.5,0], size: [0.5,0.8,4.6], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.15,35.9,0], size: [0.5,0.9,4.6], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.5,31.3,-2.2], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.5,31.3,-2.2], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.82,31.3,-2.15], size: [0.95,4.6,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.82,31.3,-2.15], size: [0.95,4.6,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,30.5,-2.15], size: [4.6,0.8,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,35.9,-2.15], size: [4.6,0.9,0.5], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.2,31.3,-0.5], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.2,31.3,0.5], size: [0.34,4.6,0.34], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.15,31.3,-1.82], size: [0.5,4.6,0.95], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.15,31.3,1.82], size: [0.5,4.6,0.95], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.15,30.5,0], size: [0.5,0.8,4.6], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.15,35.9,0], size: [0.5,0.9,4.6], color: 'd9d3c4', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,30.5,0], size: [2.2,6,2.2], color: '4a4438', deg: 0 },
    {
      t: 'turned',
      at: [0,0],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'd9d3c4',
      layers: [[36.7,3.35],[36.95,3.7],[37.3,3.7],[37.35,3.05],[38.1,3.05],[38.15,2.45],[38.9,2.45],[38.95,1.85],[39.6,1.85],[39.65,1.3],[40.3,1],[41.2,0.1]]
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
