// Trinity Monastery, Chernihiv: The Trinity Cathedral of the Trinity Monastery in Chernihiv: a tall white Baroque church with green roofs and seven green pear-shaped domes, a great central dome on a high drum, four smaller ones round it and two on the west towers, each with a lantern and gilt cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trinity_monastery_chernihiv',
  title: 'Trinity Monastery, Chernihiv',
  anchor: [31.2804356,51.4774156],
  heading: 57,
  description: 'The Trinity Cathedral of the Trinity Monastery in Chernihiv: a tall white Baroque church with green roofs and seven green pear-shaped domes, a great central dome on a high drum, four smaller ones round it and two on the west towers, each with a lantern and gilt cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-12.44,21.56],[13.45,21.3],[13.1,-20.84],[-13.05,-20.53]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'eeebe2', trim: 'f8f6ee', roof: '27664f', base: 'c9c4b8', glass: '303a40', door: '5a4632', gold: 'd4ac4a' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      grow: -0.6,
      h: 15.5,
      floors: [8,7.5],
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.6, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch' },
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 4.6, w: 0.8, d: 0.3 },
      roof: { type: 'hip', pitch: 16, over: 0.35 }
    },
    {
      of: { rect: [0,-1,13,39,0] },
      y: 15.5,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.55, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch' },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.35, gableColor: 'eeebe2' }
    },
    {
      of: { rect: [0,-1,25.4,12,0] },
      y: 15.54,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.55, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch' },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.35, gableColor: 'eeebe2' }
    },
    {
      of: { rect: [0,-1,13.4,13.4,0] },
      y: 20.1,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.2, h: 0.55, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch' },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { rect: [-9.3,17.4,6.8,6.8,0] },
      y: 0.03,
      h: 22,
      floors: [8,7.5,6.5],
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.55, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch' },
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 6, w: 0.7, d: 0.25 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [9.3,17.4,6.8,6.8,0] },
      y: 0.05,
      h: 22,
      floors: [8,7.5,6.5],
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.55, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch' },
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 6, w: 0.7, d: 0.25 },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-9.3,17.4,3.1,8,22.5] },
      y: 22,
      h: 4.5,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 0.8, h: 0.6, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch', edge: 0.15 },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [9.3,17.4,3.1,8,22.5] },
      y: 22.02,
      h: 4.5,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 0.8, h: 0.6, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch', edge: 0.15 },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { apse: [0,-19.8,4.6,-90,8,0] },
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.5, trim: 'f8f6ee', frame: 'f8f6ee', surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'cone', rise: 3, over: 0.3 }
    },
    {
      of: { circle: [0,-1,6.2,8,22.5] },
      y: 25,
      h: 11,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.774,
        w: 2.108,
        h: 0.62,
        trim: 'f8f6ee',
        frame: 'f8f6ee',
        surround: 'arch',
        edge: 0.1,
        sillAt: 0.18
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'onion', rise: 9.610000000000001, over: 0.25, color: '2f7a62' }
    },
    {
      of: { circle: [0,-1,2.2319999999999998,8,22.5] },
      y: 44.99,
      h: 4.4639999999999995,
      floors: 1,
      face: { style: 'ribbon', bay: 1.8599999999999999, w: 0.744, h: 0.6, sillAt: 0.15, edge: 0.05 },
      base: false,
      cornice: 'simple',
      roof: { type: 'onion', rise: 4.0920000000000005, over: 0.12, color: '2f7a62' }
    },
    {
      of: { circle: [-8.6,7.6,2.6,8,22.5] },
      y: 20.4,
      h: 6.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.0020000000000002,
        w: 0.8840000000000001,
        h: 0.62,
        trim: 'f8f6ee',
        frame: 'f8f6ee',
        surround: 'arch',
        edge: 0.1,
        sillAt: 0.18
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'onion', rise: 4.03, over: 0.25, color: '2f7a62' }
    },
    {
      near: 1,
      of: { circle: [-8.6,7.6,0.9359999999999999,8,22.5] },
      y: 30.569999999999997,
      h: 1.8719999999999999,
      floors: 1,
      face: { style: 'ribbon', bay: 0.78, w: 0.312, h: 0.6, sillAt: 0.15, edge: 0.05 },
      base: false,
      cornice: 'simple',
      roof: { type: 'onion', rise: 1.7160000000000002, over: 0.12, color: '2f7a62' }
    },
    {
      of: { circle: [-8.6,-10.4,2.6,8,22.5] },
      y: 20.4,
      h: 6.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.0020000000000002,
        w: 0.8840000000000001,
        h: 0.62,
        trim: 'f8f6ee',
        frame: 'f8f6ee',
        surround: 'arch',
        edge: 0.1,
        sillAt: 0.18
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'onion', rise: 4.03, over: 0.25, color: '2f7a62' }
    },
    {
      near: 1,
      of: { circle: [-8.6,-10.4,0.9359999999999999,8,22.5] },
      y: 30.569999999999997,
      h: 1.8719999999999999,
      floors: 1,
      face: { style: 'ribbon', bay: 0.78, w: 0.312, h: 0.6, sillAt: 0.15, edge: 0.05 },
      base: false,
      cornice: 'simple',
      roof: { type: 'onion', rise: 1.7160000000000002, over: 0.12, color: '2f7a62' }
    },
    {
      of: { circle: [8.6,7.6,2.6,8,22.5] },
      y: 20.4,
      h: 6.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.0020000000000002,
        w: 0.8840000000000001,
        h: 0.62,
        trim: 'f8f6ee',
        frame: 'f8f6ee',
        surround: 'arch',
        edge: 0.1,
        sillAt: 0.18
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'onion', rise: 4.03, over: 0.25, color: '2f7a62' }
    },
    {
      near: 1,
      of: { circle: [8.6,7.6,0.9359999999999999,8,22.5] },
      y: 30.569999999999997,
      h: 1.8719999999999999,
      floors: 1,
      face: { style: 'ribbon', bay: 0.78, w: 0.312, h: 0.6, sillAt: 0.15, edge: 0.05 },
      base: false,
      cornice: 'simple',
      roof: { type: 'onion', rise: 1.7160000000000002, over: 0.12, color: '2f7a62' }
    },
    {
      of: { circle: [8.6,-10.4,2.6,8,22.5] },
      y: 20.4,
      h: 6.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.0020000000000002,
        w: 0.8840000000000001,
        h: 0.62,
        trim: 'f8f6ee',
        frame: 'f8f6ee',
        surround: 'arch',
        edge: 0.1,
        sillAt: 0.18
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'onion', rise: 4.03, over: 0.25, color: '2f7a62' }
    },
    {
      near: 1,
      of: { circle: [8.6,-10.4,0.9359999999999999,8,22.5] },
      y: 30.569999999999997,
      h: 1.8719999999999999,
      floors: 1,
      face: { style: 'ribbon', bay: 0.78, w: 0.312, h: 0.6, sillAt: 0.15, edge: 0.05 },
      base: false,
      cornice: 'simple',
      roof: { type: 'onion', rise: 1.7160000000000002, over: 0.12, color: '2f7a62' }
    },
    {
      of: { circle: [-9.3,17.4,2.7,8,22.5] },
      y: 26.5,
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.079,
        w: 0.9180000000000001,
        h: 0.62,
        trim: 'f8f6ee',
        frame: 'f8f6ee',
        surround: 'arch',
        edge: 0.1,
        sillAt: 0.18
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'onion', rise: 4.1850000000000005, over: 0.25, color: '2f7a62' }
    },
    {
      of: { circle: [-9.3,17.4,0.972,8,22.5] },
      y: 36.015,
      h: 1.944,
      floors: 1,
      face: { style: 'ribbon', bay: 0.81, w: 0.324, h: 0.6, sillAt: 0.15, edge: 0.05 },
      base: false,
      cornice: 'simple',
      roof: { type: 'onion', rise: 1.7820000000000003, over: 0.12, color: '2f7a62' }
    },
    {
      of: { circle: [9.3,17.4,2.7,8,22.5] },
      y: 26.5,
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.079,
        w: 0.9180000000000001,
        h: 0.62,
        trim: 'f8f6ee',
        frame: 'f8f6ee',
        surround: 'arch',
        edge: 0.1,
        sillAt: 0.18
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'onion', rise: 4.1850000000000005, over: 0.25, color: '2f7a62' }
    },
    {
      of: { circle: [9.3,17.4,0.972,8,22.5] },
      y: 36.015,
      h: 1.944,
      floors: 1,
      face: { style: 'ribbon', bay: 0.81, w: 0.324, h: 0.6, sillAt: 0.15, edge: 0.05 },
      base: false,
      cornice: 'simple',
      roof: { type: 'onion', rise: 1.7820000000000003, over: 0.12, color: '2f7a62' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'turned',
      at: [0,-1],
      layers: [[53.05,0.256],[53.93,0.544],[54.809999999999995,0.07]],
      color: 'd4ac4a',
      n: 8
    },
    { near: 1, t: 'finial', at: [0,-1], y: 54.65, kind: 'cross' },
    {
      near: 1,
      t: 'turned',
      at: [-8.6,7.6],
      layers: [[33.949999999999996,0.16],[34.49999999999999,0.34],[35.05,0.07]],
      color: 'd4ac4a',
      n: 8
    },
    { near: 1, t: 'finial', at: [-8.6,7.6], y: 34.949999999999996, kind: 'cross' },
    {
      near: 1,
      t: 'turned',
      at: [-8.6,-10.4],
      layers: [[33.949999999999996,0.16],[34.49999999999999,0.34],[35.05,0.07]],
      color: 'd4ac4a',
      n: 8
    },
    { near: 1, t: 'finial', at: [-8.6,-10.4], y: 34.949999999999996, kind: 'cross' },
    {
      near: 1,
      t: 'turned',
      at: [8.6,7.6],
      layers: [[33.949999999999996,0.16],[34.49999999999999,0.34],[35.05,0.07]],
      color: 'd4ac4a',
      n: 8
    },
    { near: 1, t: 'finial', at: [8.6,7.6], y: 34.949999999999996, kind: 'cross' },
    {
      near: 1,
      t: 'turned',
      at: [8.6,-10.4],
      layers: [[33.949999999999996,0.16],[34.49999999999999,0.34],[35.05,0.07]],
      color: 'd4ac4a',
      n: 8
    },
    { near: 1, t: 'finial', at: [8.6,-10.4], y: 34.949999999999996, kind: 'cross' },
    {
      near: 1,
      t: 'turned',
      at: [-9.3,17.4],
      layers: [[39.525000000000006,0.16],[40.075,0.34],[40.62500000000001,0.07]],
      color: 'd4ac4a',
      n: 8
    },
    { near: 1, t: 'finial', at: [-9.3,17.4], y: 40.525000000000006, kind: 'cross' },
    {
      near: 1,
      t: 'turned',
      at: [9.3,17.4],
      layers: [[39.525000000000006,0.16],[40.075,0.34],[40.62500000000001,0.07]],
      color: 'd4ac4a',
      n: 8
    },
    { near: 1, t: 'finial', at: [9.3,17.4], y: 40.525000000000006, kind: 'cross' },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 9, h: 5.4, thick: 0.6, finial: 'cross' },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.2, head: 'round', hood: 'pediment', surround: 'f8f6ee', color: '5a4632' },
    { near: 1, t: 'turned', at: [-4.6,21.4], layers: [[0,0.5],[0.8,0.36],[7,0.3],[7.5,0.5]], color: 'eeebe2', n: 8 },
    { near: 1, t: 'turned', at: [-2,21.4], layers: [[0,0.5],[0.8,0.36],[7,0.3],[7.5,0.5]], color: 'eeebe2', n: 8 },
    { near: 1, t: 'turned', at: [2,21.4], layers: [[0,0.5],[0.8,0.36],[7,0.3],[7.5,0.5]], color: 'eeebe2', n: 8 },
    { near: 1, t: 'turned', at: [4.6,21.4], layers: [[0,0.5],[0.8,0.36],[7,0.3],[7.5,0.5]], color: 'eeebe2', n: 8 },
    { t: 'box', at: [0,7.5,21.3], size: [10.4,0.8,1.2], color: 'eeebe2', near: 1 }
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
