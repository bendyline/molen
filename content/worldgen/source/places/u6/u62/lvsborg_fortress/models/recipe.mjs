// Älvsborg Fortress: Oscar II's Fort, blasted into the rock at the mouth of the harbor of Gothenburg between 1899 and 1907. Only its guns show above ground: armored mounts on low concrete rings along the crest, aimed at the sea.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lvsborg_fortress',
  title: 'Älvsborg Fortress',
  anchor: [11.85225582,57.67446171],
  heading: 101,
  description: 'Oscar II\'s Fort, blasted into the rock at the mouth of the harbor of Gothenburg between 1899 and 1907. Only its guns show above ground: armored mounts on low concrete rings along the crest, aimed at the sea.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.4,
    z: -14.7,
    step: 6,
    nx: 13,
    h: [4.3,4.2,4,3.7,3.3,2.8,2.3,1.8,1.2,0.7,0.1,-0.5,-1.1,4,3.9,3.6,3.3,2.8,2.3,1.8,1.2,0.6,0,-0.6,-1.2,-1.9,3.6,3.5,3.2,2.8,2.4,1.8,1.2,0.5,-0.2,-0.8,-1.5,-2.1,-2.7,3.2,3,2.7,2.2,1.7,1.1,0.4,-0.3,-1,-1.7,-2.4,-3.1,-3.7,2.6,2.4,2.1,1.6,0.9,0.2,-0.5,-1.3,-2,-2.7,-3.4,-4,-4.7,1.9,1.5,1.1,0.5,-0.1,-0.8,-1.5,-2.3,-3.1,-3.8,-4.5,-5.1,-5.7,0.9,0.5,-0.1,-0.7,-1.4,-2.2,-2.9,-3.7,-4.4,-5.1,-5.7,-6.3,-6.9,-0.5,-1,-1.6,-2.2,-2.9,-3.7,-4.4,-5.2,-5.8,-6.4,-7,-7.6,-8.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d8b86', trim: '9d9b95', roof: '77776f', base: '85837d', glass: '2c3033', metal: '3f4642', door: '3a3f3c' },
  mat: { wall: 'concrete_plain', trim: 'metal_painted', roof: 'gravel', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [-9,2,5.6,12,0] },
      h: 0.75,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '8d8b86' }
    },
    {
      of: { circle: [13,-5,5.6,12,0] },
      h: 0.75,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '8d8b86' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-9,2],
      slot: 'wall',
      color: '8d8b86',
      capBottom: false,
      layers: [[0,5.7],[1.5,5.2],[1.5,4.5],[0.7,4.4]]
    },
    {
      t: 'turned',
      at: [-9,2],
      slot: 'trim',
      color: '4a524d',
      layers: [[0.7,2.5],[1.25,2.5],[1.25,2.2],[2.5,2.05],[3.1,1.5],[3.3,0.5]]
    },
    {
      t: 'rods',
      color: '3f4642',
      lines: [
        [[-10.197076860311789,2.25,1.9162922315070503],[-13.588794631195192,2.63,1.6791202207770257],0.22],
        [[-10.197076860311789,2.25,1.9162922315070503],[-17.97807645233842,3.12,1.3721917363028764],0.14]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4a524d',
      faces: [
        [[-11.000006406109852,1.2,3.363808775275899],[-10.790736984877478,1.2,0.37111662449642635],[-10.412638306896786,2.95,0.6982884290720235],[-10.580053843882686,2.95,3.092442149695602]]
      ]
    },
    {
      t: 'turned',
      at: [13,-5],
      slot: 'wall',
      color: '8d8b86',
      capBottom: false,
      layers: [[0,5.7],[1.5,5.2],[1.5,4.5],[0.7,4.4]]
    },
    {
      t: 'turned',
      at: [13,-5],
      slot: 'trim',
      color: '4a524d',
      layers: [[0.7,2.5],[1.25,2.5],[1.25,2.2],[2.5,2.05],[3.1,1.5],[3.3,0.5]]
    },
    {
      t: 'rods',
      color: '3f4642',
      lines: [
        [[11.808944618030413,2.25,-5.146243212086177],[8.434287702449918,2.63,-5.56059897966368],0.22],
        [[11.808944618030413,2.25,-5.146243212086177],[4.0670846352281025,3.12,-6.096824090646329],0.14]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4a524d',
      faces: [
        [[10.931358296773766,1.2,-3.7427325250077974],[11.29696632698921,1.2,-6.720370979931763],[11.657423984624195,2.95,-6.373859397077307],[11.364937560451839,2.95,-3.991748633138135]]
      ]
    },
    {
      t: 'turned',
      at: [-27,11],
      slot: 'wall',
      color: '8d8b86',
      capBottom: false,
      layers: [[0,3.6],[0.9,3.3],[0.9,2.7],[0.25,2.6]]
    },
    { t: 'turned', at: [-27,11], slot: 'trim', color: '4a524d', layers: [[0.2,0.9],[1.1,0.8],[1.8,0.7],[1.9,0.3]] },
    {
      t: 'rods',
      color: '3f4642',
      lines: [[[-27.19987816540382,1.4,11.0069798993405],[-32.39671046590312,2,11.188457282193504],0.12]]
    },
    {
      t: 'turned',
      at: [-34,16],
      slot: 'wall',
      color: '8d8b86',
      capBottom: false,
      layers: [[0,3.6],[0.9,3.3],[0.9,2.7],[0.25,2.6]]
    },
    { t: 'turned', at: [-34,16], slot: 'trim', color: '4a524d', layers: [[0.2,0.9],[1.1,0.8],[1.8,0.7],[1.9,0.3]] },
    {
      t: 'rods',
      color: '3f4642',
      lines: [[[-34.19987816540382,1.4,15.9930201006595],[-39.39671046590312,2,15.811542717806494],0.12]]
    },
    {
      t: 'wall',
      near: 1,
      path: [[-19,8],[-14,6.6],[-3,6.4],[4,2],[8,0.4],[19,0]],
      h: [0.6,1,1.1,0.9,1,0.6],
      thick: 1,
      ragged: 0.35,
      step: 1.3,
      color: '8c8880',
      slot: 'base'
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      color: '8c8880',
      at: [[1,0,-4,2.6,1,1.9,24],[3.2,0,-7.4,1.8,0.7,1.3,60],[-16,0,-1.5,2.2,0.8,1.5,10],[21,0,-2.4,2.4,0.9,1.6,40],[-21,0,13,1.7,0.7,1.3,70]]
    },
    { t: 'boxes', slot: 'wall', color: '8d8b86', at: [[4.6,0,5.6,4.6,2.3,3.6,-14]] },
    { t: 'boxes', slot: 'trim', color: '3a3f3c', at: [[4.95,0.1,7.25,1.2,1.9,0.5,-14]] }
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
