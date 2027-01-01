// Acrisure Arena: Acrisure Arena in Palm Desert: a large pale hall whose flat white bowl roof with rounded corners rises above a lower ring, a second hall with rooftop plant on its north side, and a west entrance with a dark glass front under a deep gray beam and a slatted canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'acrisure_arena',
  title: 'Acrisure Arena',
  anchor: [-116.34057,33.7798373],
  heading: 34.824,
  description: 'Acrisure Arena in Palm Desert: a large pale hall whose flat white bowl roof with rounded corners rises above a lower ring, a second hall with rooftop plant on its north side, and a west entrance with a dark glass front under a deep gray beam and a slatted canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-41.03,63.46],[-41.05,69.51],[75.71,69.61],[75.97,-25.19],[47,-31.64],[47.18,-50.51],[53.24,-50.5],[53.13,-69.77],[-59.16,-69.95],[-59.17,-32.16],[-48.7,-31.88],[-41.9,-36.01],[-41.75,-28.85],[-75.63,-28.87],[-75.67,-13.73],[-71.94,-13.59],[-71.95,-6.64],[-45.72,-6.75],[-45.7,35.87],[-40.34,35.76],[-40.24,51.11],[-49.33,51.09],[-49.22,63.42]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'cfc8ba', trim: '8d8a84', base: '8d8a84', roof: 'c6c4be', glass: '34424a', door: '3a3e42' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [6,6],
      face: 'blank',
      base: { h: 1, out: 0.08, color: '8d8a84' },
      cornice: 'band',
      corniceColor: '8d8a84',
      roof: { type: 'flat', parapet: 0.9, color: 'd3d2cc' }
    },
    {
      of: {
        ring: [[-26,57],[46,57],[54.21,56.18],[61.07,53.13],[66.65,48.1],[70.41,41.6],[71.97,34.26],[71.97,5.74],[70.41,-1.6],[66.65,-8.1],[61.07,-13.13],[54.21,-16.18],[46,-17],[-26,-17]]
      },
      y: 12.02,
      h: 9.5,
      floors: 1,
      color: 'b9b6ae',
      face: { style: 'ribbon', ribbon: true, h: 0.2, sillAt: 0.6 },
      base: false,
      cornice: 'band',
      corniceColor: '8d8a84',
      roof: { type: 'flat', parapet: 0.35, coping: true, color: 'e0e0dc' }
    },
    {
      of: { rect: [-46.95,14.25,3.5,39.5,0] },
      y: 0.02,
      h: 11.5,
      floors: [6.4,5.1],
      slot: 'trim',
      face: { style: 'curtain', bay: 2.6, glass: '34424a', frame: 'e2e2de' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-50.1,4.6,14.2], size: [3,2.6,40.5], color: '8d8a84' },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,-3],[-55.7,12.6,-3],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,6],[-55.7,12.6,6],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,15],[-55.7,12.6,15],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,24],[-55.7,12.6,24],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,32],[-55.7,12.6,32],0.25]] },
    { t: 'box', at: [-52.7,12.5,14.2], size: [8,0.35,40], color: '9a9c9e' },
    { t: 'box', at: [20,2,69.65], size: [70,4,0.3], color: '34424a', slot: 'glass' },
    { t: 'box', at: [76.10000000000001,2,22], size: [0.3,4,60], color: '34424a', slot: 'glass' },
    { t: 'sign', at: [75.95,22], deg: -90, y: 8, h: 2.6, text: 'ACRISURE ARENA', color: '3c3a36', w: 44 },
    { t: 'sign', at: [-51.66,14.2], deg: 90, y: 5.2, h: 1.1, text: 'SPOTLIGHT\nMAIN ENTRANCE', color: 'f2f0ea', w: 14 },
    { t: 'sign', at: [-51.66,2], deg: 90, y: 5.1, h: 1.8, text: '29', color: 'd1b46a', w: 4 },
    { t: 'sign', at: [-51.66,26.4], deg: 90, y: 5.1, h: 1.8, text: '29', color: 'd1b46a', w: 4 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6f7478',
      near: 1,
      at: [[-34,13.4,11,22,0.35,1.5,0],[-34,13.4,14.6,22,0.35,1.5,0],[-34,13.4,18.2,22,0.35,1.5,0],[-34,13.4,21.8,22,0.35,1.5,0],[-34,13.4,25.4,22,0.35,1.5,0],[-34,13.4,29,22,0.35,1.5,0],[-34,13.4,32.6,22,0.35,1.5,0],[-34,13.4,36.2,22,0.35,1.5,0],[-34,13.4,39.8,22,0.35,1.5,0],[-34,13.4,43.4,22,0.35,1.5,0],[-34,13.4,47,22,0.35,1.5,0],[-34,13.4,50.6,22,0.35,1.5,0],[-34,13.4,54.2,22,0.35,1.5,0]]
    },
    { t: 'boxes', slot: 'trim', color: '6f7478', far: 0, at: [[-34,13.4,32,22,0.35,44,0]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '7c8084',
      near: 1,
      lines: [[[-43,13.2,10],[-43,13.2,55],0.22],[[-34,13.2,10],[-34,13.2,55],0.22],[[-25,13.2,10],[-25,13.2,55],0.22]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9fa3a5',
      near: 1,
      at: [[-20,12,-57,12,2,3,0],[-17,12,-52,16,2.2,3,0],[-31,12,-54,3,1.6,3,0],[17,12,-56,14,2,4,0],[27,12,-56,5,2,4,0],[16,12,-49,10,2.2,4,0],[20,12,-43,5,1.8,5,0],[5,12,-52,3,2.4,5,0],[-14,12,-35,5,1.6,2,0],[27,12,-62,4,1.4,2,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'c6c4be', at: [[-42,12,-24,16,4.6,12,0],[-37,12,-8,20,3,14,0]] }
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
