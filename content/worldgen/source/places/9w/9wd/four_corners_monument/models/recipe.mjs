// Four Corners Monument: The only point where four states meet: a square paved platform crossed by the two boundary lines, a bronze disc at the corner, a seal and a name plate in each quadrant, ringed by low sandstone walls, benches, posts and tall flags.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'four_corners_monument',
  title: 'Four Corners Monument',
  anchor: [-109.04518125,36.99898],
  heading: 0,
  description: 'The only point where four states meet: a square paved platform crossed by the two boundary lines, a bronze disc at the corner, a seal and a name plate in each quadrant, ringed by low sandstone walls, benches, posts and tall flags.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c9a58f', trim: 'b9a089', roof: 'c9a58f', base: 'b59a85', metal: 'b8b8b4' },
  mat: { wall: 'concrete_plain', roof: 'concrete_plain', trim: 'concrete_plain', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0,21,21,0] },
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [0,0.3,0], size: [0.34,0.05,21], color: '77716c', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,0.3,0], size: [21,0.07,0.34], color: '77716c', slot: 'trim', deg: 0 },
    { t: 'turned', at: [0,0], n: 16, slot: 'trim', color: '6d625c', layers: [[0.3,2.4],[0.42,2.4]] },
    { t: 'turned', at: [0,0], n: 12, slot: 'trim', color: 'b08d55', layers: [[0.42,0.35],[0.47,0.35]] },
    { t: 'box', at: [0,0.42,0], size: [0.1,0.02,4.7], color: 'c9b48a', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,0.42,0], size: [4.7,0.035,0.1], color: 'c9b48a', slot: 'trim', deg: 0 },
    { t: 'turned', at: [-2.9,-2.9], n: 10, slot: 'trim', color: '5d5650', layers: [[0.3,0.85],[0.38,0.85]] },
    { t: 'turned', near: 1, at: [-2.9,-2.9], n: 12, slot: 'trim', color: 'a3906c', layers: [[0.38,0.45],[0.41,0.45]] },
    { t: 'box', at: [-5.4,0.3,-5.4], size: [3.8,0.06,0.9], color: '756c66', slot: 'trim', deg: 45 },
    { t: 'box', at: [-9.6,0.3,-9.6], size: [1.4,1,1.4], color: 'b98a68', slot: 'base', deg: 45, near: 1 },
    { t: 'turned', at: [2.9,-2.9], n: 10, slot: 'trim', color: '5d5650', layers: [[0.3,0.85],[0.38,0.85]] },
    { t: 'turned', near: 1, at: [2.9,-2.9], n: 12, slot: 'trim', color: 'a3906c', layers: [[0.38,0.45],[0.41,0.45]] },
    { t: 'box', at: [5.4,0.3,-5.4], size: [3.8,0.06,0.9], color: '756c66', slot: 'trim', deg: -45 },
    { t: 'box', at: [9.6,0.3,-9.6], size: [1.4,1,1.4], color: 'b98a68', slot: 'base', deg: 45, near: 1 },
    { t: 'turned', at: [2.9,2.9], n: 10, slot: 'trim', color: '5d5650', layers: [[0.3,0.85],[0.38,0.85]] },
    { t: 'turned', near: 1, at: [2.9,2.9], n: 12, slot: 'trim', color: 'a3906c', layers: [[0.38,0.45],[0.41,0.45]] },
    { t: 'box', at: [5.4,0.3,5.4], size: [3.8,0.06,0.9], color: '756c66', slot: 'trim', deg: 45 },
    { t: 'box', at: [9.6,0.3,9.6], size: [1.4,1,1.4], color: 'b98a68', slot: 'base', deg: 45, near: 1 },
    { t: 'turned', at: [-2.9,2.9], n: 10, slot: 'trim', color: '5d5650', layers: [[0.3,0.85],[0.38,0.85]] },
    { t: 'turned', near: 1, at: [-2.9,2.9], n: 12, slot: 'trim', color: 'a3906c', layers: [[0.38,0.45],[0.41,0.45]] },
    { t: 'box', at: [-5.4,0.3,5.4], size: [3.8,0.06,0.9], color: '756c66', slot: 'trim', deg: -45 },
    { t: 'box', at: [-9.6,0.3,9.6], size: [1.4,1,1.4], color: 'b98a68', slot: 'base', deg: 45, near: 1 },
    {
      t: 'wall',
      near: 1,
      path: [[-14.183140210640182,-3.01471951685751],[-13.347320375060386,-5.665601363094469],[-12.021044802048104,-8.10829710032583],[-10.25304832720494,-10.253048327204938],[-8.108297100325828,-12.021044802048106],[-5.665601363094472,-13.347320375060384],[-3.0147195168575123,-14.18314021064018]],
      thick: 0.7,
      h: 1.1,
      color: 'b9906c',
      slot: 'base'
    },
    {
      t: 'wall',
      near: 1,
      path: [[14.183140210640182,-3.01471951685751],[13.347320375060386,-5.665601363094469],[12.021044802048104,-8.10829710032583],[10.25304832720494,-10.253048327204938],[8.108297100325828,-12.021044802048106],[5.665601363094472,-13.347320375060384],[3.0147195168575123,-14.18314021064018]],
      thick: 0.7,
      h: 1.1,
      color: 'b9906c',
      slot: 'base'
    },
    {
      t: 'wall',
      near: 1,
      path: [[14.183140210640182,3.01471951685751],[13.347320375060386,5.665601363094469],[12.021044802048104,8.10829710032583],[10.25304832720494,10.253048327204938],[8.108297100325828,12.021044802048106],[5.665601363094472,13.347320375060384],[3.0147195168575123,14.18314021064018]],
      thick: 0.7,
      h: 1.1,
      color: 'b9906c',
      slot: 'base'
    },
    {
      t: 'wall',
      near: 1,
      path: [[-14.183140210640182,3.01471951685751],[-13.347320375060386,5.665601363094469],[-12.021044802048104,8.10829710032583],[-10.25304832720494,10.253048327204938],[-8.108297100325828,12.021044802048106],[-5.665601363094472,13.347320375060384],[-3.0147195168575123,14.18314021064018]],
      thick: 0.7,
      h: 1.1,
      color: 'b9906c',
      slot: 'base'
    },
    {
      t: 'box',
      at: [-11.301729188594265,0.3,-6.009236003659403],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: 28,
      near: 1
    },
    {
      t: 'box',
      at: [-9.05096679918781,0.3,-9.050966799187808],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: 45,
      near: 1
    },
    {
      t: 'box',
      at: [-6.009236003659403,0.3,-11.301729188594265],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: 62,
      near: 1
    },
    {
      t: 'box',
      at: [11.301729188594265,0.3,-6.009236003659403],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: -28,
      near: 1
    },
    {
      t: 'box',
      at: [9.05096679918781,0.3,-9.050966799187808],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: -45,
      near: 1
    },
    {
      t: 'box',
      at: [6.009236003659403,0.3,-11.301729188594265],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: -62,
      near: 1
    },
    {
      t: 'box',
      at: [11.301729188594265,0.3,6.009236003659403],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: 28,
      near: 1
    },
    {
      t: 'box',
      at: [9.05096679918781,0.3,9.050966799187808],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: 45,
      near: 1
    },
    {
      t: 'box',
      at: [6.009236003659403,0.3,11.301729188594265],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: 62,
      near: 1
    },
    {
      t: 'box',
      at: [-11.301729188594265,0.3,6.009236003659403],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: -28,
      near: 1
    },
    {
      t: 'box',
      at: [-9.05096679918781,0.3,9.050966799187808],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: -45,
      near: 1
    },
    {
      t: 'box',
      at: [-6.009236003659403,0.3,11.301729188594265],
      size: [0.6,0.5,2],
      color: '9c4a38',
      slot: 'trim',
      deg: -62,
      near: 1
    },
    {
      t: 'turned',
      near: 1,
      at: [11.897338336485724,1.5663143066406189],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [11.08655439013544,4.592201188381077],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.520240083494823,7.305137148104648],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.305137148104648,9.520240083494823],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.592201188381078,11.08655439013544],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [1.5663143066406207,11.897338336485724],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.5663143066406167,11.897338336485726],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.592201188381077,11.08655439013544],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.305137148104648,9.520240083494823],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.520240083494821,7.3051371481046505],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.08655439013544,4.592201188381079],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.897338336485724,1.5663143066406189],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.897338336485724,-1.566314306640621],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.086554390135442,-4.592201188381076],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.520240083494825,-7.305137148104643],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.3051371481046505,-9.52024008349482],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.592201188381084,-11.086554390135438],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.5663143066406195,-11.897338336485724],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [1.5663143066406153,-11.897338336485726],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.59220118838108,-11.08655439013544],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.305137148104647,-9.520240083494823],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.52024008349482,-7.3051371481046505],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [11.086554390135438,-4.592201188381084],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [11.897338336485724,-1.5663143066406202],
      n: 6,
      slot: 'trim',
      color: '8e4636',
      layers: [[0,0.16],[1,0.16],[1.1,0.02]]
    },
    { t: 'flag', at: [-3.6,0.3,-11.2], h: 9.5, color: 'b5353a' },
    { t: 'flag', at: [3.6,0.3,-11.2], h: 9.5, color: '2c4a86' },
    { t: 'flag', at: [11.2,0.3,-3.6], h: 9.5, color: 'b5353a' },
    { t: 'flag', at: [11.2,0.3,3.6], h: 9.5, color: 'e2b23a' },
    { t: 'flag', at: [3.6,0.3,11.2], h: 9.5, color: 'b5353a' },
    { t: 'flag', at: [-3.6,0.3,11.2], h: 9.5, color: 'b83a2e' },
    { t: 'flag', at: [-11.2,0.3,3.6], h: 9.5, color: 'b5353a' },
    { t: 'flag', at: [-11.2,0.3,-3.6], h: 9.5, color: '2a3f7a' },
    { t: 'flag', at: [-8.6,0.3,-8.6], h: 9.5, color: 'e8e4da' },
    { t: 'flag', at: [8.6,0.3,-8.6], h: 9.5, color: '2c4a86' },
    { t: 'flag', at: [8.6,0.3,8.6], h: 9.5, color: 'e2b23a' },
    { t: 'flag', at: [-8.6,0.3,8.6], h: 9.5, color: 'd96a2c' }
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
