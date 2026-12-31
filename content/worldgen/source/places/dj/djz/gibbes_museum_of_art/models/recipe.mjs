// Gibbes Museum of Art: Beaux-Arts art museum of pale stone: a banded ground floor, four giant columns under a pediment on the street front and a low red-crested dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gibbes_museum_of_art',
  title: 'Gibbes Museum of Art',
  anchor: [-79.93172239,32.77849589],
  heading: -6.116,
  description: 'Beaux-Arts art museum of pale stone: a banded ground floor, four giant columns under a pediment on the street front and a low red-crested dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'd5ccb4', trim: 'e4ddc8', roof: '8c8880', base: 'a89e8a', glass: '262e34', door: '2e2822' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[-22,17.1],[6,17.1],[6,12.6],[22.4,12.6],[22.4,4.5],[25.6,4.5],[25.6,-7.8],[22.4,-7.8],[22.4,-16],[-22.8,-16],[-22.8,-6.6],[-26.5,-6.6],[-26.5,2.7],[-22,2.7]]
      },
      h: 14,
      floors: [4.6,5.2,4.2],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        rows: { "0": { h: 0.55, surround: 'none' }, "2": { h: 0.55 } }
      },
      base: { h: 1.1, out: 0.18 },
      courses: [1],
      cornice: 'classical',
      dentils: 0.7,
      roof: { type: 'flat', parapet: 1.2 }
    }
  ],
  parts: [
    { t: 'bands', ys: [1.9,2.7,3.5], h: 0.14, out: 0.07, color: 'bdb29a' },
    { t: 'column', at: [26.5,-8.2], y: 4.6, h: 8.6, r: 0.5, order: 'corinthian' },
    { t: 'column', at: [26.5,-3.9], y: 4.6, h: 8.6, r: 0.5, order: 'corinthian' },
    { t: 'column', at: [26.5,0.3999999999999999], y: 4.6, h: 8.6, r: 0.5, order: 'corinthian' },
    { t: 'column', at: [26.5,4.699999999999999], y: 4.6, h: 8.6, r: 0.5, order: 'corinthian' },
    { t: 'box', at: [26.3,13.2,-1.75], size: [1.9,1.5,14.6], color: 'e4ddc8', slot: 'trim', deg: 0 },
    { t: 'box', at: [26.3,3.9,-1.75], size: [1.9,0.7,14.6], color: 'e4ddc8', slot: 'trim', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e4ddc8',
      faces: [
        [[27.3,14.75,-9.1],[27.3,14.75,5.6],[27.3,17.4,-1.75]],
        [[27.3,14.75,-9.1],[27.3,17.4,-1.75],[25,17.4,-1.75],[25,14.75,-9.1]],
        [[27.3,17.4,-1.75],[27.3,14.75,5.6],[25,14.75,5.6],[25,17.4,-1.75]]
      ]
    },
    { t: 'door', edge: 5, w: 2.6, h: 3.6, surround: 'flat' },
    { t: 'steps', edge: 5, n: 5, w: 6, h: 0.8, out: 1.8 },
    { t: 'turned', at: [15,-2], slot: 'roof', color: '8c8880', n: 24, layers: [[13.9,7],[15.6,6.8],[15.7,6]] },
    { t: 'turned', at: [15,-2], slot: 'roof', color: '8a3c34', n: 24, layers: [[15.6,6],[17.2,5],[18.4,3.4],[19,1.8]] },
    { t: 'turned', at: [15,-2], slot: 'trim', color: '8a3c34', n: 12, layers: [[18.9,1.9],[20,1.9],[20.1,1.2]] },
    {
      t: 'rods',
      color: '8a3c34',
      lines: [
        [[21,15.6,-2],[16.8,19.1,-2],0.14],
        [[20.54327719506772,15.6,0.2961005941905386],[16.662983158520316,19.1,-1.3111698217428382],0.14],
        [[19.242640687119284,15.6,2.2426406871192848],[16.272792206135787,19.1,-0.7272077938642145],0.14],
        [[17.296100594190538,15.6,3.54327719506772],[15.688830178257161,19.1,-0.3370168414796839],0.14],
        [[15,15.6,4],[15,19.1,-0.19999999999999996],0.14],
        [[12.703899405809462,15.6,3.54327719506772],[14.311169821742839,19.1,-0.3370168414796839],0.14],
        [[10.757359312880716,15.6,2.2426406871192857],[13.727207793864215,19.1,-0.7272077938642143],0.14],
        [[9.45672280493228,15.6,0.29610059419053947],[13.337016841479684,19.1,-1.3111698217428382],0.14],
        [[9,15.6,-1.9999999999999993],[13.2,19.1,-1.9999999999999998],0.14],
        [[9.45672280493228,15.6,-4.296100594190538],[13.337016841479684,19.1,-2.6888301782571613],0.14],
        [[10.757359312880714,15.6,-6.242640687119285],[13.727207793864213,19.1,-3.2727922061357857],0.14],
        [[12.703899405809459,15.6,-7.543277195067719],[14.311169821742837,19.1,-3.6629831585203156],0.14],
        [[14.999999999999998,15.6,-8],[15,19.1,-3.8],0.14],
        [[17.29610059419054,15.6,-7.54327719506772],[15.688830178257161,19.1,-3.6629831585203156],0.14],
        [[19.242640687119284,15.6,-6.242640687119286],[16.272792206135787,19.1,-3.2727922061357857],0.14],
        [[20.54327719506772,15.6,-4.296100594190542],[16.662983158520316,19.1,-2.6888301782571626],0.14]
      ]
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
