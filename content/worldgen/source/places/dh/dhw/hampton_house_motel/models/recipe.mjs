// Hampton House Motel: The Historic Hampton House in Miami, a motel of the 1950s now a museum: two storeys under a flat roof, wrapped round an open court with a small pool and a planted second court, with walkway galleries and teal accents.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hampton_house_motel',
  title: 'Hampton House Motel',
  anchor: [-80.24076843,25.81419229],
  heading: 88.386,
  description: 'The Historic Hampton House in Miami, a motel of the 1950s now a museum: two storeys under a flat roof, wrapped round an open court with a small pool and a planted second court, with walkway galleries and teal accents.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'eee8da', wall2: '5fb3ad', trim: 'f6f3ea', roof: 'a9aaa6', base: 'b5ab99', glass: '2f4248', door: '2f7f86' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-35.2,12.2],[36,12.2],[36,-12.6],[19.7,-12.6],[19.7,0.8],[13.3,0.8],[13.3,-12.6],[3.4,-12.6],[3.4,3],[-17,3],[-17,-11.8],[-35.2,-11.8]]
      },
      h: 6.6,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.5 },
      base: { h: 0.3, out: 0.05 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f1eee4',
      at: [[-6.8,3.1,2.1,20.4,0.22,1.8,0],[-16.1,3.1,-4.6,1.8,0.22,13.4,0],[2.5,3.1,-5.2,1.8,0.22,14.4,0],[-6.8,6.5,2.1,20.4,0.2,1.8,0],[-16.1,6.5,-4.6,1.8,0.2,13.4,0],[2.5,6.5,-5.2,1.8,0.2,14.4,0]]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: '6f8f8c',
      near: 1,
      lines: [
        [[-15.2,4.2,1.2],[1.6,4.2,1.2],0.04],
        [[-15.2,3.8,1.2],[1.6,3.8,1.2],0.04],
        [[-15.2,4.2,1.2],[-15.2,4.2,-11.2],0.04],
        [[-15.2,3.8,1.2],[-15.2,3.8,-11.2],0.04],
        [[1.6,4.2,1.2],[1.6,4.2,-12.2],0.04],
        [[1.6,3.8,1.2],[1.6,3.8,-12.2],0.04]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'f1eee4',
      near: 1,
      lines: [
        [[-15.2,0,1.2],[-15.2,6.6,1.2],0.09],
        [[-11.84,0,1.2],[-11.84,6.6,1.2],0.09],
        [[-8.48,0,1.2],[-8.48,6.6,1.2],0.09],
        [[-5.119999999999999,0,1.2],[-5.119999999999999,6.6,1.2],0.09],
        [[-1.7599999999999998,0,1.2],[-1.7599999999999998,6.6,1.2],0.09],
        [[1.6000000000000014,0,1.2],[1.6000000000000014,6.6,1.2],0.09],
        [[-15.2,0,-10.8],[-15.2,6.6,-10.8],0.09],
        [[-15.2,0,-6.800000000000001],[-15.2,6.6,-6.800000000000001],0.09],
        [[-15.2,0,-2.8000000000000007],[-15.2,6.6,-2.8000000000000007],0.09],
        [[1.6,0,-11.8],[1.6,6.6,-11.8],0.09],
        [[1.6,0,-8.200000000000001],[1.6,6.6,-8.200000000000001],0.09],
        [[1.6,0,-4.6000000000000005],[1.6,6.6,-4.6000000000000005],0.09],
        [[1.6,0,-1],[1.6,6.6,-1],0.09]
      ]
    },
    { t: 'boxes', slot: 'base', color: 'dccfb6', at: [[-6.8,0,-4.4,18.6,0.16,11,0]] },
    { t: 'boxes', slot: 'glass', color: '4fb0c4', at: [[-7,0.12,-3,7.6,0.1,2.6,0]] },
    { t: 'boxes', slot: 'trim', color: 'f1eee4', at: [[16.5,3.3,-11.4,6.6,0.5,2.6,0],[13.6,3,-14.2,6.4,0.25,3,0]] },
    { t: 'boxes', slot: 'trim', color: '5fb3ad', at: [[16.5,3.8,-12.7,6.6,2.8,0.2,0]] },
    {
      t: 'rods',
      slot: 'metal',
      color: 'c9ccc8',
      near: 1,
      lines: [[[11,0,-15.4],[11,3,-15.4],0.07],[[16.4,0,-15.4],[16.4,3,-15.4],0.07]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5fb3ad',
      near: 1,
      at: [[-33.2,3.5,-12.05,0.18,3,0.5,0],[-29.580000000000002,3.5,-12.05,0.18,3,0.5,0],[-25.96,3.5,-12.05,0.18,3,0.5,0],[-22.340000000000003,3.5,-12.05,0.18,3,0.5,0],[-18.720000000000002,3.5,-12.05,0.18,3,0.5,0],[20.6,3.5,-12.85,0.18,3,0.5,0],[24.220000000000002,3.5,-12.85,0.18,3,0.5,0],[27.840000000000003,3.5,-12.85,0.18,3,0.5,0],[31.46,3.5,-12.85,0.18,3,0.5,0],[35.08,3.5,-12.85,0.18,3,0.5,0]]
    },
    { t: 'door', mass: 0, edge: 0, x: 36, w: 3, h: 2.8, color: '2f4248' },
    { t: 'boxes', slot: 'trim', color: 'e6e3da', near: 1, at: [[-12,2.9,14.2,8.4,0.2,3.4,0]] },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e6e3da',
      near: 1,
      lines: [[[-15.8,0,15.6],[-15.8,2.9,15.6],0.09],[[-8.2,0,15.6],[-8.2,2.9,15.6],0.09]]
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
