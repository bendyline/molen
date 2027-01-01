// St Machar's Cathedral: St Machar's Cathedral in Old Aberdeen: a granite church with twin west towers that carry battlements and short sandstone spires, a long nave with clerestory between low aisles, a gabled south porch and a west front with seven tall narrow windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_machar_s_cathedral',
  title: 'St Machar\'s Cathedral',
  anchor: [-2.1023762,57.1697773],
  heading: 93,
  description: 'St Machar\'s Cathedral in Old Aberdeen: a granite church with twin west towers that carry battlements and short sandstone spires, a long nave with clerestory between low aisles, a gabled south porch and a west front with seven tall narrow windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.4,
    z: -26.8,
    step: 6,
    nx: 8,
    h: [-1.2,-0.9,-0.6,-0.4,-0.2,0,0.1,0.2,-1.2,-0.8,-0.5,-0.3,-0.1,0.1,0.2,0.2,-1.2,-0.8,-0.4,-0.2,0,0.1,0.2,0.3,-1.2,-0.7,-0.3,-0.2,0,0.2,0.3,0.4,-1.1,-0.7,-0.3,-0.1,0.1,0.3,0.4,0.5,-1,-0.6,-0.2,0,0.2,0.4,0.5,0.5,-1,-0.6,-0.2,0,0.3,0.4,0.5,0.5,-0.9,-0.5,-0.2,0.1,0.3,0.5,0.6,0.6,-0.9,-0.5,-0.1,0.2,0.4,0.6,0.7,0.7,-0.8,-0.4,0,0.3,0.5,0.7,0.8,0.8]
  }
};

const design = {
  front: 6,
  tone: { wall: 'a08d76', trim: 'b4a48c', roof: '5c6066', base: '877765', glass: '2e3642', door: '9a2a24' },
  mat: { wall: 'stone_granite', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-2.8,-4.5,12,35.5,0] },
      h: 12,
      floors: [7,5],
      face: { style: 'arched', bay: 3.6, w: 0.9, h: 0.55, frame: 'b4a48c', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4, gableColor: 'a08d76', verge: 'coped' }
    },
    {
      of: { rect: [-11.6,-4.6,5.7,35.6,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.8, w: 1.9, h: 0.68, sillAt: 0.18, frame: 'b4a48c', lights: [3,4] },
      base: { h: 0.7, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 24 }
    },
    {
      of: { rect: [5.9,-4.6,5.6,35.6,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.8, w: 1.9, h: 0.68, sillAt: 0.18, frame: 'b4a48c', lights: [3,4] },
      base: { h: 0.7, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 24 }
    },
    {
      of: { rect: [10.6,1.9,7,6.4,0] },
      h: 6.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gableColor: 'a08d76', verge: 'coped' }
    },
    {
      of: { rect: [-2.8,17.2,10.2,8,0] },
      h: 14.5,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4, gableColor: 'a08d76', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-10.6,17.4],
      w: 7.6,
      h: 20,
      stages: [1.6,1,0.8],
      shrink: 0.97,
      buttress: true,
      belfry: { n: 1, w: 1.1, h: 0.6, head: 'pointed' },
      crenel: true,
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [-10.6,17.4],
      r: 2.7,
      n: 8,
      y: 20,
      h: 3.2,
      belfry: { n: 1, w: 0.8, h: 0.6, head: 'pointed' },
      color: 'ab9478',
      top: 'spire',
      topH: 10.5,
      topColor: 'ab9478',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [5.4,17.4],
      w: 7.6,
      h: 20,
      stages: [1.6,1,0.8],
      shrink: 0.97,
      buttress: true,
      belfry: { n: 1, w: 1.1, h: 0.6, head: 'pointed' },
      crenel: true,
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [5.4,17.4],
      r: 2.7,
      n: 8,
      y: 20,
      h: 3.2,
      belfry: { n: 1, w: 0.8, h: 0.6, head: 'pointed' },
      color: 'ab9478',
      top: 'spire',
      topH: 10.5,
      topColor: 'ab9478',
      finial: 'ball'
    },
    { t: 'window', mass: 4, edge: 0, x: 1.5, y: 6, w: 0.75, h: 5.6, head: 'round', lights: [1,5], frame: 'b4a48c' },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 2.6999999999999997,
      y: 6,
      w: 0.75,
      h: 5.6,
      head: 'round',
      lights: [1,5],
      frame: 'b4a48c'
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 3.8999999999999995,
      y: 6,
      w: 0.75,
      h: 5.6,
      head: 'round',
      lights: [1,5],
      frame: 'b4a48c'
    },
    { t: 'window', mass: 4, edge: 0, x: 5.1, y: 6, w: 0.75, h: 5.6, head: 'round', lights: [1,5], frame: 'b4a48c' },
    { t: 'window', mass: 4, edge: 0, x: 6.3, y: 6, w: 0.75, h: 5.6, head: 'round', lights: [1,5], frame: 'b4a48c' },
    { t: 'window', mass: 4, edge: 0, x: 7.5, y: 6, w: 0.75, h: 5.6, head: 'round', lights: [1,5], frame: 'b4a48c' },
    { t: 'window', mass: 4, edge: 0, x: 8.7, y: 6, w: 0.75, h: 5.6, head: 'round', lights: [1,5], frame: 'b4a48c' },
    { t: 'door', mass: 4, edge: 0, x: 4.15, w: 1.4, h: 3.4, head: 'pointed', surround: 'b4a48c' },
    { t: 'door', mass: 4, edge: 0, x: 6.05, w: 1.4, h: 3.4, head: 'pointed', surround: 'b4a48c' },
    { t: 'door', mass: 3, edge: 1, w: 2.8, h: 4.2, head: 'pointed', color: '1e1a16', surround: 'b4a48c' },
    { t: 'window', mass: 3, edge: 1, y: 6, w: 0.9, h: 1.6 },
    { t: 'window', mass: 0, edge: 2, y: 3.6, w: 6, h: 7.4, head: 'pointed', lights: [5,4], frame: 'b4a48c' },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.8, w: 0.8, d: 0.8, h: 6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.8, w: 0.8, d: 0.8, h: 6 }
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
