// Odesa Numismatics Museum: A stuccoed town house round a narrow court in the old center of Odesa, with a museum of ancient and Ukrainian coins on the street side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'odesa_numismatics_museum',
  title: 'Odesa Numismatics Museum',
  anchor: [30.7374515,46.4823477],
  heading: -0.07979,
  description: 'A stuccoed town house round a narrow court in the old center of Odesa, with a museum of ancient and Ukrainian coins on the street side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.5,22.81],[-5.56,-11.42],[2.49,-11.44],[2.56,25.68],[15.15,25.7],[15.16,-25.66],[-15.36,-25.7],[-15.4,22.78]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: 'e3d1a4', trim: 'f2ece0', roof: '7e8a8c', base: 'b5a78c', glass: '36424a', door: '5b3c2a' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'metal_standing_seam', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [5.1,5.5],
      face: { style: 'classical', bay: 3.4, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat' },
      faces: {
        "4": 'blank',
        "5": {
          style: 'classical',
          bay: 3.3,
          n: 9,
          w: 1.3,
          h: 0.56,
          lights: [2,3],
          surround: 'pediment',
          rows: { "0": { surround: 'flat', head: 'round', h: 0.6 } }
        },
        "6": 'blank'
      },
      base: { h: 0.9 },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: 0.7,
      roof: { type: 'hip', pitch: 20, over: 0.2 }
    }
  ],
  parts: [
    { t: 'relief', edge: 5, x: 15.25, w: 10.2, y: 5.4, h: 5, d: 0.2, slot: 'wall', color: 'e3d1a4' },
    {
      t: 'window',
      edge: 5,
      x: 11.95,
      y: 6.2,
      w: 1.4,
      h: 3.3,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      d: 0.2,
      trim: 'f2ece0'
    },
    {
      t: 'window',
      edge: 5,
      x: 15.25,
      y: 6.2,
      w: 1.4,
      h: 3.3,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      d: 0.2,
      trim: 'f2ece0'
    },
    {
      t: 'window',
      edge: 5,
      x: 18.55,
      y: 6.2,
      w: 1.4,
      h: 3.3,
      head: 'round',
      lights: [2,4],
      surround: 'none',
      d: 0.2,
      trim: 'f2ece0'
    },
    { t: 'relief', edge: 5, x: 10.3, w: 0.55, y: 5.4, h: 4.9, d: 0.36, color: 'f2ece0' },
    { t: 'relief', edge: 5, x: 13.6, w: 0.55, y: 5.4, h: 4.9, d: 0.36, color: 'f2ece0' },
    { t: 'relief', edge: 5, x: 16.9, w: 0.55, y: 5.4, h: 4.9, d: 0.36, color: 'f2ece0' },
    { t: 'relief', edge: 5, x: 20.2, w: 0.55, y: 5.4, h: 4.9, d: 0.36, color: 'f2ece0' },
    { t: 'front', edge: 5, shape: 'raised', w: 10.6, h: 1.5, thick: 0.5 },
    { t: 'balcony', edge: 5, x: 15.25, w: 5.4, depth: 1.1, y: 5.5, color: 'f2ece0' },
    { t: 'door', edge: 5, x: 15.25, w: 2.6, h: 3.9, head: 'round', surround: 'flat', lights: [2,2] },
    { t: 'door', edge: 5, x: 5.1, y: 0.5, w: 1.3, h: 3, steps: 3, surround: 'flat', lights: [2,2], hood: true },
    { t: 'relief', edge: 5, x: 7.4, w: 0.9, y: 2, h: 1.2, d: 0.06, color: '8a6b3c' },
    { t: 'chimneys', at: [[-10,-18,14.6,1,0.8],[9,-18,14.6,1,0.8],[-10.4,4,14,0.8,1],[9,8,14,0.8,1]], pots: 0 }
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
