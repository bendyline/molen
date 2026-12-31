// Temple of Olympian Zeus, Athens: Remains of the largest temple in Greece, finished under Hadrian in the second century. Thirteen giant Corinthian columns, some still joined by stone beams, stand at the south-east corner, two more stand alone to the west, and one lies fallen in drums.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_olympian_zeus_athens',
  title: 'Temple of Olympian Zeus, Athens',
  anchor: [23.733112,37.9693992],
  heading: -9,
  description: 'Remains of the largest temple in Greece, finished under Hadrian in the second century. Thirteen giant Corinthian columns, some still joined by stone beams, stand at the south-east corner, two more stand alone to the west, and one lies fallen in drums.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-18.69,10.51],[-16.06,10.45],[-15.93,8.09],[-18.49,7.68]] },
    {
      ring: [[30.27,26.37],[29.85,27.49],[2.68,22.95],[1.39,29.65],[-2.99,28.73],[-3.6,31.01],[12.95,33.4],[13.2,31.77],[4.87,30.2],[5.3,25.99],[49.91,33.29],[51.11,28.72]]
    },
    { ring: [[-25.83,13.43],[-22.58,13.95],[-22.25,11.86],[-25.27,11.38]] },
    { ring: [[18.92,21.23],[22.18,21.75],[22.55,19.43],[19.29,18.91]] },
    { ring: [[25.55,17.04],[33.22,18.25],[33.16,15.62],[26.14,14.75]] },
    { ring: [[36.94,18.84],[50.89,21.05],[51.6,18.06],[37.58,16.32]] },
    { ring: [[-44.75,-5.54],[-42.51,-4.7],[-41.76,-7.92],[-44.59,-8.13]] },
    { ring: [[36.33,24.23],[55.5,26.55],[56.52,14.09],[55.13,13.86],[53.31,23.82],[37.16,21.97]] }
  ],
  parts: [],
  ground: {
    x: -51.4,
    z: -12.4,
    step: 6,
    nx: 20,
    h: [5,4.7,4.3,3.8,3.2,2.6,2,1.4,0.9,0.6,0.3,0.1,0.1,0.1,0.2,0.4,0.5,0.7,0.8,0.9,5,4.5,4,3.5,2.8,2.2,1.6,1,0.6,0.2,-0.1,-0.2,-0.3,-0.3,-0.2,-0.1,0,0.2,0.3,0.4,4.8,4.2,3.7,3.1,2.4,1.8,1.2,0.6,0.2,-0.1,-0.4,-0.6,-0.7,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,4.5,3.9,3.3,2.6,1.9,1.2,0.7,0.2,-0.2,-0.5,-0.8,-0.9,-1,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.6,4.2,3.5,2.9,2.2,1.4,0.7,0.2,-0.3,-0.6,-0.9,-1.1,-1.2,-1.4,-1.4,-1.3,-1.3,-1.2,-1.2,-1.1,-1.1,3.8,3.1,2.5,1.7,0.9,0.3,-0.2,-0.7,-1,-1.2,-1.4,-1.6,-1.7,-1.7,-1.6,-1.6,-1.5,-1.5,-1.5,-1.5,3.4,2.7,2.1,1.3,0.5,-0.1,-0.6,-1.1,-1.3,-1.6,-1.7,-1.9,-2,-2,-1.9,-1.9,-1.8,-1.8,-1.8,-1.9,2.9,2.3,1.7,0.9,0.1,-0.5,-1,-1.4,-1.7,-1.9,-2.1,-2.2,-2.2,-2.2,-2.2,-2.2,-2.1,-2.1,-2.2,-2.3,2.5,1.9,1.2,0.5,-0.3,-0.8,-1.4,-1.8,-2,-2.3,-2.4,-2.4,-2.5,-2.4,-2.4,-2.4,-2.5,-2.5,-2.6,-2.7,2.1,1.5,0.8,0.1,-0.6,-1.2,-1.7,-2.1,-2.4,-2.6,-2.7,-2.8,-2.8,-2.7,-2.7,-2.8,-2.8,-2.9,-3,-3.1]
  }
};

