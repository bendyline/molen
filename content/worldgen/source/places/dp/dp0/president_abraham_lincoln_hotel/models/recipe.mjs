// President Abraham Lincoln Hotel: The President Abraham Lincoln Hotel in Springfield, built in 1985: a red-brown brick slab of about twelve storeys with rounded bays and a regular grid of small light-framed windows, a raised middle, a low base and a white vaulted entrance canopy at the west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'president_abraham_lincoln_hotel',
  title: 'President Abraham Lincoln Hotel',
  anchor: [-89.64566991,39.80086035],
  heading: 0.69,
  description: 'The President Abraham Lincoln Hotel in Springfield, built in 1985: a red-brown brick slab of about twelve storeys with rounded bays and a regular grid of small light-framed windows, a raised middle, a low base and a white vaulted entrance canopy at the west end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-41.51,-2.27],[-36.92,-2.33],[-36.79,8.23],[-37.91,10.77],[-38.11,13.52],[-36.7,16.03],[-36.87,21.31],[-28.83,21.44],[-27.45,22.8],[-25.14,23.23],[-23.31,22.98],[-21.72,21.58],[-13.47,21.94],[-11.61,23.07],[-9.55,23.5],[-7.71,23.25],[-5.89,22.08],[2.59,21.98],[3.76,23.12],[6.05,23.54],[8.12,23.06],[9.71,22.35],[17.51,22.03],[19.36,23.15],[21.89,23.58],[23.95,23.09],[25.31,22.17],[32.88,22.31],[33.04,16.56],[33.95,15.4],[34.37,12.65],[33.88,10.13],[32.95,8.99],[33.11,3.03],[31.73,3.28],[31.84,-6.82],[41.48,-6.71],[41.74,-23.91],[-41.32,-24.29]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 37,
  tone: { wall: '92503f', trim: 'cfc6b4', roof: '66605a', base: 'a89a86', glass: '33424c', door: '2c2a28' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: {
        style: 'modern',
        bay: 4.2,
        w: 2.4,
        h: 0.55,
        lights: [2,1],
        surround: 'flat',
        trim: 'cfc6b4',
        frame: '77736a',
        rows: { "0": { style: 'shop', bay: 4.2, w: 2.8, h: 0.7, frame: '2c2a28' } }
      },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      corniceColor: 'cfc6b4',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[-36.8,3],[-36.8,8.2],[-37.9,10.8],[-38.1,13.5],[-36.7,16],[-36.9,21.3],[-28.8,21.4],[-27.4,22.8],[-25.1,23.2],[-23.3,23],[-21.7,21.6],[-13.5,21.9],[-11.6,23.1],[-9.6,23.5],[-7.7,23.3],[-5.9,22.1],[2.6,22],[3.8,23.1],[6,23.5],[8.1,23.1],[9.7,22.4],[17.5,22],[19.4,23.1],[21.9,23.6],[23.9,23.1],[25.3,22.2],[32.9,22.3],[33,16.6],[34,15.4],[34.4,12.7],[33.9,10.1],[33,9],[33.1,3]]
      },
      grow: -0.12,
      y: 7.6,
      h: 30,
      floors: 10,
      face: { style: 'modern', bay: 3.4, w: 1.4, h: 0.55, lights: [2,1], surround: 'flat', trim: 'cfc6b4', frame: '77736a' },
      base: false,
      courses: [1,9],
      cornice: 'simple',
      corniceColor: 'cfc6b4',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-2,12.6,30,18.4,0] },
      y: 37.6,
      h: 6.4,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 1.4, h: 0.55, lights: [2,1], surround: 'flat', trim: 'cfc6b4', frame: '77736a' },
      base: false,
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cfc6b4',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-2,13,8,15,0] },
      y: 44,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-46.5,12,17,8,0] },
      y: 4.2,
      h: 0.35,
      slot: 'trim',
      color: 'e8e6e0',
      face: 'blank',
      base: false,
      roof: { type: 'barrel', rise: 2, dir: 0, color: 'e4e6e8' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-54,0,8.6,0.8,4.3,0.8],[-54,0,15.4,0.8,4.3,0.8],[-46.5,0,8.6,0.8,4.3,0.8],[-46.5,0,15.4,0.8,4.3,0.8],[-39,0,8.6,0.8,4.3,0.8],[-39,0,15.4,0.8,4.3,0.8]],
      color: 'a86a54'
    }
  ],
  bury: 2.11
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
