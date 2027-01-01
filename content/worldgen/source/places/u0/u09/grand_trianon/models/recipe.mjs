// Grand Trianon: One-storey palace of 1687 in the park of Versailles: cream stone walls with pink marble pilasters and arched French windows, flat roofs behind balustrades, and in the middle an open peristyle with pairs of pink columns toward the garden and arches toward the court. The wing at the far end is Trianon-sous-Bois.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grand_trianon',
  title: 'Grand Trianon',
  anchor: [2.1047359,48.8145875],
  heading: 298,
  description: 'One-storey palace of 1687 in the park of Versailles: cream stone walls with pink marble pilasters and arched French windows, flat roofs behind balustrades, and in the middle an open peristyle with pairs of pink columns toward the garden and arches toward the court. The wing at the far end is Trianon-sous-Bois.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -74.9,
    z: -76,
    step: 9,
    nx: 25,
    h: [-8,-7.7,-7.4,-7,-6.5,-5.9,-5.2,-4.5,-4,-3.5,-3.1,-2.8,-2.4,-2.2,-2.1,-1.9,-1.8,-1.6,-1.4,-1.1,-0.7,-0.3,0.2,0.7,1.1,-7.6,-7.3,-7,-6.6,-6.1,-5.4,-4.7,-4.1,-3.6,-3.2,-2.9,-2.5,-2.1,-1.9,-1.7,-1.6,-1.4,-1.3,-1,-0.7,-0.4,0,0.4,0.7,1.1,-7.2,-6.8,-6.4,-6,-5.4,-4.7,-4.1,-3.6,-3.2,-2.8,-2.4,-2.1,-1.8,-1.5,-1.3,-1.3,-1.1,-1,-0.7,-0.4,0,0.3,0.6,0.8,1.1,-6.5,-6.1,-5.7,-5.2,-4.6,-4,-3.5,-3,-2.6,-2.3,-2,-1.7,-1.4,-1.2,-1.1,-1,-0.8,-0.7,-0.4,-0.1,0.2,0.6,0.8,1.1,1.3,-5.7,-5.3,-4.9,-4.4,-3.9,-3.3,-2.9,-2.4,-2.1,-1.8,-1.6,-1.3,-1.1,-0.9,-0.8,-0.7,-0.6,-0.4,-0.1,0.1,0.4,0.8,1,1.3,1.7,-4.7,-4.4,-4,-3.5,-3.1,-2.6,-2.2,-1.9,-1.6,-1.3,-1.1,-0.9,-0.7,-0.6,-0.4,-0.4,-0.2,0,0.2,0.4,0.6,1,1.3,1.7,2.1,-3.8,-3.5,-3.1,-2.6,-2.2,-1.9,-1.6,-1.3,-1.1,-0.9,-0.8,-0.5,-0.4,-0.3,-0.1,0,0.2,0.3,0.5,0.6,0.9,1.2,1.6,2.1,2.5,-2.9,-2.6,-2.2,-1.8,-1.5,-1.2,-1,-0.8,-0.6,-0.5,-0.3,-0.2,0,0.1,0.2,0.4,0.5,0.6,0.8,1,1.3,1.6,2,2.5,2.9,-2.1,-1.9,-1.5,-1.2,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.1,0.1,0.3,0.4,0.6,0.7,0.9,1,1.2,1.4,1.7,2,2.4,2.9,3.4,-1.5,-1.2,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.1,0.3,0.4,0.4,0.6,0.7,0.9,1,1.2,1.4,1.6,1.8,2.1,2.6,3,3.3,3.7,-1,-0.7,-0.5,-0.4,-0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,1,1.2,1.3,1.5,1.7,2,2.2,2.6,3,3.3,3.6,4,-0.7,-0.4,-0.3,-0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.4,1.6,1.8,2,2.3,2.6,2.9,3.3,3.6,3.9,4.2,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.5,0.6,0.8,0.9,1,1.1,1.2,1.3,1.6,1.8,2.1,2.3,2.6,2.8,3.1,3.5,3.8,4.1,4.3,-0.3,-0.1,0.1,0.2,0.4,0.5,0.6,0.7,0.8,1,1.1,1.2,1.3,1.5,1.8,2,2.2,2.5,2.8,3,3.3,3.6,3.9,4.2,4.4,-0.2,0,0.1,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.1,1.3,1.4,1.7,2,2.2,2.4,2.6,2.9,3.1,3.4,3.7,4,4.2,4.4,-0.2,0,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.1,1.3,1.6,1.8,2.1,2.3,2.5,2.8,3.1,3.3,3.5,3.8,4,4.2,4.4,-0.2,-0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.8,1,1.1,1.4,1.7,1.9,2.1,2.3,2.6,2.9,3.2,3.4,3.6,3.8,4,4.1,4.3]
  }
};

