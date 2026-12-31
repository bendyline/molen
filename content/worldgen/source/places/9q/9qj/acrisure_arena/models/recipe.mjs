// Acrisure Arena: Acrisure Arena in Palm Desert: a large pale arena with a raised roof over the bowl and, on the entrance side, a two-storey dark glass front with white posts under a deep grey beam.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'acrisure_arena',
  title: 'Acrisure Arena',
  anchor: [-116.34057,33.7798373],
  heading: 34.824,
  description: 'Acrisure Arena in Palm Desert: a large pale arena with a raised roof over the bowl and, on the entrance side, a two-storey dark glass front with white posts under a deep grey beam.',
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
  front: 17,
  tone: { wall: 'cfc8ba', trim: '8d8a84', base: '8d8a84', roof: 'c6c4be', glass: '34424a', door: '3a3e42' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [6,7],
      face: 'blank',
      base: { h: 1, out: 0.08, color: '8d8a84' },
      cornice: 'band',
      corniceColor: '8d8a84',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-32,-24],[-16,-38],[44,-38],[60,-16],[60,40],[42,56],[-12,56],[-32,36]] },
      y: 13.02,
      h: 8,
      floors: 1,
      color: 'b4b0a8',
      face: { style: 'ribbon', ribbon: true, h: 0.22, sillAt: 0.55 },
      base: false,
      cornice: 'band',
      corniceColor: '8d8a84',
      roof: { type: 'hip', pitch: 8, over: 0.6 }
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
    {
      t: 'sign',
      at: [-51.660000000000004,14.2],
      deg: 90,
      y: 5.2,
      h: 1.35,
      text: 'SPOTLIGHT 29\nMAIN ENTRANCE',
      color: 'f2f0ea',
      w: 24
    },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,-3],[-55.7,12.6,-3],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,6],[-55.7,12.6,6],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,15],[-55.7,12.6,15],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,24],[-55.7,12.6,24],0.25]] },
    { t: 'rods', color: '7c8084', lines: [[[-55.7,0,32],[-55.7,12.6,32],0.25]] },
    { t: 'box', at: [-52.7,12.5,14.2], size: [8,0.35,40], color: '9a9c9e' },
    { t: 'box', at: [20,2,69.65], size: [70,4,0.3], color: '34424a', slot: 'glass' },
    { t: 'box', at: [76.10000000000001,2,22], size: [0.3,4,60], color: '34424a', slot: 'glass' },
    { t: 'sign', at: [76.7,22], deg: -90, y: 8, h: 2.6, text: 'ACRISURE ARENA', color: '3c3a36', w: 44 }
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
