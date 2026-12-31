// Taichung Power Plant: The coal power station on the shore at Taichung: a row of eight tan and salmon boiler houses with lower halls before them, a long turbine hall behind and five very tall chimneys painted blue, salmon, green-grey, white and pink.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taichung_power_plant',
  title: 'Taichung Power Plant',
  anchor: [120.4846988,24.2132305],
  heading: -0.376391,
  description: 'The coal power station on the shore at Taichung: a row of eight tan and salmon boiler houses with lower halls before them, a long turbine hall behind and five very tall chimneys painted blue, salmon, green-grey, white and pink.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'b89270',
    wall2: 'c4b49a',
    trim: 'b8b4aa',
    roof: '8e857a',
    roof2: 'a8a69e',
    base: '8a7e70',
    glass: '5a625f',
    door: '5a5a56'
  },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'membrane', roof2: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [255.8,-276.3,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [255.8,-175.3,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [255.8,-60.3,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [255.8,44.7,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [255.8,130.7,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [255.8,241.7,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [255.8,360.7,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [255.8,474.7,70,60,0] },
      h: 62,
      floors: 4,
      face: { style: 'ribbon', h: 0.16 },
      base: false,
      cornice: 'band',
      corniceColor: '9a6e56',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [298.05,-276.3,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [298.05,-175.3,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [298.05,-60.3,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [298.05,44.7,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [298.05,130.7,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [298.05,241.7,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [298.05,360.7,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [298.05,474.7,14.5,48,0] },
      y: 0.02,
      h: 34,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [190.3,-269.3,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [190.3,-168.3,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [190.3,-53.3,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [190.3,51.7,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [190.3,137.7,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [190.3,248.7,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [190.3,367.7,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [190.3,481.7,43,42,0] },
      h: 30,
      floors: 2,
      face: { style: 'slits', bay: 8, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [326.8,98.7,34,834,0] },
      y: 0.02,
      h: 32,
      floors: 2,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.25 },
      roof: { type: 'gable', pitch: 10, slot: 'roof2' }
    },
    {
      of: { rect: [0.3,-0.3,39,122,0] },
      h: 16,
      floors: 3,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.3 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [537.8,235.7,17,334,0] },
      h: 14,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'gable', pitch: 14, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'turned',
      slot: 'trim',
      at: [80.8,427.7],
      n: 10,
      capBottom: false,
      color: '7ea2bc',
      layers: [[0,14.374999999999998],[145.7,10.5]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [80.8,427.7],
      n: 10,
      capBottom: false,
      color: 'b8c8d2',
      layers: [[145.7,10.5],[178.6,9.875]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [80.8,427.7],
      n: 10,
      capBottom: false,
      color: '7ea2bc',
      layers: [[178.6,9.875],[211.5,9.375]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [80.8,427.7],
      n: 10,
      capBottom: false,
      color: 'd6d2ca',
      layers: [[211.5,9.375],[235,9]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      at: [80.8,427.7],
      n: 10,
      color: '57534e',
      capBottom: false,
      layers: [[232,10],[235.3,9.75]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [83.8,194.7],
      n: 10,
      capBottom: false,
      color: 'c98e74',
      layers: [[0,14.374999999999998],[145.7,10.5]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [83.8,194.7],
      n: 10,
      capBottom: false,
      color: 'dcc2b0',
      layers: [[145.7,10.5],[178.6,9.875]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [83.8,194.7],
      n: 10,
      capBottom: false,
      color: 'c98e74',
      layers: [[178.6,9.875],[211.5,9.375]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [83.8,194.7],
      n: 10,
      capBottom: false,
      color: 'd6d2ca',
      layers: [[211.5,9.375],[235,9]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      at: [83.8,194.7],
      n: 10,
      color: '57534e',
      capBottom: false,
      layers: [[232,10],[235.3,9.75]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [121.8,1.7],
      n: 10,
      capBottom: false,
      color: '8d9891',
      layers: [[0,12.649999999999999],[145.7,9.24]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [121.8,1.7],
      n: 10,
      capBottom: false,
      color: 'bcc2ba',
      layers: [[145.7,9.24],[178.6,8.690000000000001]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [121.8,1.7],
      n: 10,
      capBottom: false,
      color: '8d9891',
      layers: [[178.6,8.690000000000001],[211.5,8.25]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [121.8,1.7],
      n: 10,
      capBottom: false,
      color: 'd6d2ca',
      layers: [[211.5,8.25],[235,7.92]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      at: [121.8,1.7],
      n: 10,
      color: '57534e',
      capBottom: false,
      layers: [[232,8.8],[235.3,8.58]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [118.8,-117.3],
      n: 10,
      capBottom: false,
      color: 'cfd0ca',
      layers: [[0,8.625],[124,6.3]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [118.8,-117.3],
      n: 10,
      capBottom: false,
      color: '8aa090',
      layers: [[124,6.3],[152,5.925000000000001]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [118.8,-117.3],
      n: 10,
      capBottom: false,
      color: 'cfd0ca',
      layers: [[152,5.925000000000001],[180,5.625]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [118.8,-117.3],
      n: 10,
      capBottom: false,
      color: 'd6d2ca',
      layers: [[180,5.625],[200,5.3999999999999995]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      at: [118.8,-117.3],
      n: 10,
      color: '57534e',
      capBottom: false,
      layers: [[197,6],[200.3,5.8500000000000005]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [123.8,-218.3],
      n: 10,
      capBottom: false,
      color: 'c27a7e',
      layers: [[0,14.374999999999998],[145.7,10.5]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [123.8,-218.3],
      n: 10,
      capBottom: false,
      color: 'dcc6c2',
      layers: [[145.7,10.5],[178.6,9.875]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [123.8,-218.3],
      n: 10,
      capBottom: false,
      color: 'c27a7e',
      layers: [[178.6,9.875],[211.5,9.375]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [123.8,-218.3],
      n: 10,
      capBottom: false,
      color: 'd6d2ca',
      layers: [[211.5,9.375],[235,9]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      at: [123.8,-218.3],
      n: 10,
      color: '57534e',
      capBottom: false,
      layers: [[232,10],[235.3,9.75]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,-276.3,9,7,22],[145.8,10,-270.3,46,5,8]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,-175.3,9,7,22],[145.8,10,-169.3,46,5,8]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,-60.3,9,7,22],[145.8,10,-54.3,46,5,8]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,44.7,9,7,22],[145.8,10,50.7,46,5,8]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,130.7,9,7,22],[145.8,10,136.7,46,5,8]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,241.7,9,7,22],[145.8,10,247.7,46,5,8]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,360.7,9,7,22],[145.8,10,366.7,46,5,8]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'a9a59a', at: [[216.3,14,474.7,9,7,22],[145.8,10,480.7,46,5,8]] }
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
