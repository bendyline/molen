// Poltava Governorate Zemstvo Building: Ukrainian Art Nouveau landmark of Poltava: cream tiled walls with a red lower band and trapezoid and arched windows, steep green glazed roofs, and two towers with pyramid caps over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'poltava_governorate_zemstvo_building',
  title: 'Poltava Governorate Zemstvo Building',
  anchor: [34.5614861,49.58342986],
  heading: -55.491,
  description: 'Ukrainian Art Nouveau landmark of Poltava: cream tiled walls with a red lower band and trapezoid and arched windows, steep green glazed roofs, and two towers with pyramid caps over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 28,
  ground: false,
  tone: { wall: 'e3d8bc', trim: 'efe8d4', roof: '4c6e55', base: '8a7f72', glass: '34414a', door: '5a3a28', wall2: 'a85a44' },
  mat: { wall: 'tile_ceramic', wall2: 'brick', roof: 'tile_glazed', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-18,72.6,16,0] },
      h: 11.4,
      floors: [5.8,5.6],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 40, dir: 0, over: 0.7 }
    },
    {
      of: { rect: [-29.3,0,13,20,0] },
      h: 11.4,
      floors: [5.8,5.6],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 40, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [29.6,-0.6,12.6,20,0] },
      h: 11.4,
      floors: [5.8,5.6],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 40, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [-0.2,3,22.4,26,0] },
      h: 11.4,
      floors: [5.8,5.6],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 40, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [0,19.4,18.4,17,0] },
      h: 11.4,
      floors: [5.8,5.6],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 40, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [-29.6,-19.4,13.4,16.6,0] },
      h: 13,
      floors: [5.8,7.2],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 54, over: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [29.8,-19.4,13.4,16.6,0] },
      h: 13,
      floors: [5.8,7.2],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 54, over: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [-0.3,-21.6,14,15,0] },
      h: 13,
      floors: [5.8,7.2],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        lights: [3,3],
        surround: 'arch',
        trim: 'b9805c',
        frame: '6a4a36',
        rows: { "1": { head: 'pointed', h: 0.66 } }
      },
      base: { h: 1.3, out: 0.18, color: '8a7f72' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'a85a44',
      roof: { type: 'hip', pitch: 54, over: 0.8 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-8.6,-28.6],
      w: 5,
      h: 19.4,
      stages: [2.4,1],
      shrink: 0.94,
      belfry: { n: 2, w: 0.9, h: 0.6, head: 'round' },
      cornice: 'corbel',
      top: 'bell',
      topH: 6.4,
      topColor: '4c6e55',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [8,-28.6],
      w: 5,
      h: 19.4,
      stages: [2.4,1],
      shrink: 0.94,
      belfry: { n: 2, w: 0.9, h: 0.6, head: 'round' },
      cornice: 'corbel',
      top: 'bell',
      topH: 6.4,
      topColor: '4c6e55',
      finial: 'spire'
    },
    { t: 'relief', mass: 0, edge: 2, u: 0.22, w: 22, y: 1.3, h: 1.9, d: 0.06, color: 'a85a44', slot: 'wall' },
    { t: 'relief', mass: 0, edge: 2, u: 0.78, w: 22, y: 1.3, h: 1.9, d: 0.06, color: 'a85a44', slot: 'wall' },
    { t: 'relief', mass: 5, edge: 2, w: 13, y: 1.3, h: 1.9, d: 0.06, color: 'a85a44' },
    { t: 'relief', mass: 6, edge: 2, w: 13, y: 1.3, h: 1.9, d: 0.06, color: 'a85a44' },
    { t: 'relief', mass: 7, edge: 2, w: 13.6, y: 1.3, h: 1.9, d: 0.06, color: 'a85a44' },
    { t: 'front', mass: 7, edge: 2, shape: 'stepped', w: 7, h: 3.4, thick: 0.5, finial: 'ball' },
    { t: 'door', mass: 7, edge: 2, w: 3, h: 4.2, head: 'round', surround: 'arch', steps: 4 },
    { t: 'window', mass: 5, edge: 2, y: 6.6, w: 4.6, h: 5, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 6, edge: 2, y: 6.6, w: 4.6, h: 5, head: 'pointed', lights: [4,4] },
    { t: 'box', at: [-11.5,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [11.5,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-12.95,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [12.95,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-14.4,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [14.4,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-15.85,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [15.85,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-17.3,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [17.3,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-18.75,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [18.75,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-20.2,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [20.2,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-21.65,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [21.65,9.6,-26.3], size: [0.6,0.8,0.1], color: '4a6fa0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-23.1,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 },
    { t: 'box', at: [23.1,9.6,-26.3], size: [0.6,0.8,0.1], color: 'c8a43a', slot: 'trim', deg: 0 }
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
