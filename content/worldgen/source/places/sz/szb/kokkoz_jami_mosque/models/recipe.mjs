// Kokkoz Jami Mosque: Kokkoz Jami in Sokolyne, Crimea: a square two-storey stone mosque with a white inscription band, pointed windows in white surrounds, a red tiled hip roof with wide eaves, a low arcaded porch and a slender octagonal minaret with one balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kokkoz_jami_mosque',
  title: 'Kokkoz Jami Mosque',
  anchor: [33.95958958,44.54998492],
  heading: 0,
  description: 'Kokkoz Jami in Sokolyne, Crimea: a square two-storey stone mosque with a white inscription band, pointed windows in white surrounds, a red tiled hip roof with wide eaves, a low arcaded porch and a slender octagonal minaret with one balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8f8266', trim: 'e4ded0', roof: 'a9513a', base: '857b66', glass: '45302a', door: '4a3226' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0.1,2,11.9,12,0] },
      h: 7.8,
      floors: [3.9,3.9],
      face: {
        style: 'arched',
        n: 3,
        w: 0.95,
        h: 0.46,
        sillAt: 0.26,
        head: 'pointed',
        surround: 'arch',
        trim: 'e4ded0',
        lights: [2,3],
        glass: '4a2e28'
      },
      faces: {
        "1": {
          style: 'arched',
          n: 3,
          w: 0.95,
          h: 0.46,
          sillAt: 0.26,
          head: 'pointed',
          surround: 'arch',
          trim: 'e4ded0',
          lights: [2,3],
          glass: '4a2e28'
        }
      },
      cornice: 'eaves',
      corniceColor: '7a4634',
      roof: { type: 'hip', pitch: 23, over: 1 }
    },
    {
      of: { rect: [0,-6,10.4,4,0] },
      h: 3.5,
      floors: 1,
      y: 0.02,
      face: {
        style: 'arched',
        bay: 3.3,
        w: 2.4,
        h: 0.82,
        sillAt: 0.02,
        head: 'pointed',
        surround: 'arch',
        trim: 'e4ded0',
        lights: [6,6],
        glass: '35302b',
        frame: 'e4ded0'
      },
      color: 'e4ded0',
      cornice: 'eaves',
      corniceColor: '7a4634',
      roof: { type: 'hip', pitch: 20, over: 0.6 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [3.9], h: 0.65, out: 0.07, color: 'e4ded0' },
    {
      t: 'minaret',
      at: [-5.2,-4.6],
      r: 1.05,
      h: 18.6,
      n: 8,
      balconies: 1,
      color: 'c2b59a',
      top: 'cone',
      topColor: '6d737a',
      y: 0.02
    },
    { t: 'finial', at: [0.1,2], y: 10.4, h: 1.3, kind: 'crescent' }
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
