// Fyrish Monument: The Fyrish Monument above Evanton: a row of rough rubble piers joined by tall pointed arches, ragged along the top, with separate stumpy pillars at both ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fyrish_monument',
  title: 'Fyrish Monument',
  anchor: [-4.33765362,57.6956],
  heading: -9,
  description: 'The Fyrish Monument above Evanton: a row of rough rubble piers joined by tall pointed arches, ragged along the top, with separate stumpy pillars at both ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      ragged: 0.07,
      step: 0.7,
      path: [[-3.6,0],[3.6,0]],
      h: [10.2,10.2],
      thick: 2,
      color: '7c7261',
      holes: [{"edge":0,"at":3.6,"w":4.1,"h":8.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      ragged: 0.09,
      step: 0.75,
      path: [[-8.6,0.01],[-3.55,0.01]],
      h: 8.4,
      thick: 2,
      color: '7c7261',
      holes: [{"edge":0,"at":2.55,"w":3,"h":6.5,"head":"pointed"}]
    },
    {
      t: 'wall',
      ragged: 0.09,
      step: 0.75,
      path: [[3.55,-0.01],[8.6,-0.01]],
      h: 8.4,
      thick: 2,
      color: '7c7261',
      holes: [{"edge":0,"at":2.5,"w":3,"h":6.5,"head":"pointed"}]
    },
    { t: 'turned', at: [-8.6,0], layers: [[0,1.3],[4.5,1.15],[7.4,1.08]], color: '7c7261', slot: 'wall', n: 9 },
    { t: 'turned', at: [-8.5,0], layers: [[7.38,0.95],[9,0.8],[9.35,0.5]], color: '6e6556', slot: 'wall', n: 7 },
    { t: 'turned', at: [-3.6,0], layers: [[0,1.3],[5.3,1.15],[9,1.08]], color: '7c7261', slot: 'wall', n: 9 },
    { t: 'turned', at: [-3.5,0], layers: [[8.98,0.95],[10.6,0.8],[10.95,0.5]], color: '6e6556', slot: 'wall', n: 7 },
    { t: 'turned', at: [3.6,0], layers: [[0,1.3],[5.3,1.15],[9,1.08]], color: '7c7261', slot: 'wall', n: 9 },
    { t: 'turned', at: [3.7,0], layers: [[8.98,0.95],[10.6,0.8],[10.95,0.5]], color: '6e6556', slot: 'wall', n: 7 },
    { t: 'turned', at: [8.6,0], layers: [[0,1.3],[4.5,1.15],[7.4,1.08]], color: '7c7261', slot: 'wall', n: 9 },
    { t: 'turned', at: [8.7,0], layers: [[7.38,0.95],[9,0.8],[9.35,0.5]], color: '6e6556', slot: 'wall', n: 7 },
    { t: 'box', at: [-1.9,9.65,0], size: [0.9,1,1.8], color: '6e6556', slot: 'wall', deg: 0 },
    { t: 'box', at: [1.9,9.65,0], size: [0.9,1,1.8], color: '6e6556', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,9.7,0], size: [1.5,0.9,1.86], color: '7c7261', slot: 'wall', deg: 0 },
    {
      t: 'turned',
      at: [-12,0],
      layers: [[0,0.9974999999999999],[3.84,0.874],[4.352,1.2825],[4.864000000000001,1.2349999999999999],[4.928000000000001,0.9025],[6.08,0.8075],[6.4,0.5225]],
      color: '7c7261',
      slot: 'wall',
      n: 9
    },
    { t: 'box', at: [-11.069,0.768,0], size: [0.45,0.3,0.35], color: '6e6556', slot: 'wall', deg: 90, near: 2 },
    {
      t: 'box',
      at: [-12.6865135491689,1.2160000000000002,0.6288562210931214],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -47.50987083139756,
      near: 2
    },
    {
      t: 'box',
      at: [-11.918538446417875,1.6640000000000001,-0.9274292508261676],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -185.01974166279513,
      near: 2
    },
    {
      t: 'box',
      at: [-11.43362492617047,2.112,0.7389047812435611],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -322.52961249419263,
      near: 2
    },
    {
      t: 'box',
      at: [-12.916744393744333,2.5600000000000005,-0.16229823331859405],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -460.03948332559025,
      near: 2
    },
    {
      t: 'box',
      at: [-11.21437196442005,3.0080000000000005,-0.49954938665840487],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -597.5493541569879,
      near: 2
    },
    {
      t: 'box',
      at: [-12.241889958635005,3.4560000000000004,0.8990273899673777],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -735.0592249883853,
      near: 2
    },
    {
      t: 'turned',
      at: [12,0],
      layers: [[0,0.9974999999999999],[3.84,0.874],[4.352,1.2825],[4.864000000000001,1.2349999999999999],[4.928000000000001,0.9025],[6.08,0.8075],[6.4,0.5225]],
      color: '7c7261',
      slot: 'wall',
      n: 9
    },
    { t: 'box', at: [12.931,0.768,0], size: [0.45,0.3,0.35], color: '6e6556', slot: 'wall', deg: 90, near: 2 },
    {
      t: 'box',
      at: [11.3134864508311,1.2160000000000002,0.6288562210931214],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -47.50987083139756,
      near: 2
    },
    {
      t: 'box',
      at: [12.081461553582125,1.6640000000000001,-0.9274292508261676],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -185.01974166279513,
      near: 2
    },
    {
      t: 'box',
      at: [12.56637507382953,2.112,0.7389047812435611],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -322.52961249419263,
      near: 2
    },
    {
      t: 'box',
      at: [11.083255606255667,2.5600000000000005,-0.16229823331859405],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -460.03948332559025,
      near: 2
    },
    {
      t: 'box',
      at: [12.78562803557995,3.0080000000000005,-0.49954938665840487],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -597.5493541569879,
      near: 2
    },
    {
      t: 'box',
      at: [11.758110041364995,3.4560000000000004,0.8990273899673777],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -735.0592249883853,
      near: 2
    },
    {
      t: 'turned',
      at: [-15.4,0.2],
      layers: [[0,0.9450000000000001],[3.24,0.8280000000000001],[3.6720000000000006,1.215],[4.104,1.1700000000000002],[4.158,0.855],[5.13,0.765],[5.4,0.49500000000000005]],
      color: '7c7261',
      slot: 'wall',
      n: 9
    },
    { t: 'box', at: [-14.518,0.648,0.2], size: [0.45,0.3,0.35], color: '6e6556', slot: 'wall', deg: 90, near: 2 },
    {
      t: 'box',
      at: [-16.05038125710738,1.026,0.7957585252461152],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -47.50987083139756,
      near: 2
    },
    {
      t: 'box',
      at: [-15.322825896606409,1.4040000000000001,-0.6786171849932114],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -185.01974166279513,
      near: 2
    },
    {
      t: 'box',
      at: [-14.863434140582552,1.7820000000000003,0.9000150559149527],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -322.52961249419263,
      near: 2
    },
    {
      t: 'box',
      at: [-16.26849468881042,2.16,0.04624377896133197],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -460.03948332559025,
      near: 2
    },
    {
      t: 'box',
      at: [-14.655720808397943,2.5380000000000003,-0.2732573136763836],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -597.5493541569879,
      near: 2
    },
    {
      t: 'box',
      at: [-15.629158908180532,2.9160000000000004,1.0517101589164632],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -735.0592249883853,
      near: 2
    },
    {
      t: 'turned',
      at: [15.4,-0.2],
      layers: [[0,0.9450000000000001],[3.24,0.8280000000000001],[3.6720000000000006,1.215],[4.104,1.1700000000000002],[4.158,0.855],[5.13,0.765],[5.4,0.49500000000000005]],
      color: '7c7261',
      slot: 'wall',
      n: 9
    },
    { t: 'box', at: [16.282,0.648,-0.2], size: [0.45,0.3,0.35], color: '6e6556', slot: 'wall', deg: 90, near: 2 },
    {
      t: 'box',
      at: [14.749618742892622,1.026,0.39575852524611516],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -47.50987083139756,
      near: 2
    },
    {
      t: 'box',
      at: [15.477174103393592,1.4040000000000001,-1.0786171849932116],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -185.01974166279513,
      near: 2
    },
    {
      t: 'box',
      at: [15.936565859417449,1.7820000000000003,0.5000150559149525],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -322.52961249419263,
      near: 2
    },
    {
      t: 'box',
      at: [14.53150531118958,2.16,-0.35375622103866805],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -460.03948332559025,
      near: 2
    },
    {
      t: 'box',
      at: [16.14427919160206,2.5380000000000003,-0.6732573136763836],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -597.5493541569879,
      near: 2
    },
    {
      t: 'box',
      at: [15.170841091819469,2.9160000000000004,0.6517101589164631],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -735.0592249883853,
      near: 2
    },
    {
      t: 'turned',
      at: [-0.3,1.7],
      layers: [[0,0.6050000000000001],[1.9599999999999997,0.55],[2.8,0.385]],
      color: '7c7261',
      slot: 'wall',
      n: 9
    },
    {
      t: 'box',
      at: [0.23900000000000005,0.33599999999999997,1.7],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: 90,
      near: 2
    },
    {
      t: 'box',
      at: [-0.6974552126767313,0.5319999999999999,2.0640746543170705],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -47.50987083139756,
      near: 2
    },
    {
      t: 'box',
      at: [-0.2528380479261384,0.728,1.1630672758374818],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -185.01974166279513,
      near: 2
    },
    {
      t: 'box',
      at: [0.027901358532885612,0.9239999999999999,2.1277869786146932],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -322.52961249419263,
      near: 2
    },
    {
      t: 'box',
      at: [-0.8307467542730345,1.1199999999999999,1.606037864920814],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -460.03948332559025,
      near: 2
    },
    {
      t: 'box',
      at: [0.15483728375681333,1.316,1.4107871971977655],
      size: [0.45,0.3,0.35],
      color: '8c826e',
      slot: 'wall',
      deg: -597.5493541569879,
      near: 2
    },
    {
      t: 'box',
      at: [-0.4400415549992135,1.512,2.220489541560061],
      size: [0.45,0.3,0.35],
      color: '6e6556',
      slot: 'wall',
      deg: -735.0592249883853,
      near: 2
    },
    {
      t: 'box',
      at: [-9.4,0.4,0.8944271909999152],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-3,2.87,1.0392304845413263], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [3.8000000000000003,5.340000000000001,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [8.4,0.78,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.2,3.25,1.0392304845413265],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-2.8,5.720000000000001,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [4,1.1600000000000001,1.131370849898476],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [8.6,3.63,1.2], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-9,6.1000000000000005,1.1313708498984758],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-4.4,1.54,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [4.2,4.01,1.0392304845413263],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [8.799999999999999,6.48,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.799999999999999,1.92,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-4.2,4.390000000000001,1.0392304845413263],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [4.4,6.86,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [9,2.3,1.1313708498984758], size: [0.4,0.24,0.16], color: '9a927e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-8.6,4.7700000000000005,1.2],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-4,7.24,1.131370849898476], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [2.8,2.68,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [9.2,5.15,1.0392304845413265],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.4,0.5900000000000001,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-3.8000000000000003,3.06,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [3,5.53,1.0392304845413263], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [9.4,0.9700000000000001,0.8944271909999152],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.2,3.44,1.1313708498984758],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-3.6,5.91,1.2], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [3.2,1.35,1.131370849898476], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [7.8,3.82,0.8944271909999161],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-8,6.29,1.0392304845413265], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-3.4,1.73,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [3.4,4.2,1.1832159566199232], size: [0.4,0.24,0.16], color: '9a927e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [8,6.670000000000001,1.0392304845413265],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-7.8,2.11,0.8944271909999161],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-3.2,4.58,1.131370849898476],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [3.6,7.050000000000001,1.2], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [8.2,2.4899999999999998,1.1313708498984758],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.4,4.960000000000001,0.8944271909999152],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-3,0.4,1.0392304845413263], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [3.8000000000000003,2.87,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [8.4,5.340000000000001,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-9.2,0.78,1.0392304845413265],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-2.8,3.25,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [4,5.720000000000001,1.131370849898476],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [8.6,1.1600000000000001,1.2], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [-9,3.63,1.1313708498984758], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-4.4,6.1000000000000005,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [4.2,1.54,1.0392304845413263],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [8.799999999999999,4.01,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.799999999999999,6.48,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-4.2,1.92,1.0392304845413263],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [4.4,4.390000000000001,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [9,6.86,1.1313708498984758], size: [0.4,0.24,0.16], color: '9a927e', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [-8.6,2.3,1.2], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-4,4.7700000000000005,1.131370849898476],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [2.8,7.24,0.8944271909999156],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [9.2,2.68,1.0392304845413265],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.4,5.15,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-3.8000000000000003,0.5900000000000001,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [3,3.06,1.0392304845413263], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [9.4,5.53,0.8944271909999152],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-8.2,0.9700000000000001,1.1313708498984758],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-3.6,3.44,1.2], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [3.2,5.91,1.131370849898476], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [7.8,1.35,0.8944271909999161],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-8,3.82,1.0392304845413265], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-3.4,6.29,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [3.4,1.73,1.1832159566199232],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [8,4.2,1.0392304845413265], size: [0.4,0.24,0.16], color: '8c826e', slot: 'wall', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-7.8,6.670000000000001,0.8944271909999161],
      size: [0.4,0.24,0.16],
      color: '8c826e',
      slot: 'wall',
      deg: 0,
      near: 2
    },
    {
      t: 'box',
      at: [-3.2,2.11,1.131370849898476],
      size: [0.4,0.24,0.16],
      color: '9a927e',
      slot: 'wall',
      deg: 0,
      near: 2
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
