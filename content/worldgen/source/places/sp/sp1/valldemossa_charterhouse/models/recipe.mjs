// Valldemossa Charterhouse: Carthusian monastery at Valldemossa: long pale stone ranges with low terracotta tile roofs round courts, the church with its green-capped bell tower beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'valldemossa_charterhouse',
  title: 'Valldemossa Charterhouse',
  anchor: [2.6219602,39.70913548],
  heading: 71.56505118,
  description: 'Carthusian monastery at Valldemossa: long pale stone ranges with low terracotta tile roofs round courts, the church with its green-capped bell tower beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -62.2,
    z: -104.6,
    step: 9,
    nx: 14,
    h: [-1.1,-1.6,-2.1,-2.7,-3.2,-3.7,-4.3,-5,-5.7,-6.6,-7.6,-8.6,-9.6,-10.9,-0.6,-1.1,-1.6,-2.1,-2.6,-3.1,-3.7,-4.3,-5,-5.9,-6.8,-7.7,-8.7,-10.1,-0.2,-0.6,-1,-1.5,-1.9,-2.4,-3.1,-3.7,-4.3,-5.2,-6.2,-7.1,-8.1,-9.4,0.2,0,-0.4,-0.8,-1.2,-1.8,-2.5,-3.1,-3.8,-4.7,-5.6,-6.5,-7.6,-8.8,0.5,0.3,0.1,-0.2,-0.6,-1.3,-1.9,-2.5,-3.3,-4.1,-5,-6,-7.2,-8.3,0.8,0.7,0.6,0.3,-0.1,-0.7,-1.3,-1.9,-2.8,-3.6,-4.5,-5.5,-6.7,-7.9,1.2,1.1,1,0.9,0.5,0,-0.7,-1.4,-2.3,-3.2,-4,-5.1,-6.3,-7.4,1.3,1.3,1.4,1.5,1.2,0.7,-0.1,-1,-1.9,-2.8,-3.7,-4.8,-5.9,-7,1.5,1.7,1.8,1.9,1.7,1.2,0.6,-0.5,-1.6,-2.5,-3.5,-4.5,-5.6,-6.8,1.5,1.8,2.1,2.2,2.2,1.6,0.8,-0.3,-1.4,-2.4,-3.3,-4.3,-5.4,-6.8,1.5,1.9,2.2,2.4,2.2,1.8,0.9,-0.2,-1.2,-2.3,-3.3,-4.3,-5.3,-6.9,1.4,1.8,2.2,2.5,2.3,1.9,0.9,-0.1,-1.1,-2.2,-3.3,-4.3,-5.4,-6.9,1.1,1.6,2.1,2.5,2.3,1.8,0.9,-0.1,-1.1,-2.2,-3.2,-4.2,-5.4,-6.9,0.8,1.4,1.9,2.2,2.1,1.7,0.9,-0.1,-1,-2.1,-3.1,-4,-5.4,-6.8,0.5,1,1.6,1.8,1.9,1.4,0.7,-0.1,-1,-2,-3,-4,-5.3,-6.8,0.1,0.7,1.2,1.4,1.5,1.1,0.6,0,-0.9,-1.9,-2.9,-4,-5.3,-6.7,-0.2,0.4,0.9,1.1,1.1,0.9,0.5,-0.1,-0.9,-1.8,-2.7,-4,-5.3,-6.7,-0.4,0.1,0.6,0.9,0.8,0.7,0.4,-0.1,-0.8,-1.7,-2.7,-4,-5.4,-6.8,-0.6,-0.1,0.3,0.6,0.6,0.5,0.3,-0.3,-0.9,-1.7,-2.7,-4,-5.3,-6.7,-0.8,-0.3,0,0.3,0.4,0.4,0.1,-0.4,-1,-1.7,-2.7,-3.8,-5.2,-6.8,-1,-0.6,-0.1,0.1,0.2,0.2,0,-0.5,-1,-1.7,-2.6,-3.7,-4.9,-6.5,-1,-0.7,-0.3,0,0.1,0.1,-0.2,-0.5,-1,-1.6,-2.5,-3.5,-4.7,-6.3,-1.1,-0.8,-0.5,-0.2,0,0,-0.2,-0.5,-0.9,-1.5,-2.3,-3.3,-4.5,-6.1,-1.2,-0.8,-0.5,-0.2,0,0,-0.1,-0.4,-0.8,-1.3,-2.1,-3.1,-4.4,-5.9,-1.3,-0.9,-0.5,-0.2,0.1,0,-0.1,-0.3,-0.7,-1.2,-2,-2.9,-4.2,-5.7]
  }
};

