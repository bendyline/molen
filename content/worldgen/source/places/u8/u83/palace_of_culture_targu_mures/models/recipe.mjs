// Palace of Culture (Târgu Mureș): Palace of Culture in Targu Mures: an Art Nouveau hall with red stone lower floors and great arches, white upper floors with a gilded mosaic band, corner pavilions and a patterned tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_culture_targu_mures',
  title: 'Palace of Culture (Târgu Mureș)',
  anchor: [24.55794203,46.54338688],
  heading: 33.69006753,
  description: 'Palace of Culture in Targu Mures: an Art Nouveau hall with red stone lower floors and great arches, white upper floors with a gilded mosaic band, corner pavilions and a patterned tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-23.09,-2.28],[-20.19,0.22],[-19.79,10.08],[-21.27,10.08],[-20.58,22.95],[-7.71,22.27],[-8,20.73],[1.29,20.22],[1.28,21.7],[4.87,21.53],[4.99,22.44],[13.19,22.15],[12.96,21.07],[16.55,20.9],[16.55,19.42],[25.84,18.9],[25.55,19.59],[25.84,20.38],[38.54,19.82],[37.85,6.95],[36.2,7.07],[35.69,-4.44],[36.14,-4.5],[36.89,-5.24],[37.17,-8.15],[37.74,-8.03],[38.25,-16.52],[37.51,-16.52],[37.86,-19.71],[36.65,-20.4],[27.26,-20.79],[18.6,-20.45],[18.72,-18.06],[14.22,-17.77],[14.1,-20.17],[-9.71,-18.85],[-9.93,-22.91],[-16.65,-22.62],[-16.09,-14.36],[-19.44,-10.88],[-20.82,-10.71],[-20.98,-15.04],[-23.66,-14.98],[-24.06,-23.36],[-38.3,-22.5],[-37.17,-1.54]],
      holes: [
        [[-12.96,-4.85],[-10.79,-3.08],[-2.41,-3.48],[-2.65,-9],[-9.71,-8.49]],
        [[17.63,-4.51],[26.46,-4.96],[26.74,-13.05],[20.88,-12.59],[20.99,-10.2],[17.23,-9.92]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'e9e5da', wall2: 'b59a5a', trim: 'd8cdb4', roof: '7d4a55', base: '8a8276', glass: '2c343a', door: '4a2f22' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [5,4],
      color: '93443c',
      face: { style: 'arched', bay: 4.4, w: 2.6, rows: { "1": { head: 'flat', w: 1.2, h: 0.6 } } },
      base: { h: 1.6, out: 0.15, color: '8a8276' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 9,
      h: 8.5,
      floors: [4.5,4],
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.6, frame: '6a4a3a' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 40, over: 0.8, top: 24.5, color: '7d4a55' }
    },
    {
      of: { rect: [-14,15.5,12,13,0] },
      y: 9.02,
      h: 12.5,
      floors: 3,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.6, frame: '6a4a3a' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 8, over: 0.9, color: '7d4a55', finial: 'spire' }
    },
    {
      of: { rect: [31,13.5,13,13,0] },
      y: 9.02,
      h: 12.5,
      floors: 3,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.6, frame: '6a4a3a' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 8, over: 0.9, color: '7d4a55', finial: 'spire' }
    },
    {
      of: { rect: [31,-12,11,13,0] },
      y: 9.02,
      h: 11.5,
      floors: 3,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.6, frame: '6a4a3a' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 8, over: 0.9, color: '7d4a55', finial: 'spire' }
    },
    {
      of: { rect: [8.5,14,33,14,0] },
      y: 17.6,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 52, over: 0.9, color: '8b5560', crest: true }
    },
    {
      of: { rect: [30,1,14,13,0] },
      y: 17.6,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 52, over: 0.9, color: '8b5560', crest: true }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'a8894c', at: [[8.5,14.9,22.55,24,2.1,0.3,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a3a34',
      near: 1,
      at: [[-1.5,15.2,22.75,1.1,1.5,0.08,0],[0.5,15.2,22.75,1.1,1.5,0.08,0],[2.5,15.2,22.75,1.1,1.5,0.08,0],[4.5,15.2,22.75,1.1,1.5,0.08,0],[6.5,15.2,22.75,1.1,1.5,0.08,0],[8.5,15.2,22.75,1.1,1.5,0.08,0],[10.5,15.2,22.75,1.1,1.5,0.08,0],[12.5,15.2,22.75,1.1,1.5,0.08,0],[14.5,15.2,22.75,1.1,1.5,0.08,0],[16.5,15.2,22.75,1.1,1.5,0.08,0],[18.5,15.2,22.75,1.1,1.5,0.08,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8cdb4', at: [[8.5,17,22.6,25,0.35,0.45,0],[8.5,14.6,22.6,25,0.3,0.45,0]] },
    { t: 'bands', mass: 1, ys: [0.3], d: 0.35, h: 0.4 }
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
