// Vestervig Abbey: Vestervig Church: a long Romanesque basilica of granite ashlar with lead-grey roofs, low aisles under a clerestory, a lower chancel with a round apse decorated with blind arches, and a tall whitewashed west tower with a saddle roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vestervig_abbey',
  title: 'Vestervig Abbey',
  anchor: [8.31729202,56.77315408],
  heading: 96.70983681,
  description: 'Vestervig Church: a long Romanesque basilica of granite ashlar with lead-grey roofs, low aisles under a clerestory, a lower chancel with a round apse decorated with blind arches, and a tall whitewashed west tower with a saddle roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9d8d76', trim: 'b6a88e', roof: 'a2a8ac', base: '7e735f', glass: '2f3236', door: '4a3424' },
  mat: { wall: 'stone_granite', roof: 'metal_standing_seam', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.2,3.8,10.6,32.4,0] },
      h: 11.4,
      floors: [6,5.4],
      face: { style: 'romanesque', bay: 4.6, w: 1, h: 0.55, sillAt: 0.28, surround: 'arch', rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.3, gableColor: '9d8d76', color: 'a2a8ac' }
    },
    {
      of: { rect: [-7.8,4.2,4.8,32.6,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.1, h: 0.55, sillAt: 0.3, surround: 'arch' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 32, color: 'a2a8ac' },
      y: 0.02
    },
    {
      of: { rect: [7.4,4.2,4.8,32.6,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.1, h: 0.55, sillAt: 0.3, surround: 'arch' },
      base: { h: 0.7 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 32, color: 'a2a8ac' },
      y: 0.02
    },
    {
      of: { rect: [-0.2,-17,10,10,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.1, h: 0.46, sillAt: 0.36, surround: 'arch' },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.3, gableColor: '9d8d76', color: 'a2a8ac' },
      y: 0.02
    },
    {
      of: { apse: [-0.2,-22,4.3,180,14,0.2] },
      h: 7.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3.8, color: 'a2a8ac' },
      y: 0.02
    },
    {
      of: { rect: [1,20.6,10,10.4,0] },
      h: 25,
      floors: [10,8,7],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.5, surround: 'arch', n: 2, rows: { "0": 'blank', "1": 'blank' } },
      color: 'eeebe2',
      base: { h: 1.4, color: '9d8d76' },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'eeebe2', color: '8e959a' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', near: 1, at: [4.030755119146119,0.9,-23.133627417549043], size: [0.3,5.4,0.3], slot: 'trim', deg: 105 },
    { t: 'box', near: 1, at: [2.897127701597078,0.9,-25.097127701597078], size: [0.3,5.4,0.3], slot: 'trim', deg: 135 },
    {
      t: 'box',
      near: 1,
      at: [0.933627417549042,0.9,-26.230755119146117],
      size: [0.3,5.4,0.3],
      slot: 'trim',
      deg: 164.99999999999997
    },
    { t: 'box', near: 1, at: [-1.333627417549039,0.9,-26.23075511914612], size: [0.3,5.4,0.3], slot: 'trim', deg: 195 },
    { t: 'box', near: 1, at: [-3.297127701597078,0.9,-25.097127701597078], size: [0.3,5.4,0.3], slot: 'trim', deg: 225 },
    { t: 'box', near: 1, at: [-4.430755119146119,0.9,-23.13362741754904], size: [0.3,5.4,0.3], slot: 'trim', deg: 255 },
    {
      t: 'rods',
      near: 1,
      color: 'b6a88e',
      lines: [
        [[4.069392152197682,6.2,-23.143980179353143],[3.883547533699887,6.801040764008565,-23.6914607710537],0.17],
        [[3.883547533699887,6.801040764008565,-23.6914607710537],[3.6278322847272184,7.05,-24.21],0.17],
        [[3.6278322847272184,7.05,-24.21],[3.306621764087259,6.801040764008565,-24.690725516218546],0.17],
        [[3.306621764087259,6.801040764008565,-24.690725516218546],[2.92541197284454,6.2,-25.12541197284454],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'b6a88e',
      lines: [
        [[2.92541197284454,6.2,-25.12541197284454],[2.490725516218546,6.801040764008565,-25.50662176408726],0.17],
        [[2.490725516218546,6.801040764008565,-25.50662176408726],[2.010000000000001,7.05,-25.82783228472722],0.17],
        [[2.010000000000001,7.05,-25.82783228472722],[1.4914607710536973,6.801040764008565,-26.083547533699885],0.17],
        [[1.4914607710536973,6.801040764008565,-26.083547533699885],[0.9439801793531428,6.2,-26.269392152197682],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'b6a88e',
      lines: [
        [[0.9439801793531428,6.2,-26.269392152197682],[0.37692576961262975,6.801040764008565,-26.38218628727224],0.17],
        [[0.37692576961262975,6.801040764008565,-26.38218628727224],[-0.19999999999999946,7.05,-26.42],0.17],
        [[-0.19999999999999946,7.05,-26.42],[-0.7769257696126268,6.801040764008565,-26.38218628727224],0.17],
        [[-0.7769257696126268,6.801040764008565,-26.38218628727224],[-1.3439801793531398,6.2,-26.269392152197682],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'b6a88e',
      lines: [
        [[-1.3439801793531398,6.2,-26.269392152197682],[-1.8914607710536944,6.801040764008565,-26.08354753369989],0.17],
        [[-1.8914607710536944,6.801040764008565,-26.08354753369989],[-2.4099999999999975,7.05,-25.827832284727222],0.17],
        [[-2.4099999999999975,7.05,-25.827832284727222],[-2.890725516218544,6.801040764008565,-25.50662176408726],0.17],
        [[-2.890725516218544,6.801040764008565,-25.50662176408726],[-3.3254119728445386,6.2,-25.125411972844542],0.17]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'b6a88e',
      lines: [
        [[-3.32541197284454,6.2,-25.12541197284454],[-3.7066217640872585,6.801040764008565,-24.690725516218546],0.17],
        [[-3.7066217640872585,6.801040764008565,-24.690725516218546],[-4.02783228472722,7.05,-24.209999999999997],0.17],
        [[-4.02783228472722,7.05,-24.209999999999997],[-4.283547533699888,6.801040764008565,-23.691460771053695],0.17],
        [[-4.283547533699888,6.801040764008565,-23.691460771053695],[-4.469392152197682,6.2,-23.143980179353143],0.17]
      ]
    },
    { t: 'clock', mass: 5, edge: 1, y: 15.6, r: 0.8 },
    { t: 'clock', mass: 5, edge: 3, y: 15.6, r: 0.8 },
    { t: 'clock', mass: 5, edge: 0, y: 15.6, r: 0.8 },
    { t: 'door', mass: 5, edge: 0, w: 2, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 3, edge: 2, y: 4, w: 1, h: 2.4, head: 'round' }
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
