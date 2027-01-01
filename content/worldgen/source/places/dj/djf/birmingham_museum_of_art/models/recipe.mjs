// Birmingham Museum of Art: The Birmingham Museum of Art on Eighth Avenue North: low blocks of pale jointed stone around the dark green granite Oscar Wells Memorial front with its tall green window, colored banners on the white blocks beside it, a flat entrance canopy with the museum name and a tall plain grey gallery block behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'birmingham_museum_of_art',
  title: 'Birmingham Museum of Art',
  anchor: [-86.81006544,33.52228379],
  heading: -28.301,
  description: 'The Birmingham Museum of Art on Eighth Avenue North: low blocks of pale jointed stone around the dark green granite Oscar Wells Memorial front with its tall green window, colored banners on the white blocks beside it, a flat entrance canopy with the museum name and a tall plain grey gallery block behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-58.04,0.25],[-56.04,0.21],[-55.98,2.21],[-57.99,2.27],[-57.44,21.21],[-49.43,21.01],[-49.2,28.48],[-38.5,28.03],[-38.28,31.81],[-30.26,31.61],[-30.33,30.17],[-28.53,30],[-28.64,33.34],[-23.51,33.27],[-23.51,29.59],[-21.51,29.54],[-21.44,30.99],[-14.31,30.88],[-14.31,27.2],[-3.16,26.98],[-3.12,28.99],[9.81,28.6],[9.99,26.71],[20.36,26.36],[20.68,30.49],[28.48,30.17],[28.31,28.37],[36.67,28.07],[36.62,29.75],[44.77,29.32],[44.65,25.87],[55.24,25.63],[55.05,24.4],[58.29,24.16],[58.24,18.48],[56.45,18.65],[56.39,13.53],[58.73,13.37],[58.47,7.02],[57.03,7.08],[56.68,-3.83],[38.51,-3.16],[38.46,-8.84],[33.55,-8.66],[33.83,-2.86],[27.59,-2.83],[26.79,-2.4],[-28.27,-0.96],[-28.54,-10.43],[-26.32,-13.48],[-25.57,-16.47],[-26.03,-19.82],[-27.18,-21.86],[-28.91,-23.91],[-29.04,-34.16],[-58.8,-33.51]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd4d2ca', trim: 'bcbab2', roof: '96948e', base: '8c8a84', glass: '2f5a50', door: '263634' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.5,
      floors: 2,
      face: 'blank',
      faces: { "55": { style: 'slits', bay: 5, w: 0.8, h: 0.5 } },
      base: { h: 0.6, out: 0.08 },
      cornice: 'band',
      corniceColor: 'bcbab2',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-26.5,26.3,13,14.600000000000001,0] },
      h: 15,
      floors: 1,
      face: 'blank',
      color: '2c3a34',
      cornice: 'band',
      corniceColor: '222c28',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-40,23.5,14,13,0] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'bcbab2',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-13,23.7,14,15.399999999999999,0] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'bcbab2',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [9,14.5,30,17,0] },
      h: 16.5,
      floors: 1,
      face: 'blank',
      color: 'a4a29c',
      cornice: 'band',
      corniceColor: '8c8a84',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-26.5,33.66],
      deg: 0,
      y: 4.2,
      w: 7.4,
      h: 6.4,
      head: 'flat',
      surround: 'flat',
      lights: [5,4],
      frame: '98aaa0',
      trim: '1e2824'
    },
    { t: 'sign', at: [-26.5,33.7], deg: 0, y: 12.2, h: 0.8, text: 'OSCAR WELLS\nMEMORIAL', color: 'c8c4b4', w: 8 },
    { t: 'box', at: [-26,3.3,37], size: [9,1,7], color: '8e8e88' },
    { t: 'box', at: [-29.9,0,39.9], size: [0.5,3.3,0.5], color: '8e8e88' },
    { t: 'box', at: [-22.1,0,39.9], size: [0.5,3.3,0.5], color: '8e8e88' },
    { t: 'box', at: [-26,2,40.56], size: [4.6,1.3,0.12], color: 'e4e2da' },
    { t: 'sign', at: [-26,40.65], deg: 0, y: 2.18, h: 0.34, text: 'BIRMINGHAM\nMUSEUM OF ART', color: '26261f', w: 4.3 },
    { t: 'door', at: [-26,33.66], deg: 0, w: 4.4, h: 2.9, lights: [4,1] },
    { t: 'box', at: [-40,3.6,30.08], size: [5.6,1.75,0.12], color: '24304a', near: 1 },
    { t: 'box', at: [-40,5.35,30.08], size: [5.6,1.75,0.12], color: '6a5a48', near: 1 },
    { t: 'box', at: [-40,7.1,30.08], size: [5.6,1.75,0.12], color: '2c4a78', near: 1 },
    { t: 'box', at: [-40,8.85,30.08], size: [5.6,1.75,0.12], color: 'b0a28a', near: 1 },
    { t: 'box', at: [-13,3.2,31.48], size: [6.4,1.6,0.12], color: 'd8b840', near: 1 },
    { t: 'box', at: [-13,4.800000000000001,31.48], size: [6.4,1.6,0.12], color: '2a7aa0', near: 1 },
    { t: 'box', at: [-13,6.4,31.48], size: [6.4,1.6,0.12], color: 'b83428', near: 1 },
    { t: 'box', at: [-13,8,31.48], size: [6.4,1.6,0.12], color: 'e0d8c0', near: 1 },
    { t: 'box', at: [-13,9.600000000000001,31.48], size: [6.4,1.6,0.12], color: 'd86a28', near: 1 },
    { t: 'box', at: [-0.5,2.2,28.75], size: [9,4.6,0.14], color: '3a4440', near: 1 },
    { t: 'box', at: [15,2.2,26.5], size: [7.5,4.6,0.14], color: '3a4440', near: 1 },
    { t: 'box', at: [40,2.2,29.55], size: [6,4.6,0.14], color: '3a4440', near: 1 },
    { t: 'box', at: [52,2.2,25.77], size: [5,4.6,0.14], color: '3a4440', near: 1 },
    { t: 'box', at: [-44,0,38], size: [9,0.8,2.2], color: '8c8a84' },
    { t: 'box', at: [-10,0,37], size: [10,0.8,2.2], color: '8c8a84' }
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
