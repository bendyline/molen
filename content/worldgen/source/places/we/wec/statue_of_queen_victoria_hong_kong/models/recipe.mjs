// Statue of Queen Victoria, Hong Kong: Seated bronze of Queen Victoria in Victoria Park: crowned and veiled on a high-backed throne, sceptre and orb in her hands, her robes spread wide, on a pale granite pedestal ringed by a clipped hedge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_queen_victoria_hong_kong',
  title: 'Statue of Queen Victoria, Hong Kong',
  anchor: [114.1893771,22.281106],
  heading: 0,
  description: 'Seated bronze of Queen Victoria in Victoria Park: crowned and veiled on a high-backed throne, sceptre and orb in her hands, her robes spread wide, on a pale granite pedestal ringed by a clipped hedge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: 'bdb6a6', trim: 'bdb6a6', wall: 'bdb6a6', roof: 'bdb6a6' },
  mat: { base: 'stone_granite', trim: 'stone_granite', wall: 'stone_ashlar' },
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,3.3],[0.45,3.2],[0.6,2.7]], color: '5c4248', slot: 'trim', n: 16 },
    { t: 'box', at: [0,0.3,0], size: [3.6,0.5,3.4], color: 'a9a294', slot: 'trim' },
    { t: 'box', at: [0,0.8,0], size: [3,1.85,2.8], color: 'bdb6a6', slot: 'trim' },
    { t: 'box', at: [0,2.65,0], size: [3.3,0.18,3.1], color: 'cbc5b6', slot: 'trim' },
    { t: 'box', at: [0,2.83,0], size: [2.85,0.32,2.65], color: 'c4beae', slot: 'trim' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 3.15,
      h: 3.75,
      shapes: [
        { box: [0,0.12,0], size: [2.2,0.24,2], k: 0.02, round: 0.008, color: '55585a' },
        { box: [0,0.6,-0.35], size: [1.6,0.8,0.9], k: 0.05, round: 0.008, color: '55585a' },
        { box: [0,1.95,-0.72], size: [1.5,2.3,0.22], k: 0.02, round: 0.008, color: '2a2b2d' },
        { ball: [0,3.1,-0.72], r: [0.55,0.3,0.12], k: 0.04, color: '2a2b2d' },
        { limb: [[0.78,0.2,-0.72,0.12],[0.78,3,-0.72,0.1]], k: 0.01, color: '2a2b2d', mirror: true },
        { ball: [0.78,3.17,-0.72], r: 0.13, k: 0.02, color: '2a2b2d', mirror: true },
        { limb: [[0,3.3,-0.72,0.07],[0,3.62,-0.72,0.04]], k: 0.01, color: '2a2b2d' },
        { ball: [0,3.66,-0.72], r: 0.09, k: 0.02, color: '2a2b2d' },
        { box: [0.82,1.35,-0.15], size: [0.18,0.2,1], k: 0.02, round: 0.008, color: '2a2b2d', mirror: true },
        { box: [0.82,0.75,0.25], size: [0.18,1.1,0.22], k: 0.02, round: 0.008, color: '2a2b2d', mirror: true },
        { limb: [[-0.28,1.2,-0.1,0.3],[-0.3,1.2,0.55,0.22]], k: 0.12, color: '55585a', mirror: true },
        {
          skirt: [0,0.45],
          y: [0.22,1.28],
          low: [0.82,0.55],
          top: [0.52,0.36],
          folds: 11,
          depth: 0.13,
          k: 0.08,
          color: '55585a'
        },
        { limb: [[0.45,1.9,-0.45,0.17],[0.78,1.2,-0.1,0.22],[0.92,0.3,0.35,0.2]], k: 0.07, color: '3d3e40' },
        { limb: [[0,1.25,-0.2,0.34],[0,1.85,-0.25,0.29],[0,2.2,-0.27,0.2]], k: 0.09, color: '55585a' },
        { limb: [[-0.3,2.14,-0.27,0.13],[0.3,2.14,-0.27,0.13]], k: 0.08, color: '55585a' },
        { limb: [[0,2.3,-0.24,0.1],[0,2.45,-0.2,0.09]], k: 0.03, color: '55585a' },
        { ball: [0,2.6,-0.16], r: [0.17,0.21,0.18], k: 0.02, color: '55585a' },
        { ball: [0,2.57,0.02], r: 0.035, k: 0.015, color: '55585a' },
        {
          skirt: [0,-0.3],
          y: [1.9,2.72],
          low: [0.34,0.14],
          top: [0.16,0.13],
          folds: 5,
          depth: 0.08,
          k: 0.02,
          color: '404144'
        },
        { limb: [[-0.12,2.8,-0.17,0.04],[0,2.82,-0.04,0.04],[0.12,2.8,-0.17,0.04]], k: 0.008, color: '55585a' },
        { ball: [0.07,2.89,-0.12], r: 0.035, k: 0.006, color: '55585a', mirror: true },
        { ball: [0,2.93,-0.12], r: 0.045, k: 0.006, color: '55585a' },
        { limb: [[-0.24,2.18,-0.06,0.04],[0.2,1.5,0.12,0.05]], k: 0.006, color: '48494c' },
        { limb: [[-0.38,2.1,-0.24,0.13],[-0.55,1.65,-0.08,0.11],[-0.4,1.95,0.22,0.07]], k: 0.03, color: '55585a' },
        { ball: [-0.39,2.02,0.26], r: 0.075, k: 0.015, color: '55585a' },
        { limb: [[-0.42,1.75,0.26,0.025],[-0.34,2.55,0.24,0.025]], k: 0.002, color: '2b2c2e' },
        { ball: [-0.335,2.6,0.24], r: 0.05, k: 0.006, color: '2b2c2e' },
        { limb: [[0.38,2.1,-0.24,0.13],[0.52,1.65,-0.08,0.11],[0.28,1.55,0.28,0.07]], k: 0.03, color: '55585a' },
        { ball: [0.22,1.66,0.34], r: 0.12, k: 0.008, color: '45464a' }
      ],
      color: '55585a',
      detail: 3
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
