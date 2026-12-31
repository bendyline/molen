// Beehive Works: Beehive Works on Milton Street, Sheffield: a long three-storey red brick cutlery works with red window frames, a painted pale band lettered Gregory Fenton Ltd, a narrow tall gable at the corner and a cart entrance with red doors under a white arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beehive_works',
  title: 'Beehive Works',
  anchor: [-1.4794619,53.3756437],
  heading: -43.152,
  description: 'Beehive Works on Milton Street, Sheffield: a long three-storey red brick cutlery works with red window frames, a painted pale band lettered Gregory Fenton Ltd, a narrow tall gable at the corner and a cart entrance with red doors under a white arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: '8e4e3e', trim: 'b8ae9c', roof: '57585e', base: '6e5a50', glass: '26303a', door: 'a02c32' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1.5,10.55,69,5.6,0] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.15,
        h: 0.56,
        frame: '8c2e30',
        trim: 'b8ae9c',
        surround: 'lintel',
        head: 'segment'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [-21.8,-7.9,21.6,11.4,0] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.15,
        h: 0.56,
        frame: '8c2e30',
        trim: 'b8ae9c',
        surround: 'lintel',
        head: 'segment'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [11,-9.6,44,7.8,0] },
      y: 0.02,
      h: 7,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.15,
        h: 0.56,
        frame: '8c2e30',
        trim: 'b8ae9c',
        surround: 'lintel',
        head: 'segment'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, over: 0.2, color: '9aa0a6' }
    },
    {
      of: { rect: [30,1,5.9,13.4,0] },
      y: 0.02,
      h: 7.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.15,
        h: 0.56,
        frame: '8c2e30',
        trim: 'b8ae9c',
        surround: 'lintel',
        head: 'segment'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 28, color: '9aa0a6' }
    },
    {
      of: { rect: [18,-0.6,6,7,0] },
      y: 0.02,
      h: 5.5,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.15,
        h: 0.56,
        frame: '8c2e30',
        trim: 'b8ae9c',
        surround: 'lintel',
        head: 'segment'
      },
      roof: { type: 'gable', pitch: 30 }
    }
  ],
  parts: [
    { t: 'box', at: [-1.5,6.25,13.379999999999999], size: [68.6,1.15,0.1], color: 'cfc7b4' },
    { t: 'sign', at: [-22,13.45], y: 6.45, h: 0.75, text: 'GREGORY FENTON LTD', color: '3a3430', w: 16 },
    { t: 'sign', at: [5,13.45], y: 6.45, h: 0.75, text: 'GREGORY FENTON LTD', color: '3a3430', w: 16 },
    { t: 'box', at: [33.03,6.2,10.55], size: [0.1,2.2,5.4], color: 'cfc7b4' },
    {
      t: 'sign',
      at: [33.1,10.55],
      deg: -90,
      y: 6.45,
      h: 0.6,
      text: 'GREGORY FENTON LTD\nBEEHIVE WORKS',
      color: '2e2926',
      w: 5
    },
    { t: 'box', at: [22,0,13.41], size: [3.5,2.5,0.12], color: '2c2a2a' },
    {
      t: 'sheet',
      color: 'e6e2d8',
      faces: [
        [[20.25,2.5,13.51],[20.383210818105248,3.1696960066389073,13.51],[20.891344560986457,2.9592201188381075,13.51],[20.8,2.5,13.51]],
        [[20.383210818105248,3.1696960066389073,13.51],[20.762563132923542,3.737436867076458,13.51],[21.151471862576145,3.348528137423857,13.51],[20.891344560986457,2.9592201188381075,13.51]],
        [[20.762563132923542,3.737436867076458,13.51],[21.330303993361092,4.1167891818947515,13.51],[21.540779881161892,3.6086554390135444,13.51],[21.151471862576145,3.348528137423857,13.51]],
        [[21.330303993361092,4.1167891818947515,13.51],[22,4.25,13.51],[22,3.7,13.51],[21.540779881161892,3.6086554390135444,13.51]],
        [[22,4.25,13.51],[22.669696006638908,4.1167891818947515,13.51],[22.459220118838108,3.6086554390135444,13.51],[22,3.7,13.51]],
        [[22.669696006638908,4.1167891818947515,13.51],[23.237436867076458,3.7374368670764584,13.51],[22.848528137423855,3.348528137423857,13.51],[22.459220118838108,3.6086554390135444,13.51]],
        [[23.237436867076458,3.7374368670764584,13.51],[23.616789181894752,3.1696960066389073,13.51],[23.108655439013543,2.959220118838108,13.51],[22.848528137423855,3.348528137423857,13.51]],
        [[23.616789181894752,3.1696960066389073,13.51],[23.75,2.5,13.51],[23.2,2.5,13.51],[23.108655439013543,2.959220118838108,13.51]]
      ]
    },
    {
      t: 'sheet',
      color: 'a02c32',
      faces: [
        [[22,2.5,13.52],[20.8,2.5,13.52],[20.891344560986457,2.9592201188381075,13.52]],
        [[22,2.5,13.52],[20.891344560986457,2.9592201188381075,13.52],[21.151471862576145,3.348528137423857,13.52]],
        [[22,2.5,13.52],[21.151471862576145,3.348528137423857,13.52],[21.540779881161892,3.6086554390135444,13.52]],
        [[22,2.5,13.52],[21.540779881161892,3.6086554390135444,13.52],[22,3.7,13.52]],
        [[22,2.5,13.52],[22,3.7,13.52],[22.459220118838108,3.6086554390135444,13.52]],
        [[22,2.5,13.52],[22.459220118838108,3.6086554390135444,13.52],[22.848528137423855,3.348528137423857,13.52]],
        [[22,2.5,13.52],[22.848528137423855,3.348528137423857,13.52],[23.108655439013543,2.959220118838108,13.52]],
        [[22,2.5,13.52],[23.108655439013543,2.959220118838108,13.52],[23.2,2.5,13.52]]
      ]
    },
    { t: 'box', at: [22,0,13.49], size: [2.4,2.5,0.1], color: 'a02c32' },
    { t: 'box', at: [22,0,13.549999999999999], size: [0.08,3.6,0.04], color: '5a1a1e', near: 2 },
    { t: 'door', at: [-8,13.4], w: 1.2, h: 2.4 },
    { t: 'door', at: [-27,13.4], w: 1.2, h: 2.4 },
    { t: 'chimneys', at: [[-26,10.5,15,1.4,0.8],[6,10.5,15,1.4,0.8],[-30,-8,11.5,1.2,0.8]], pots: 2 }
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
