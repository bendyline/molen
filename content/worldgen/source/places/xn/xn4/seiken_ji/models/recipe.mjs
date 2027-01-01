// Seiken-ji: Seiken-ji in Shimizu: a Zen temple compound of linked white-and-timber ranges under gray tiled roofs, with a two-tiered Buddha hall and a two-storey bell tower on a flared wooden skirt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seiken_ji',
  title: 'Seiken-ji',
  anchor: [138.51303687,35.04759356],
  heading: 0,
  description: 'Seiken-ji in Shimizu: a Zen temple compound of linked white-and-timber ranges under gray tiled roofs, with a two-tiered Buddha hall and a two-storey bell tower on a flared wooden skirt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: 'e6e1d3', trim: '5f4535', roof: '64686e', base: 'aaa598', glass: '2f2b27', door: '4a3020' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-33.4,-12.8,17.6,17.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.62, frame: '5f4535' },
      roof: { type: 'irimoya', pitch: 30, dir: 0, over: 1.6, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' },
      pilasters: { bay: 3.2, w: 0.25, d: 0.15, color: '5f4535' }
    },
    {
      of: { rect: [-19.5,-2,9,19,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.62, frame: '5f4535' },
      roof: { type: 'irimoya', pitch: 30, dir: 90, over: 1.6, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' },
      pilasters: { bay: 3.2, w: 0.25, d: 0.15, color: '5f4535' }
    },
    {
      of: { rect: [27,-2,12,19,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.62, frame: '5f4535' },
      roof: { type: 'irimoya', pitch: 30, dir: 90, over: 1.6, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' },
      pilasters: { bay: 3.2, w: 0.25, d: 0.15, color: '5f4535' }
    },
    {
      of: { rect: [17.6,-17.4,21,10,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.62, frame: '5f4535' },
      roof: { type: 'irimoya', pitch: 30, dir: 0, over: 1.6, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' },
      pilasters: { bay: 3.2, w: 0.25, d: 0.15, color: '5f4535' }
    },
    {
      of: { rect: [20.7,14.4,13.6,19,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.62, frame: '5f4535' },
      roof: { type: 'irimoya', pitch: 30, dir: 90, over: 1.6, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' },
      pilasters: { bay: 3.2, w: 0.25, d: 0.15, color: '5f4535' }
    },
    {
      of: { rect: [36,2.6,11,17,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.62, frame: '5f4535' },
      roof: { type: 'irimoya', pitch: 30, dir: 90, over: 1.6, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' },
      pilasters: { bay: 3.2, w: 0.25, d: 0.15, color: '5f4535' }
    },
    {
      of: { rect: [1,-10.5,30,6,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.62, frame: '5f4535' },
      roof: { type: 'irimoya', pitch: 30, dir: 0, over: 1.6, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' },
      pilasters: { bay: 3.2, w: 0.25, d: 0.15, color: '5f4535' }
    },
    { of: { rect: [-3,0,17,15,0] }, h: 0.9, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-3,0,14,12,0] },
      y: 0.9,
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 2.4, h: 0.78, frame: '5f4535' },
      pilasters: { bay: 2.8, w: 0.35, d: 0.2, color: '5f4535' },
      color: '7a5840',
      roof: { type: 'flared', pitch: 26, over: 2.4, lift: 0.7, cap: '4a4e54' }
    },
    {
      of: { rect: [-3,0,11,9,0] },
      y: 7.2,
      h: 4,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 2.2, w: 0.3, d: 0.2, color: '5f4535' },
      roof: { type: 'irimoya', pitch: 36, dir: 0, over: 2.2, lift: 0.8, gableColor: 'e6e1d3', cap: '4a4e54' }
    },
    {
      of: { rect: [5.6,23,4.4,4.4,0] },
      y: 3.4,
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.7 },
      color: '7a5840',
      roof: { type: 'irimoya', pitch: 36, dir: 0, over: 1.5, lift: 0.5, gableColor: 'e6e1d3', cap: '4a4e54' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [5.6,23,6.6,6.6,0] }, h: 0.6, inset: 0, slot: 'base' },
    { t: 'prism', of: { rect: [5.6,23,6,6,0] }, y: 0.6, h: 2.8, inset: 0.8, color: '5a463a' },
    { t: 'balustrade', mass: 10, y: 0, h: 0.8, color: 'b8a286' },
    { t: 'steps', mass: 7, edge: 0, w: 5, h: 0.9, n: 5, out: 1.8 },
    { t: 'box', at: [-3,9.3,4.7], size: [2.4,1,0.3], color: '2e241e' }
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