const design = {
  tone: { wall: 'e0cfac', wall2: 'd3a396', trim: 'dcc79c', roof: 'a7a49b', base: 'cbb68e', glass: '56616a', door: 'efe9da' },
  mat: { wall: 'stone_limestone', wall2: 'stone_marble', trim: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: {
        ring: [[-20.6,-9.4],[-21.1,-8],[-33.6,-8.3],[-33.6,-6.7],[-58.8,-7.2],[-58.7,-8.7],[-69.3,-8.9],[-69.7,11.2],[-59.2,11.3],[-59.1,9.8],[-34,10.4],[-35,41],[-20.3,41.4],[-20,26.4],[-21.4,26.2],[-21,7.3]]
      },
      h: 8.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.1,
        w: 2,
        h: 0.7,
        sillAt: 0.06,
        lights: [2,5],
        frame: 'efe9da',
        surround: 'arch',
        trim: 'e8d6ad'
      },
      base: { h: 0.7, out: 0.16 },
      cornice: 'classical',
      corniceScale: 0.8,
      pilasters: { bay: 4.1, w: 0.85, d: 0.22, color: 'cc9f93', slot: 'wall2', y: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[19.3,-8.6],[19.1,8.2],[18,8.2],[17.6,27.3],[16.1,27.2],[15.8,42.3],[30.3,42.6],[31,12.2],[64.5,12.8],[64.5,14.4],[75,14.6],[76.8,-55],[77.9,-71.8],[66.7,-71.9],[64.9,-6.5],[56.5,-6.5],[56.6,-5.5],[31.9,-5.9],[31.7,-7],[19.4,-7.1]]
      },
      h: 8.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.1,
        w: 2,
        h: 0.7,
        sillAt: 0.06,
        lights: [2,5],
        frame: 'efe9da',
        surround: 'arch',
        trim: 'e8d6ad'
      },
      base: { h: 0.7, out: 0.16 },
      cornice: 'classical',
      corniceScale: 0.8,
      pilasters: { bay: 4.1, w: 0.85, d: 0.22, color: 'cc9f93', slot: 'wall2', y: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[76.6,-55],[83.8,-54.9],[83.7,-55.8],[130.7,-53.8],[131.1,-69.8],[120.4,-70.1],[120.5,-69.5],[84.1,-69.7],[84.2,-70.9],[77.9,-70.9]]
      },
      h: 9.2,
      floors: 2,
      face: {
        style: 'arched',
        bay: 4.1,
        w: 1.5,
        h: 0.62,
        sillAt: 0.2,
        lights: [2,4],
        frame: 'efe9da',
        surround: 'arch',
        trim: 'e8d6ad',
        rows: { "1": { head: 'flat', h: 0.56 } }
      },
      base: { h: 0.7, out: 0.16 },
      cornice: 'classical',
      corniceScale: 0.8,
      pilasters: { bay: 4.1, w: 0.85, d: 0.22, color: 'cc9f93', slot: 'wall2', y: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[19.3,-8.6],[-21,-9.4],[-20.8,1.3],[-9.4,1.6],[-9.4,3.1],[6.6,3.5],[6.6,1.9],[19.2,2.1]] },
      y: 6.7,
      h: 1.7,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', color: 'b9b09a' }
    },
    {
      of: { ring: [[19.3,-8.9],[-21,-9.7],[-20.8,1.1],[19.2,1.9]] },
      h: 0.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base' }
    },
    {
      of: {
        ring: [[-58.7,23.2],[-37.2,23.7],[-35,41.2],[-35,47.5],[-46.8,58.2],[-59.3,58],[-70.7,46.6],[-69.8,11.6],[-59.3,11.6],[-59.4,40.4],[-53.4,40.6],[-51.5,42.9],[-46,44.2],[-42.1,42.1],[-41.5,40.9],[-37.6,40.6],[-37.6,30],[-58.7,29.6]]
      },
      h: 5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.1,
        w: 1.4,
        h: 0.62,
        sillAt: 0.2,
        lights: [2,3],
        frame: 'efe9da',
        surround: 'arch',
        trim: 'e8d6ad'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 8.4, d: -0.3, color: 'd8c7a4', near: 2 },
    { t: 'balustrade', mass: 1, edges: 'all', y: 8.4, d: -0.3, color: 'd8c7a4', near: 2 },
    { t: 'balustrade', mass: 2, edges: 'all', y: 9.2, d: -0.3, color: 'd8c7a4', near: 3 },
    { t: 'balustrade', mass: 3, edges: 'all', y: 1.7, d: -0.3, color: 'd8c7a4', near: 2 },
    { t: 'column', at: [-19.02,-8.51], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [-17.78,-8.49], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [-13.97,-8.41], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [-12.73,-8.38], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [-8.92,-8.31], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [-7.68,-8.28], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [-3.87,-8.21], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [-2.63,-8.18], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [1.18,-8.11], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [2.42,-8.08], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [6.23,-8.01], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [7.47,-7.98], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [11.28,-7.9], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [12.52,-7.88], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [16.33,-7.8], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    { t: 'column', at: [17.57,-7.78], y: 0.7, h: 6.05, r: 0.43, order: 'ionic', slot: 'wall2', color: 'b8776c' },
    {
      t: 'arcade',
      mass: 4,
      edge: 2,
      depth: 1.2,
      thick: 1,
      h: 6.68,
      bay: 5,
      n: 7,
      w: 3,
      open: 5.7,
      roof: 0,
      u0: 1.2,
      u1: 39
    },
    { t: 'relief', mass: 4, edge: 2, x: 1.6, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 2.6, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 6.74, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 7.74, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 11.88, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 12.88, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 17.02, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 18.02, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 22.16, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 23.16, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 27.3, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 28.3, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 32.44, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 33.44, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 37.58, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'relief', mass: 4, edge: 2, x: 38.58, w: 0.62, y: 0.3, h: 6, d: 1.45, slot: 'wall2', color: 'cc9f93' },
    { t: 'steps', mass: 4, edge: 0, n: 4, w: 38, h: 0.7, out: 1.6 }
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
