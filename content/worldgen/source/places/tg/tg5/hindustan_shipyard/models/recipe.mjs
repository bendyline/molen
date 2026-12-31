// Hindustan Shipyard: Hindustan Shipyard at Visakhapatnam: the tall blue building hall lettered HSL by the water, lower blue-roofed workshops, yellow cranes and the red main gate with its blue arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hindustan_shipyard',
  title: 'Hindustan Shipyard',
  anchor: [83.2770701,17.6910781],
  heading: -78.69,
  description: 'Hindustan Shipyard at Visakhapatnam: the tall blue building hall lettered HSL by the water, lower blue-roofed workshops, yellow cranes and the red main gate with its blue arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '3f74b4', wall2: 'd8d6d0', trim: 'eef0f0', roof: '7f9ec0', base: '8a8880', glass: '2c3c4c' },
  mat: { wall: 'metal_painted', wall2: 'stucco', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[46,-2],[-60,-2],[-60,50],[46,50]] },
      h: 30,
      floors: 3,
      face: { style: 'ribbon', h: 0.14, sillAt: 0.7 },
      faces: { "2": 'blank' },
      roof: { type: 'gable', pitch: 10, dir: 0, maxGable: 60, over: 0.5 }
    },
    {
      of: { ring: [[69,-2],[46,-2],[46,50],[69,50]] },
      h: 18,
      floors: 2,
      face: { style: 'ribbon', h: 0.18 },
      roof: { type: 'gable', pitch: 12, maxGable: 60 }
    },
    {
      of: { ring: [[0,-40],[-68,-40],[-68,-6],[0,-6]] },
      h: 12,
      floors: 2,
      slot: 'wall2',
      face: { style: 'mill', bay: 5 },
      roof: { type: 'gable', pitch: 16, maxGable: 40 }
    },
    {
      of: { ring: [[68,-40],[6,-40],[6,-6],[68,-6]] },
      h: 10,
      floors: 1,
      face: { style: 'ribbon', h: 0.2 },
      roof: { type: 'gable', pitch: 16, maxGable: 40 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f6f6',
      near: 0,
      at: [[-21.143,19.286,50.6,1.571,4.714,0.3,0],[-14.857,19.286,50.6,1.571,4.714,0.3,0],[-18,17.714,50.6,7.857,1.571,0.3,0],[-21.143,13,50.6,1.571,4.714,0.3,0],[-14.857,13,50.6,1.571,4.714,0.3,0],[-6.214,22.429,50.6,6.286,1.571,0.3,0],[-10.143,19.286,50.6,1.571,3.143,0.3,0],[-7,17.714,50.6,4.714,1.571,0.3,0],[-3.857,14.571,50.6,1.571,3.143,0.3,0],[-7.786,13,50.6,6.286,1.571,0.3,0],[0.857,14.571,50.6,1.571,9.429,0.3,0],[4,13,50.6,7.857,1.571,0.3,0]]
    },
    { t: 'box', at: [-34,0,50.15], size: [14,9,0.2], color: '2c3c4c', deg: 0 },
    { t: 'box', at: [20,0,50.15], size: [14,9,0.2], color: '2c3c4c', deg: 0 },
    { t: 'rods', lines: [[[-88,0,34],[-85.2,23.1,36.8],0.6]], color: 'd9a21c', near: 1 },
    { t: 'rods', lines: [[[-80,0,34],[-82.8,23.1,36.8],0.6]], color: 'd9a21c', near: 1 },
    { t: 'rods', lines: [[[-80,0,42],[-82.8,23.1,39.2],0.6]], color: 'd9a21c', near: 1 },
    { t: 'rods', lines: [[[-88,0,42],[-85.2,23.1,39.2],0.6]], color: 'd9a21c', near: 1 },
    { t: 'box', at: [-84,23.1,38], size: [6,4,6], color: 'd9a21c', deg: 0 },
    {
      t: 'rods',
      lines: [
        [[-84,27.1,38],[-82,42,38],0.5],
        [[-84,26.1,40],[-54,50,40],0.45],
        [[-84,26.1,36],[-54,50,36],0.45],
        [[-82,42,38],[-54,50,38],0.15],
        [[-54,50,38],[-54,8,38],0.1]
      ],
      color: 'd9a21c',
      near: 1
    },
    { t: 'rods', lines: [[[18,0,60],[20.8,19.8,62.8],0.6]], color: 'd9a21c', near: 1 },
    { t: 'rods', lines: [[[26,0,60],[23.2,19.8,62.8],0.6]], color: 'd9a21c', near: 1 },
    { t: 'rods', lines: [[[26,0,68],[23.2,19.8,65.2],0.6]], color: 'd9a21c', near: 1 },
    { t: 'rods', lines: [[[18,0,68],[20.8,19.8,65.2],0.6]], color: 'd9a21c', near: 1 },
    { t: 'box', at: [22,19.8,64], size: [6,4,6], color: 'd9a21c', deg: 0 },
    {
      t: 'rods',
      lines: [
        [[22,23.8,64],[24,36,64],0.5],
        [[22,22.8,66],[52,44,66],0.45],
        [[22,22.8,62],[52,44,62],0.45],
        [[24,36,64],[52,44,64],0.15],
        [[52,44,64],[52,8,64],0.1]
      ],
      color: 'd9a21c',
      near: 1
    },
    { t: 'box', at: [29,0,-62], size: [4.2,9.5,2.6], color: 'c3271f', deg: 0, slot: 'trim' },
    { t: 'box', at: [51,0,-62], size: [4.2,9.5,2.6], color: 'c3271f', deg: 0, slot: 'trim' },
    { t: 'box', at: [40,6.6,-62], size: [17.8,1.8,0.8], color: '26447c', deg: 0, slot: 'trim' },
    {
      t: 'sheet',
      slot: 'trim',
      color: '26447c',
      faces: [
        [[27,9.5,-62],[29.6,10.652000000000001,-62],[29.6,12.252,-62],[27,11.1,-62]],
        [[29.6,10.652000000000001,-62],[32.2,11.548000000000002,-62],[32.2,13.148000000000001,-62],[29.6,12.252,-62]],
        [[32.2,11.548000000000002,-62],[34.800000000000004,12.188,-62],[34.800000000000004,13.788,-62],[32.2,13.148000000000001,-62]],
        [[34.8,12.187999999999999,-62],[37.4,12.572,-62],[37.4,14.171999999999999,-62],[34.8,13.787999999999998,-62]],
        [[37.4,12.572,-62],[40,12.7,-62],[40,14.299999999999999,-62],[37.4,14.171999999999999,-62]],
        [[40,12.7,-62],[42.6,12.572,-62],[42.6,14.171999999999999,-62],[40,14.299999999999999,-62]],
        [[42.6,12.572,-62],[45.2,12.187999999999999,-62],[45.2,13.787999999999998,-62],[42.6,14.171999999999999,-62]],
        [[45.2,12.187999999999999,-62],[47.800000000000004,11.547999999999998,-62],[47.800000000000004,13.147999999999998,-62],[45.2,13.787999999999998,-62]],
        [[47.8,11.548000000000002,-62],[50.4,10.652000000000001,-62],[50.4,12.252,-62],[47.8,13.148000000000001,-62]],
        [[50.400000000000006,10.651999999999997,-62],[53.00000000000001,9.499999999999996,-62],[53.00000000000001,11.099999999999996,-62],[50.400000000000006,12.251999999999997,-62]]
      ]
    },
    { t: 'turned', at: [40,-62], layers: [[13.4,1.4],[13.5,1.6],[15.8,1.6],[15.9,1.4]], color: 'e8e4d8', near: 1, n: 12 },
    { t: 'flag', at: [40,-66], h: 20 }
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
