// Dongba Culture Museum: City museum by the Black Dragon Pool in Lijiang that keeps the Dongba scriptures of the Naxi people: white-walled ranges with grey tiled roofs and wooden lattice windows round two courts, and a taller entrance hall in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dongba_culture_museum',
  title: 'Dongba Culture Museum',
  anchor: [100.23147,26.8911996],
  heading: 0.326112,
  description: 'City museum by the Black Dragon Pool in Lijiang that keeps the Dongba scriptures of the Naxi people: white-walled ranges with grey tiled roofs and wooden lattice windows round two courts, and a taller entrance hall in the middle.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.8,
    z: -28.6,
    step: 6,
    nx: 7,
    h: [-5.2,-5,-4.7,-4.4,-4.2,-3.8,-3.4,-4.1,-4,-3.8,-3.6,-3.5,-3.4,-3.3,-3.1,-3.1,-3,-2.8,-2.7,-2.6,-2.6,-1.8,-2,-2,-2,-1.9,-2,-2.1,-0.6,-0.9,-0.9,-0.9,-0.9,-1.1,-1.5,0.5,0.2,0.3,0.3,0.2,-0.1,-0.5,1.2,1.1,1.2,1.4,1.2,0.9,0.5,1.8,1.9,2,2.1,1.9,1.6,1.5,2.5,2.6,2.8,2.8,2.4,2,1.7,2.9,3,3.3,3.2,2.8,2.3,2,3.2,3.2,3.4,3.2,2.9,2.5,2.4]
  }
};

const design = {
  front: 5,
  tone: {
    wall: 'e9e4d8',
    wall2: '8d8f8c',
    roof: '5d6265',
    trim: '7a4a35',
    base: '8b8a84',
    glass: '4a3f36',
    door: '6b3325',
    gold: 'b99a52'
  },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-6.75,0.15,9.7,47.1,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'shoji', bay: 3.4, w: 2.2, h: 0.5, sillAt: 0.3, lights: [4,3], frame: '7a4a35' },
      base: { h: 0.8, out: 0.1 },
      roof: { type: 'irimoya', rise: 3.2, over: 1.2, lift: 0.4, gablet: 0.6, dir: 90, trim: '6d6f6e', gableColor: 'e9e4d8' }
    },
    {
      of: { rect: [4.75,19.35,13.4,8.7,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.1, h: 0.5, sillAt: 0.3, lights: [4,3], frame: '7a4a35' },
      base: { h: 0.8, out: 0.1 },
      roof: { type: 'irimoya', rise: 2.7, over: 1.1, lift: 0.4, gablet: 0.6, dir: 0, trim: '6d6f6e', gableColor: 'e9e4d8' }
    },
    {
      of: { rect: [5.35,-19.45,14.6,7.8,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.1, h: 0.5, sillAt: 0.3, lights: [4,3], frame: '7a4a35' },
      base: { h: 0.8, out: 0.1 },
      roof: { type: 'irimoya', rise: 2.5, over: 1.1, lift: 0.4, gablet: 0.6, dir: 0, trim: '6d6f6e', gableColor: 'e9e4d8' }
    },
    {
      of: { rect: [4.4,1.1,12.4,13.8,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.2, h: 0.56, sillAt: 0.24, lights: [4,4], frame: '7a4a35' },
      base: { h: 0.8, out: 0.1 },
      roof: { type: 'flared', rise: 1.9, top: 1.2, over: 1.6, lift: 0.5, trim: '6d6f6e' }
    },
    {
      of: { rect: [3.6,1.1,9,10.2,0] },
      y: 6,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7, h: 0.6, sillAt: 0.2, lights: [4,3], frame: '7a4a35' },
      roof: { type: 'irimoya', rise: 3.3, over: 1.4, lift: 0.6, gablet: 0.6, dir: 90, trim: '6d6f6e', gableColor: 'e9e4d8' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 3,
      edge: 1,
      depth: 2.4,
      h: 3.6,
      y: 0.5,
      bay: 2.7,
      r: 0.2,
      order: 'square',
      color: '8a3f2c',
      beam: 0.5,
      beamColor: '7a4a35',
      roof: 0
    },
    { t: 'door', mass: 3, edge: 1, y: 0.8, w: 3, h: 3, steps: 4, surround: 'flat', lights: [4,3], color: '6b3325' },
    { t: 'relief', mass: 3, edge: 1, y: 4.1, w: 3.4, h: 0.75, d: 0.14, color: 'b99a52' },
    {
      t: 'colonnade',
      mass: 1,
      edge: 2,
      depth: 1.5,
      h: 3.4,
      y: 0.4,
      bay: 2.8,
      r: 0.13,
      order: 'square',
      color: '8a3f2c',
      beam: 0.3,
      beamColor: '7a4a35',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 2,
      edge: 0,
      depth: 1.5,
      h: 3.4,
      y: 0.4,
      bay: 2.8,
      r: 0.13,
      order: 'square',
      color: '8a3f2c',
      beam: 0.3,
      beamColor: '7a4a35',
      roof: 0
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
