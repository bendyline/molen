// Eski Imaret Mosque: Eski Imaret Mosque in Istanbul, the Byzantine church of Christ Pantepoptes: banded brick walls, a tall arched cross arm with two tiers of three lattice windows, curved eaves and a windowed drum under a low tiled dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eski_imaret_mosque',
  title: 'Eski Imaret Mosque',
  anchor: [28.9550119,41.0216218],
  heading: 99,
  description: 'Eski Imaret Mosque in Istanbul, the Byzantine church of Christ Pantepoptes: banded brick walls, a tall arched cross arm with two tiers of three lattice windows, curved eaves and a windowed drum under a low tiled dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '976a5a', trim: 'b9a58e', roof: '80574a', base: '7d7168', glass: '6c6c70', door: '4a3428' },
  mat: { wall: 'brick', trim: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,0.6,13.6,6.4,0] },
      h: 9.4,
      floors: [4.7,4.7],
      face: {
        style: 'arched',
        n: 1,
        w: 1.3,
        h: 0.74,
        sillAt: 0.1,
        head: 'round',
        surround: 'arch',
        trim: '7e4f40',
        lights: [3,6],
        glass: '77777a',
        frame: 'd6d2c6'
      },
      faces: {
        "1": {
          style: 'arched',
          n: 3,
          w: 1.15,
          h: 0.74,
          sillAt: 0.1,
          head: 'round',
          surround: 'arch',
          trim: '7e4f40',
          lights: [3,6],
          glass: '77777a',
          frame: 'd6d2c6'
        },
        "3": {
          style: 'arched',
          n: 3,
          w: 1.15,
          h: 0.74,
          sillAt: 0.1,
          head: 'round',
          surround: 'arch',
          trim: '7e4f40',
          lights: [3,6],
          glass: '77777a',
          frame: 'd6d2c6'
        }
      },
      cornice: 'eaves',
      roof: { type: 'barrel', rise: 2.5, over: 0.3, dir: 0 }
    },
    {
      of: { rect: [-0.05,-3,13,1.4,0] },
      h: 7.2,
      floors: 1,
      face: {
        style: 'arched',
        n: 1,
        w: 1.3,
        h: 0.74,
        sillAt: 0.1,
        head: 'round',
        surround: 'arch',
        trim: '7e4f40',
        lights: [3,6],
        glass: '77777a',
        frame: 'd6d2c6'
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { rect: [-0.1,6.9,13.5,6.2,0] },
      h: 7.4,
      floors: 1,
      face: {
        style: 'arched',
        n: 2,
        w: 1.2,
        h: 0.55,
        sillAt: 0.3,
        head: 'round',
        surround: 'arch',
        trim: '7e4f40',
        lights: [3,6],
        glass: '77777a',
        frame: 'd6d2c6'
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [0,0.6,6,12.6,0] },
      h: 9.4,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'barrel', rise: 1.8, over: 0.25, dir: 90 }
    },
    {
      of: { ring: [[5.6,-3.6],[6.5,-7.6],[5.2,-9.9],[3,-10.6],[0.4,-10.2],[-1.6,-8.6],[-2,-3.6]] },
      h: 7,
      floors: 1,
      face: {
        style: 'arched',
        n: 1,
        w: 1,
        h: 0.55,
        sillAt: 0.1,
        head: 'round',
        surround: 'arch',
        trim: '7e4f40',
        lights: [3,6],
        glass: '77777a',
        frame: 'd6d2c6'
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,0.6],
      y: 10.7,
      r: 3.5,
      n: 12,
      drum: 3,
      rise: 2.4,
      shape: 'dome',
      wins: 12,
      columns: 12,
      color: '976a5a',
      dome: '80574a',
      roofSlot: 'roof',
      ribs: 12,
      finial: 'crescent',
      finialH: 1.1
    },
    { t: 'bands', mass: 2, ys: [1.1], h: 0.22, out: 0.045, color: 'b9a58e' },
    { t: 'bands', mass: 2, ys: [2.3], h: 0.22, out: 0.045, color: 'b9a58e' },
    { t: 'bands', mass: 2, ys: [4.55], h: 0.22, out: 0.045, color: 'b9a58e' },
    { t: 'bands', mass: 0, ys: [1.1], h: 0.22, out: 0.045, color: 'b9a58e', edges: [1,3] },
    { t: 'bands', mass: 0, ys: [2.3], h: 0.22, out: 0.045, color: 'b9a58e', edges: [1,3] },
    { t: 'bands', mass: 0, ys: [4.55], h: 0.22, out: 0.045, color: 'b9a58e', edges: [1,3] },
    { t: 'door', mass: 2, edge: 2, w: 1.8, h: 3.2, head: 'round', surround: 'arch' }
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
