// Heraion of Argos: The Heraion of Argos: bare ancient foundations on a terraced hillside, with the rectangular platform of the classical temple of Hera, rows of fallen column drums beside it, stoa column stumps and massive terrace walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'heraion_of_argos',
  title: 'Heraion of Argos',
  anchor: [22.7746201,37.6920972],
  heading: 0,
  description: 'The Heraion of Argos: bare ancient foundations on a terraced hillside, with the rectangular platform of the classical temple of Hera, rows of fallen column drums beside it, stoa column stumps and massive terrace walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.6,
    z: -52,
    step: 6,
    nx: 22,
    h: [-2,-1.4,-0.7,0.1,1,1.9,2.7,3.6,4.5,5.4,6.4,7.4,8.5,9.4,10.3,11.1,11.8,12.6,13.1,13.6,14,14.3,-2.3,-1.7,-1,-0.1,0.8,1.7,2.6,3.4,4.3,5.2,6.2,7.1,8.1,9,9.9,10.7,11.5,12.2,12.7,13.2,13.5,13.8,-2.7,-2,-1.3,-0.4,0.6,1.5,2.4,3.2,4.1,5,5.9,6.8,7.7,8.6,9.4,10.2,11,11.7,12.2,12.6,13,13.2,-3,-2.3,-1.6,-0.6,0.3,1.3,2.2,3.1,3.9,4.8,5.6,6.5,7.4,8.2,9,9.8,10.5,11.2,11.7,12.1,12.4,12.6,-3.4,-2.7,-2,-1,-0.1,0.9,1.8,2.7,3.6,4.5,5.3,6.1,6.9,7.7,8.4,9.2,9.9,10.6,11,11.4,11.7,11.9,-3.8,-3.1,-2.4,-1.5,-0.6,0.3,1.3,2.3,3.2,4.1,4.9,5.6,6.4,7.1,7.8,8.5,9.1,9.8,10.2,10.6,10.9,11.1,-4.3,-3.5,-2.8,-2,-1.1,-0.2,0.9,1.9,2.8,3.7,4.5,5.2,5.8,6.5,7.2,7.8,8.4,9,9.4,9.9,10.2,10.3,-4.6,-3.9,-3.2,-2.4,-1.6,-0.7,0.4,1.4,2.3,3.2,3.9,4.6,5.2,5.9,6.5,7.1,7.7,8.3,8.7,9,9.3,9.4,-5,-4.3,-3.7,-2.9,-2.1,-1.1,-0.1,0.9,1.8,2.6,3.4,4,4.6,5.2,5.8,6.4,7,7.5,7.9,8.2,8.4,8.5,-5.4,-4.8,-4.1,-3.3,-2.5,-1.6,-0.6,0.4,1.2,2,2.7,3.3,3.9,4.5,5.1,5.7,6.2,6.8,7,7.3,7.5,7.5,-5.9,-5.2,-4.5,-3.7,-2.9,-2,-1.1,-0.2,0.5,1.2,1.9,2.5,3.1,3.7,4.3,4.9,5.4,5.9,6.1,6.3,6.3,6.3,-6.4,-5.7,-4.9,-4.1,-3.2,-2.4,-1.6,-0.8,-0.2,0.5,1.1,1.7,2.3,2.9,3.6,4.1,4.6,5.1,5.2,5.2,5.2,5.2,-6.9,-6.2,-5.5,-4.6,-3.7,-2.9,-2.2,-1.5,-0.9,-0.3,0.4,1,1.6,2.2,2.8,3.3,3.8,4.2,4.2,4.2,4.1,4,-7.5,-6.7,-6,-5.1,-4.2,-3.5,-2.8,-2.2,-1.6,-1,-0.4,0.2,0.9,1.5,2.1,2.6,2.9,3.3,3.2,3.1,3,2.9,-8.1,-7.4,-6.6,-5.7,-4.8,-4.1,-3.5,-2.9,-2.4,-1.8,-1.2,-0.5,0.1,0.7,1.3,1.7,2,2.2,2.1,2,1.9,1.7,-8.7,-8,-7.3,-6.4,-5.6,-4.9,-4.3,-3.7,-3.1,-2.6,-2,-1.3,-0.7,-0.2,0.3,0.6,0.8,1,0.9,0.8,0.6,0.4,-9.4,-8.7,-8,-7.2,-6.4,-5.7,-5.1,-4.5,-3.9,-3.4,-2.8,-2.1,-1.4,-1.1,-0.7,-0.4,-0.3,-0.2,-0.3,-0.4,-0.6,-0.8,-9.9,-9.2,-8.6,-7.8,-7.1,-6.4,-5.8,-5.2,-4.6,-4.1,-3.5,-2.9,-2.2,-1.9,-1.6,-1.4,-1.4,-1.3,-1.4,-1.5,-1.7,-2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b8ad97', trim: 'cbc0a8', base: '968c78' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [],
  parts: [
    { t: 'wall', path: [[16,-2],[56,-2],[56,18],[16,18],[16,-2]], h: 0.9, thick: 2.2, ragged: 0.25, step: 5 },
    { t: 'wall', path: [[22,3],[50,3],[50,13],[22,13],[22,3]], h: 0.7, thick: 1.3, ragged: 0.35, step: 5 },
    { t: 'turned', at: [17,-1.1999999999999993], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [20.166666666666668,17.2], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [26.5,-1.1999999999999993], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [29.666666666666664,17.2], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [36,-1.1999999999999993], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [39.16666666666667,17.2], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [45.5,-1.1999999999999993], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [48.66666666666667,17.2], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [55,-1.1999999999999993], layers: [[0,0.75],[1.2,0.705],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [26,-8], layers: [[0,0.8],[0.8,0.752],[0.8,0.05]], color: 'cbc0a8', near: 0 },
    { t: 'turned', at: [28.6,-8], layers: [[0,0.8],[1.05,0.752],[1.05,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [31.200000000000003,-8], layers: [[0,0.8],[1.3,0.752],[1.3,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [32.9,-8], layers: [[0,0.8],[1.55,0.752],[1.55,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [35.5,-8], layers: [[0,0.8],[0.8,0.752],[0.8,0.05]], color: 'cbc0a8', near: 0 },
    { t: 'turned', at: [38.1,-8], layers: [[0,0.8],[1.05,0.752],[1.05,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [39.8,-8], layers: [[0,0.8],[1.3,0.752],[1.3,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [42.39999999999999,-8], layers: [[0,0.8],[1.55,0.752],[1.55,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [26.6,-10.1], layers: [[0,0.8],[0.8,0.752],[0.8,0.05]], color: 'cbc0a8', near: 0 },
    { t: 'turned', at: [28.3,-10.1], layers: [[0,0.8],[1.05,0.752],[1.05,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [30.900000000000002,-10.1], layers: [[0,0.8],[1.3,0.752],[1.3,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [33.5,-10.1], layers: [[0,0.8],[1.55,0.752],[1.55,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [35.2,-10.1], layers: [[0,0.8],[0.8,0.752],[0.8,0.05]], color: 'cbc0a8', near: 0 },
    { t: 'turned', at: [37.8,-10.1], layers: [[0,0.8],[1.05,0.752],[1.05,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [40.4,-10.1], layers: [[0,0.8],[1.3,0.752],[1.3,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [42.099999999999994,-10.1], layers: [[0,0.8],[1.55,0.752],[1.55,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [26.3,-12.2], layers: [[0,0.8],[0.8,0.752],[0.8,0.05]], color: 'cbc0a8', near: 0 },
    { t: 'turned', at: [28.900000000000002,-12.2], layers: [[0,0.8],[1.05,0.752],[1.05,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [30.6,-12.2], layers: [[0,0.8],[1.3,0.752],[1.3,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [33.199999999999996,-12.2], layers: [[0,0.8],[1.55,0.752],[1.55,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [35.800000000000004,-12.2], layers: [[0,0.8],[0.8,0.752],[0.8,0.05]], color: 'cbc0a8', near: 0 },
    { t: 'turned', at: [37.5,-12.2], layers: [[0,0.8],[1.05,0.752],[1.05,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [40.099999999999994,-12.2], layers: [[0,0.8],[1.3,0.752],[1.3,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [42.699999999999996,-12.2], layers: [[0,0.8],[1.55,0.752],[1.55,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [-8,38], layers: [[0,0.55],[1.2,0.517],[1.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [-3.4000000000000004,38], layers: [[0,0.55],[3.4,0.517],[3.4,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [1.1999999999999993,38], layers: [[0,0.55],[0.8,0.517],[0.8,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [5.799999999999999,38], layers: [[0,0.55],[2,0.517],[2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [10.399999999999999,38], layers: [[0,0.55],[4.2,0.517],[4.2,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [15,38], layers: [[0,0.55],[1,0.517],[1,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [19.599999999999998,38], layers: [[0,0.55],[2.6,0.517],[2.6,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [24.199999999999996,38], layers: [[0,0.55],[0.7,0.517],[0.7,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [28.799999999999997,38], layers: [[0,0.55],[1.6,0.517],[1.6,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'wall', path: [[-12,42],[32,42]], h: 1.8, thick: 1.3, ragged: 0.4 },
    { t: 'wall', path: [[0,-27],[38,-27]], h: 1.4, thick: 1.2, ragged: 0.45, near: 1 },
    { t: 'wall', path: [[-34,-48],[-34,-24],[-16,-24]], h: 1.2, thick: 1.2, ragged: 0.45, near: 1 },
    { t: 'turned', at: [4,-23.5], layers: [[0,0.55],[0.6,0.517],[0.6,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [10,-23.5], layers: [[0,0.55],[1.1,0.517],[1.1,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [16,-23.5], layers: [[0,0.55],[1.6,0.517],[1.6,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [22,-23.5], layers: [[0,0.55],[0.6,0.517],[0.6,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [28,-23.5], layers: [[0,0.55],[1.1,0.517],[1.1,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'turned', at: [34,-23.5], layers: [[0,0.55],[1.6,0.517],[1.6,0.05]], color: 'cbc0a8', near: 1 },
    { t: 'wall', path: [[24,-44],[52,-42],[82,-40]], h: 3.6, thick: 2.6, ragged: 0.22, step: 2.8 },
    { t: 'wall', path: [[46,20],[66,20]], h: 1.8, thick: 1.6, ragged: 0.3, near: 1 },
    { t: 'box', at: [10,0,2], size: [1.6,0.6,1.1], color: '968c78', near: 1 },
    { t: 'box', at: [14,0,17], size: [2.2,1,1.1], color: 'cbc0a8', near: 1 },
    { t: 'box', at: [59,0,-3], size: [2.8,0.6,1.1], color: '968c78', near: 1 },
    { t: 'box', at: [62,0,16], size: [1.6,1,1.1], color: 'cbc0a8', near: 1 },
    { t: 'box', at: [20,0,-12], size: [2.2,0.6,1.1], color: '968c78', near: 1 },
    { t: 'box', at: [2,0,14], size: [2.8,1,1.1], color: 'cbc0a8', near: 1 },
    { t: 'box', at: [44,0,28], size: [1.6,0.6,1.1], color: '968c78', near: 1 },
    { t: 'box', at: [-6,0,-10], size: [2.2,1,1.1], color: 'cbc0a8', near: 1 }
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
