// Edradour Distillery: A small Highland distillery near Pitlochry that still looks like a farm: low whitewashed ranges with slate roofs and red doors on both banks of the burn. The long range by the road holds the visitor centre.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'edradour_distillery',
  title: 'Edradour Distillery',
  anchor: [-3.7010676,56.7015165],
  heading: -0.716989,
  description: 'A small Highland distillery near Pitlochry that still looks like a farm: low whitewashed ranges with slate roofs and red doors on both banks of the burn. The long range by the road holds the visitor centre.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[4.94,-23.02],[-3.49,-45.67],[-13.26,-42.16],[-4.83,-19.27]]}],
  parts: [],
  ground: {
    x: -53.7,
    z: -63.3,
    step: 6,
    nx: 14,
    h: [4,3.9,3.8,3.7,3.6,3.6,3.6,3.7,3.8,3.9,4,4.1,4.4,4.7,3.7,3.5,3.4,3.3,3.3,3.3,3.3,3.4,3.5,3.6,3.7,3.8,4.1,4.4,3.3,3.1,3,3,3,3,3,3.1,3.1,3.3,3.4,3.5,3.8,4,2.8,2.7,2.6,2.6,2.6,2.6,2.7,2.7,2.7,2.9,3,3.2,3.4,3.7,2.5,2.4,2.3,2.2,2.2,2.2,2.3,2.3,2.4,2.5,2.7,2.9,3.1,3.3,2.1,2,1.9,1.8,1.8,1.8,1.8,1.9,2,2.2,2.4,2.6,2.8,3,1.6,1.5,1.4,1.4,1.4,1.4,1.4,1.5,1.7,1.8,2,2.2,2.4,2.6,1.1,1,0.9,0.9,0.9,0.9,1,1.1,1.3,1.5,1.6,1.9,2.1,2.3,0.6,0.5,0.4,0.4,0.4,0.5,0.6,0.7,0.8,1,1.3,1.5,1.7,1.9,0.1,0,0,-0.1,0,0.1,0.1,0.3,0.4,0.6,0.8,1.1,1.3,1.7,-0.4,-0.4,-0.5,-0.5,-0.5,-0.4,-0.3,-0.2,0,0.2,0.4,0.7,1,1.3,-0.8,-0.9,-0.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.4,-0.1,0.1,0.3,0.6,1,-1.2,-1.3,-1.3,-1.4,-1.3,-1.2,-1.1,-0.9,-0.7,-0.4,-0.2,0,0.3,0.6,-1.5,-1.6,-1.7,-1.7,-1.7,-1.6,-1.5,-1.3,-1,-0.8,-0.5,-0.3,0,0.4,-1.9,-2,-2,-2.1,-2,-1.9,-1.8,-1.6,-1.4,-1.1,-0.9,-0.6,-0.3,0.1,-2.3,-2.3,-2.3,-2.3,-2.3,-2.2,-2.1,-1.9,-1.7,-1.5,-1.2,-0.9,-0.5,-0.2,-2.6,-2.6,-2.6,-2.6,-2.5,-2.4,-2.3,-2.2,-2,-1.8,-1.5,-1.2,-0.8,-0.5]
  }
};

