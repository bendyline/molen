// Corrour railway station: Remote West Highland Line halt on Rannoch Moor: an island platform with a small shelter, the old signal box with its glazed cabin and steep roof, and the gabled white and dark green Station House across the track.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'corrour_railway_station',
  title: 'Corrour railway station',
  anchor: [-4.69066722,56.76021797],
  heading: 46,
  description: 'Remote West Highland Line halt on Rannoch Moor: an island platform with a small shelter, the old signal box with its glazed cabin and steep roof, and the gabled white and dark green Station House across the track.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e6e4da', wall2: '35503f', trim: 'e8e6dc', roof: '4c5058', base: '7a7268', glass: '2e3740', door: '2c4a38' },
  mat: { wall: 'wood_vertical', wall2: 'wood_painted_lap', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-1,-22.6,10,8.4,0] },
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.55, frame: '2c4a38' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, over: 0.5, gableColor: 'e6e4da' }
    },
    {
      of: { rect: [2.2,-22.6,4.6,10.4,0] },
      y: 0.02,
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 2.6, w: 1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.4, gableColor: 'e6e4da' }
    },
    {
      of: { rect: [12.5,-22.4,17,7.6,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 1.1, h: 0.55, frame: 'e8e6dc' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, over: 0.5, gableColor: '35503f' }
    },
    {
      of: { rect: [18,1.2,5,4.2,0] },
      h: 3.6,
      floors: 1,
      color: '7c4a38',
      face: { style: 'cottage', n: 1, w: 1, h: 0.45 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [18,1.2,5.4,4.6,0] },
      y: 3.6,
      h: 2.5,
      floors: 1,
      face: { style: 'ribbon', h: 0.62, sillAt: 0.22, frame: '2c4a38' },
      cornice: 'eaves',
      corniceColor: '2c4a38',
      roof: { type: 'hip', pitch: 36, over: 0.7, color: '5a3c34', finial: 'ball' }
    },
    {
      of: { rect: [0.5,0,4.4,2.8,0] },
      y: 0.6,
      h: 2.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 1.6, w: 0.8, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.4 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'base', color: '8a847a', at: [[-12,0,0,62,0.6,4,0]] },
    { t: 'boxes', slot: 'trim', at: [[-12,0.6,-1.95,62,0.06,0.15,0],[-12,0.6,1.95,62,0.06,0.15,0]] },
    {
      t: 'rods',
      color: '8a8a84',
      lines: [
        [[-41,0.6,-1.6],[-41,1.8,-1.6],0.05],
        [[-38.4,0.6,-1.6],[-38.4,1.8,-1.6],0.05],
        [[-35.8,0.6,-1.6],[-35.8,1.8,-1.6],0.05],
        [[-33.2,0.6,-1.6],[-33.2,1.8,-1.6],0.05],
        [[-30.6,0.6,-1.6],[-30.6,1.8,-1.6],0.05],
        [[-28,0.6,-1.6],[-28,1.8,-1.6],0.05],
        [[-25.4,0.6,-1.6],[-25.4,1.8,-1.6],0.05],
        [[-22.8,0.6,-1.6],[-22.8,1.8,-1.6],0.05],
        [[-20.2,0.6,-1.6],[-20.2,1.8,-1.6],0.05],
        [[-17.599999999999998,0.6,-1.6],[-17.599999999999998,1.8,-1.6],0.05],
        [[-15,0.6,-1.6],[-15,1.8,-1.6],0.05],
        [[-12.399999999999999,0.6,-1.6],[-12.399999999999999,1.8,-1.6],0.05],
        [[-41,1.8,-1.6],[-12.4,1.8,-1.6],0.05],
        [[-30,0.6,0],[-30,4.4,0],0.07],
        [[-8,0.6,0],[-8,4.4,0],0.07],
        [[9,0.6,0],[9,4.4,0],0.07]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e8e6dc', at: [[-6,1.7,0,2.6,0.6,0.12,0]] },
    { t: 'boxes', slot: 'trim', color: '6a6a66', at: [[-6.9,0.6,0,0.1,1.1,0.1,0],[-5.1,0.6,0,0.1,1.1,0.1,0]] },
    { t: 'chimneys', at: [[-5,-22.6,10.6,1.2,0.7,0],[2.2,-25.6,9.6,0.7,0.9,0]] },
    { t: 'rods', color: '5a5e62', lines: [[[24,0,1.5],[24,13,1.5],0.12],[[23.2,12,1.5],[24.8,12,1.5],0.06]] }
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
