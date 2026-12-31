// James Lick Mansion: White Italianate mansion of two storeys with a columned veranda carrying a balustrade, a pedimented entrance bay with arched windows and a green door, and a bracketed low roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'james_lick_mansion',
  title: 'James Lick Mansion',
  anchor: [-121.94300555,37.39970397],
  heading: -55.491,
  description: 'White Italianate mansion of two storeys with a columned veranda carrying a balustrade, a pedimented entrance bay with arched windows and a green door, and a bracketed low roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'ede8da', trim: 'f8f6ee', roof: '6a6660', base: 'a8a296', glass: '34383a', door: '5e8a7c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-4.1,-0.3,15.8,18.4,0] },
      h: 8.2,
      floors: [4.2,4],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.15,
        h: 0.62,
        sillAt: 0.14,
        frame: '6a6e68',
        trim: 'f8f6ee',
        surround: 'arch',
        rows: { "0": { style: 'classical', bay: 3.2, w: 1.2, h: 0.68, sillAt: 0.1, frame: '6a6e68', trim: 'f8f6ee' } }
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 20, over: 0.8 }
    },
    {
      of: { rect: [8.9,4.3,10.4,8.8,0] },
      y: 0.02,
      h: 7.8,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1.15, h: 0.62, sillAt: 0.14, frame: '6a6e68', trim: 'f8f6ee', surround: 'arch' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.6 }
    },
    {
      of: { rect: [-12.3,1,1.4,6.6,0] },
      y: 4.4,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.5, h: 0.62, sillAt: 0.14, frame: '6a6e68', trim: 'f8f6ee', surround: 'arch', n: 1 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.5, gableColor: 'ede8da' }
    }
  ],
  parts: [
    { t: 'turned', at: [-14.5,-9.6], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,-7.3], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,-5], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,-2.7], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,-0.40000000000000036], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,1.9000000000000004], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,4.199999999999999], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,6.499999999999998], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-14.5,8.799999999999999], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-12,11.2], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-9.4,11.2], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-6.8,11.2], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-4.199999999999999,11.2], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [-1.5999999999999996,11.2], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'turned', at: [1,11.2], layers: [[0.4,0.17],[4,0.17]], n: 8, color: 'f8f6ee', near: 1 },
    { t: 'box', at: [-13.15,0,-0.1], size: [3.1,0.4,20.4], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-5.6,0,10.2], size: [12,0.4,2.4], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-13.25,4,-0.1], size: [3.3,0.45,20.4], color: 'f8f6ee', deg: 0 },
    { t: 'box', at: [-5.6,4,10.25], size: [12,0.45,2.5], color: 'f8f6ee', deg: 0 },
    { t: 'box', at: [-14.7,5.35,-0.1], size: [0.16,0.14,20.4], color: 'f8f6ee', deg: 0 },
    { t: 'box', at: [-7.2,5.35,11.35], size: [15,0.14,0.16], color: 'f8f6ee', deg: 0 },
    { t: 'box', at: [-14.7,4.45,-10.1], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-9.49], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-8.879999999999999], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-8.27], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-7.66], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-7.05], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-6.4399999999999995], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-5.83], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-5.22], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-4.609999999999999], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-4], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-3.3899999999999997], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-2.7799999999999994], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-2.17], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-1.5600000000000005], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-0.9499999999999993], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,-0.33999999999999986], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,0.2699999999999996], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,0.8800000000000008], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,1.4900000000000002], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,2.0999999999999996], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,2.710000000000001], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,3.3200000000000003], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,3.9299999999999997], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,4.540000000000001], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,5.15], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,5.76], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,6.369999999999999], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,6.979999999999999], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,7.590000000000002], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,8.200000000000001], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,8.81], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,9.42], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.7,4.45,10.03], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-14.1,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-13.5,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-12.9,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-12.3,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-11.7,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-11.1,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-10.5,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-9.899999999999999,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-9.3,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-8.7,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-8.1,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-7.5,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-6.9,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-6.3,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-5.699999999999999,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-5.1,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-4.5,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-3.9000000000000004,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-3.3000000000000007,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-2.6999999999999993,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-2.0999999999999996,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-1.5,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-0.9000000000000004,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-0.3000000000000007,4.45,11.35], size: [0.14,0.9,0.14], color: 'f8f6ee', deg: 0, near: 2 },
    { t: 'box', at: [-12.1,0.4,1], size: [0.14,3,1.9], color: '5e8a7c', deg: 0 },
    { t: 'box', at: [-12.12,3.4,1], size: [0.12,0.45,1.9], color: '34383a', deg: 0 },
    { t: 'chimneys', at: [[-2,-4,12.4,0.9,0.9]], color: 'ded8c8' }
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
