// Gedikpaşa Surp Hovhannes Church: Surp Hovhannes Armenian church in Gedikpaşa: a cream hall with a tiled roof, a front gable edged in red around an arched window, a small arched belfry with a red pointed cap at the peak and a walled forecourt with a stone door frame.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gedikpasa_surp_hovhannes_church',
  title: 'Gedikpaşa Surp Hovhannes Church',
  anchor: [28.9677075,41.00592347],
  heading: 97.12501635,
  description: 'Surp Hovhannes Armenian church in Gedikpaşa: a cream hall with a tiled roof, a front gable edged in red around an arched window, a small arched belfry with a red pointed cap at the peak and a walled forecourt with a stone door frame.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[7.7,15.87],[7.53,-16.35],[-7.67,-16.27],[-7.5,15.95]]}],
  parts: [],
  ground: {
    x: -13,
    z: -20.6,
    step: 6,
    nx: 6,
    h: [1.1,0.5,-0.3,-1.1,-2,-2.9,1.2,0.7,0,-0.9,-1.8,-2.7,1.4,0.8,0.1,-0.8,-1.7,-2.5,1.5,0.8,0.1,-0.7,-1.6,-2.4,1.6,0.9,0.2,-0.6,-1.5,-2.3,1.7,1,0.3,-0.5,-1.4,-2.2,1.7,1.1,0.4,-0.4,-1.3,-2.1,1.8,1.1,0.4,-0.3,-1.2,-2,1.8,1.2,0.5,-0.2,-1.1,-1.9]
  }
};

const design = {
  tone: { wall: 'e4d6ae', trim: 'd9d2c2', roof: 'a8503a', base: 'b39b72', glass: '34404a', door: '2e2a26' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.56, surround: 'arch', trim: 'f0e8d0' },
      faces: {
        "3": {
          style: 'arched',
          bay: 4.6,
          w: 1.5,
          h: 0.56,
          surround: 'arch',
          trim: 'f0e8d0',
          rows: { "0": { h: 0.3, sillAt: 0.55 } }
        }
      },
      base: { h: 1 },
      cornice: 'simple',
      corniceColor: '9e3b32',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.25, gableColor: 'e4d6ae', verge: 'coped' }
    },
    {
      of: { rect: [0,15,2.4,2.4,0] },
      y: 12,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 1.6, w: 0.9, h: 0.6, glass: '2a2420' },
      base: false,
      cornice: 'simple',
      corniceColor: '9e3b32',
      roof: { type: 'spire', rise: 2.4, color: '9e3b32', finial: 'cross' }
    }
  ],
  parts: [
    { t: 'rods', slot: 'trim', color: '9e3b32', lines: [[[-7.7,9.6,16.15],[0,13.6,16.15],0.26]] },
    { t: 'rods', slot: 'trim', color: '9e3b32', lines: [[[7.7,9.6,16.15],[0,13.6,16.15],0.26]] },
    { t: 'window', mass: 0, edge: 3, y: 8.2, w: 2.6, h: 2.6, head: 'round' },
    { t: 'box', at: [0,7.3,16], size: [15.3,0.35,0.25], color: '9e3b32', slot: 'trim' },
    { t: 'wall', path: [[-9,21],[-2.2,21]], h: 4.6, thick: 0.5, color: 'e4d6ae' },
    { t: 'wall', path: [[2.2,21],[9,21]], h: 4.6, thick: 0.5, color: 'e4d6ae' },
    { t: 'box', at: [-5.6,3.2,21.3], size: [6.8,0.35,0.1], color: '9e3b32', slot: 'trim' },
    { t: 'box', at: [5.6,3.2,21.3], size: [6.8,0.35,0.1], color: '9e3b32', slot: 'trim' },
    { t: 'box', at: [-1.8,0,21], size: [0.8,4.8,0.8], slot: 'trim' },
    { t: 'box', at: [1.8,0,21], size: [0.8,4.8,0.8], slot: 'trim' },
    { t: 'box', at: [0,4.8,21], size: [4.6,1,0.9], slot: 'trim' },
    { t: 'box', at: [0,0,20.8], size: [2.6,3.9,0.15], slot: 'door' },
    { t: 'finial', at: [0,5.8,21], h: 1, kind: 'cross' }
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
