// The Nerve Center of the Wabash: The Wabash station in Decatur: a long two storey station of red orange brick with pale stone quoins and bands, round headed ground floor windows, classical gables on the projecting pavilions and a WABASH name panel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'decatur_station_illinois',
  title: 'The Nerve Center of the Wabash',
  anchor: [-88.9468383,39.8473976],
  heading: -1.134,
  description: 'The Wabash station in Decatur: a long two storey station of red orange brick with pale stone quoins and bands, round headed ground floor windows, classical gables on the projecting pavilions and a WABASH name panel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'a8694a', trim: 'd8d0bb', roof: '6c4a41', base: 'b9b0a0', glass: '33404a', door: '3c3832' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: { ring: [[-50.8,-7.9],[50.4,-8.4],[50.5,2.8],[-50.8,4.1]] },
      h: 9.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 2.1,
        sillAt: 0.3,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d0bb',
        trim: 'd8d0bb',
        rows: {
          "0": {
            style: 'arched',
            bay: 3.4,
            w: 1.6,
            h: 3.1,
            sillAt: 0.2,
            head: 'round',
            surround: 'arch',
            lights: [3,3],
            frame: 'd8d0bb',
            trim: 'd8d0bb'
          }
        }
      },
      courses: true,
      cornice: 'classical',
      base: { h: 0.9, out: 0.1, color: 'd8d0bb' },
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [44.1,0.2,12.8,15.4,0] },
      h: 10.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 2.1,
        sillAt: 0.3,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d0bb',
        trim: 'd8d0bb',
        rows: {
          "0": {
            style: 'arched',
            bay: 4.6,
            w: 2.3,
            h: 3.1,
            sillAt: 0.2,
            head: 'round',
            surround: 'arch',
            lights: [3,3],
            frame: 'd8d0bb',
            trim: 'd8d0bb'
          }
        }
      },
      quoins: 'd8d0bb',
      courses: true,
      cornice: 'classical',
      base: { h: 0.9, out: 0.15, color: 'd8d0bb' },
      roof: { type: 'gable', pitch: 26, over: 0.45, dir: 90, gableColor: 'a8694a', verge: 'board' }
    },
    {
      of: { rect: [10.8,1.1,21.4,14,0] },
      h: 10.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 2.1,
        sillAt: 0.3,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d0bb',
        trim: 'd8d0bb',
        rows: {
          "0": {
            style: 'arched',
            bay: 4.6,
            w: 2.3,
            h: 3.1,
            sillAt: 0.2,
            head: 'round',
            surround: 'arch',
            lights: [3,3],
            frame: 'd8d0bb',
            trim: 'd8d0bb'
          }
        }
      },
      quoins: 'd8d0bb',
      courses: true,
      cornice: 'classical',
      base: { h: 0.9, out: 0.15, color: 'd8d0bb' },
      roof: { type: 'gable', pitch: 26, over: 0.45, dir: 90, gableColor: 'a8694a', verge: 'board' }
    },
    {
      of: { rect: [-8.4,0.3,16.2,12.6,0] },
      h: 10.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 2.1,
        sillAt: 0.3,
        head: 'flat',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d0bb',
        trim: 'd8d0bb',
        rows: {
          "0": {
            style: 'arched',
            bay: 4.6,
            w: 2.3,
            h: 3.1,
            sillAt: 0.2,
            head: 'round',
            surround: 'arch',
            lights: [3,3],
            frame: 'd8d0bb',
            trim: 'd8d0bb'
          }
        }
      },
      quoins: 'd8d0bb',
      courses: true,
      cornice: 'classical',
      base: { h: 0.9, out: 0.15, color: 'd8d0bb' },
      roof: { type: 'gable', pitch: 26, over: 0.45, dir: 90, gableColor: 'a8694a', verge: 'board' }
    }
  ],
  parts: [
    { t: 'portico', mass: 2, edge: 0, x: 3, w: 4.6, depth: 1.3, h: 4.4, n: 2, order: 'doric', ped: 1.2 },
    { t: 'door', mass: 2, edge: 0, x: 3, w: 1.9, h: 3, color: '3c3832' },
    { t: 'sign', mass: 2, edge: 0, x: 3, y: 6.6, h: 0.75, w: 5, text: 'WABASH', color: 'd8d0bb', board: '3f5a50' },
    { t: 'rose', mass: 1, edge: 0, y: 11.6, r: 0.6 },
    { t: 'rose', mass: 2, edge: 0, y: 11.6, r: 0.6 },
    { t: 'rose', mass: 3, edge: 0, y: 11.6, r: 0.6 },
    { t: 'rose', mass: 1, edge: 3, y: 11.6, r: 0.6 },
    { t: 'chimneys', at: [[-34,-2,13.6,1.1,1.1],[30,-2,13.6,1.1,1.1]] }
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
