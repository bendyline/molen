// Narita-san: The Great Main Hall of Narita-san Shinsho-ji: a huge two-roofed hall with grey-green metal roofs, white wall panels in a dark timber frame, a raised railed veranda and a very wide stone stair up to gilt-framed doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'narita_san',
  title: 'Narita-san',
  anchor: [140.3182879,35.7860441],
  heading: 7,
  description: 'The Great Main Hall of Narita-san Shinsho-ji: a huge two-roofed hall with grey-green metal roofs, white wall panels in a dark timber frame, a raised railed veranda and a very wide stone stair up to gilt-framed doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[24.29,-25.88],[-24.65,-25],[-23.8,23.71],[-10.15,23.49],[-9.99,26.89],[11.68,26.42],[11.74,23],[25.15,22.82]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'ebe8df', roof: '6f8478', trim: '3c2a20', base: '99958a', glass: '2e221a', door: '9a7a44' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', base: 'stone_ashlar' },
  masses: [
    { of: 'plan', h: 1.4, floors: 1, face: 'blank', slot: 'base', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [0.2,-3,45,42,0] },
      y: 1.4,
      h: 3.4,
      floors: 1,
      face: 'blank',
      color: '4a372b',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.2,-3,38,35,0] },
      y: 4.8,
      h: 9.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '3c2a20',
      corniceScale: 3,
      roof: {
        type: 'flared',
        rise: 7.6,
        top: 4.4,
        over: 7,
        lift: 1.4,
        rafters: '4a3426',
        brackets: '4a3426',
        color: '6f8478',
        cap: '4d5a54'
      }
    },
    {
      of: { rect: [0.2,-3,29,24,0] },
      y: 18,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '3c2a20',
      corniceScale: 3,
      roof: {
        type: 'irimoya',
        rise: 10,
        over: 6.4,
        lift: 1.8,
        gablet: 0.55,
        gableColor: 'ebe8df',
        rafters: '4a3426',
        brackets: '4a3426',
        color: '6f8478',
        cap: '4d5a54'
      }
    }
  ],
  parts: [
    { t: 'sheet', far: 0, color: 'a9a59a', faces: [[[-10.6,0,26.6],[11.4,0,26.6],[11.4,4.8,17.7],[-10.6,4.8,17.7]]] },
    {
      near: 1,
      t: 'colonnade',
      mass: 2,
      edges: 'all',
      y: 0,
      h: 8.7,
      depth: 0.2,
      bay: 5.4,
      r: 0.36,
      beam: 0.6,
      color: '3c2a20',
      roof: 0
    },
    {
      near: 1,
      t: 'colonnade',
      mass: 3,
      edges: 'all',
      y: 0,
      h: 3.7,
      depth: 0.2,
      bay: 4.8,
      r: 0.28,
      beam: 0.4,
      color: '3c2a20',
      roof: 0
    },
    { t: 'bands', mass: 2, ys: [3.6,6.8], h: 0.35, out: 0.12, color: '3c2a20' },
    { t: 'bands', mass: 3, ys: [1.4], h: 0.35, out: 0.12, color: '3c2a20' },
    { t: 'bands', mass: 1, ys: [2.9], h: 0.35, out: 0.12, color: '3c2a20' },
    { t: 'balustrade', mass: 1, edges: 'all', y: 3.46, h: 1.2, out: -0.45, color: '3c2a20' },
    {
      near: 1,
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 3,
      depth: 0.15,
      bay: 4.5,
      r: 0.25,
      beam: 0.3,
      color: '2e2018',
      roof: 0
    },
    { near: 1, t: 'box', at: [0.4,0,26.415000000000003], size: [22,0.25,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,26.045], size: [22,0.45,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,25.675], size: [22,0.6500000000000001,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,25.305], size: [22,0.8500000000000001,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,24.935000000000002], size: [22,1.05,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,24.565], size: [22,1.2500000000000002,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,24.195], size: [22,1.4500000000000002,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,23.825000000000003], size: [22,1.6500000000000001,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,23.455000000000002], size: [22,1.85,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,23.085], size: [22,2.05,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,22.715000000000003], size: [22,2.25,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,22.345000000000002], size: [22,2.45,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,21.975], size: [22,2.65,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,21.605], size: [22,2.85,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,21.235], size: [22,3.05,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,20.865000000000002], size: [22,3.25,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,20.495], size: [22,3.45,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,20.125], size: [22,3.65,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,19.755000000000003], size: [22,3.85,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,19.385], size: [22,4.05,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,19.015], size: [22,4.25,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,18.645000000000003], size: [22,4.45,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,18.275000000000002], size: [22,4.65,0.37], color: 'a9a59a' },
    { near: 1, t: 'box', at: [0.4,0,17.905], size: [22,4.8500000000000005,0.37], color: 'a9a59a' },
    {
      near: 1,
      t: 'rods',
      color: '3c2a20',
      lines: [
        [[-10.9,1.2,26.4],[-10.9,5.8,17.8],0.16],
        [[-10.9,0,26.4],[-10.9,1.2,26.4],0.16],
        [[-10.9,4.8,17.8],[-10.9,5.8,17.8],0.16],
        [[-10.9,2.3,22.1],[-10.9,3.5,22.1],0.14],
        [[11.7,1.2,26.4],[11.7,5.8,17.8],0.16],
        [[11.7,0,26.4],[11.7,1.2,26.4],0.16],
        [[11.7,4.8,17.8],[11.7,5.8,17.8],0.16],
        [[11.7,2.3,22.1],[11.7,3.5,22.1],0.14]
      ]
    },
    {
      t: 'boxes',
      color: '21170f',
      at: [[-6.3999999999999995,4.8,14.56,5.2,5.2,0.08,0],[0.2,4.8,14.56,5.2,5.2,0.08,0],[6.8,4.8,14.56,5.2,5.2,0.08,0]]
    },
    {
      t: 'boxes',
      color: 'b0893e',
      at: [[-9.6,4.8,14.75,0.55,5.2,0.12,0],[-3.6,4.8,14.75,0.55,5.2,0.12,0],[-3,4.8,14.75,0.55,5.2,0.12,0],[3.4,4.8,14.75,0.55,5.2,0.12,0],[4,4.8,14.75,0.55,5.2,0.12,0],[10,4.8,14.75,0.55,5.2,0.12,0]]
    },
    {
      t: 'boxes',
      color: '8a6a40',
      at: [[-6.3999999999999995,8.2,14.66,5.2,1.8,0.08,0],[0.2,8.2,14.66,5.2,1.8,0.08,0],[6.8,8.2,14.66,5.2,1.8,0.08,0]]
    },
    { near: 1, t: 'rods', color: '3c2a20', lines: [[[-12.2,1.4,20],[-12.2,14.2,20],0.3],[[13,1.4,20],[13,14.2,20],0.3]] }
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
