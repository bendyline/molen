// Fort Stevens (Oregon): Battery Clark of Fort Stevens at the mouth of the Columbia River: two concrete mortar pits with rounded corners behind an earth slope, joined by a long gallery of magazines with a small command post in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_stevens_oregon',
  title: 'Fort Stevens (Oregon)',
  anchor: [-123.96553093,46.20343611],
  heading: 5,
  description: 'Battery Clark of Fort Stevens at the mouth of the Columbia River: two concrete mortar pits with rounded corners behind an earth slope, joined by a long gallery of magazines with a small command post in the middle.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.5,
    z: -41.8,
    step: 6,
    nx: 13,
    h: [1.6,2.5,3.4,3.6,3.6,3.5,3.4,3.2,3,2.7,1.7,0.8,-0.2,2.8,3.5,4.1,4.1,3.8,3.4,3,2.7,2.6,2.4,1.6,0.9,-0.1,3.9,4.5,4.8,4.5,3.8,3.2,2.6,2.1,1.9,1.6,0.9,0.3,-0.5,4.3,4.6,4.5,4,3.3,2.6,1.9,1.3,0.9,0.5,0,-0.5,-1,4.6,4.7,4.2,3.6,2.7,1.9,1.3,0.6,0,-0.6,-1,-1.3,-1.7,4.4,4.2,3.3,2.5,1.7,1,0.5,0,-0.8,-1.6,-2,-2.3,-2.4,3.8,3.6,2.4,1.3,0.7,0.1,-0.3,-0.7,-1.6,-2.5,-2.8,-2.9,-2.9,3.2,2.9,1.6,0.4,-0.2,-0.7,-1,-1.3,-2,-2.8,-3.1,-3.1,-3.1,2.4,2.2,0.8,-0.5,-1,-1.5,-1.7,-1.9,-2.5,-3.1,-3.3,-3.3,-3.1,1.6,1.4,0.1,-1.1,-1.5,-2,-2.2,-2.3,-2.5,-2.9,-3,-3,-2.9,0.6,0.6,-0.4,-1.4,-1.9,-2.3,-2.5,-2.6,-2.6,-2.7,-2.7,-2.7,-2.6,-0.3,-0.2,-1,-1.7,-2.2,-2.6,-2.7,-2.7,-2.7,-2.6,-2.5,-2.5,-2.5,-1,-0.9,-1.4,-1.9,-2.3,-2.6,-2.8,-2.8,-2.7,-2.5,-2.3,-2.3,-2.4]
  }
};

const design = {
  deg: -44,
  front: 9,
  tone: { wall: 'b3ada0', trim: 'c2bcae', roof: 'a8a294', roof2: '7f8f58', base: '98917f', glass: '34383a', door: '5a4b3c' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'concrete_plain', roof2: 'gravel', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[4.2,24.6],[44.3,-14.4],[40.9,-18],[0.8,21]] },
      h: 4.2,
      floors: 1,
      face: { bay: 4.4, w: 3, h: 0.68, sillAt: 0.02, lights: [1,1], surround: 'none', sill: false },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [22.6,0.6,8,5.4,-44] },
      y: 4.2,
      h: 2.6,
      floors: 1,
      face: { bay: 3, w: 2, h: 0.3, sillAt: 0.5, lights: [2,1], surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0, color: 'b0a99b' }
    }
  ],
  parts: [
    {
      t: 'wall',
      thick: 1.4,
      h: 4.05,
      path: [[0.6,20.5],[-9.6,9.6],[-10.6,8.2],[-10.9,6.7],[-10.4,5.2],[-9.6,4.1],[-2,-3.6],[-0.8,-4.3],[0.7,-4.5],[2.2,-4.2],[3.4,-3.5],[14.5,7.4]]
    },
    {
      t: 'wall',
      thick: 1.4,
      h: 4.05,
      path: [[26.6,-4.6],[16.5,-15.9],[15.7,-17.1],[15.3,-18.6],[15.6,-20.1],[16.6,-21.5],[24.3,-28.9],[25.5,-29.6],[26.9,-30],[28.4,-29.6],[29.4,-28.8],[40.6,-17.4]]
    },
    {
      t: 'rampart',
      closed: false,
      h: 3.9,
      batter: 6.5,
      walk: 0.3,
      slope: 0.1,
      parapet: { t: 0.5, h: 0.1 },
      slot: 'roof2',
      color: '7f8f58',
      top: '7f8f58',
      path: [[0.7,-5.3],[-2.4,-4.4],[-10.3,3.4],[-11.6,6.7],[-10.4,10]]
    },
    {
      t: 'rampart',
      closed: false,
      h: 3.9,
      batter: 6.5,
      walk: 0.3,
      slope: 0.1,
      parapet: { t: 0.5, h: 0.1 },
      slot: 'roof2',
      color: '7f8f58',
      top: '7f8f58',
      path: [[29.6,-29.6],[26.9,-30.8],[23.8,-29.6],[16,-22],[14.6,-18.6],[16,-15.4]]
    },
    {
      t: 'turned',
      at: [-5,6.4],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    { t: 'rods', slot: 'trim', color: '4b4f47', lines: [[[-5,1.2,6.4],[-6.4849242404917495,3.1,4.91507575950825],0.36]] },
    {
      t: 'turned',
      at: [0.8,0.8],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4b4f47',
      lines: [[[0.8,1.2,0.8],[-0.6849242404917497,3.1,-0.6849242404917499],0.36]]
    },
    {
      t: 'turned',
      at: [1.6,13],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4b4f47',
      lines: [[[1.6,1.2,13],[0.11507575950825033,3.1,11.51507575950825],0.36]]
    },
    {
      t: 'turned',
      at: [7.4,7.2],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    { t: 'rods', slot: 'trim', color: '4b4f47', lines: [[[7.4,1.2,7.2],[5.915075759508251,3.1,5.715075759508251],0.36]] },
    {
      t: 'turned',
      at: [21.6,-18.8],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4b4f47',
      lines: [[[21.6,1.2,-18.8],[20.11507575950825,3.1,-20.28492424049175],0.36]]
    },
    {
      t: 'turned',
      at: [27.4,-24.4],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4b4f47',
      lines: [[[27.4,1.2,-24.4],[25.915075759508248,3.1,-25.88492424049175],0.36]]
    },
    {
      t: 'turned',
      at: [28.2,-12.2],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4b4f47',
      lines: [[[28.2,1.2,-12.2],[26.71507575950825,3.1,-13.68492424049175],0.36]]
    },
    {
      t: 'turned',
      at: [34,-17.8],
      color: '55594f',
      slot: 'trim',
      layers: [[0,1.7],[0.35,1.7],[0.4,1.15],[1,1],[1.25,0.55]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '4b4f47',
      lines: [[[34,1.2,-17.8],[32.51507575950825,3.1,-19.28492424049175],0.36]]
    },
    { t: 'balustrade', mass: 0, edges: [0], y: 4.45, d: -0.4 },
    { t: 'balustrade', mass: 1, edges: 'all', y: 2.6, d: -0.3 },
    { t: 'rods', color: '6a6d6c', lines: [[[22.6,6.8,0.6],[22.6,13,0.6],0.07]] },
    { t: 'steps', mass: 0, edge: 0, x: 28, n: 14, w: 1.8, h: 4.2, out: 5, sides: false }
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