const design = {
  tone: { wall: 'c9a57c', trim: 'd8bc94', roof: 'b47a55', base: 'a98a66', glass: '3a3c3c', door: '5a3a24' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[23,100],[42,98],[33,-51],[17,-51],[17,17]] },
      h: 9.5,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 90, verge: 'none' }
    },
    {
      of: { ring: [[9,74],[22,72],[24,89],[10,90]] },
      h: 8,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    },
    {
      of: { ring: [[-34,-45],[13,-51],[14,-38],[-33,-32]] },
      h: 10.5,
      floors: 3,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' },
      y: 0.01
    },
    {
      of: { ring: [[14,-38],[17,-51],[20,-10],[14,-11]] },
      h: 9,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 90, verge: 'none' }
    },
    {
      of: { ring: [[-32,-44],[-9,-46],[-8,-10],[-30,-9]] },
      h: 16,
      floors: 1,
      face: { style: 'arched', bay: 7, w: 1.4, h: 0.28, sillAt: 0.58 },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { ring: [[-46,-11],[-30,-11],[-30,5],[-45,6]] },
      h: 12,
      floors: 3,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    },
    {
      of: { ring: [[-30,-10],[0,-10],[2,1],[-10,3],[-26,4],[-30,4]] },
      h: 10,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    },
    {
      of: { ring: [[0,-10],[20,-11],[18,6],[2,1]] },
      h: 9,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 90, verge: 'none' }
    },
    {
      of: { ring: [[-16,9],[17,7],[17,17],[-16,19]] },
      h: 7,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    },
    {
      of: {
        ring: [[24,-97],[43,-97],[45,-88],[39,-83],[42,-77],[35,-76],[38,-63],[43,-60],[41,-49],[27,-51],[25,-74],[22,-95]]
      },
      h: 11,
      floors: 3,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 90, verge: 'none' }
    },
    {
      of: { ring: [[-5,-89],[18,-94],[17,-100],[22,-100],[22,-86],[-4,-80]] },
      h: 9,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    },
    {
      of: { ring: [[0,-79],[11,-80],[11,-61],[4,-59]] },
      h: 9,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 90, verge: 'none' }
    },
    {
      of: { ring: [[11,-80],[25,-80],[25,-74],[11,-72]] },
      h: 9,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    },
    {
      of: { ring: [[11,-62],[27,-61],[27,-51],[13,-51]] },
      h: 9,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    },
    {
      of: { ring: [[-57,-82],[-7,-93],[-5,-78],[-1,-78],[-1,-71],[-46,-62],[-54,-64]] },
      h: 7,
      floors: 2,
      face: { bay: 4.2, w: 1, h: 0.45, surround: 'flat', head: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.45, dir: 0, verge: 'none' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-12,-10],
      w: 6.2,
      h: 27,
      stages: [2.6,1,1],
      shrink: 0.96,
      belfry: { n: 1, w: 1.5, h: 0.55, head: 'round' },
      cornice: 'classical',
      top: 'none'
    },
    {
      t: 'cupola',
      at: [-12,-10],
      y: 27,
      r: 3,
      n: 8,
      drum: 5,
      wins: 8,
      rise: 3.2,
      shape: 'bell',
      dome: '3f8278',
      roofSlot: 'trim',
      ribs: 8,
      lantern: 1.8,
      lanternR: 0.6,
      finial: 'cross',
      color: 'c9a57c'
    },
    {
      t: 'tower',
      at: [-28.5,-8],
      w: 6,
      h: 22,
      stages: [2.5,1],
      belfry: { n: 2, w: 1.2, h: 0.55, head: 'round' },
      top: 'pyramid',
      topH: 1.2,
      topColor: 'b47a55'
    },
    { t: 'door', mass: 5, edge: 0, w: 2, h: 3.4, head: 'round' }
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
