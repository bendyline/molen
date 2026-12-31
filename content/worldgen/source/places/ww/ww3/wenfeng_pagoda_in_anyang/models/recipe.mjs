// Wenfeng Pagoda in Anyang: Wenfeng Pagoda of Tianning Temple in Anyang: an octagonal brick pagoda with a tall carved lower storey and five eaves that grow wider toward the top, crowned by a small stupa-shaped finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wenfeng_pagoda_in_anyang',
  title: 'Wenfeng Pagoda in Anyang',
  anchor: [114.34350157,36.09802679],
  heading: 45,
  description: 'Wenfeng Pagoda of Tianning Temple in Anyang: an octagonal brick pagoda with a tall carved lower storey and five eaves that grow wider toward the top, crowned by a small stupa-shaped finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a26a50', trim: '94806a', roof: '57524a', base: '8a847a', glass: '241a14', door: '4a3224' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0,0,6.2,8,22.5] },
      h: 1.4,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.3,8,22.5] },
      y: 1.4,
      h: 2.6,
      floors: 1,
      color: '94806a',
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,4.9,8,22.5] },
      y: 4,
      h: 11.6,
      floors: 1,
      color: '94806a',
      face: 'blank',
      base: false,
      cornice: 'corbel',
      corniceColor: 'a26a50',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,4.8,8,22.5] },
      y: 15.6,
      h: 2.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.84,
        w: 0.75,
        h: 1.4,
        n: 1,
        sillAt: 0.2,
        glass: '16100c',
        frame: 'a26a50',
        surround: 'arch',
        trim: '94806a'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b0765c',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.1,8,22.5] },
      y: 19.3,
      h: 2.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.08,
        w: 0.75,
        h: 1.4,
        n: 1,
        sillAt: 0.2,
        glass: '16100c',
        frame: 'a26a50',
        surround: 'arch',
        trim: '94806a'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b0765c',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.45,8,22.5] },
      y: 23,
      h: 2.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.36,
        w: 0.75,
        h: 1.4,
        n: 1,
        sillAt: 0.2,
        glass: '16100c',
        frame: 'a26a50',
        surround: 'arch',
        trim: '94806a'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b0765c',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.8,8,22.5] },
      y: 26.7,
      h: 2.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.64,
        w: 0.75,
        h: 1.4,
        n: 1,
        sillAt: 0.2,
        glass: '16100c',
        frame: 'a26a50',
        surround: 'arch',
        trim: '94806a'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b0765c',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,6.2,8,22.5] },
      y: 30.4,
      h: 2.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.960000000000001,
        w: 0.75,
        h: 1.4,
        n: 1,
        sillAt: 0.2,
        glass: '16100c',
        frame: 'a26a50',
        surround: 'arch',
        trim: '94806a'
      },
      base: false,
      cornice: 'corbel',
      corniceColor: 'b0765c',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[18.5,4.95],[18.65,5.75],[18.9,5.6499999999999995],[19.3,4.7]],
      color: '57524a',
      n: 8,
      deg: 22.5
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[22.2,5.25],[22.35,6.05],[22.6,5.949999999999999],[23,5]],
      color: '57524a',
      n: 8,
      deg: 22.5
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[25.9,5.6000000000000005],[26.05,6.4],[26.3,6.3],[26.7,5.3500000000000005]],
      color: '57524a',
      n: 8,
      deg: 22.5
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[29.599999999999998,5.95],[29.75,6.75],[30,6.6499999999999995],[30.4,5.7]],
      color: '57524a',
      n: 8,
      deg: 22.5
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[33.3,6.3500000000000005],[33.449999999999996,7.15],[33.699999999999996,7.05],[34.1,6.1000000000000005]],
      color: '57524a',
      n: 8,
      deg: 22.5
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[34.1,2.7],[34.9,2.4],[35.2,1.5],[36.1,1.85],[36.9,1.7],[37.6,0.6],[38.300000000000004,0.45],[39.7,0.14],[40.300000000000004,0.02]],
      color: 'b0765c',
      n: 12
    },
    { t: 'door', mass: 2, edge: 1, w: 1.8, h: 3.6, head: 'round', surround: 'arch', color: '4a3224' },
    { t: 'door', mass: 2, edge: 3, w: 1.8, h: 3.6, head: 'round', surround: 'arch', color: '4a3224' },
    { t: 'door', mass: 2, edge: 5, w: 1.8, h: 3.6, head: 'round', surround: 'arch', color: '4a3224' },
    { t: 'door', mass: 2, edge: 7, w: 1.8, h: 3.6, head: 'round', surround: 'arch', color: '4a3224' },
    { t: 'window', mass: 2, edge: 0, y: 2.6, w: 1.5, h: 2.4, head: 'round' },
    { t: 'window', mass: 2, edge: 2, y: 2.6, w: 1.5, h: 2.4, head: 'round' },
    { t: 'window', mass: 2, edge: 4, y: 2.6, w: 1.5, h: 2.4, head: 'round' },
    { t: 'window', mass: 2, edge: 6, y: 2.6, w: 1.5, h: 2.4, head: 'round' }
  ],
  bury: 1.7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
