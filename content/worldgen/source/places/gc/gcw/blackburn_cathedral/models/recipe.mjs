// Blackburn Cathedral: Blackburn Cathedral: a buff sandstone nave of 1826 with tall pointed windows, battlements and a pinnacled west clock tower, wide later transepts, an eight-sided glazed lantern with a slender metal spire over the crossing and a great round blue-green copper relief on the east wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blackburn_cathedral',
  title: 'Blackburn Cathedral',
  anchor: [-2.4814215,53.747309],
  heading: 84,
  description: 'Blackburn Cathedral: a buff sandstone nave of 1826 with tall pointed windows, battlements and a pinnacled west clock tower, wide later transepts, an eight-sided glazed lantern with a slender metal spire over the crossing and a great round blue-green copper relief on the east wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'b29b78', wall2: '9b9078', trim: 'c4b59a', roof: '6d757a', base: '80745f', glass: '38404a', door: '4a3424' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1.2,15.5,11.4,39,0] },
      h: 14.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'lancet', bay: 5.6, w: 1.8, h: 0.2, sillAt: 0.74, trim: 'c4b59a' },
        "3": { style: 'lancet', bay: 5.6, w: 1.8, h: 0.2, sillAt: 0.74, trim: 'c4b59a' }
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-7.3,15.3,5.7,38.6,0] },
      y: 0.04,
      h: 10,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'gothic', bay: 5.6, w: 2.8, h: 0.7, sillAt: 0.18, lights: [3,4], trim: 'c4b59a', frame: 'c4b59a' } },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.7, h: 0.5 }, color: '6d757a' }
    },
    {
      of: { rect: [9.7,15.3,5.7,38.6,0] },
      y: 0.02,
      h: 10,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'gothic', bay: 5.6, w: 2.8, h: 0.7, sillAt: 0.18, lights: [3,4], trim: 'c4b59a', frame: 'c4b59a' } },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.8, gap: 0.7, h: 0.5 }, color: '6d757a' }
    },
    {
      of: { rect: [0.6,-13.5,51.4,16.8,0] },
      y: 0.06,
      h: 15.6,
      floors: 1,
      color: '9b9078',
      face: 'blank',
      faces: {
        "0": { style: 'gothic', bay: 8.4, w: 2.2, h: 0.55, sillAt: 0.28, lights: [3,4], trim: 'c4b59a', frame: 'c4b59a' },
        "1": { style: 'gothic', bay: 10, w: 4.6, h: 0.6, sillAt: 0.18, lights: [5,4], trim: 'c4b59a', frame: 'c4b59a', n: 1 },
        "2": { style: 'gothic', bay: 8.4, w: 2.2, h: 0.55, sillAt: 0.28, lights: [3,4], trim: 'c4b59a', frame: 'c4b59a' },
        "3": { style: 'gothic', bay: 10, w: 4.6, h: 0.6, sillAt: 0.18, lights: [5,4], trim: 'c4b59a', frame: 'c4b59a', n: 1 }
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.1, verge: 'coped', gableColor: '9b9078' }
    },
    {
      of: { rect: [-1.9,-29.2,17.4,16,0] },
      y: 0.08,
      h: 17,
      floors: 1,
      color: '9b9078',
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5, w: 1.8, h: 0.55, sillAt: 0.18, lights: [3,4], trim: 'c4b59a', frame: 'c4b59a' },
        "3": { style: 'gothic', bay: 5, w: 1.8, h: 0.55, sillAt: 0.18, lights: [3,4], trim: 'c4b59a', frame: 'c4b59a' }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 0.8, gap: 0.7, h: 0.5 }, color: '6d757a' }
    },
    {
      of: { rect: [-1.9,-35.8,10.4,2.9,0] },
      y: 0.1,
      h: 19.4,
      floors: 1,
      color: '9b9078',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { circle: [1.2,-13.5,7.6,8,22.5] },
      y: 19,
      h: 3.4,
      floors: 1,
      color: '9b9078',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: '6d757a' }
    },
    {
      of: { circle: [1.2,-13.5,6.4,8,22.5] },
      y: 22.4,
      h: 7,
      floors: 1,
      color: 'c4b59a',
      face: { style: 'ribbon', bay: 0.9, w: 0.62, h: 0.82, sillAt: 0.08, glass: '4a5060', frame: 'c4b59a', edge: 0.25 },
      base: false,
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.6, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [7.251410937948928,-10.993423518008662],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [5.831549416771887,-8.868450583228114],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [3.7065764819913385,-7.448589062051072],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [1.2000000000000004,-6.95],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.3065764819913375,-7.448589062051072],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [-3.431549416771886,-8.868450583228114],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.851410937948928,-10.993423518008662],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    { t: 'turned', at: [-5.35,-13.5], layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]], color: 'c4b59a', n: 4, near: 1 },
    {
      t: 'turned',
      at: [-4.851410937948929,-16.00657648199134],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [-3.4315494167718867,-18.131549416771886],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.3065764819913415,-19.551410937948926],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [1.1999999999999988,-20.05],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [3.7065764819913394,-19.551410937948926],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [5.83154941677189,-18.131549416771882],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [7.251410937948926,-16.006576481991342],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [7.75,-13.500000000000002],
      layers: [[22.4,0.25],[30.2,0.22],[32.8,0.02]],
      color: 'c4b59a',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [1.2,-13.5], layers: [[31.4,1.1],[33,0.55],[50.5,0.08]], color: '8a929a', n: 8 },
    { t: 'finial', at: [1.2,-13.5], y: 50.3, kind: 'cross', near: 1 },
    {
      t: 'tower',
      at: [1.2,33.2],
      w: 9.2,
      d: 9.4,
      h: 28,
      stages: [1.4,1,1],
      shrink: 0.99,
      buttress: true,
      belfry: { n: 2, w: 1.4, h: 0.72, head: 'pointed' },
      clock: { r: 1.25 },
      top: 'crenel',
      pinnacles: true
    },
    {
      t: 'turned',
      at: [-3,28.900000000000002],
      layers: [[28,0.55],[30.4,0.4],[30.8,0.6],[34.6,0.04]],
      color: 'c4b59a',
      n: 4
    },
    { t: 'turned', at: [-3,37.5], layers: [[28,0.55],[30.4,0.4],[30.8,0.6],[34.6,0.04]], color: 'c4b59a', n: 4 },
    {
      t: 'turned',
      at: [5.4,28.900000000000002],
      layers: [[28,0.55],[30.4,0.4],[30.8,0.6],[34.6,0.04]],
      color: 'c4b59a',
      n: 4
    },
    { t: 'turned', at: [5.4,37.5], layers: [[28,0.55],[30.4,0.4],[30.8,0.6],[34.6,0.04]], color: 'c4b59a', n: 4 },
    { t: 'door', near: 1, mass: 1, edge: 0, w: 2, h: 3.6, head: 'pointed', surround: 'c4b59a' },
    { t: 'door', near: 1, mass: 2, edge: 0, w: 2, h: 3.6, head: 'pointed', surround: 'c4b59a' },
    { near: 1, t: 'box', at: [-10.4,0,-2.8], size: [0.8,10.6,0.8], color: 'b29b78' },
    { near: 1, t: 'turned', at: [-10.4,-2.8], layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]], color: 'c4b59a', n: 4 },
    { near: 1, t: 'box', at: [-10.4,0,2.8], size: [0.8,10.6,0.8], color: 'b29b78' },
    { near: 1, t: 'turned', at: [-10.4,2.8], layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]], color: 'c4b59a', n: 4 },
    { near: 1, t: 'box', at: [-10.4,0,8.4], size: [0.8,10.6,0.8], color: 'b29b78' },
    { near: 1, t: 'turned', at: [-10.4,8.4], layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]], color: 'c4b59a', n: 4 },
    { near: 1, t: 'box', at: [-10.4,0,14], size: [0.8,10.6,0.8], color: 'b29b78' },
    { near: 1, t: 'turned', at: [-10.4,14], layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]], color: 'c4b59a', n: 4 },
    { near: 1, t: 'box', at: [-10.4,0,19.6], size: [0.8,10.6,0.8], color: 'b29b78' },
    { near: 1, t: 'turned', at: [-10.4,19.6], layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]], color: 'c4b59a', n: 4 },
    { near: 1, t: 'box', at: [-10.4,0,25.2], size: [0.8,10.6,0.8], color: 'b29b78' },
    { near: 1, t: 'turned', at: [-10.4,25.2], layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]], color: 'c4b59a', n: 4 },
    { near: 1, t: 'box', at: [-10.4,0,30.8], size: [0.8,10.6,0.8], color: 'b29b78' },
    { near: 1, t: 'turned', at: [-10.4,30.8], layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]], color: 'c4b59a', n: 4 },
    { near: 1, t: 'box', at: [12.799999999999999,0,-2.8], size: [0.8,10.6,0.8], color: 'b29b78' },
    {
      near: 1,
      t: 'turned',
      at: [12.799999999999999,-2.8],
      layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]],
      color: 'c4b59a',
      n: 4
    },
    { near: 1, t: 'box', at: [12.799999999999999,0,2.8], size: [0.8,10.6,0.8], color: 'b29b78' },
    {
      near: 1,
      t: 'turned',
      at: [12.799999999999999,2.8],
      layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]],
      color: 'c4b59a',
      n: 4
    },
    { near: 1, t: 'box', at: [12.799999999999999,0,8.4], size: [0.8,10.6,0.8], color: 'b29b78' },
    {
      near: 1,
      t: 'turned',
      at: [12.799999999999999,8.4],
      layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]],
      color: 'c4b59a',
      n: 4
    },
    { near: 1, t: 'box', at: [12.799999999999999,0,14], size: [0.8,10.6,0.8], color: 'b29b78' },
    {
      near: 1,
      t: 'turned',
      at: [12.799999999999999,14],
      layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]],
      color: 'c4b59a',
      n: 4
    },
    { near: 1, t: 'box', at: [12.799999999999999,0,19.6], size: [0.8,10.6,0.8], color: 'b29b78' },
    {
      near: 1,
      t: 'turned',
      at: [12.799999999999999,19.6],
      layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]],
      color: 'c4b59a',
      n: 4
    },
    { near: 1, t: 'box', at: [12.799999999999999,0,25.2], size: [0.8,10.6,0.8], color: 'b29b78' },
    {
      near: 1,
      t: 'turned',
      at: [12.799999999999999,25.2],
      layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]],
      color: 'c4b59a',
      n: 4
    },
    { near: 1, t: 'box', at: [12.799999999999999,0,30.8], size: [0.8,10.6,0.8], color: 'b29b78' },
    {
      near: 1,
      t: 'turned',
      at: [12.799999999999999,30.8],
      layers: [[10.6,0.42],[11.6,0.3],[13.6,0.03]],
      color: 'c4b59a',
      n: 4
    },
    { t: 'box', at: [-25.1,0,-5], size: [1.6,17.4,1.6], color: '9b9078' },
    { t: 'box', at: [-25.1,17.4,-5], size: [1.1,1.3,1.1], color: 'c4b59a', near: 1 },
    { t: 'box', at: [-25.1,0,-22], size: [1.6,17.4,1.6], color: '9b9078' },
    { t: 'box', at: [-25.1,17.4,-22], size: [1.1,1.3,1.1], color: 'c4b59a', near: 1 },
    { t: 'box', at: [26.3,0,-5], size: [1.6,17.4,1.6], color: '9b9078' },
    { t: 'box', at: [26.3,17.4,-5], size: [1.1,1.3,1.1], color: 'c4b59a', near: 1 },
    { t: 'box', at: [26.3,0,-22], size: [1.6,17.4,1.6], color: '9b9078' },
    { t: 'box', at: [26.3,17.4,-22], size: [1.1,1.3,1.1], color: 'c4b59a', near: 1 },
    { t: 'box', at: [-10.4,0,-36.8], size: [1.6,17.4,1.6], color: '9b9078' },
    { t: 'box', at: [-10.4,17.4,-36.8], size: [1.1,1.3,1.1], color: 'c4b59a', near: 1 },
    { t: 'box', at: [6.6,0,-36.8], size: [1.6,17.4,1.6], color: '9b9078' },
    { t: 'box', at: [6.6,17.4,-36.8], size: [1.1,1.3,1.1], color: 'c4b59a', near: 1 },
    { t: 'turned', at: [8.6,-36.2], layers: [[0,1.5],[19.6,1.4],[20,1.75],[21.4,1.75]], color: '9b9078', n: 8 },
    { t: 'turned', at: [8.6,-36.2], layers: [[21.4,1.85],[24.4,0.05]], color: '7f8a94', n: 8 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c4b59a',
      faces: [
        [[2.9999999999999996,6.4,-37.32],[-7.199999999999999,6.4,-37.32],[-7.199999999999999,13.700000000000001,-37.32],[-5.67,16.76,-37.32],[-2.1,18.8,-37.32],[1.4699999999999993,16.76,-37.32],[2.9999999999999996,13.700000000000001,-37.32]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f6f6c',
      faces: [
        [[2.9999999999999996,12.4,-37.4],[2.8262217140742476,13.719977130022857,-37.4],[2.316729559300637,14.95,-37.4],[1.5062445840513923,16.00624458405139,-37.4],[0.4500000000000002,16.816729559300637,-37.4],[-0.7800228699771443,17.326221714074247,-37.4],[-2.0999999999999996,17.5,-37.4],[-3.4199771300228563,17.326221714074247,-37.4],[-4.649999999999999,16.816729559300637,-37.4],[-5.706244584051392,16.006244584051394,-37.4],[-6.516729559300638,14.95,-37.4],[-7.026221714074248,13.719977130022858,-37.4],[-7.199999999999999,12.4,-37.4],[-7.026221714074248,11.080022869977146,-37.4],[-6.516729559300636,9.85,-37.4],[-5.706244584051393,8.793755415948608,-37.4],[-4.650000000000002,7.983270440699364,-37.4],[-3.419977130022855,7.473778285925753,-37.4],[-2.100000000000001,7.300000000000001,-37.4],[-0.7800228699771468,7.473778285925752,-37.4],[0.4500000000000002,7.983270440699364,-37.4],[1.506244584051391,8.793755415948608,-37.4],[2.316729559300635,9.849999999999998,-37.4],[2.8262217140742476,11.080022869977146,-37.4]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '55908a',
      faces: [
        [[2.6,12.4,-37.46],[2.439851383558621,13.616449511981848,-37.46],[1.9703193977868616,14.75,-37.46],[1.2234018715767738,15.723401871576772,-37.46],[0.25000000000000044,16.470319397786863,-37.46],[-0.8835504880181526,16.939851383558622,-37.46],[-2.0999999999999996,17.1,-37.46],[-3.3164495119818485,16.939851383558622,-37.46],[-4.449999999999999,16.470319397786863,-37.46],[-5.423401871576774,15.723401871576774,-37.46],[-6.170319397786862,14.75,-37.46],[-6.6398513835586215,13.616449511981848,-37.46],[-6.800000000000001,12.4,-37.46],[-6.6398513835586215,11.183550488018154,-37.46],[-6.170319397786862,10.05,-37.46],[-5.4234018715767744,9.076598128423228,-37.46],[-4.450000000000003,8.32968060221314,-37.46],[-3.316449511981847,7.860148616441379,-37.46],[-2.100000000000001,7.7,-37.46],[-0.8835504880181546,7.8601486164413785,-37.46],[0.25000000000000044,8.329680602213138,-37.46],[1.2234018715767725,9.076598128423226,-37.46],[1.9703193977868607,10.049999999999997,-37.46],[2.439851383558621,11.183550488018152,-37.46]]
      ],
      near: 1
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '3f6f6c',
      faces: [[[-4.18,8.4,-37.5],[-4.02,8.4,-37.5],[-4.02,16.4,-37.5],[-4.18,16.4,-37.5]]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '3f6f6c',
      faces: [[[-6.1,8.32,-37.52],[1.9,8.32,-37.52],[1.9,8.48,-37.52],[-6.1,8.48,-37.52]]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '3f6f6c',
      faces: [[[-2.18,8.4,-37.5],[-2.02,8.4,-37.5],[-2.02,16.4,-37.5],[-2.18,16.4,-37.5]]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '3f6f6c',
      faces: [[[-6.1,12.32,-37.52],[1.9,12.32,-37.52],[1.9,12.48,-37.52],[-6.1,12.48,-37.52]]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '3f6f6c',
      faces: [
        [[-0.1800000000000001,8.4,-37.5],[-0.020000000000000087,8.4,-37.5],[-0.020000000000000087,16.4,-37.5],[-0.1800000000000001,16.4,-37.5]]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '3f6f6c',
      faces: [[[-6.1,16.32,-37.52],[1.9,16.32,-37.52],[1.9,16.479999999999997,-37.52],[-6.1,16.479999999999997,-37.52]]]
    },
    { near: 1, t: 'box', at: [-5.3,1.2,-37.32], size: [2.5,3.6,0.1], color: 'c4b59a' },
    { near: 1, t: 'box', at: [-5.3,1.45,-37.38], size: [2,3.1,0.1], slot: 'glass', color: '2c3038' },
    { near: 1, t: 'box', at: [1.1,1.2,-37.32], size: [2.5,3.6,0.1], color: 'c4b59a' },
    { near: 1, t: 'box', at: [1.1,1.45,-37.38], size: [2,3.1,0.1], slot: 'glass', color: '2c3038' }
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
