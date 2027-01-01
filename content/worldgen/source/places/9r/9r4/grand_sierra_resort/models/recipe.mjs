// Grand Sierra Resort: The Grand Sierra Resort in Reno: a tall white hotel tower of three wings, striped from foot to top with bronze glass between white piers, with blank white end walls, over a broad low casino.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grand_sierra_resort',
  title: 'Grand Sierra Resort',
  anchor: [-119.77884002,39.52360268],
  heading: -3.814,
  description: 'The Grand Sierra Resort in Reno: a tall white hotel tower of three wings, striped from foot to top with bronze glass between white piers, with blank white end walls, over a broad low casino.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[156.45,11.97],[155.58,-6.09],[138.21,-5.18],[136.09,-42.71],[130.3,-42.41],[129.67,-57.22],[115.55,-56.54],[116.04,-50.04],[82.92,-48.33],[82.67,-51.57],[76.65,-51.28],[73.04,-121.7],[42.69,-120.26],[42.81,-118.4],[1.58,-116.3],[0.4,-140.16],[-46.16,-137.73],[-45.93,-130.78],[-91.8,-128.3],[-92.17,-136.63],[-138.49,-134.19],[-138,-124.22],[-155.84,-123.34],[-146.53,58.94],[-156.71,59.42],[-153.6,116.64],[-99.4,113.79],[-98.2,137.41],[-100.76,137.7],[-100.44,139.8],[-75.65,138.45],[-75.72,136.14],[-78.04,136.22],[-79.94,102.39],[-19.03,99.29],[-19.29,96.28],[21.71,94.16],[21.81,96.24],[38.49,95.28],[38.41,92.97],[55.55,92.03],[57.5,128.63],[75.33,127.74],[75.99,138.64],[113.05,136.72],[112.44,125.14],[130.5,124.27],[128.61,86.75],[110.33,87.6],[109.45,69.54],[144.88,67.75],[142.09,12.63]]
    }
  ],
  parts: [
    {
      ring: [[21.81,96.24],[24.82,95.98],[23.51,70.74],[20.73,70.79],[20.8,73.1],[-80.42,78.35],[-82.15,45.46],[-79.61,45.4],[-79.7,43.31],[-104.94,44.63],[-104.88,47.18],[-102.57,47.1],[-100.88,80.68],[-150.14,82.01],[-148.75,109.58],[-146.89,109.47],[-146.93,106.69],[-99.92,104.29],[-98.2,137.41],[-100.76,137.7],[-100.44,139.8],[-75.65,138.45],[-75.72,136.14],[-78.04,136.22],[-79.94,102.39],[-19.03,99.29],[-19.29,96.28],[21.71,94.16]]
    }
  ]
};

const design = {
  front: 5,
  ground: false,
  tone: { wall: '9b5c46', trim: 'ece9e2', base: 'b7b0a4', roof: '8d8a84', glass: '5a382c', door: '2e2620', wall2: 'd8d2c4' },
  mat: { wall: 'metal_painted', trim: 'concrete_plain', base: 'concrete_plain', wall2: 'stucco', roof: 'membrane' },
  masses: [
    { of: 'plan', h: 9, floors: 1, slot: 'wall2', face: 'blank', cornice: 'none', roof: { type: 'flat' } },
    {
      of: 'part:0',
      grow: -0.3,
      y: 9,
      h: 70,
      floors: 22,
      face: { bay: 4.4, w: 2.7, h: 0.93, lights: [2,1], frame: '8a5140', surround: 'none', sill: false, glass: '80493a' },
      base: false,
      color: 'e6e1d9',
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { ring: [[-92,100],[-40,100],[-40,82],[-92,82]] },
      y: 79,
      h: 7,
      floors: 1,
      face: 'blank',
      color: 'ece9e2',
      base: false,
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 1, w: 25, y: 0, h: 74, d: 1.1, color: 'ece9e2' },
    { t: 'relief', mass: 1, edge: 13, w: 27, y: 0, h: 74, d: 1.1, color: 'ece9e2' },
    { t: 'relief', mass: 1, edge: 20, w: 24, y: 0, h: 74, d: 1.1, color: 'ece9e2' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2a30',
      at: [[25.15,66,83.4,0.3,9,3.4,0],[25.25,68.5,86,0.3,4,1.4,0],[-150.35,66,95.8,0.3,9,3.4,0],[-88.2,66,140.05,3.4,9,0.3,0]]
    }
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
