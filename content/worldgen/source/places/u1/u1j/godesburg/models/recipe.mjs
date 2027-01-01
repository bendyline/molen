// Godesburg: The Godesburg on its volcanic hill in Bonn-Bad Godesberg: a very tall round keep of brown stone, narrower above a corbelled ledge, with a battlemented top and a yellow and red flag, rising over the roofless walls of the old castle and the flat-roofed restaurant built into them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'godesburg',
  title: 'Godesburg',
  anchor: [7.150736,50.685146],
  heading: 90,
  description: 'The Godesburg on its volcanic hill in Bonn-Bad Godesberg: a very tall round keep of brown stone, narrower above a corbelled ledge, with a battlemented top and a yellow and red flag, rising over the roofless walls of the old castle and the flat-roofed restaurant built into them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.7,
    z: -38.7,
    step: 6,
    nx: 11,
    h: [-7,-6.5,-6.1,-5.8,-5.6,-5.3,-5.2,-5.1,-5.2,-5.4,-5.7,-6.1,-5.6,-5.3,-4.9,-4.7,-4.5,-4.4,-4.3,-4.5,-4.6,-5,-5.2,-4.7,-4.4,-4.1,-3.8,-3.6,-3.5,-3.6,-3.7,-3.9,-4.3,-4.3,-3.9,-3.5,-3.2,-2.9,-2.7,-2.7,-2.8,-2.9,-3.2,-3.5,-3.5,-3,-2.7,-2.3,-2.1,-1.9,-1.9,-1.9,-2.1,-2.4,-2.8,-2.6,-2.1,-1.8,-1.5,-1.3,-1.1,-1.1,-1.1,-1.4,-1.7,-2.1,-1.7,-1.2,-0.9,-0.6,-0.5,-0.3,-0.3,-0.4,-0.6,-0.9,-1.4,-0.8,-0.4,-0.1,0.2,0.3,0.4,0.4,0.4,0.1,-0.2,-0.7,0,0.5,0.8,1,1.1,1.2,1.2,1.1,0.8,0.5,0,0.9,1.3,1.6,1.8,1.9,1.9,1.9,1.8,1.5,1.1,0.6,1.6,2,2.3,2.6,2.6,2.7,2.6,2.5,2.1,1.7,1.2,2.3,2.7,3,3.2,3.3,3.3,3.2,3.1,2.7,2.3,1.7,3,3.3,3.5,3.7,3.8,3.8,3.7,3.5,3.2,2.8,2.2]
  }
};

