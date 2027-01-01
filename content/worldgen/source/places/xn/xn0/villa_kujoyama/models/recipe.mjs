// Villa Kujoyama: Villa Kujoyama, an artists' residence of raw concrete on the hill above Kyoto: stepped floors with long grids of tall windows between concrete posts, flat roofs, terraces and an outside stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villa_kujoyama',
  title: 'Villa Kujoyama',
  anchor: [135.79298168,35.00498236],
  heading: -51.34,
  description: 'Villa Kujoyama, an artists\' residence of raw concrete on the hill above Kyoto: stepped floors with long grids of tall windows between concrete posts, flat roofs, terraces and an outside stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.27,5.92],[-5.03,12.8],[0.13,13.37],[1.2,5.31],[9.6,6.42],[8.64,13.45],[13.26,14.13],[14.26,6.76],[10.82,6.38],[11.46,2.1],[23.85,3.47],[24.73,-2.87],[25.6,-2.94],[26.21,-8.44],[25.37,-8.71],[25.79,-12.49],[15.67,-13.79],[15.13,-10.54],[4.33,-11.91],[3.87,-7.79],[-20.16,-10.81],[-20.5,-9.28],[-11.22,-8.25],[-12.13,-1.56],[-16.26,-2.03],[-15.88,-3.89],[-22.91,-4.85],[-23.17,-0.87],[-25.73,-1.34],[-26.49,3.97],[-19.28,4.78],[-20.2,11.46],[-13.66,12.18],[-12.86,4.96]]
    }
  ],
  parts: []
};

const design = {
  front: 12,
  tone: { wall: 'aaa79f', trim: 'bcb9b1', roof: '85837c', base: '8b8880', glass: '42545e', door: '2f3234' },
  mat: { wall: 'concrete_plain', roof: 'gravel', trim: 'concrete_plain', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: {
        bay: 2.3,
        w: 1.95,
        h: 0.8,
        sillAt: 0.08,
        lights: [1,3],
        surround: 'none',
        sill: false,
        glass: '42545e',
        frame: '5d6264'
      },
      pilasters: { bay: 4.6, w: 0.45, d: 0.3, color: 'bcb9b1', caps: false },
      courses: [1],
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-1.5,-1.2,21,9,0] },
      y: 6.4,
      h: 3.2,
      floors: 1,
      face: {
        bay: 2.3,
        w: 1.95,
        h: 0.8,
        sillAt: 0.08,
        lights: [1,3],
        surround: 'none',
        sill: false,
        glass: '42545e',
        frame: '5d6264'
      },
      pilasters: { bay: 4.6, w: 0.45, d: 0.3, color: 'bcb9b1', caps: false },
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [17.5,-5,12.5,11,0] },
      y: 6.4,
      h: 3,
      floors: 1,
      face: {
        bay: 2.3,
        w: 1.95,
        h: 0.8,
        sillAt: 0.08,
        lights: [1,3],
        surround: 'none',
        sill: false,
        glass: '42545e',
        frame: '5d6264'
      },
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { near: 1, t: 'bands', mass: 1, ys: [3.2], h: 0.3, d: 0.9, color: 'bcb9b1' },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[27.6,-1,-7],[27.6,7.4,-7],[27.6,1.1,4],[27.6,-1,4]],
        [[27.950000000000003,-1,4],[27.950000000000003,1.1,4],[27.950000000000003,7.4,-7],[27.950000000000003,-1,-7]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[26.9,-0.4,3.6,1.4,0.42,0.7],[26.9,0,2.95,1.4,0.42,0.7],[26.9,0.4,2.3,1.4,0.42,0.7],[26.9,0.8,1.65,1.4,0.42,0.7],[26.9,1.2,1,1.4,0.42,0.7],[26.9,1.6,0.35,1.4,0.42,0.7],[26.9,2,-0.3,1.4,0.42,0.7],[26.9,2.4,-0.95,1.4,0.42,0.7],[26.9,2.8,-1.6,1.4,0.42,0.7],[26.9,3.2,-2.25,1.4,0.42,0.7],[26.9,3.6,-2.9,1.4,0.42,0.7],[26.9,4,-3.55,1.4,0.42,0.7],[26.9,4.4,-4.2,1.4,0.42,0.7],[26.9,4.8,-4.85,1.4,0.42,0.7],[26.9,5.2,-5.5,1.4,0.42,0.7],[26.9,5.6,-6.15,1.4,0.42,0.7]]
    },
    { near: 1, t: 'boxes', slot: 'glass', color: '1d2224', at: [[26.3,0,-3.5,0.08,2.4,2.6]] }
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
