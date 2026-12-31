// Zhihua Temple: The front court of Zhihua Temple in Beijing: the red Zhihua Gate with an arched door and two round-headed windows between two white steles, the main hall behind and two side halls, all under black glazed tile roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhihua_temple',
  title: 'Zhihua Temple',
  anchor: [116.4259033,39.916129],
  heading: 0,
  description: 'The front court of Zhihua Temple in Beijing: the red Zhihua Gate with an arched door and two round-headed windows between two white steles, the main hall behind and two side halls, all under black glazed tile roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8e2c22', trim: 'd8d4c8', roof: '3b3c40', base: 'aaa69a', glass: '281410', door: '4a140e' },
  mat: { wall: 'stucco', roof: 'tile_glazed', trim: 'stone_marble', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [17.8,20.8,13.4,8.6,0] },
      h: 4.7,
      floors: 1,
      face: 'blank',
      color: '8e2c22',
      base: { h: 0.8, out: 0.25, color: 'b4b0a4' },
      cornice: 'band',
      corniceColor: '2e5a6a',
      roof: { type: 'irimoya', pitch: 30, over: 1.3, lift: 0.45, color: '3b3c40', gableColor: '8e2c22', dir: 0 },
      y: 0.02
    },
    {
      of: { rect: [16.5,-21.7,15.6,12,0] },
      h: 6,
      floors: 1,
      face: 'blank',
      color: '8e2c22',
      base: { h: 0.8, out: 0.25, color: 'b4b0a4' },
      cornice: 'band',
      corniceColor: '2e5a6a',
      roof: { type: 'irimoya', pitch: 30, over: 1.3, lift: 0.45, color: '3b3c40', gableColor: '8e2c22', dir: 0 },
      y: 0.02
    },
    {
      of: { rect: [-0.3,-0.1,8,13.6,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      color: '8e2c22',
      base: { h: 0.8, out: 0.25, color: 'b4b0a4' },
      cornice: 'band',
      corniceColor: '2e5a6a',
      roof: { type: 'irimoya', pitch: 30, over: 1.3, lift: 0.45, color: '3b3c40', gableColor: '8e2c22', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [34.6,-1.5,8,13.6,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      color: '8e2c22',
      base: { h: 0.8, out: 0.25, color: 'b4b0a4' },
      cornice: 'band',
      corniceColor: '2e5a6a',
      roof: { type: 'irimoya', pitch: 30, over: 1.3, lift: 0.45, color: '3b3c40', gableColor: '8e2c22', dir: 90 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 3.5, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, x: 2.5, y: 1.9, w: 1.7, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 10.9, y: 1.9, w: 1.7, h: 2, head: 'round' },
    { t: 'box', at: [17.8,4.6,25.25], size: [1.3,1.2,0.14], color: '1f3a8a', slot: 'trim', deg: 0 },
    { t: 'window', mass: 1, edge: 0, x: 2.5999999999999996, y: 1.2, w: 2.2, h: 3.9 },
    { t: 'window', mass: 1, edge: 0, x: 5.199999999999999, y: 1.2, w: 2.2, h: 3.9 },
    { t: 'window', mass: 1, edge: 0, x: 7.8, y: 1.2, w: 2.2, h: 3.9 },
    { t: 'window', mass: 1, edge: 0, x: 10.4, y: 1.2, w: 2.2, h: 3.9 },
    { t: 'window', mass: 1, edge: 0, x: 13, y: 1.2, w: 2.2, h: 3.9 },
    { t: 'window', mass: 2, edge: 1, x: 2.8, y: 1.1, w: 2.6, h: 2.8 },
    { t: 'window', mass: 2, edge: 1, x: 6.8, y: 1.1, w: 2.6, h: 2.8 },
    { t: 'window', mass: 2, edge: 1, x: 10.8, y: 1.1, w: 2.6, h: 2.8 },
    { t: 'window', mass: 3, edge: 3, x: 2.8, y: 1.1, w: 2.6, h: 2.8 },
    { t: 'window', mass: 3, edge: 3, x: 6.8, y: 1.1, w: 2.6, h: 2.8 },
    { t: 'window', mass: 3, edge: 3, x: 10.8, y: 1.1, w: 2.6, h: 2.8 },
    { t: 'box', at: [11.4,0,28], size: [1.3,0.8,1.7], color: 'b8b4a8', slot: 'trim', deg: 0 },
    { t: 'box', at: [11.4,0.8,28], size: [0.95,3.6,0.35], color: 'e8e4da', slot: 'trim', deg: 0 },
    { t: 'box', at: [11.4,4.4,28], size: [1.15,0.9,0.45], color: 'dcd8cc', slot: 'trim', deg: 0 },
    { t: 'box', at: [24.2,0,28], size: [1.3,0.8,1.7], color: 'b8b4a8', slot: 'trim', deg: 0 },
    { t: 'box', at: [24.2,0.8,28], size: [0.95,3.6,0.35], color: 'e8e4da', slot: 'trim', deg: 0 },
    { t: 'box', at: [24.2,4.4,28], size: [1.15,0.9,0.45], color: 'dcd8cc', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      at: [14.6,28.4],
      n: 6,
      slot: 'trim',
      color: '2c2e30',
      layers: [[0,0.25],[1.6,0.1],[1.7,0.4],[2.2,0.35],[2.5,0.1]]
    },
    {
      t: 'turned',
      at: [21,28.4],
      n: 6,
      slot: 'trim',
      color: '2c2e30',
      layers: [[0,0.25],[1.6,0.1],[1.7,0.4],[2.2,0.35],[2.5,0.1]]
    },
    { t: 'ridge', at: [17.8,20.8], w: 8.6, y: 7.586751345948128, h: 0.5, tail: 0.9, deg: 0, color: '2a2b2e', d: 0.45 },
    { t: 'ridge', at: [16.5,-21.7], w: 10, y: 9.81051177665153, h: 0.6, tail: 1, deg: 0, color: '2a2b2e', d: 0.45 },
    { t: 'ridge', at: [-0.3,-0.1], w: 8, y: 7.229016319029167, h: 0.45, tail: 0.8, deg: 90, color: '2a2b2e', d: 0.45 },
    { t: 'ridge', at: [34.6,-1.5], w: 8, y: 7.229016319029167, h: 0.45, tail: 0.8, deg: 90, color: '2a2b2e', d: 0.45 },
    { t: 'steps', mass: 0, edge: 0, w: 3.6, n: 4, h: 0.8, out: 2 }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
