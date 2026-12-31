// Sancaktar Hayrettin Mosque: The Sancaktar Hayrettin Mosque in Samatya: a small eight-sided Byzantine chapel of rough stone banded with brick, blind brick arches with windows, a low eight-sided tiled roof and a brick minaret with a stone gallery.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sancaktar_hayrettin_mosque',
  title: 'Sancaktar Hayrettin Mosque',
  anchor: [28.9346429,41.002768],
  heading: 90,
  description: 'The Sancaktar Hayrettin Mosque in Samatya: a small eight-sided Byzantine chapel of rough stone banded with brick, blind brick arches with windows, a low eight-sided tiled roof and a brick minaret with a stone gallery.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '96715e', trim: 'b98870', roof: '94604a', base: '8e8474', glass: '39516a', door: '2f4a66' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  gutter: false,
  masses: [
    {
      of: {
        ring: [[3.2719433467215184,7.699170002971502],[-3.2719433467215175,7.699170002971502],[-7.899170002971502,3.0719433467215187],[-7.899170002971503,-3.4719433467215173],[-3.271943346721523,-8.0991700029715],[3.2719433467215198,-8.099170002971501],[7.8991700029715,-3.4719433467215235],[7.899170002971502,3.071943346721519]]
      },
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.3, out: 0.14, color: '8e8474' },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 2.6, over: 0.5, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 1, w: 4.3, y: 1.7, h: 2.5, d: 0.07, color: 'a8735c' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      y: 2,
      w: 1.35,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'b4765c',
      glass: '39516a',
      lights: [3,5]
    },
    { t: 'relief', mass: 0, edge: 2, w: 4.3, y: 1.7, h: 2.5, d: 0.07, color: 'a8735c' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 2,
      w: 1.35,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'b4765c',
      glass: '39516a',
      lights: [3,5]
    },
    { t: 'relief', mass: 0, edge: 3, w: 4.3, y: 1.7, h: 2.5, d: 0.07, color: 'a8735c' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      y: 2,
      w: 1.35,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'b4765c',
      glass: '39516a',
      lights: [3,5]
    },
    { t: 'relief', mass: 0, edge: 4, w: 4.3, y: 1.7, h: 2.5, d: 0.07, color: 'a8735c' },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      y: 2,
      w: 1.35,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'b4765c',
      glass: '39516a',
      lights: [3,5]
    },
    { t: 'relief', mass: 0, edge: 5, w: 4.3, y: 1.7, h: 2.5, d: 0.07, color: 'a8735c' },
    {
      t: 'window',
      mass: 0,
      edge: 5,
      y: 2,
      w: 1.35,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'b4765c',
      glass: '39516a',
      lights: [3,5]
    },
    { t: 'relief', mass: 0, edge: 6, w: 4.3, y: 1.7, h: 2.5, d: 0.07, color: 'a8735c' },
    {
      t: 'window',
      mass: 0,
      edge: 6,
      y: 2,
      w: 1.35,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'b4765c',
      glass: '39516a',
      lights: [3,5]
    },
    { t: 'relief', mass: 0, edge: 7, w: 4.3, y: 1.7, h: 2.5, d: 0.07, color: 'a8735c' },
    {
      t: 'window',
      mass: 0,
      edge: 7,
      y: 2,
      w: 1.35,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      trim: 'b4765c',
      glass: '39516a',
      lights: [3,5]
    },
    { t: 'bands', mass: 0, ys: [1.5,2.3,3.1,5.4,6], h: 0.28, d: 0.03, color: 'c4b7a0', near: 1 },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.4 },
    { t: 'box', at: [5.6,0,8.4], size: [5.2,2.7,3], slot: 'base', color: '8e8474' },
    { t: 'box', at: [5.6,2.7,8.5], size: [5.8,0.16,3.6], color: '7c7e7c' },
    { t: 'box', at: [-7.4,0,3], size: [2.375,4.2,2.375], slot: 'wall', color: '93604c' },
    { t: 'turned', at: [-7.4,3], n: 12, color: '93604c', layers: [[4.2,0.988],[13.5,0.95]], capBottom: false },
    {
      t: 'turned',
      at: [-7.4,3],
      n: 12,
      color: 'd9d2c2',
      layers: [[13.5,0.95],[13.75,1.121],[14,1.349],[14.25,1.5959999999999999],[14.5,1.8524999999999998],[14.66,1.8524999999999998]]
    },
    { t: 'turned', at: [-7.4,3], n: 12, color: 'cfc8b8', layers: [[14.66,1.767],[15.55,1.767]], capBottom: false },
    { t: 'turned', at: [-7.4,3], n: 12, color: '93604c', layers: [[14.66,0.7789999999999999],[18,0.76],[18.2,0.95]] },
    { t: 'turned', at: [-7.4,3], n: 12, slot: 'roof', color: 'a59a86', layers: [[18.2,0.9309999999999999],[21.4,0.05]] },
    { t: 'finial', at: [-7.4,3], y: 21.349999999999998, h: 1.1, kind: 'ball', color: 'c9a648' }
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