const design = {
  bury: 1,
  deg: 8.7,
  tone: { wall: 'd9ccb2', wall2: 'cdbfa4', roof: 'c9bda6', trim: 'e0d4bc', base: 'c4b69c', glass: '39434d' },
  mat: {
    wall: 'stone_marble',
    wall2: 'stone_limestone',
    roof: 'stone_limestone',
    trim: 'stone_marble',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: 'plan',
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: 'plan:1',
      h: 0.66,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: 'plan:2',
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: 'plan:3',
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: 'plan:4',
      h: 0.66,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: 'plan:5',
      h: 0.66,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: 'plan:6',
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: 'plan:7',
      h: 0.66,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: { ring: [[-40.9,6.2],[-40.6,4.4],[-38,4.9],[-38.6,6.9]] },
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: { ring: [[-46.9,11.3],[-46.6,9],[-43.3,9],[-43.9,11.5]] },
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: { ring: [[-36,11.5],[-35.6,8.9],[-33.5,9.2],[-33.9,11.7]] },
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: { ring: [[24.6,22],[25,19.8],[27.4,20.3],[27.1,22.3]] },
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    {
      of: { ring: [[30,24.4],[30.3,22.3],[33,22.7],[32.7,24.8]] },
      h: 0.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'cfc3ab' }
    },
    { of: { circle: [54.3,25.3,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [54.3,25.3,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [54.3,25.3,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [54.3,25.3,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [48.87,24.47,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [48.87,24.47,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [48.87,24.47,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [48.87,24.47,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [43.43,23.64,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [43.43,23.64,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [43.43,23.64,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [43.43,23.64,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [38,22.81,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [38,22.81,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [38,22.81,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [38,22.81,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [32.56,21.98,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [32.56,21.98,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [32.56,21.98,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [32.56,21.98,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [27.13,21.15,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [27.13,21.15,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [27.13,21.15,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [27.13,21.15,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [55.22,19.27,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [55.22,19.27,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [55.22,19.27,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [55.22,19.27,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [56.14,13.25,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [56.14,13.25,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [56.14,13.25,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [56.14,13.25,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [49.79,18.44,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [49.79,18.44,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [49.79,18.44,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [49.79,18.44,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [44.35,17.61,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [44.35,17.61,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [44.35,17.61,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [44.35,17.61,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [38.92,16.78,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [38.92,16.78,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [38.92,16.78,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [38.92,16.78,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [33.49,15.95,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [33.49,15.95,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [33.49,15.95,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [33.49,15.95,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [50.71,12.42,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [50.71,12.42,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [50.71,12.42,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [50.71,12.42,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [-34.7,10.3,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [-34.7,10.3,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [-34.7,10.3,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [-34.7,10.3,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true },
    { of: { circle: [-24,12.6,0.93,12,8.7] }, y: 1.1, h: 5.4, hidden: true },
    { of: { circle: [-24,12.6,0.86,12,8.7] }, y: 6.5, h: 8.2, hidden: true },
    { of: { circle: [-24,12.6,0.86,10,8.7] }, y: 15.1, h: 1, hidden: true },
    { of: { circle: [-24,12.6,0.98,8,31.2] }, y: 15.9, h: 1.1, hidden: true }
  ],
  parts: [
    { t: 'fins', mass: 13, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 14, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 15, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 16, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 17, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 18, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 19, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 20, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 21, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 22, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 23, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 24, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 25, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 26, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 27, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 28, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 29, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 30, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 31, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 32, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 33, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 34, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 35, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 36, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 37, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 38, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 39, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 40, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 41, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 42, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 43, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 44, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 45, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 46, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 47, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 48, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 49, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 50, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 51, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 52, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 53, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 54, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 55, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 56, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 57, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 58, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 59, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 60, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 61, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 62, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 63, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 64, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 65, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 66, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 67, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 68, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'fins', mass: 69, edges: 'all', bay: 9, w: 0.08, d: 0.07, color: 'e8ddc8' },
    { t: 'fins', mass: 70, edges: 'all', bay: 9, w: 0.08, d: 0.085, color: 'e8ddc8' },
    { t: 'fins', mass: 71, edges: 'all', bay: 9, w: 0.2, d: 0.26, color: 'd8cbb0' },
    { t: 'fins', mass: 72, edges: 'all', bay: 9, w: 0.26, d: 0.46, y: 0.15, h: 0.7, color: 'd8cbb0' },
    { t: 'turned', at: [54.3,25.3], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [48.87,24.47], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [43.43,23.64], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [38,22.81], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [32.56,21.98], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [27.13,21.15], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [55.22,19.27], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [56.14,13.25], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [49.79,18.44], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [44.35,17.61], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [38.92,16.78], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [33.49,15.95], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [50.71,12.42], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [-34.7,10.3], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'turned', at: [-24,12.6], n: 4, deg: 53.7, layers: [[15.3,1],[16.9,1.55]], slot: 'trim', color: 'd8cbb0' },
    { t: 'column', at: [54.3,25.3], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [48.87,24.47], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [43.43,23.64], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [38,22.81], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [32.56,21.98], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [27.13,21.15], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [55.22,19.27], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [56.14,13.25], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [49.79,18.44], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [44.35,17.61], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [38.92,16.78], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [33.49,15.95], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [50.71,12.42], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [-34.7,10.3], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    { t: 'column', at: [-24,12.6], y: 0.5, h: 17, r: 0.95, order: 'corinthian', deg: 8.7, slot: 'trim' },
    {
      t: 'boxes',
      slot: 'base',
      color: 'c9bda6',
      at: [[54.3,-0.6,25.3,2.6,1.19,2.6,8.7],[48.87,-0.6,24.47,2.6,1.19,2.6,8.7],[43.43,-0.6,23.64,2.6,1.19,2.6,8.7],[38,-0.6,22.81,2.6,1.19,2.6,8.7],[32.56,-0.6,21.98,2.6,1.19,2.6,8.7],[27.13,-0.6,21.15,2.6,1.19,2.6,8.7],[55.22,-0.6,19.27,2.6,1.19,2.6,8.7],[56.14,-0.6,13.25,2.6,1.19,2.6,8.7],[49.79,-0.6,18.44,2.6,1.19,2.6,8.7],[44.35,-0.6,17.61,2.6,1.19,2.6,8.7],[38.92,-0.6,16.78,2.6,1.19,2.6,8.7],[33.49,-0.6,15.95,2.6,1.19,2.6,8.7],[50.71,-0.6,12.42,2.6,1.19,2.6,8.7],[-34.7,-0.6,10.3,2.6,1.19,2.6,8.7],[-24,-0.6,12.6,2.6,1.19,2.6,8.7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0d4bc',
      at: [[46.15,17.5,24.06,18.09,0.95,1.5,8.7],[46.15,18.45,24.06,18.29,0.75,1.75,8.7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0d4bc',
      at: [[55.22,17.51,19.27,13.74,0.95,1.5,98.7],[55.22,18.46,19.27,13.94,0.75,1.75,98.7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0d4bc',
      at: [[44.36,17.52,17.61,12.5,0.95,1.5,8.7],[44.36,18.47,17.61,12.7,0.75,1.75,8.7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0d4bc',
      at: [[33.03,17.54,18.97,7.55,0.95,1.5,98.7],[33.03,18.49,18.97,7.75,0.75,1.75,98.7]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0d4bc',
      at: [[50.25,17.55,15.43,7.49,0.95,1.5,98.7],[50.25,18.5,15.43,7.69,0.75,1.75,98.7]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'd8ccb4',
      lines: [
        [[-15.6,0.95,11.4],[-14.43,0.82,11.58],0.92],
        [[-14.12,0.95,11.75],[-12.89,0.82,11.73],0.92],
        [[-12.64,0.95,11.85],[-11.35,0.82,11.89],0.92],
        [[-11.15,0.95,12.2],[-9.99,0.82,12.26],0.92],
        [[-9.67,0.95,12.31],[-8.45,0.82,12.41],0.92],
        [[-8.19,0.95,12.65],[-6.91,0.82,12.57],0.92],
        [[-6.71,0.95,12.76],[-5.54,0.82,12.94],0.92],
        [[-5.23,0.95,13.11],[-4,0.82,13.09],0.92],
        [[-3.74,0.95,13.21],[-2.46,0.82,13.25],0.92],
        [[-2.26,0.95,13.56],[-1.1,0.82,13.62],0.92],
        [[-0.78,0.95,13.67],[0.45,0.82,13.77],0.92]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