const design = {
  front: 6,
  tone: { wall: 'efece3', roof: '5e656b', trim: 'a8322a', base: '8d8a84', glass: '37434a', door: 'a8322a', metal: '8f9496' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'wood_painted_lap', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-4.84,23.14],[3.97,20.02],[4.2,-22.7],[-4.83,-19.27]] },
      h: 4.4,
      floors: [2.5,1.9],
      face: { style: 'cottage', bay: 4, w: 0.95, h: 0.42, lights: [2,2], surround: 'none', frame: 'a8322a' },
      base: { h: 0.3, out: 0.04, color: '3d3d3d' },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 38, over: 0.15, verge: 'none', gableColor: 'efece3' }
    },
    {
      of: { rect: [5.96,-8.9,26,8,69.4] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.32, lights: [2,2], surround: 'none', frame: 'a8322a' },
      base: { h: 0.3, out: 0.04, color: '3d3d3d' },
      cornice: 'none',
      roof: { type: 'gable', dir: 69.4, pitch: 38, over: 0.15, verge: 'none', gableColor: 'efece3' }
    },
    {
      of: { rect: [6.6,7.6,13.1,8.2,-19] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 0.95, h: 0.32, lights: [2,2], surround: 'none', frame: 'a8322a' },
      base: { h: 0.3, out: 0.04, color: '3d3d3d' },
      cornice: 'none',
      roof: { type: 'gable', dir: -19, pitch: 38, over: 0.15, verge: 'none', gableColor: 'efece3' }
    },
    {
      of: 'plan',
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 0.95, h: 0.32, lights: [2,2], surround: 'none', frame: 'a8322a' },
      base: { h: 0.3, out: 0.04, color: '3d3d3d' },
      cornice: 'none',
      roof: { type: 'gable', dir: 69.4, pitch: 38, over: 0.15, verge: 'none', gableColor: 'efece3' }
    },
    {
      of: { ring: [[-45.36,-44.22],[-38.5,-47.76],[-43.6,-54.6],[-49.32,-51.59]] },
      h: 4.8,
      floors: [2.7,2.1],
      face: { style: 'cottage', bay: 3.6, w: 0.95, h: 0.42, lights: [2,2], surround: 'none', frame: 'a8322a' },
      base: { h: 0.3, out: 0.04, color: '3d3d3d' },
      cornice: 'none',
      roof: { type: 'gable', dir: 61.7, pitch: 38, over: 0.15, verge: 'none', gableColor: 'efece3' }
    },
    {
      of: { ring: [[-33.59,-35.29],[-25.4,-39.62],[-35.7,-58.91],[-43.7,-54.6]] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 0.95, h: 0.32, lights: [2,2], surround: 'none', frame: 'a8322a' },
      base: { h: 0.3, out: 0.04, color: '3d3d3d' },
      cornice: 'none',
      roof: { type: 'gable', dir: 61.7, pitch: 38, over: 0.15, verge: 'none', gableColor: 'efece3' }
    },
    {
      of: { rect: [-39.3,-42.4,8.9,8.6,-28] },
      y: 0.03,
      h: 4.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, out: 0.04, color: '3d3d3d' },
      cornice: 'none',
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, x: 12, w: 1.3, h: 2.2, surround: 'none' },
    { t: 'door', mass: 0, edge: 3, x: 26, w: 2.2, h: 2.4, surround: 'none' },
    { t: 'door', mass: 0, edge: 3, x: 36, w: 1.3, h: 2.2, surround: 'none' },
    { t: 'door', mass: 2, edge: 0, x: 6.5, w: 1.6, h: 2.3, surround: 'none' },
    { t: 'door', mass: 3, edge: 2, x: 12, w: 2, h: 2.4, surround: 'none' },
    { t: 'door', mass: 5, edge: 1, x: 10, w: 1.4, h: 2.2, surround: 'none' },
    { t: 'chimneys', at: [[-0.4,20.6,9.2,0.7,1.1],[-0.2,-20,9.2,0.7,1.1],[-41,-48.5,9.4,0.7,1.1,61.7]], pots: 1 },
    {
      t: 'rods',
      color: 'a8322a',
      lines: [
        [[-4.95,4.2,14],[-4.95,0.3,14],0.06],
        [[-4.95,4.2,2],[-4.95,0.3,2],0.06],
        [[-4.95,4.2,-10],[-4.95,0.3,-10],0.06]
      ]
    },
    {
      t: 'turned',
      at: [-39.3,-42.4],
      n: 4,
      deg: 17,
      slot: 'roof',
      color: '555b60',
      layers: [[4.75,6.7175144212722016],[6.78,3.778601861965613],[9.2,1.0606601717798214]]
    },
    {
      t: 'turned',
      at: [-39.3,-42.4],
      n: 4,
      deg: 17,
      slot: 'metal',
      color: '2f3234',
      layers: [[9.2,0.9545941546018393],[11,0.9545941546018393]]
    },
    {
      t: 'turned',
      at: [-39.3,-42.4],
      n: 4,
      deg: 17,
      slot: 'metal',
      color: '2f3234',
      layers: [[11,1.8031222920256962],[11.299999999999999,0.9545941546018393],[11.7,0.37123106012293744],[11.899999999999999,0.06]]
    }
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
