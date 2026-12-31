// The Peak Lookout: The Peak Lookout restaurant: a low stone house of the early twentieth century at Victoria Gap, with a half-timbered cream gable to the road, a tall stone chimney, arched windows in red-brown frames, red tiled roofs and a rubble garden wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_peak_lookout',
  title: 'The Peak Lookout',
  anchor: [114.14937164,22.27107069],
  heading: -79.992,
  description: 'The Peak Lookout restaurant: a low stone house of the early twentieth century at Victoria Gap, with a half-timbered cream gable to the road, a tall stone chimney, arched windows in red-brown frames, red tiled roofs and a rubble garden wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8b887c', trim: '9c968a', base: '78746a', roof: '93403a', glass: '2c2c2e', door: '6e342a' },
  mat: { wall: 'stone_granite', base: 'stone_drywall', roof: 'tile_flat', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [-2.4000000000000004,0,10,16.8,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'arched', bay: 2.9, w: 1.7, h: 0.66, sillAt: 0.2, frame: '6e342a', trim: '9c968a' },
      faces: { "0": { style: 'arched', bay: 2.9, w: 1.7, h: 0.66, sillAt: 0.2, frame: '6e342a', trim: '9c968a', n: 3 } },
      base: { h: 0.5 },
      cornice: 'eaves',
      corniceColor: '4a342a',
      timber: { from: 1, gable: true, color: '4a342a', gap: 1.1, braces: 'ends' },
      roof: {
        type: 'gable',
        pitch: 37,
        over: 0.55,
        verge: 'board',
        dir: 90,
        color: '93403a',
        cap: '7a342e',
        gableColor: 'd6ceb4'
      }
    },
    {
      of: { rect: [5.8,-1.9999999999999998,6.4,11.2,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 2.9, w: 1.7, h: 0.66, sillAt: 0.2, frame: '6e342a', trim: '9c968a' },
      base: { h: 0.5 },
      cornice: 'eaves',
      corniceColor: '4a342a',
      roof: { type: 'hip', pitch: 32, over: 0.5, color: '93403a', cap: '7a342e' }
    },
    {
      of: { rect: [-8.600000000000001,-1.5,2.4000000000000004,9,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.2, h: 0.6, frame: '6e342a' },
      cornice: 'none',
      base: false,
      roof: { type: 'shed', pitch: 22, down: 180, over: 0.25, color: '93403a' }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-2.4,6.9,10.2,1.5,1.1,0],[-4.8,-5,8.6,1,0.8,0]], color: '8b887c', pots: 2 },
    { t: 'clock', mass: 0, edge: 0, y: 5.6, r: 0.42 },
    { t: 'wall', path: [[-11,6],[-11,11.2],[-2.6,11.2]], h: 1.05, thick: 0.55, color: '7e7a6e' },
    { t: 'wall', path: [[0.2,11.2],[10.6,11.2],[10.6,3]], h: 1.05, thick: 0.55, color: '7e7a6e' },
    { t: 'ivy', path: [[-10.8,10.7],[-3,10.7]], w: 7.8, h: 1.45, y: 0, thick: 0.35, over: true, seed: 3 },
    { t: 'ivy', path: [[0.6,10.7],[10,10.7]], w: 9.4, h: 1.45, y: 0, thick: 0.35, over: true, seed: 8 }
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
