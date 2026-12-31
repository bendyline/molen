// Royal Mews: The Royal Mews at Buckingham Palace: two-storey ranges of yellow-buff brick with arched ground-floor doors, black iron balconies and slate roofs round a large court, entered from Buckingham Palace Road through a Doric arch with a small clock tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_mews',
  title: 'Royal Mews',
  anchor: [-0.14416174,51.49901186],
  heading: -59.534,
  description: 'The Royal Mews at Buckingham Palace: two-storey ranges of yellow-buff brick with arched ground-floor doors, black iron balconies and slate roofs round a large court, entered from Buckingham Palace Road through a Doric arch with a small clock tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'bfa476', trim: 'd8d0bc', roof: '5e626a', base: '968a70', glass: '34424c', door: '5a2a26' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-81.4,-35],[-7.9,-35],[-7.9,-50.5],[-81.4,-50.8]] },
      h: 8.8,
      floors: [4.6,4.2],
      face: {
        bay: 3.8,
        w: 1.4,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2, h: 0.66 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { ring: [[-82,24.5],[-63.6,24.5],[-63.6,-34.8],[-81.6,-34.8]] },
      h: 9.1,
      floors: [4.6,4.2],
      face: {
        bay: 3.8,
        w: 1.4,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2, h: 0.66 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { ring: [[-79,32.5],[-7.4,32.4],[-7.4,24],[-79.2,24.1]] },
      h: 8.5,
      floors: [4.6,4.2],
      face: {
        bay: 3.8,
        w: 1.4,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2, h: 0.66 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { ring: [[-7.6,32.4],[11.5,32],[11.5,-36.6],[6.8,-50.5],[-7.8,-50.4]] },
      h: 9.4,
      floors: [4.6,4.2],
      face: {
        bay: 3.8,
        w: 1.4,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2, h: 0.66 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { ring: [[11.4,32],[5,38],[7.3,46.9],[39,41.2],[39,12],[27,5],[11.4,-3]] },
      h: 9.7,
      floors: [4.6,4.2],
      face: {
        bay: 3.8,
        w: 1.4,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2, h: 0.66 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { ring: [[39.2,41.2],[75.5,40],[76,22],[82,15],[76,7],[71,6],[51.5,13.4],[39.2,12]] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.8, h: 0.66 },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { ring: [[-63.5,48.8],[-43.4,50.8],[-43.3,32.6],[-63.6,32.7]] },
      h: 8.2,
      floors: [4.6,4.2],
      face: {
        bay: 3.8,
        w: 1.4,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2, h: 0.66 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { ring: [[-22.9,51.1],[-3.6,48.8],[-3.7,32.6],[-23.5,32.6]] },
      h: 8.2,
      floors: [4.6,4.2],
      face: {
        bay: 3.8,
        w: 1.4,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.8, w: 2, h: 0.66 } }
      },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'rods',
      near: 1,
      color: '1c1e20',
      lines: [
        [[-62.5,5.7,-34.4],[-62.4,5.7,23.9],0.07],
        [[-62.5,4.7,-34.4],[-62.4,4.7,23.9],0.22],
        [[-63.3,5.7,23],[-7.5,5.7,23],0.07],
        [[-63.3,4.7,23],[-7.5,4.7,23],0.22]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '1c1e20',
      lines: [
        [[-63.4,5.7,-33.5],[-33,5.7,-34.1],0.07],
        [[-63.4,4.7,-33.5],[-33,4.7,-34.1],0.22],
        [[-33,5.7,-34.1],[-7.9,5.7,-33.1],0.07],
        [[-33,4.7,-34.1],[-7.9,4.7,-33.1],0.22]
      ]
    },
    {
      t: 'gate',
      at: [-33.2,34.6],
      w: 19.4,
      h: 9.6,
      thick: 4.6,
      arches: [{"w":5,"h":7},{"w":2,"h":4,"u":0.14},{"w":2,"h":4,"u":0.86}],
      slot: 'trim',
      color: 'd4ccb8',
      cornice: 'classical'
    },
    { t: 'column', at: [-40.400000000000006,37.6], h: 7.6, r: 0.5, order: 'doric', color: 'd4ccb8' },
    { t: 'column', at: [-36.800000000000004,37.6], h: 7.6, r: 0.5, order: 'doric', color: 'd4ccb8' },
    { t: 'column', at: [-29.6,37.6], h: 7.6, r: 0.5, order: 'doric', color: 'd4ccb8' },
    { t: 'column', at: [-26.000000000000004,37.6], h: 7.6, r: 0.5, order: 'doric', color: 'd4ccb8' },
    { t: 'box', at: [-33.2,7.6,37.4], size: [16.4,1.1,1.6], color: 'd4ccb8' },
    {
      t: 'tower',
      at: [-33.2,33.6],
      w: 4.2,
      h: 14.6,
      stages: [1],
      belfry: false,
      top: 'none',
      slot: 'trim',
      color: 'd4ccb8'
    },
    { t: 'clock', at: [-33.2,35.8], y: 12.6, r: 1.05, deg: 0 },
    { t: 'clock', at: [-33.2,31.4], y: 12.6, r: 1.05, deg: 180 },
    {
      t: 'dome',
      at: [-33.2,33.6],
      y: 14.5,
      r: 1.7,
      n: 8,
      columns: 8,
      drum: 2.2,
      rise: 1.7,
      lantern: 0.7,
      lanternR: 0.4,
      finial: 'spire',
      finialH: 1.4,
      dome: '6c7478'
    },
    {
      t: 'chimneys',
      near: 1,
      at: [[-74,-43,13,2,0.9],[-52,-43,13,2,0.9],[-30,-43,13,2,0.9],[-73,-15,13,0.9,2],[-73,10,13,0.9,2],[-50,28,12.4,2,0.9],[-18,28,12.4,2,0.9],[2,-15,13.4,0.9,2],[2,15,13.4,0.9,2],[30,26,14,2,0.9],[58,26,13,2,0.9]],
      color: 'a8906a'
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
