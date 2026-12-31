// Guildhall Art Gallery: Guildhall Art Gallery on Guildhall Yard: a pale stone front with an arcade of pointed arches, five tall bays of traceried windows, a heavy cornice and a steep dark roof with rows of round dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'guildhall_art_gallery',
  title: 'Guildhall Art Gallery',
  anchor: [-0.09140913,51.51555608],
  heading: 3.366,
  description: 'Guildhall Art Gallery on Guildhall Yard: a pale stone front with an arcade of pointed arches, five tall bays of traceried windows, a heavy cornice and a steep dark roof with rows of round dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.77,12.29],[-18.51,12.04],[-18.12,15.36],[-1.37,15.31],[-1.18,12.32],[5.7,12.1],[5.7,15.26],[19.44,14.82],[24.03,10.46],[23.92,-7.22],[21.86,-7.47],[21.61,-11.73],[19.23,-14.19],[-7.16,-13.39],[-7.48,-15.79],[-24.37,-14.98]]
    }
  ],
  parts: []
};

const design = {
  front: 15,
  tone: { wall: 'dcd6c8', trim: 'e8e2d4', roof: '575b62', base: 'c4bdae', glass: '2e3a44', door: '3a3630' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 17.4,
      floors: [4.6,9,3.8],
      face: { style: 'gothic', bay: 4, w: 1.5, h: 0.6 },
      faces: {
        "15": {
          style: 'gothic',
          bay: 4.8,
          w: 2.9,
          h: 0.84,
          sillAt: 0.08,
          head: 'flat',
          surround: 'none',
          lights: [4,4],
          n: 5,
          rows: {
            "0": { style: 'arched', head: 'pointed', w: 2.8, h: 0.82, sillAt: 0, n: 5, lights: [1,1] },
            "1": 'blank',
            "2": { head: 'round', w: 1.1, h: 0.55, n: 9, lights: [1,1] }
          }
        }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'mansard', lower: 3.4, lowerRise: 6, deck: true }
    }
  ],
  parts: [
    { t: 'relief', edge: 15, x: 1.67, w: 0.6, y: 4.6, h: 9.6, d: 0.45, color: 'e8e2d4' },
    { t: 'relief', edge: 15, x: 6.47, w: 0.6, y: 4.6, h: 9.6, d: 0.45, color: 'e8e2d4' },
    { t: 'relief', edge: 15, x: 11.27, w: 0.6, y: 4.6, h: 9.6, d: 0.45, color: 'e8e2d4' },
    { t: 'relief', edge: 15, x: 16.07, w: 0.6, y: 4.6, h: 9.6, d: 0.45, color: 'e8e2d4' },
    { t: 'relief', edge: 15, x: 20.87, w: 0.6, y: 4.6, h: 9.6, d: 0.45, color: 'e8e2d4' },
    { t: 'relief', edge: 15, x: 25.67, w: 0.6, y: 4.6, h: 9.6, d: 0.45, color: 'e8e2d4' },
    { t: 'relief', edge: 15, x: 4.07, w: 3.1, y: 5.2, h: 8.4, d: 0.12, color: '34414c' },
    { t: 'relief', edge: 15, x: 3.3200000000000003, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 4.07, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 4.82, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 4.07, w: 3.1, y: 8.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 4.07, w: 3.1, y: 11.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 8.870000000000001, w: 3.1, y: 5.2, h: 8.4, d: 0.12, color: '34414c' },
    { t: 'relief', edge: 15, x: 8.120000000000001, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 8.870000000000001, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 9.620000000000001, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 8.870000000000001, w: 3.1, y: 8.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 8.870000000000001, w: 3.1, y: 11.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 13.67, w: 3.1, y: 5.2, h: 8.4, d: 0.12, color: '34414c' },
    { t: 'relief', edge: 15, x: 12.92, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 13.67, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 14.42, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 13.67, w: 3.1, y: 8.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 13.67, w: 3.1, y: 11.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 18.47, w: 3.1, y: 5.2, h: 8.4, d: 0.12, color: '34414c' },
    { t: 'relief', edge: 15, x: 17.72, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 18.47, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 19.22, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 18.47, w: 3.1, y: 8.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 18.47, w: 3.1, y: 11.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 23.27, w: 3.1, y: 5.2, h: 8.4, d: 0.12, color: '34414c' },
    { t: 'relief', edge: 15, x: 22.52, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 23.27, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 24.02, w: 0.16, y: 5.2, h: 6.2, d: 0.2, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 23.27, w: 3.1, y: 8.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'relief', edge: 15, x: 23.27, w: 3.1, y: 11.4, h: 0.28, d: 0.24, color: 'f0ebde' },
    { t: 'dormers', edge: 15, n: 7, w: 1.3, h: 1.6, in: 0.2, roof: 'round' },
    { t: 'box', at: [-21.6,22.4,-9], size: [0.9,1.2,1.3], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-21.53,22.4,-4.6], size: [0.9,1.2,1.3], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-21.46,22.4,-0.1999999999999993], size: [0.9,1.2,1.3], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-21.39,22.4,4.200000000000001], size: [0.9,1.2,1.3], color: 'dcd6c8', deg: 0 },
    { t: 'box', at: [-21.32,22.4,8.600000000000001], size: [0.9,1.2,1.3], color: 'dcd6c8', deg: 0 }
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
