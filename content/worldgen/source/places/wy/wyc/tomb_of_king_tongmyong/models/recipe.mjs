// Tomb of King Tongmyong: Round grass burial mound on a stepped stone platform with rows of stone officials and horses and a stone lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tomb_of_king_tongmyong',
  title: 'Tomb of King Tongmyong',
  anchor: [125.92303611,38.89530083],
  heading: 0,
  description: 'Round grass burial mound on a stepped stone platform with rows of stone officials and horses and a stone lantern.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.3,
    z: -21.8,
    step: 6,
    nx: 9,
    h: [1.8,1.6,1.8,2.2,2.6,3.2,3.7,4.1,4.3,1.1,1.1,1.4,1.8,2.2,2.6,3,3.4,3.8,0.6,0.4,0.6,1,1.5,2,2.5,2.9,3.2,0,-0.3,-0.2,0.2,0.7,1.4,2.1,2.4,2.5,-0.5,-0.9,-0.8,-0.4,0.1,0.8,1.5,1.8,1.9,-0.9,-1.3,-1.3,-0.8,-0.4,0.2,0.8,1.1,1.4,-1.3,-1.7,-1.7,-1.3,-0.8,-0.4,0,0.4,0.8,-1.6,-1.8,-1.8,-1.5,-1.3,-0.8,-0.4,0,0.4,-1.8,-1.9,-1.9,-1.8,-1.7,-1.3,-0.8,-0.4,0,-2.1,-2.1,-2.1,-2.1,-2.1,-1.7,-1.3,-0.8,-0.4,-2.5,-2.5,-2.5,-2.5,-2.5,-2.1,-1.7,-1.3,-0.8]
  }
};

const design = {
  tone: { wall: 'b9b4a8', wall2: '6f8246', trim: 'd8d5cc', base: 'a8a398', roof2: '6f8246' },
  mat: { wall: 'stone_granite', wall2: 'gravel', roof2: 'gravel' },
  masses: [],
  parts: [
    { t: 'turned', at: [0.2,-0.3], n: 4, deg: 52.5, slot: 'base', color: 'aca79a', layers: [[0,22],[1.5,22]] },
    { t: 'turned', at: [0.2,-0.3], n: 4, deg: 52.5, slot: 'wall', color: 'bdb8ac', layers: [[1.5,20],[2.6,19.6]] },
    {
      t: 'turned',
      at: [0.2,-0.3],
      n: 24,
      slot: 'roof2',
      color: '6f8246',
      layers: [[2.6,13.6],[5,12.9],[7.6,11],[9.8,8],[11.4,4.6],[12.3,1.8],[12.5,0]]
    },
    { t: 'boxes', slot: 'base', color: 'b4b0a6', at: [[-7,0,20,1.2,0.5,1.2]], near: 1 },
    {
      t: 'turned',
      at: [-7,20],
      slot: 'trim',
      color: 'd8d5cc',
      n: 8,
      layers: [[0.5,0.55],[2.4,0.62],[2.9,0.45],[3.1,0.25],[3.3,0.34],[3.75,0.34],[4.1,0.14],[4.5,0]],
      near: 1
    },
    { t: 'boxes', slot: 'base', color: 'b4b0a6', at: [[7,0,20,1.2,0.5,1.2]], near: 1 },
    {
      t: 'turned',
      at: [7,20],
      slot: 'trim',
      color: 'd8d5cc',
      n: 8,
      layers: [[0.5,0.55],[2.4,0.62],[2.9,0.45],[3.1,0.25],[3.3,0.34],[3.75,0.34],[4.1,0.14],[4.5,0]],
      near: 1
    },
    { t: 'boxes', slot: 'base', color: 'b4b0a6', at: [[-7,0,25.5,1.2,0.5,1.2]], near: 1 },
    {
      t: 'turned',
      at: [-7,25.5],
      slot: 'trim',
      color: 'd8d5cc',
      n: 8,
      layers: [[0.5,0.55],[2.4,0.62],[2.9,0.45],[3.1,0.25],[3.3,0.34],[3.75,0.34],[4.1,0.14],[4.5,0]],
      near: 1
    },
    { t: 'boxes', slot: 'base', color: 'b4b0a6', at: [[7,0,25.5,1.2,0.5,1.2]], near: 1 },
    {
      t: 'turned',
      at: [7,25.5],
      slot: 'trim',
      color: 'd8d5cc',
      n: 8,
      layers: [[0.5,0.55],[2.4,0.62],[2.9,0.45],[3.1,0.25],[3.3,0.34],[3.75,0.34],[4.1,0.14],[4.5,0]],
      near: 1
    },
    { t: 'boxes', slot: 'base', color: 'b4b0a6', at: [[-7,0,31,1.2,0.5,1.2]], near: 1 },
    {
      t: 'turned',
      at: [-7,31],
      slot: 'trim',
      color: 'd8d5cc',
      n: 8,
      layers: [[0.5,0.55],[2.4,0.62],[2.9,0.45],[3.1,0.25],[3.3,0.34],[3.75,0.34],[4.1,0.14],[4.5,0]],
      near: 1
    },
    { t: 'boxes', slot: 'base', color: 'b4b0a6', at: [[7,0,31,1.2,0.5,1.2]], near: 1 },
    {
      t: 'turned',
      at: [7,31],
      slot: 'trim',
      color: 'd8d5cc',
      n: 8,
      layers: [[0.5,0.55],[2.4,0.62],[2.9,0.45],[3.1,0.25],[3.3,0.34],[3.75,0.34],[4.1,0.14],[4.5,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8d5cc',
      at: [[-11,0.2,23,1,0.3,2.6],[-11,1.3,23,0.7,0.9,2],[-11,0.5,22.3,0.55,0.85,0.3],[-11,0.5,23.7,0.55,0.85,0.3],[-11,2,23.95,0.45,1.1,0.55],[-11,2.7,24.35,0.4,0.5,0.9]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8d5cc',
      at: [[11,0.2,23,1,0.3,2.6],[11,1.3,23,0.7,0.9,2],[11,0.5,22.3,0.55,0.85,0.3],[11,0.5,23.7,0.55,0.85,0.3],[11,2,23.95,0.45,1.1,0.55],[11,2.7,24.35,0.4,0.5,0.9]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8d5cc',
      at: [[-11,0.2,29,1,0.3,2.6],[-11,1.3,29,0.7,0.9,2],[-11,0.5,28.3,0.55,0.85,0.3],[-11,0.5,29.7,0.55,0.85,0.3],[-11,2,29.95,0.45,1.1,0.55],[-11,2.7,30.35,0.4,0.5,0.9]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8d5cc',
      at: [[11,0.2,29,1,0.3,2.6],[11,1.3,29,0.7,0.9,2],[11,0.5,28.3,0.55,0.85,0.3],[11,0.5,29.7,0.55,0.85,0.3],[11,2,29.95,0.45,1.1,0.55],[11,2.7,30.35,0.4,0.5,0.9]],
      near: 1
    },
    {
      t: 'turned',
      at: [0,23],
      slot: 'trim',
      color: 'd8d5cc',
      n: 8,
      layers: [[0,0.9],[0.5,0.9],[0.6,0.35],[2,0.35],[2.1,0.75],[3,0.75],[3.1,1.1],[3.8,0.25],[4.4,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8d5cc',
      at: [[-1.2,0,17.8,0.4,0.9,0.9],[1.2,0,17.8,0.4,0.9,0.9],[0,0.9,17.8,3.4,0.3,1.5]]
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
