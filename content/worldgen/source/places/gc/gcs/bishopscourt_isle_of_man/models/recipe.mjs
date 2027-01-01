// Bishopscourt, Isle of Man: Bishopscourt, the former house of the Bishops of Sodor and Man: a battlemented four-storey tower block and three-storey wing of dark grey stone with white sash windows, joined to a lower gabled range with slate roofs and chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bishopscourt_isle_of_man',
  title: 'Bishopscourt, Isle of Man',
  anchor: [-4.57065334,54.29976679],
  heading: -33.69006753,
  description: 'Bishopscourt, the former house of the Bishops of Sodor and Man: a battlemented four-storey tower block and three-storey wing of dark grey stone with white sash windows, joined to a lower gabled range with slate roofs and chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.5,
    z: -15.2,
    step: 6,
    nx: 10,
    h: [-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,0.1,-1.2,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.1,0.2,0.4,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.6,0.7,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.7,0.9,1,-0.5,-0.3,-0.1,0.1,0.3,0.6,0.8,0.9,1.1,1.3,-0.3,-0.1,0.1,0.4,0.6,0.8,1,1.2,1.4,1.6]
  }
};

const design = {
  front: 0,
  tone: { wall: '847e72', trim: 'd9d5ca', roof: '50535a', base: '6c675e', glass: '2c343c', door: '3c3028' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [12,-3,9.4,14,0] },
      h: 14,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'd9d5ca',
        surround: 'flat',
        trim: 'b9b4a8',
        lights: [2,4]
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.6 }, color: '5c5e62' }
    },
    {
      of: { rect: [2.2,-1.2,10.4,14.8,0] },
      h: 10.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.9,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'd9d5ca',
        surround: 'flat',
        trim: 'b9b4a8',
        lights: [2,4]
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.6 }, color: '5c5e62' }
    },
    {
      of: { rect: [-9.4,3,13.2,9.8,0] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'd9d5ca',
        surround: 'flat',
        trim: 'b9b4a8',
        lights: [2,4]
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, gableColor: '847e72', verge: 'coped' }
    },
    {
      of: { rect: [-6.9,-4.5,7.6,13,0] },
      y: 0.03,
      h: 6.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'd9d5ca',
        surround: 'flat',
        trim: 'b9b4a8',
        lights: [2,4]
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, gableColor: '847e72', verge: 'coped' }
    },
    {
      of: { rect: [-17.2,2.1,6,14.6,0] },
      y: 0.04,
      h: 6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'd9d5ca',
        surround: 'flat',
        trim: 'b9b4a8',
        lights: [2,4]
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, gableColor: '847e72', verge: 'coped' }
    },
    {
      of: { ring: [[12.8,3.4],[17.4,0.2],[20.3,-2.3],[20.2,-5.4],[18.4,-7.8],[16,-7.8],[16,3.4]] },
      y: 0.05,
      h: 7,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 0.9,
        h: 0.55,
        sillAt: 0.24,
        frame: 'd9d5ca',
        surround: 'flat',
        trim: 'b9b4a8',
        lights: [2,4]
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.6 }, color: '5c5e62' }
    }
  ],
  parts: [
    { t: 'gable', mass: 2, edge: 0, x: 3.5999999999999996, w: 3.2, h: 0.8, rise: 1.8, out: 0.15 },
    { t: 'gable', mass: 2, edge: 0, x: 9.4, w: 3.2, h: 0.8, rise: 1.8, out: 0.15 },
    {
      t: 'chimneys',
      at: [[-17.2,-3,11.4,1.4,0.8],[-17.2,7,11.4,1.4,0.8],[-6.9,-9,12.4,1.4,0.8],[-9.6,3,12.6,1.4,0.8],[-3.6,3,12.6,1.4,0.8]]
    },
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 3, head: 'pointed' },
    { t: 'flag', at: [12,-3], y: 14, h: 6 }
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
