// Fan Lau Fort: Fan Lau Fort: a rectangular enclosure of thick dry granite walls on a headland, open inside to grass, with a stone platform and rubble at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fan_lau_fort',
  title: 'Fan Lau Fort',
  anchor: [113.85111562,22.19844102],
  heading: 16,
  description: 'Fan Lau Fort: a rectangular enclosure of thick dry granite walls on a headland, open inside to grass, with a stone platform and rubble at one end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.1,
    z: -18.1,
    step: 6,
    nx: 10,
    h: [-1.4,-0.9,-0.8,-0.5,-0.2,-0.4,-0.6,-0.9,-1.8,-2.7,-1.9,-1.4,-1,-0.5,0.1,0,-0.3,-0.6,-1.5,-2.6,-2.5,-1.9,-1.3,-0.6,0,0.1,-0.2,-0.5,-1.2,-2.4,-2.7,-1.9,-1.2,-0.6,-0.1,0.2,-0.1,-0.4,-0.9,-2.2,-2.8,-1.9,-1,-0.5,-0.1,0.2,-0.1,-0.5,-0.9,-2.3,-2.9,-2,-0.9,-0.5,-0.2,-0.1,-0.3,-0.7,-1.2,-2.3,-2.9,-1.9,-1.1,-0.6,-0.5,-0.4,-0.5,-1,-1.4,-2.3,-2.6,-1.8,-1.1,-0.7,-0.6,-0.6,-0.8,-1.4,-2,-2.7]
  }
};

const design = {
  tone: { wall: '9b9385', trim: 'b3aa99' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-20,-13],[20,-13],[20,13],[-20,13],[-20,-13]],
      h: 2.3,
      thick: 2.2,
      color: '9b9385',
      ragged: 0.12,
      step: 1.2
    },
    { t: 'wall', path: [[13,-12],[13,-3]], h: 1.1, thick: 1.4, color: 'a8a092', ragged: 0.2, step: 1.2 },
    { t: 'box', at: [16.4,0,4], size: [5.4,0.9,15.6], color: 'b3aa99', slot: 'trim', deg: 0 },
    {
      t: 'rock',
      at: [15,-9],
      w: 2.2,
      d: 1.6,
      h: 0.9,
      color: 'a39a8a',
      shape: 'boulder',
      rough: 0.1,
      seed: 5,
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [17,-6],
      w: 1.6,
      d: 1.4,
      h: 0.9,
      color: 'a39a8a',
      shape: 'boulder',
      rough: 0.1,
      seed: 6,
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [14,12],
      w: 1.4,
      d: 1.2,
      h: 0.9,
      color: 'a39a8a',
      shape: 'boulder',
      rough: 0.1,
      seed: 7,
      slot: 'wall'
    },
    {
      t: 'rock',
      at: [-18,10],
      w: 1.8,
      d: 1.3,
      h: 0.9,
      color: 'a39a8a',
      shape: 'boulder',
      rough: 0.1,
      seed: 8,
      slot: 'wall'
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
