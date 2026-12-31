// Ishiyama-dera: The main hall of Ishiyama-dera: two joined halls of dark timber under broad brown bark roofs, with the front hall raised on posts over the slope and ringed by a railed veranda. The roof arrangement is estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ishiyama_dera',
  title: 'Ishiyama-dera',
  anchor: [135.9056031,34.9604464],
  heading: 77,
  description: 'The main hall of Ishiyama-dera: two joined halls of dark timber under broad brown bark roofs, with the front hall raised on posts over the slope and ringed by a railed veranda. The roof arrangement is estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.8,
    z: -21.6,
    step: 6,
    nx: 9,
    h: [3.1,1.8,0.5,-0.9,-2.3,-3.7,-4.9,-5.8,-6.7,4.1,2.7,1.3,-0.1,-1.6,-3.1,-4.3,-5.2,-6.1,5,3.5,2.1,0.6,-1,-2.6,-3.8,-4.7,-5.6,5.8,4.2,2.7,1.1,-0.6,-2.2,-3.2,-4.1,-4.9,6.5,4.8,3.1,1.5,-0.2,-1.7,-2.8,-3.8,-4.6,6.9,5.2,3.5,1.9,0.2,-1.3,-2.5,-3.6,-4.3,7.3,5.6,3.9,2.1,0.3,-1.1,-2.3,-3.5,-4,7.6,6,4.2,2.2,0.4,-0.9,-2.2,-3.3,-3.9,7.7,6.1,4.2,2.3,0.4,-0.8,-2,-3.1,-3.8]
  }
};

const design = {
  front: 2,
  eastern: 'jp',
  tone: { wall: '6a5240', wall2: 'cdc6b4', trim: '48382c', roof: '5e4c3e', base: '8e8a80', glass: '2a241e', door: '3a2c22' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-9.3,0.3,14.6,23,0] },
      y: 1.6,
      h: 5.2,
      floors: 1,
      face: { style: 'shoji', bay: 3.5, w: 2.4, h: 0.62, sillAt: 0.08, frame: '48382c' },
      base: { h: 0.4, out: 0.2 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 2.2, gablet: 0.4, dir: 90, gableColor: 'cdc6b4' }
    },
    {
      of: { rect: [5,0.3,14,31,0] },
      y: 1.62,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.5, w: 2.4, h: 0.62, sillAt: 0.08, frame: '48382c' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 2.4, gablet: 0.45, dir: 90, gableColor: 'cdc6b4' }
    }
  ],
  parts: [
    { t: 'box', at: [7.4,1.2,0.3], size: [20,0.42,34.6], color: '7a6048' },
    { t: 'box', at: [-9.3,0,0.3], size: [14.4,1.6,22.8], color: '8e8a80' },
    { t: 'box', at: [-1.2,-4,-16.4], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,-12.219999999999999], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,-8.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,-3.8599999999999994], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,0.3200000000000003], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,4.5], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,8.68], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,12.86], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [-1.2,-4,17.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,-16.4], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,-12.219999999999999], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,-8.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,-3.8599999999999994], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,0.3200000000000003], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,4.5], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,8.68], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,12.86], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [5,-4,17.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,-16.4], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,-12.219999999999999], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,-8.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,-3.8599999999999994], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,0.3200000000000003], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,4.5], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,8.68], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,12.86], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [11,-4,17.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,-16.4], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,-12.219999999999999], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,-8.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,-3.8599999999999994], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,0.3200000000000003], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,4.5], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,8.68], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,12.86], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-4,17.04], size: [0.38,5.2,0.38], color: '48382c' },
    { t: 'box', at: [16.9,-1.6,0.3], size: [0.16,0.22,33.6], color: '48382c', near: 1 },
    { t: 'box', at: [16.9,-3.4,0.3], size: [0.16,0.22,33.6], color: '48382c', near: 1 },
    { t: 'wall', path: [[-2,17.4],[17.2,17.4],[17.2,-16.8],[-2,-16.8]], h: 0.1, y: 2.5, thick: 0.16, color: '7a4a34' },
    { t: 'box', at: [17.2,1.62,-16.6], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,-14.500000000000002], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,-12.400000000000002], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,-10.3], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,-8.200000000000001], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,-6.100000000000001], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,-4], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,-1.9000000000000004], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,0.1999999999999993], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,2.3000000000000007], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,4.399999999999999], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,6.5], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,8.600000000000001], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,10.7], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,12.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,14.899999999999999], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [17.2,1.62,17], size: [0.18,1.05,0.18], color: '7a4a34', near: 1 },
    { t: 'box', at: [-1,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [-1,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [1.2000000000000002,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [1.2000000000000002,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [3.4000000000000004,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [3.4000000000000004,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [5.6000000000000005,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [5.6000000000000005,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [7.800000000000001,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [7.800000000000001,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [10,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [10,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [12.200000000000001,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [12.200000000000001,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [14.400000000000002,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [14.400000000000002,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [16.6,1.62,-16.8], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [16.6,1.62,17.4], size: [0.18,1.05,0.18], color: '7a4a34', near: 2 },
    { t: 'box', at: [12.7,1.62,-12.7], size: [0.36,4.5,0.36], color: '48382c' },
    { t: 'box', at: [12.7,1.62,-8.399999999999999], size: [0.36,4.5,0.36], color: '48382c' },
    { t: 'box', at: [12.7,1.62,-4.05], size: [0.36,4.5,0.36], color: '48382c' },
    { t: 'box', at: [12.7,1.62,0.3], size: [0.36,4.5,0.36], color: '48382c' },
    { t: 'box', at: [12.7,1.62,4.6499999999999995], size: [0.36,4.5,0.36], color: '48382c' },
    { t: 'box', at: [12.7,1.62,9], size: [0.36,4.5,0.36], color: '48382c' },
    { t: 'box', at: [12.7,1.62,13.3], size: [0.36,4.5,0.36], color: '48382c' },
    { t: 'steps', at: [-9.3,-12.6], deg: 180, w: 4, h: 1.6, n: 7, out: 0.6, color: '8e8a80' }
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
