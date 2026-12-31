// Point Lepreau Nuclear Generating Station: Point Lepreau, a single CANDU unit on the Bay of Fundy: a pale concrete cylinder reactor building with a shallow dome beside a tall turbine hall and lower service wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'point_lepreau_nuclear_generating_station',
  title: 'Point Lepreau Nuclear Generating Station',
  anchor: [-66.4547888,45.0688873],
  heading: -0.274239,
  description: 'Point Lepreau, a single CANDU unit on the Bay of Fundy: a pale concrete cylinder reactor building with a shallow dome beside a tall turbine hall and lower service wings.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[0.24,70.91],[6.58,70.88],[6.78,65.35],[33.34,65.54],[33.54,51.47],[35.44,46.55],[41.25,43.82],[45.98,39.64],[49.31,34.33],[51.51,27.35],[51.25,20.19],[48.84,13.21],[48.68,-11.5],[88.22,-11.9],[88.01,-22.79],[69.65,-22.66],[69.58,-28.33],[57.36,-28.19],[57.4,-37.39],[78.83,-37.51],[78.78,-53.26],[59.08,-53.2],[59.11,-59.34],[48.41,-59.18],[48.24,-66.8],[28.54,-66.73],[28.53,-62.13],[-37.43,-62.2],[-37.46,-54.52],[-72.3,-54.58],[-72.64,77.39],[-11.49,77.5]]
    }
  ],
  parts: [
    {
      ring: [[45.98,39.64],[49.31,34.33],[51.51,27.35],[51.25,20.19],[48.84,13.21],[43.8,6.96],[37.13,2.71],[29.26,1.19],[21.26,2.35],[14.2,6.08],[8.85,11.97],[5.95,19.58],[5.57,27.57],[7.95,35.22],[12.99,41.47],[19.66,45.73],[27.59,47.44],[35.44,46.55],[41.25,43.82]]
    }
  ]
};

const design = {
  front: 29,
  ground: false,
  tone: { wall: 'c8c6be', trim: 'dcdad2', roof: '7d7c77', base: '8e8b83', glass: '3e5868', wall2: '6f8798' },
  mat: { wall: 'concrete_panel', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: 3,
      face: { style: 'ribbon', h: 0.3, sillAt: 0.45 },
      base: { h: 1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-40,4,48,104,0] },
      h: 30,
      floors: 1,
      color: 'd2d2cc',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 },
      y: 0.02
    },
    {
      of: { rect: [-6,-38,56,34,0] },
      h: 20,
      floors: 4,
      face: { style: 'modern', bay: 4.4, w: 2, h: 0.4 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.03
    },
    {
      of: 'part:0',
      h: 39,
      floors: 1,
      color: 'cbc7ba',
      face: 'blank',
      cornice: 'band',
      corniceScale: 2,
      roof: { type: 'saucer', rise: 9, over: 0.2 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [22.5], h: 3.2, out: 0.12, color: '5f7c92' },
    { t: 'bands', mass: 3, ys: [13,26], h: 0.5, out: 0.15, color: 'b6b2a6' },
    { t: 'bands', mass: 3, ys: [35.5], h: 1.4, out: 0.6, color: 'd6d3c8' },
    { t: 'box', at: [28.6,46,23.9], size: [6,2.4,6], color: 'b9b6ab', deg: 0 },
    { t: 'turned', at: [62,-44], n: 10, color: 'd5d3cc', layers: [[0,1.8],[46,1.2],[46,0.05]] }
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
