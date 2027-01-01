// Steveston Tram Museum: The Steveston Tram Museum in Richmond: a red board-and-batten barn with a tall glazed gable and wide wooden eaves, beside a low flat entrance canopy carrying the Steveston Tram sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'steveston_tram_museum',
  title: 'Steveston Tram Museum',
  anchor: [-123.18063364,49.12556737],
  heading: 21.371,
  description: 'The Steveston Tram Museum in Richmond: a red board-and-batten barn with a tall glazed gable and wide wooden eaves, beside a low flat entrance canopy carrying the Steveston Tram sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a8372e', trim: 'e6e1d6', roof: '575654', base: '8d877c', glass: '465866', door: '3a3f44' },
  mat: { wall: 'wood_vertical', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [2.7,0.5,7.2,25,0] },
      h: 5.6,
      face: { style: 'cottage', bay: 3.6, w: 1.5, h: 0.42, frame: 'ece8de' },
      faces: { "0": 'blank' },
      cornice: 'none',
      base: { h: 0.3 },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.9, verge: 'board', gableColor: 'a8372e' }
    },
    {
      of: { rect: [-3.85,-2.2,5.7,22.2,0] },
      h: 3.8,
      y: 0.02,
      face: { style: 'modern', bay: 2.4, w: 1.6, h: 0.7, frame: 'ece8de' },
      faces: { "0": { style: 'curtain' } },
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 0.35,
      w: 3.6,
      h: 6.4,
      head: 'flat',
      lights: [3,5],
      surround: 'flat',
      color: '8a949c'
    },
    { t: 'box', at: [2.7,6.75,13.05], size: [2,0.9,0.1], color: '8a949c' },
    { t: 'box', at: [2.7,6.85,13.12], size: [1.7,0.7,0.04], slot: 'glass' },
    { t: 'box', at: [-4,3.25,10.9], size: [6.4,0.28,4.4], color: '4a443e' },
    { t: 'box', at: [-4,3.53,10.9], size: [6.5,0.12,4.5], color: '75726c' },
    { t: 'box', at: [-3.8,3.7,13], size: [5,0.95,0.18], color: '6b3b2c' },
    { t: 'box', at: [-3.8,4.02,13.12], size: [4.2,0.34,0.04], color: 'e8ddc4' },
    {
      t: 'rods',
      color: '2f3133',
      lines: [
        [[-7,0,12.8],[-7,3.25,12.8],0.11],
        [[-6.6,0,12.8],[-6.6,3.25,12.8],0.11],
        [[-1.2,0,12.8],[-1.2,3.25,12.8],0.11]
      ]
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
