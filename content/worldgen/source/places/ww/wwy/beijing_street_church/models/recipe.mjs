// Beijing Street Church: The church built by Danish Lutherans in Dalian in the early twentieth century: a red brick hall with round-arched windows in pale frames and a square front tower with brick piers and a steep pale pyramid roof with a cross. No photograph and no outline were at hand; the general form follows the description, the size and the exact spot are estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beijing_street_church',
  title: 'Beijing Street Church',
  anchor: [121.6121623,38.9194485],
  heading: 0.200713,
  description: 'The church built by Danish Lutherans in Dalian in the early twentieth century: a red brick hall with round-arched windows in pale frames and a square front tower with brick piers and a steep pale pyramid roof with a cross. No photograph and no outline were at hand; the general form follows the description, the size and the exact spot are estimated.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a35543',
    wall2: '93493a',
    trim: 'ded6c4',
    roof: '8f5648',
    roof2: 'b3beb2',
    base: '9a9388',
    glass: '3f4a50',
    door: '6a4330'
  },
  mat: {
    wall: 'brick',
    wall2: 'brick',
    trim: 'stone_limestone',
    roof: 'tile_flat',
    roof2: 'metal_standing_seam',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [0,-2.4,12.4,20,0] },
      h: 6.8,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 3.5,
        w: 1.35,
        h: 0.56,
        sillAt: 0.24,
        head: 'round',
        lights: [2,5],
        surround: 'arch',
        trim: 'ded6c4',
        frame: 'e9e4d6'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.8 },
      cornice: 'corbel',
      corniceColor: '93493a',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.1, verge: 'coped' }
    },
    {
      of: { apse: [0,-12.3,3.6,180,8,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'romanesque', bay: 2.6, w: 0.9, h: 0.5, sillAt: 0.3, head: 'round', surround: 'arch', trim: 'ded6c4' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3 }
    },
    {
      of: { rect: [-5,9.4,3.4,4.2,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3, w: 0.8, h: 0.44, head: 'round', surround: 'arch', trim: 'ded6c4' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.6, down: 0, over: 0.1 }
    },
    {
      of: { rect: [5,9.4,3.4,4.2,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3, w: 0.8, h: 0.44, head: 'round', surround: 'arch', trim: 'ded6c4' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.6, down: 0, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0,9.6],
      w: 5.4,
      d: 5.4,
      n: 4,
      h: 14.4,
      stages: [5,4,5],
      shrink: 1,
      belfry: { n: 2, w: 0.95, h: 2.5 },
      buttress: true,
      top: 'pyramid',
      topH: 6.8,
      topColor: 'b3beb2',
      finial: 'cross'
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '93493a',
      at: [[-2.62,0,6.98,0.8,14.2,0.8,0],[-2.62,0,12.22,0.8,14.2,0.8,0],[2.62,0,6.98,0.8,14.2,0.8,0],[2.62,0,12.22,0.8,14.2,0.8,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'ded6c4', at: [[0,9.05,9.6,5.75,0.24,5.75,0],[0,14.1,9.6,6.2,0.34,6.2,0]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall2',
      color: '93493a',
      at: [[-1.9,13.6,12.42,0.34,0.5,0.3,0],[-1.14,13.6,12.42,0.34,0.5,0.3,0],[-0.38,13.6,12.42,0.34,0.5,0.3,0],[0.38,13.6,12.42,0.34,0.5,0.3,0],[1.14,13.6,12.42,0.34,0.5,0.3,0],[1.9,13.6,12.42,0.34,0.5,0.3,0]]
    },
    { near: 1, t: 'rose', mass: 0, edge: 2, y: 8.6, r: 1.1, petals: 6 },
    { t: 'door', mass: 0, edge: 1, x: 3.4, w: 1.2, h: 2.3, color: '6a4330' },
    { t: 'boxes', slot: 'trim', color: 'ded6c4', at: [[0,0.3,12.36,2.5,3.1,0.22,0],[0,0,13.1,3.6,0.3,1.8,0]] },
    { t: 'boxes', slot: 'door', color: '6a4330', at: [[0,0.34,12.42,1.8,2.75,0.24,0]] },
    { t: 'boxes', slot: 'trim', color: 'ded6c4', at: [[0,5.75,12.34,1.7,2.45,0.2,0]] },
    { t: 'boxes', slot: 'glass', color: '3f4a50', at: [[0,6,12.4,1.15,1.95,0.2,0]] }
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
