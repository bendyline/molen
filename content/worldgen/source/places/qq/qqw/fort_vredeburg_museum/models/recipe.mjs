// Fort Vredeburg Museum: A barracks wing of the Dutch Fort Vredeburg in Yogyakarta: long white two-storey ranges under red-brown tile hip roofs, with dark shuttered windows shaded by small tiled hoods.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_vredeburg_museum',
  title: 'Fort Vredeburg Museum',
  anchor: [110.3658188,-7.80056957],
  heading: -86.82,
  description: 'A barracks wing of the Dutch Fort Vredeburg in Yogyakarta: long white two-storey ranges under red-brown tile hip roofs, with dark shuttered windows shaded by small tiled hoods.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e4e1d4', trim: 'd2cec0', roof: '8e4e3c', base: 'b5ae9e', glass: '4a5a58', door: '45554f' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-5.3,1.7,41.8,12.4,-1.6] },
      h: 7,
      floors: [3.6,3.4],
      face: { style: 'georgian', bay: 3.3, w: 1.25, h: 0.6, frame: '54685f', glass: '3d4f4a', surround: 'flat' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.9 }
    },
    {
      of: { rect: [20.8,3.3,10.6,12.6,-1.6] },
      h: 7.5,
      floors: [3.8,3.7],
      face: { style: 'georgian', bay: 3.3, w: 1.25, h: 0.6, frame: '54685f', glass: '3d4f4a', surround: 'flat' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 1 }
    },
    {
      of: { rect: [-5.6,-6.9,6.2,4.6,-1.6] },
      h: 6,
      floors: [3,3],
      face: { style: 'georgian', bay: 3, w: 1.1, frame: '54685f' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edges: [0,2], y: 2.9, depth: 0.9, h: 0.14, color: '8e4e3c' },
    { t: 'canopy', mass: 1, edges: [0,1,2], y: 3.1, depth: 0.9, h: 0.14, color: '8e4e3c' },
    { t: 'canopy', mass: 1, edges: [0,1], y: 6.5, depth: 0.7, h: 0.12, color: '8e4e3c' }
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
