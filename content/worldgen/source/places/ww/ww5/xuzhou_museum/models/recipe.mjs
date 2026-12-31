// Xuzhou Museum: The Xuzhou Museum beside the Tushan Han tomb: broad pale stone wings with thin high windows, two stone pylons and a dark glazed entrance under a flat green canopy, crowned by a tall roof of green glazed tiles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'xuzhou_museum',
  title: 'Xuzhou Museum',
  anchor: [117.1807887,34.252215],
  heading: -0.360722,
  description: 'The Xuzhou Museum beside the Tushan Han tomb: broad pale stone wings with thin high windows, two stone pylons and a dark glazed entrance under a flat green canopy, crowned by a tall roof of green glazed tiles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.42,47.4],[11.67,43.88],[29.28,43.03],[29.38,31.39],[33.36,31.47],[33.29,19.37],[45.24,19.6],[45.94,-10.73],[38.02,-11.44],[38.03,-16.99],[31.08,-17.26],[25.61,-17.05],[25.74,-9.71],[12.23,-9.88],[12.04,-16.67],[3.52,-16.89],[3.36,-11.02],[-8.05,-11.2],[-9.9,-40.58],[-32.75,-41.72],[-32.98,-25.54],[-32.82,-25.6],[-33.13,44.68]]
    }
  ],
  parts: []
};

const design = {
  front: 22,
  tone: { wall: 'd3cec2', trim: 'e4e0d5', roof: '8f9088', base: 'a7a399', glass: '26333a', door: '2a3338' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14.5,
      floors: [6.5,4.5,3.5],
      face: {
        style: 'slits',
        bay: 4.2,
        w: 2.6,
        h: 0.2,
        sillAt: 0.62,
        surround: 'none',
        rows: { "0": 'blank', "1": { style: 'slits', bay: 4.2, w: 1.1, h: 0.62, sillAt: 0.2 } }
      },
      base: { h: 1, out: 0.25 },
      courses: [2],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-2,42.1,18,12,0] },
      h: 17,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-12.6,45.6,3.4,4.4,0] },
      h: 18.4,
      floors: 1,
      color: 'e4e0d5',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [8.6,45.6,3.4,4.4,0] },
      h: 18.4,
      floors: 1,
      color: 'e4e0d5',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-2,40.6,16.5,11,0] },
      y: 17,
      h: 1.2,
      face: 'blank',
      color: '3f5c4c',
      roof: { type: 'irimoya', rise: 6.5, over: 1, color: '3f6450' },
      slot: 'trim'
    }
  ],
  parts: [
    { t: 'box', at: [-2,1,48.15], size: [15,8,0.3], color: '2a363c', deg: 0, slot: 'glass' },
    { t: 'box', at: [-9.4,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [-7.550000000000001,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [-5.7,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [-3.8499999999999996,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [-2,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [-0.15000000000000036,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [1.700000000000001,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [3.5500000000000007,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [5.4,1,48.4], size: [0.22,8,0.2], color: 'b9b6ae', deg: 0 },
    { t: 'box', at: [-2,9,49.2], size: [21,1.1,5.4], color: '3f5c4c', deg: 0 },
    { t: 'box', at: [-2,10.1,49], size: [19,0.5,4.6], color: 'c2a25a', deg: 0 },
    { t: 'box', at: [-8,0,51.2], size: [0.55,9,0.55], color: 'e4e0d5', deg: 0 },
    { t: 'box', at: [-4.2,0,51.2], size: [0.55,9,0.55], color: 'e4e0d5', deg: 0 },
    { t: 'box', at: [0.20000000000000018,0,51.2], size: [0.55,9,0.55], color: 'e4e0d5', deg: 0 },
    { t: 'box', at: [4,0,51.2], size: [0.55,9,0.55], color: 'e4e0d5', deg: 0 },
    { t: 'box', at: [-2,0,50], size: [6,4.6,0.5], color: 'eeebe2', deg: 0 },
    { t: 'box', at: [-2,0,50.28], size: [4.4,3.8,0.15], color: '2a3338', deg: 0 },
    { t: 'steps', edge: 22, x: 33.3, w: 18, h: 1, out: 4, n: 6 },
    { t: 'box', at: [-16,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [-18.6,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [-21.2,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [-23.8,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [-26.4,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [-29,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [-31.6,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [12,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [14.600000000000001,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [17.2,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [19.8,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [22.4,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [25,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 },
    { t: 'box', at: [27.6,11.6,46.550000000000004], size: [1.4,1.5,0.2], color: '6f716c', deg: 0 }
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
