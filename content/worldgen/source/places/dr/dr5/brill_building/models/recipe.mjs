// Brill Building: The 1931 Brill Building on Broadway at 49th Street: an eleven-storey pale gray stone block with a close grid of windows, a gilded Art Deco doorway with a bust above, lit signs on the lower floors and a small stepped crest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brill_building',
  title: 'Brill Building',
  anchor: [-73.98463807,40.76114504],
  heading: -60.461,
  description: 'The 1931 Brill Building on Broadway at 49th Street: an eleven-storey pale gray stone block with a close grid of windows, a gilded Art Deco doorway with a bust above, lit signs on the lower floors and a small stepped crest.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[18.81,-9.79],[11.31,-9.71],[11.12,-17.4],[-19.34,-17.04],[-18.99,17.08],[18.97,14.8]]}],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'b9b6ad', trim: 'ccc9c0', roof: '6a6864', base: '8d8a83', glass: '38444e', door: 'b08e48' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [5,4],
      face: {
        style: 'modern',
        bay: 4.2,
        w: 3.4,
        h: 0.62,
        lights: [1,2],
        surround: 'none',
        sill: true,
        trim: 'ccc9c0',
        frame: '2f3234',
        head: 'flat',
        rows: { "0": { style: 'shop', bay: 4.2, w: 3.5, h: 0.7, frame: '22201e', glass: '26323a' } }
      },
      base: { h: 0.7, out: 0.1, color: '2f2e2c' },
      cornice: 'band',
      corniceColor: 'ccc9c0',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.1,
      y: 9,
      h: 32,
      floors: 9,
      face: {
        style: 'modern',
        bay: 2.7,
        w: 1.45,
        h: 0.62,
        lights: [1,2],
        surround: 'none',
        sill: true,
        trim: 'ccc9c0',
        frame: '2f3234',
        head: 'flat'
      },
      faces: { "0": 'blank', "1": 'blank' },
      base: false,
      courses: [8],
      cornice: 'simple',
      corniceColor: 'ccc9c0',
      roof: { type: 'flat', parapet: 1.3, coping: 'ccc9c0' }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 4, u: 0.2, shape: 'stepped', w: 4, h: 2.4, thick: 0.4 },
    { t: 'front', mass: 1, edge: 4, u: 0.5, shape: 'stepped', w: 4, h: 2.4, thick: 0.4 },
    { t: 'front', mass: 1, edge: 4, u: 0.8, shape: 'stepped', w: 4, h: 2.4, thick: 0.4 },
    { t: 'box', at: [-3,0,16.1], size: [5.2,8.2,0.5], color: '26262a' },
    { t: 'box', at: [-3,0,16.38], size: [3.4,4,0.14], color: 'b08e48' },
    { t: 'sheet', faces: [[[-4.9,5.2,16.45],[-1.1,5.2,16.45],[-3,8.6,16.45]]], color: 'c2a25a' },
    { t: 'door', at: [-3,16.46], y: 0, w: 2.6, h: 3.6, color: '8a6c34' },
    { t: 'sign', at: [-3,16.5], y: 4.25, h: 0.5, text: 'BRILL BUILDING', color: 'd8b866', board: '2a2620', w: 3.8 },
    { t: 'box', at: [9,5.5,15.5], size: [9,3,0.4], color: 'd8dbd6' },
    { t: 'box', at: [-13.5,5.2,16.6], size: [7,3.2,0.4], color: 'a93a3a' },
    { t: 'box', at: [-19.35,5.2,9], size: [0.4,3.2,10], color: 'a93a3a' },
    { t: 'box', at: [-19.35,5.4,-6], size: [0.4,2.8,9], color: '2f4f8a' }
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
