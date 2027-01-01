// Gainsborough's House: Gainsborough's House in Sudbury: a five-bay Georgian front of dark red brick with tall white sash windows under red arches, a white pedimented doorcase with a green door, a deep white cornice, a parapet and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gainsborough_s_house',
  title: 'Gainsborough\'s House',
  anchor: [0.72847773,52.03830845],
  heading: 83.66,
  description: 'Gainsborough\'s House in Sudbury: a five-bay Georgian front of dark red brick with tall white sash windows under red arches, a white pedimented doorcase with a green door, a deep white cornice, a parapet and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8e4a3a', trim: 'e8e4da', roof: '6a4a40', base: 'b9b4a8', glass: '37424a', door: '1f4f52' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [13.3,1.9,8.600000000000001,17.4,0] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      faces: {
        "0": {
          style: 'georgian',
          w: 1.25,
          h: 0.62,
          lights: [3,4],
          head: 'segment',
          surround: 'lintel',
          trim: 'b0563e',
          frame: 'e8e4da',
          bay: 3
        },
        "1": {
          style: 'georgian',
          w: 1.25,
          h: 0.62,
          lights: [3,4],
          head: 'segment',
          surround: 'lintel',
          trim: 'b0563e',
          frame: 'e8e4da',
          n: 5,
          bay: 3.3,
          edge: 0.6,
          skip: [],
          rows: { "0": { n: 5, skip: [2] } }
        },
        "2": {
          style: 'georgian',
          w: 1.25,
          h: 0.62,
          lights: [3,4],
          head: 'segment',
          surround: 'lintel',
          trim: 'b0563e',
          frame: 'e8e4da',
          bay: 3
        }
      },
      base: { h: 0.8 },
      cornice: 'classical',
      dentils: true,
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 1.1, coping: '7c3f32' }
    },
    {
      of: { rect: [13.3,1.8999999999999995,7.799999999999999,16.6,0] },
      y: 7.7,
      h: 0.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [-3.8000000000000007,-7.4,25.6,6.800000000000001,0] },
      h: 5.8,
      floors: 2,
      face: {
        style: 'georgian',
        w: 1.25,
        h: 0.62,
        lights: [3,4],
        head: 'flat',
        surround: 'lintel',
        trim: 'b0563e',
        frame: 'e8e4da',
        bay: 3
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 0 },
      y: 0.02
    },
    {
      of: { rect: [6,3,6,14,0] },
      h: 6.2,
      floors: 2,
      face: {
        style: 'georgian',
        w: 1.25,
        h: 0.62,
        lights: [3,4],
        head: 'flat',
        surround: 'lintel',
        trim: 'b0563e',
        frame: 'e8e4da',
        bay: 3
      },
      roof: { type: 'gable', pitch: 34, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [13.299999999999999,-8.9,8.2,4.2,0] },
      h: 6.4,
      floors: 2,
      face: {
        style: 'georgian',
        w: 1.25,
        h: 0.62,
        lights: [3,4],
        head: 'flat',
        surround: 'lintel',
        trim: 'b0563e',
        frame: 'e8e4da',
        bay: 2.2
      },
      slot: 'wall',
      color: '9a5a48',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 1, w: 2.4, h: 3.9, d: 0.3, rise: 0.6, doorW: 1.3, doorH: 2.8 },
    { t: 'chimneys', at: [[11,1,12.6,1.2,1.6],[11,-6,11.6,1,1.4],[-6,-7.4,10,1.2,1]], color: '80402f' }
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
