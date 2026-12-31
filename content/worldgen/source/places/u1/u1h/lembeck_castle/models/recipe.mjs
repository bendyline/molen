// Lembeck Castle: The moated castle of Lembeck in the Münsterland: a long main house of yellowish stone with steep dark roofs and an L-shaped plan, square towers at its three ends under tall bell-shaped slate helms, and across the inner moat the low outer ranges round a court, with a gatehouse and corner pavilions. The drive runs through both arches. Built on the three mapped outlines.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lembeck_castle',
  title: 'Lembeck Castle',
  anchor: [6.99949222,51.7433],
  heading: -3,
  description: 'The moated castle of Lembeck in the Münsterland: a long main house of yellowish stone with steep dark roofs and an L-shaped plan, square towers at its three ends under tall bell-shaped slate helms, and across the inner moat the low outer ranges round a court, with a gatehouse and corner pavilions. The drive runs through both arches. Built on the three mapped outlines.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: 'a89370',
    wall2: 'c6bba2',
    trim: 'd2c8b2',
    roof: '55565a',
    roof2: '6d757e',
    base: '94866c',
    glass: '3c464d',
    door: '4b3a2b'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_limestone',
    roof: 'slate',
    roof2: 'slate',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { ring: [[-45.9,-24.5],[-45.8,-12.2],[-27.3,-12.4],[-26.9,41],[-12.2,41],[-12.4,-24.4]] },
      y: 5,
      h: 6.6,
      floors: [3.6,3],
      face: { style: 'georgian', bay: 3.7, w: 1.25, h: 0.58, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8' },
      base: false,
      quoins: 'c6bba2',
      cornice: 'classical',
      corniceScale: 0.8,
      corniceColor: 'c6bba2',
      roof: { type: 'hip', pitch: 47, over: 0.3 }
    },
    {
      of: { ring: [[-45.9,-24.5],[-45.8,-12.2],[-27.3,-12.4],[-27.15,5.8],[-12.35,5.8],[-12.4,-24.4]] },
      y: -2.6,
      h: 7.6,
      floors: [3.4,4.2],
      face: {
        style: 'georgian',
        bay: 3.7,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'flat',
        trim: 'd2c8b2',
        frame: 'f1efe8',
        rows: { "0": { style: 'slits', bay: 5.6, w: 0.7, h: 0.16, sillAt: 0.7, head: 'round' } }
      },
      base: false,
      quoins: 'c6bba2',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-27.1,11.2],[-26.9,41],[-12.2,41],[-12.3,11.2]] },
      y: -2.6,
      h: 7.6,
      floors: [3.4,4.2],
      face: {
        style: 'georgian',
        bay: 3.7,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'flat',
        trim: 'd2c8b2',
        frame: 'f1efe8',
        rows: { "0": { style: 'slits', bay: 5.6, w: 0.7, h: 0.16, sillAt: 0.7, head: 'round' } }
      },
      base: false,
      quoins: 'c6bba2',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-12.8,-27.3,8.7,8.7,0] },
      y: -2.6,
      h: 15.4,
      floors: [3.4,4.2,3.9,3.9],
      face: {
        style: 'georgian',
        bay: 9,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'flat',
        trim: 'd2c8b2',
        frame: 'f1efe8',
        n: 1,
        rows: { "0": { style: 'blank' } }
      },
      base: false,
      quoins: 'c6bba2',
      cornice: 'classical',
      corniceScale: 0.8,
      corniceColor: 'c6bba2',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-12.4,43.9,8.7,8.7,0] },
      y: -2.6,
      h: 15.4,
      floors: [3.4,4.2,3.9,3.9],
      face: {
        style: 'georgian',
        bay: 9,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'flat',
        trim: 'd2c8b2',
        frame: 'f1efe8',
        n: 1,
        rows: { "0": { style: 'blank' } }
      },
      base: false,
      quoins: 'c6bba2',
      cornice: 'classical',
      corniceScale: 0.8,
      corniceColor: 'c6bba2',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-44.7,-8.2,7.8,7.8,0] },
      y: -2.6,
      h: 15.4,
      floors: [3.4,4.2,3.9,3.9],
      face: {
        style: 'georgian',
        bay: 9,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'flat',
        trim: 'd2c8b2',
        frame: 'f1efe8',
        n: 1,
        rows: { "0": { style: 'blank' } }
      },
      base: false,
      quoins: 'c6bba2',
      cornice: 'classical',
      corniceScale: 0.8,
      corniceColor: 'c6bba2',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[70.6,-45.9],[70.6,3.4],[77.1,3.4],[77,-35.4],[77,-45.8]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 5.2, w: 1.1, h: 0.4, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8' },
      quoins: 'c6bba2',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[70.6,14.2],[70.6,49],[77.1,49],[77.2,14.2]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 5.2, w: 1.1, h: 0.4, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8' },
      quoins: 'c6bba2',
      roof: { type: 'gable', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[13.7,49.4],[13.7,60],[77.1,60],[77.1,48.8]] },
      h: 4.8,
      floors: 1,
      face: { style: 'cottage', bay: 5.2, w: 1.1, h: 0.4, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8' },
      quoins: 'c6bba2',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { rect: [75.9,-40.6,9.8,10.5,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'cottage', bay: 9, w: 1.1, h: 0.4, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8', n: 1 },
      quoins: 'c6bba2',
      cornice: 'simple',
      near: 0,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [16.2,58.4,10.8,10.6,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'cottage', bay: 9, w: 1.1, h: 0.4, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8', n: 1 },
      quoins: 'c6bba2',
      cornice: 'simple',
      near: 0,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [76.2,58.8,10.2,12.4,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'cottage', bay: 9, w: 1.1, h: 0.4, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8', n: 1 },
      quoins: 'c6bba2',
      cornice: 'simple',
      near: 0,
      roof: { type: 'hip', pitch: 46, over: 0.3 }
    },
    {
      of: { rect: [75.6,8.8,9.8,10.6,0] },
      y: 5.2,
      h: 2.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.5, lights: [2,2], surround: 'flat', trim: 'd2c8b2', frame: 'f1efe8' },
      base: false,
      quoins: 'c6bba2',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 44, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-12.8,-27.3],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '6d757e',
      layers: [[12.75,6.1000000000000005],[14.6,3.8940000000000006],[16.4,4.484],[18.8,1.8880000000000001],[21.6,1.416],[22,2.124],[23.6,0.7670000000000001],[25.2,1.0030000000000001],[29,0.05]]
    },
    {
      t: 'turned',
      at: [-12.4,43.9],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '6d757e',
      layers: [[12.75,6.1000000000000005],[14.6,3.8940000000000006],[16.4,4.484],[18.8,1.8880000000000001],[21.6,1.416],[22,2.124],[23.6,0.7670000000000001],[25.2,1.0030000000000001],[29,0.05]]
    },
    {
      t: 'turned',
      at: [-44.7,-8.2],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '5f656c',
      layers: [[12.75,5.4],[14,4.4],[16,3.7],[19.4,1.3],[21.6,1.2],[21.8,1.7],[23,0.6],[26,0.05]]
    },
    {
      t: 'turned',
      at: [75.9,-40.6],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '5f656c',
      layers: [[6.75,6.7],[8.6,4.6899999999999995],[11.4,3.2159999999999997],[13,1.474],[15.2,1.7420000000000002],[18.6,0.05]]
    },
    {
      t: 'turned',
      at: [16.2,58.4],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '5f656c',
      layers: [[6.75,7],[8.6,4.8999999999999995],[11.4,3.36],[13,1.54],[15.2,1.82],[18.6,0.05]]
    },
    {
      t: 'gate',
      at: [-19.75,8.5],
      deg: 90,
      y: -2.6,
      w: 5.6,
      h: 7.6,
      thick: 14.9,
      arches: [{"w":3.6,"h":6.4}],
      cornice: 'none',
      slot: 'wall'
    },
    {
      t: 'gate',
      at: [-12.1,8.5],
      deg: -90,
      y: -0.6,
      w: 5.6,
      h: 6.6,
      thick: 0.5,
      slot: 'trim',
      color: 'cfc6b0',
      arches: [{"w":3.5,"h":4.4}],
      cornice: 'classical'
    },
    { t: 'gate', at: [75.6,8.8], deg: -90, w: 10.8, h: 5.2, thick: 9.8, arches: [{"w":3.8,"h":4.3}], cornice: 'none' },
    {
      t: 'gate',
      at: [80.7,8.8],
      deg: -90,
      w: 5.8,
      h: 5,
      thick: 0.45,
      slot: 'trim',
      color: 'cfc6b0',
      arches: [{"w":3.8,"h":4.3}],
      cornice: 'band'
    },
    {
      t: 'chimneys',
      at: [[-19.6,-8,21,1.5,0.9],[-19.6,2,21,1.5,0.9],[-19.6,16,21,1.5,0.9],[-19.6,30,21,1.5,0.9],[-33,-18.4,20.4,0.9,1.5]],
      color: '8a6a55'
    },
    {
      near: 1,
      t: 'turned',
      at: [-19.7,8.5],
      n: 8,
      slot: 'roof2',
      layers: [[19,0.8],[21,0.75],[21.05,1],[21.8,0.5],[23.6,0.04]]
    },
    { near: 1, t: 'dormers', mass: 0, edge: 4, bay: 9, w: 1.3, h: 1.1, roof: 'shed' },
    { near: 1, t: 'dormers', mass: 0, edge: 5, bay: 9, w: 1.3, h: 1.1, roof: 'shed' },
    { t: 'wall', path: [[60,-45.6],[16.6,-42],[16.8,5]], y: -2.4, h: 3.4, thick: 0.6, slot: 'base' },
    { t: 'wall', path: [[16.8,12.4],[16.8,49],[13.9,52.8]], y: -2.4, h: 3.4, thick: 0.6, slot: 'base' },
    { t: 'wall', path: [[-11.7,5],[16.5,5]], y: -2.4, h: 3.2, thick: 0.5, slot: 'base' },
    { t: 'wall', path: [[-11.7,12.4],[16.5,12.4]], y: -2.4, h: 3.2, thick: 0.5, slot: 'base' }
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
