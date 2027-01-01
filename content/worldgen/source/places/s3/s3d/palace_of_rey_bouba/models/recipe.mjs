// Palace of Rey Bouba: Palace of the Lamido of Rey Bouba: a high earthen enclosure wall crowned with rounded domed merlons, entered under a tall dark thatched porch carried on many slender timber posts; inside, earthen halls and thatched round houses (schematic).
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_rey_bouba',
  title: 'Palace of Rey Bouba',
  anchor: [14.1786,8.6724],
  heading: 4,
  description: 'Palace of the Lamido of Rey Bouba: a high earthen enclosure wall crowned with rounded domed merlons, entered under a tall dark thatched porch carried on many slender timber posts; inside, earthen halls and thatched round houses (schematic).',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c99e72', base: 'b98e64', roof: '4f4a42', glass: '3a2a1e' },
  mat: { wall: 'earth_adobe', roof: 'thatch' },
  masses: [
    {
      of: { rect: [0,20,34,16,0] },
      h: 5,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 1, h: 0.35 },
      roof: { type: 'hip', pitch: 34, over: 1.4 }
    },
    {
      of: { rect: [-48,-30,26,14,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 1, h: 0.35 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [46,-40,22,18,0] },
      h: 4.5,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 1, h: 0.35 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [-70,50,5,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 4.25, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [-50,62,4,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 3.4, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [-72,22,4.5,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 3.8249999999999997, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [68,48,5,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 4.25, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [50,66,4,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 3.4, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [72,16,4,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 3.4, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [-20,-66,5,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 4.25, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [10,-70,4,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 3.4, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [-74,-60,4.5,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 3.8249999999999997, over: 0.7, color: '7a6a4c' }
    },
    {
      of: { circle: [70,-72,4.5,8,0] },
      near: 1,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'b98e64',
      roof: { type: 'cone', rise: 3.8249999999999997, over: 0.7, color: '7a6a4c' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-7,100],[-95,100],[-106,88],[-106,-88],[-95,-100],[95,-100],[106,-88],[106,88],[95,100],[7,100]],
      h: 7,
      thick: 2
    },
    { t: 'gate', at: [0,100], deg: 0, w: 14, h: 7, thick: 2.2, arches: [{"w":3,"h":3.6}], roof: false },
    {
      t: 'turned',
      at: [-90.9,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-86.8,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-82.7,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-78.6,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-74.5,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-70.4,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-66.3,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-62.199999999999996,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-58.1,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-54,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-49.9,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-45.800000000000004,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-41.699999999999996,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-37.6,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-33.5,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-29.39999999999999,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-25.299999999999997,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [-21.200000000000003,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-17.10000000000001,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [17.1,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [21.200000000000003,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [25.299999999999997,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [29.400000000000002,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [33.5,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [37.599999999999994,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [41.7,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [45.800000000000004,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [49.9,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [54,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [58.1,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [62.199999999999996,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [66.30000000000001,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [70.4,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [74.5,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [78.60000000000001,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [82.7,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [86.8,100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [90.89999999999999,100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [106,84],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,80], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,76],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,72], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,68],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,64], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,60],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,56], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,52],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,48], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,44],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,40], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,36],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,32], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,28.000000000000007],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,24], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,20],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,16], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,12],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,8], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,4],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,0], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-4],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,-8], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-12.000000000000014],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,-16], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-20],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,-24], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-28],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [106,-31.999999999999986],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [106,-36],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,-40], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-44],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,-48], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-52],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,-56], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-60],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,-64], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-68],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [106,-72], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-76],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [106,-80], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [106,-84],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [91.04166666666667,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [87.08333333333333,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [83.125,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [79.16666666666667,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [75.20833333333333,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [71.25,-100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [67.29166666666666,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [63.333333333333336,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [59.375,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [55.416666666666664,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [51.458333333333336,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [47.5,-100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [43.54166666666667,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [39.58333333333333,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [35.625,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [31.66666666666667,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [27.70833333333333,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [23.75,-100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [19.79166666666667,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [15.833333333333329,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [11.875,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [7.916666666666671,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [3.9583333333333286,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [0,-100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-3.958333333333343,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [-7.916666666666657,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-11.875,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-15.833333333333343,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-19.791666666666657,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-23.75,-100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-27.708333333333343,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-31.666666666666657,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-35.625,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [-39.58333333333334,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-43.54166666666666,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-47.5,-100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-51.45833333333334,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [-55.41666666666666,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-59.375,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-63.33333333333334,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-67.29166666666666,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-71.25,-100], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-75.20833333333334,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-79.16666666666666,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-83.125,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [-87.08333333333334,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-91.04166666666666,-100],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    {
      t: 'turned',
      at: [-106,-84],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,-80], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-76],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,-72], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-68],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,-64], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-60],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,-56], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-52],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,-48], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-44],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,-40], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-36],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,-32], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-28.000000000000007],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,-24], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-20],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,-16], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-12],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,-8], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,-4],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,0], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,4],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,8], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,12.000000000000014],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,16], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,20],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,24], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,28],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    {
      t: 'turned',
      at: [-106,31.999999999999986],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,0.9],[7.5,0.75],[8,0.1]],
      near: 3
    },
    {
      t: 'turned',
      at: [-106,36],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,40], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,44],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,48], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,52],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,56], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,60],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,64], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,68],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'turned', at: [-106,72], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,76],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 1
    },
    { t: 'turned', at: [-106,80], slot: 'wall', color: 'c99e72', layers: [[6.8,0.9],[7.5,0.75],[8,0.1]], near: 3 },
    {
      t: 'turned',
      at: [-106,84],
      slot: 'wall',
      color: 'c99e72',
      layers: [[6.8,1.15],[7.6,1.05],[8.3,0.65],[8.6,0.12]],
      near: 2
    },
    { t: 'box', at: [-80,3.6,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [-75,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [-64,4.1,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [-59,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [-48,4.6,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [-43,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [-32,3.6,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [-27,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [-18,4.1,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [-13,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [18,4.6,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [23,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [32,3.6,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [37,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [48,4.1,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [53,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [64,4.6,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [69,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [80,3.6,101.05], size: [0.9,1.2,0.12], color: '4a3626', deg: 0, near: 1 },
    { t: 'box', at: [85,5.8,101.5], size: [0.2,0.2,1.4], color: '8a7458', deg: 0, near: 1 },
    { t: 'box', at: [0,0,104.6], size: [16.4,0.45,6], color: 'b98e64', deg: 0, slot: 'wall' },
    {
      t: 'rods',
      color: '8a7458',
      lines: [
        [[-7.4,0,107],[-7.28,4.3,106.9],0.14],
        [[-6.48,0,107],[-6.36,4.3,106.9],0.14],
        [[-5.5600000000000005,0,107],[-5.44,4.3,106.9],0.14],
        [[-4.640000000000001,0,107],[-4.5200000000000005,4.3,106.9],0.14],
        [[-3.7200000000000006,0,107],[-3.6000000000000005,4.3,106.9],0.14],
        [[-2.8000000000000007,0,107],[-2.6800000000000006,4.3,106.9],0.14],
        [[-1.8800000000000008,0,107],[-1.7600000000000007,4.3,106.9],0.14],
        [[1.7999999999999994,0,107],[1.9199999999999995,4.3,106.9],0.14],
        [[2.7199999999999993,0,107],[2.8399999999999994,4.3,106.9],0.14],
        [[3.6399999999999992,0,107],[3.7599999999999993,4.3,106.9],0.14],
        [[4.56,0,107],[4.68,4.3,106.9],0.14],
        [[5.4799999999999995,0,107],[5.6,4.3,106.9],0.14],
        [[6.3999999999999995,0,107],[6.52,4.3,106.9],0.14],
        [[7.319999999999999,0,107],[7.4399999999999995,4.3,106.9],0.14],
        [[-7.5,0,102],[-7.5,4.6,102],0.14],
        [[7.5,0,102],[7.5,4.6,102],0.14],
        [[-7.5,0,103],[-7.5,4.6,103],0.14],
        [[7.5,0,103],[7.5,4.6,103],0.14],
        [[-7.5,0,104],[-7.5,4.6,104],0.14],
        [[7.5,0,104],[7.5,4.6,104],0.14],
        [[-7.5,0,105],[-7.5,4.6,105],0.14],
        [[7.5,0,105],[7.5,4.6,105],0.14],
        [[-7.5,0,106],[-7.5,4.6,106],0.14],
        [[7.5,0,106],[7.5,4.6,106],0.14]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4f4a42',
      faces: [
        [[-9,4.2,108.6],[9,4.2,108.6],[7.4,8.6,105],[-7.4,8.6,105]],
        [[-7.4,8.6,105],[7.4,8.6,105],[6.6,10.6,101],[-6.6,10.6,101]],
        [[9,4.2,108.6],[9,5,101],[6.6,10.6,101],[7.4,8.6,105]],
        [[-9,5,101],[-9,4.2,108.6],[-7.4,8.6,105],[-6.6,10.6,101]],
        [[9,4.15,108.6],[-9,4.15,108.6],[-9,4.9,101],[9,4.9,101]]
      ]
    },
    { t: 'box', at: [0,10.5,101.2], size: [13,0.5,1], color: '3a362f', deg: 0 },
    { t: 'box', at: [-16,3.2,102.8], size: [9,0.3,4], color: '4f4a42', deg: 0, slot: 'roof' },
    { t: 'rods', color: '8a7458', lines: [[[-20,0,104.4],[-20,3.2,104.4],0.12],[[-12,0,104.4],[-12,3.2,104.4],0.12]] },
    { t: 'box', at: [16,3.2,102.8], size: [9,0.3,4], color: '4f4a42', deg: 0, slot: 'roof' },
    { t: 'rods', color: '8a7458', lines: [[[12,0,104.4],[12,3.2,104.4],0.12],[[20,0,104.4],[20,3.2,104.4],0.12]] }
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
