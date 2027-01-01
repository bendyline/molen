// Douglas Head Lighthouse: Douglas Head Lighthouse on the Isle of Man: a white tower with an ochre gallery band and black diamond-glazed lantern, behind white one-storey keepers’ houses with ochre block quoins and slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'douglas_head_lighthouse',
  title: 'Douglas Head Lighthouse',
  anchor: [-4.4656312,54.1432588],
  heading: -0.663964,
  description: 'Douglas Head Lighthouse on the Isle of Man: a white tower with an ochre gallery band and black diamond-glazed lantern, behind white one-storey keepers’ houses with ochre block quoins and slate roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -49.6,
    z: -17.7,
    step: 6,
    nx: 12,
    h: [1.1,1.4,0.6,-0.6,-1.4,-1.5,-1.6,-1.7,-1.8,-1.9,-2,-2.5,2.4,1.8,1.2,0.4,-0.4,-0.7,-0.9,-0.9,-1,-1.2,-1.7,-2.1,3.1,2.2,1.6,0.9,0.3,-0.3,-0.8,-0.7,-0.2,-0.6,-1.2,-1.6,3.8,2.9,2,1.3,0.5,-0.1,-0.8,-0.8,-0.2,0.3,-0.4,-0.7,4.5,3.6,2.6,1.8,1,0.2,-0.4,-1.1,-0.6,0.1,0.3,-0.1,5.4,4.3,3.3,2.4,1.5,0.7,0,-0.6,-1.1,-0.4,0.3,0.1,6.3,5.2,4.1,3.1,2.1,1.2,0.5,-0.2,-0.7,-0.5,0.2,0.5]
  }
};

const design = {
  tone: { wall: 'f0eee7', trim: 'b98f45', roof: '55585e', base: 'aaa598', glass: '303c45', door: '4a3c2c' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-6.9,8.4],[-6.6,-8.8],[6.8,-8.6],[6.8,8.4]] },
      h: 3.4,
      floors: 1,
      color: 'f0eee7',
      face: { style: 'cottage', bay: 3, w: 1, h: 0.58, lights: [2,2], surround: 'flat', trim: 'b98f45' },
      base: { h: 0.35 },
      cornice: 'eaves',
      corniceColor: 'b98f45',
      roof: { type: 'hip', pitch: 30, over: 0.3, color: '55585e' },
      quoins: 'b98f45'
    },
    {
      of: { ring: [[-3.7,-8.9],[-3.7,-13.2],[-17.1,-13.6],[-17.4,-9.2]] },
      h: 3,
      floors: 1,
      color: 'f0eee7',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b98f45' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 },
      quoins: 'b98f45'
    },
    {
      of: { ring: [[-7.5,11.1],[-7.4,7.9],[-17.5,5.2],[-17.6,11]] },
      h: 2.8,
      floors: 1,
      color: 'f0eee7',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b98f45' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 },
      quoins: 'b98f45'
    },
    {
      of: { ring: [[-36.3,4.1],[-24,4.5],[-23.6,-5.8],[-44.6,-6.7],[-45.1,3.7]] },
      h: 3.2,
      floors: 1,
      color: 'f0eee7',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b98f45' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '55585e' },
      quoins: 'b98f45'
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-13,0.6],
      h: 13.6,
      r: 2.55,
      top: 2.05,
      color: 'f1f0ea',
      marks: [[12.5,13.6,"b98f45"]],
      door: false,
      windows: { n: 2, deg: [0,270], from: 6, to: 10, w: 0.5, h: 0.85 },
      gallery: { out: 0.55, style: 'corbel', color: 'e8e6de', deck: 'b98f45' },
      watch: { r: 1.7, h: 1.8, out: 0.3, color: 'b98f45' },
      lantern: {
        r: 1.45,
        h: 2,
        sill: 0.3,
        n: 10,
        bars: 'diamond',
        color: '24272b',
        roof: '24272b',
        top: 'dome',
        rise: 1,
        vane: true,
        ball: 0.25
      }
    },
    { t: 'chimneys', at: [[0,-3,6.4,1,1,0]], color: 'f0eee7' }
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
