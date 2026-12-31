// Wellcome Library: The 1932 Wellcome building on Euston Road, home of the Wellcome Library and Collection: Portland stone with a rusticated base, a giant order of columns through three storeys, a central pediment, a heavy cornice and set-back attic floors under a slate roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wellcome_library',
  title: 'Wellcome Library',
  anchor: [-0.133857,51.5258948],
  heading: 0.493175,
  description: 'The 1932 Wellcome building on Euston Road, home of the Wellcome Library and Collection: Portland stone with a rusticated base, a giant order of columns through three storeys, a central pediment, a heavy cornice and set-back attic floors under a slate roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-29.45,16.55],[5.2,16.41],[5.25,17.91],[8.08,17.74],[8.12,16.5],[29.57,16.21],[29.12,-16.71],[-29.31,-16.69]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'c9c5b8', trim: 'd8d4c8', roof: '5c6066', base: 'b2ad9f', glass: '2b353d', door: '33302b' },
  mat: { wall: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 20,
      floors: [5.4,4.4,3.8,3.6,2.8],
      face: {
        style: 'georgian',
        bay: 3.9,
        w: 1.6,
        h: 0.66,
        lights: [3,4],
        surround: 'lintel',
        frame: '4c4e4c',
        edge: 1.2,
        rows: {
          "0": { style: 'georgian', w: 1.7, h: 0.6, surround: 'none', frame: '4c4e4c' },
          "4": { style: 'georgian', w: 1.2, h: 0.52, surround: 'none' }
        }
      },
      base: { h: 0.9, out: 0.16 },
      courses: [1,4],
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [0,-0.1,53.6,28,0] },
      y: 20,
      h: 3.2,
      face: { style: 'georgian', bay: 3.9, w: 1.3, h: 0.55 },
      base: false,
      cornice: 'simple',
      roof: { type: 'mansard', lower: 1.8, lowerRise: 2.6, deck: true }
    },
    {
      of: { rect: [0,-17.2,16,1.9,180] },
      y: 17.95,
      h: 2.3,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'd8d4c8', color: 'b9b5a8' }
    }
  ],
  parts: [
    { t: 'column', at: [-21.6,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [-17.67,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [-13.740000000000002,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [-9.81,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [-5.880000000000001,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [-1.9499999999999993,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [1.9800000000000004,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [5.91,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [9.84,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [13.770000000000003,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [17.700000000000003,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'column', at: [21.630000000000003,-17.45], y: 5.6, h: 11.2, r: 0.55, color: 'dedacd' },
    { t: 'box', at: [0,5.1,-17.3], size: [47,0.5,1.5], color: 'd8d4c8' },
    { t: 'box', at: [0,16.8,-17.3], size: [47,1.2,1.5], color: 'd8d4c8' },
    { t: 'bands', mass: 0, ys: [1.8,2.7,3.6,4.5], h: 0.12, out: 0.05, color: 'b7b2a4' },
    { t: 'door', edge: 6, u: 0.5, w: 3, h: 4, lights: [2,3] },
    { t: 'steps', edge: 6, w: 6, n: 3, h: 0.6, out: 0.4 }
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