const design = {
  tone: { wall: '968069', trim: 'c6b89e', wall2: 'd8cfb8', roof: '6b6a66', base: '7d6c5a', glass: '35424c', door: '4a3628' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', wall2: 'plaster_lime', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-12,-12,15,17,0] },
      h: 5,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 2.8, w: 2, h: 0.55 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [11,-15.5,13,8,9] },
      h: 6.5,
      floors: 2,
      face: 'arched',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 16,
      color: '968069',
      layers: [[0,5.6],[1.5,5.3],[18.2,5.15],[18.6,5.55],[19.4,5.55],[19.8,4.55],[30.6,4.45],[31.2,5.1],[32,5.1],[32.05,0.1]]
    },
    { t: 'box', at: [0,6,5.2], size: [0.7,1.5,0.35], color: '241e19', deg: 0 },
    { t: 'box', at: [5.2,11.5,0], size: [0.7,1.5,0.35], color: '241e19', deg: 90 },
    { t: 'box', at: [-1.78,15.5,-4.89], size: [0.7,1.5,0.35], color: '241e19', deg: -200 },
    { t: 'box', at: [1.54,23,4.23], size: [0.7,1.5,0.35], color: '241e19', deg: -20 },
    { t: 'box', at: [4.43,27,-0.78], size: [0.7,1.5,0.35], color: '241e19', deg: -100 },
    { t: 'box', at: [-4.43,27,0.78], size: [0.7,1.5,0.35], color: '241e19', deg: -280 },
    { t: 'box', at: [-1.54,23,-4.23], size: [0.7,1.5,0.35], color: '241e19', deg: -200 },
    { t: 'box', at: [-4.89,9,-1.78], size: [0.7,1.5,0.35], color: '241e19', deg: -250 },
    { t: 'box', at: [0,32,4.75], size: [1.3,1.1,0.6], color: '968069', deg: 0 },
    { t: 'box', at: [2.37,32,4.11], size: [1.3,1.1,0.6], color: '968069', deg: -30 },
    { t: 'box', at: [4.11,32,2.38], size: [1.3,1.1,0.6], color: '968069', deg: -60 },
    { t: 'box', at: [4.75,32,0], size: [1.3,1.1,0.6], color: '968069', deg: 90 },
    { t: 'box', at: [4.11,32,-2.37], size: [1.3,1.1,0.6], color: '968069', deg: -120 },
    { t: 'box', at: [2.37,32,-4.11], size: [1.3,1.1,0.6], color: '968069', deg: -150 },
    { t: 'box', at: [0,32,-4.75], size: [1.3,1.1,0.6], color: '968069', deg: 180 },
    { t: 'box', at: [-2.37,32,-4.11], size: [1.3,1.1,0.6], color: '968069', deg: -210 },
    { t: 'box', at: [-4.11,32,-2.38], size: [1.3,1.1,0.6], color: '968069', deg: -240 },
    { t: 'box', at: [-4.75,32,0], size: [1.3,1.1,0.6], color: '968069', deg: 270 },
    { t: 'box', at: [-4.11,32,2.38], size: [1.3,1.1,0.6], color: '968069', deg: -300 },
    { t: 'box', at: [-2.38,32,4.11], size: [1.3,1.1,0.6], color: '968069', deg: -330 },
    { t: 'rods', color: '55514a', lines: [[[0,32,0],[0,40,0],0.12]] },
    { t: 'box', at: [1.2,38,0], size: [2.3,0.9,0.08], color: 'e2b52e', deg: 0 },
    { t: 'box', at: [1.2,37.1,0], size: [2.3,0.9,0.08], color: 'b3322c', deg: 0 },
    {
      t: 'wall',
      path: [[-6.5,9.5],[-24,6],[-22,-10],[-16.5,-34],[-6.5,-33],[2.5,-13]],
      h: [8,5.5,9.5,6.5,9,7],
      thick: 1.3,
      ragged: 0.22,
      step: 1.4,
      color: '968069',
      holes: [
        { edge: 0, at: 0.3, w: 1.1, h: 1.9, sill: 2.6, head: 'round' },
        { edge: 0, at: 0.7, w: 1.1, h: 1.9, sill: 2.6, head: 'round' },
        { edge: 2, at: 0.3, w: 1.1, h: 1.9, sill: 2.6, head: 'round' },
        { edge: 2, at: 0.7, w: 1.1, h: 1.9, sill: 2.6, head: 'round' },
        { edge: 1, at: 0.3, w: 1.1, h: 1.9, sill: 1.4, head: 'round' },
        { edge: 1, at: 0.7, w: 1.1, h: 1.9, sill: 1.4, head: 'round' },
        { edge: 3, at: 0.3, w: 1.1, h: 1.9, sill: 2.6, head: 'round' },
        { edge: 3, at: 0.7, w: 1.1, h: 1.9, sill: 2.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[5.6,-2],[12,-6],[21,-9.5],[19.6,-17]],
      h: [12,6,4],
      thick: 1.3,
      ragged: 0.22,
      step: 1.4,
      color: '968069',
      holes: [
        { edge: 1, at: 0.3, w: 1.1, h: 1.9, sill: 1.2, head: 'round' },
        { edge: 1, at: 0.7, w: 1.1, h: 1.9, sill: 1.2, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-6,15],[-19,17],[-19,22],[-12,24],[-3,26.5],[6,23.5],[6,19]],
      h: [3.5,5,6,4,3,4.5,2],
      thick: 1.3,
      ragged: 0.22,
      step: 1.4,
      color: '968069',
      holes: [
        { edge: 1, at: 0.3, w: 1.1, h: 1.9, sill: 1.2, head: 'round' },
        { edge: 1, at: 0.7, w: 1.1, h: 1.9, sill: 1.2, head: 'round' },
        { edge: 3, at: 0.3, w: 1.1, h: 1.9, sill: 1.2, head: 'round' },
        { edge: 3, at: 0.7, w: 1.1, h: 1.9, sill: 1.2, head: 'round' }
      ]
    },
    { t: 'wall', path: [[4.5,3.5],[8.5,8],[6,16]], h: [9,4.5,3], thick: 1.3, ragged: 0.22, step: 1.4, color: '968069' }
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
