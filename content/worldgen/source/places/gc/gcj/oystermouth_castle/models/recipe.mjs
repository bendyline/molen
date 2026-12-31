// Oystermouth Castle: Oystermouth Castle: a compact hill-top ruin of grey limestone, its tall chapel block with two big pointed traceried windows between buttress turrets, a battlemented keep and curtain ranges round a small court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oystermouth_castle',
  title: 'Oystermouth Castle',
  anchor: [-4.0025788,51.5770947],
  heading: 79.9920202,
  description: 'Oystermouth Castle: a compact hill-top ruin of grey limestone, its tall chapel block with two big pointed traceried windows between buttress turrets, a battlemented keep and curtain ranges round a small court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9a968a', base: '7d796e' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-6.2,-8],[6.5,-8.8],[6.8,8.6],[-3.6,7.2],[-4,0.6],[-6.4,0.5]],
      h: [15.5,15,14,11,12,13],
      thick: 1.3,
      ragged: 0.09,
      step: 1.8,
      color: '9a968a',
      holes: [
        { edge: 0, at: 3.4, w: 1.7, h: 3.8, sill: 9.5, head: 'pointed' },
        { edge: 0, at: 9.4, w: 1.7, h: 3.8, sill: 9.5, head: 'pointed' },
        { edge: 0, at: 3.4, w: 0.7, h: 1.6, sill: 4.5, head: 'pointed' },
        { edge: 0, at: 9.4, w: 0.7, h: 1.6, sill: 4, head: 'pointed' },
        { edge: 1, n: 3, bay: 5.60086200490927, sill: 3, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 1, n: 3, bay: 5.60086200490927, sill: 8.5, w: 1.3, h: 2.4, head: 'pointed' },
        { edge: 2, at: 4, w: 1.4, h: 2.6, sill: 9, head: 'pointed' },
        { edge: 4, at: 1, w: 0.8, h: 1.4, sill: 6 }
      ],
      closed: true
    },
    {
      t: 'box',
      at: [-2.80672560465709,13.25,-8.213749568210577],
      size: [2.2,0.36,1.48],
      color: 'cfc8b4',
      deg: -3.6,
      near: 1
    },
    {
      t: 'box',
      at: [-2.80672560465709,9.32,-8.213749568210577],
      size: [2,0.23,1.46],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'box',
      at: [3.181405681242164,13.25,-8.590954688582183],
      size: [2.2,0.36,1.48],
      color: 'cfc8b4',
      deg: -3.6,
      near: 1
    },
    {
      t: 'box',
      at: [3.181405681242164,9.32,-8.590954688582183],
      size: [2,0.23,1.46],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'box',
      at: [-2.80672560465709,6.05,-8.213749568210577],
      size: [1.2,0.36,1.48],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'box',
      at: [-2.80672560465709,4.32,-8.213749568210577],
      size: [1,0.23,1.46],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'box',
      at: [3.181405681242164,5.55,-8.590954688582183],
      size: [1.2,0.36,1.48],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'box',
      at: [3.181405681242164,3.82,-8.590954688582183],
      size: [1,0.23,1.46],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'box',
      at: [6.553447763450169,4.3500000000000005,-5.7000297198902015],
      size: [1.3,0.36,1.48],
      color: 'cfc8b4',
      deg: 89.01,
      near: 2
    },
    {
      t: 'box',
      at: [6.553447763450169,2.82,-5.7000297198902015],
      size: [1.1,0.23,1.46],
      color: 'cfc8b4',
      deg: 89.01,
      near: 2
    },
    {
      t: 'box',
      at: [6.65,4.3500000000000005,-0.10000000000000142],
      size: [1.3,0.36,1.48],
      color: 'cfc8b4',
      deg: 89.01,
      near: 2
    },
    { t: 'box', at: [6.65,2.82,-0.10000000000000142], size: [1.1,0.23,1.46], color: 'cfc8b4', deg: 89.01, near: 2 },
    {
      t: 'box',
      at: [6.746552236549831,4.3500000000000005,5.500029719890199],
      size: [1.3,0.36,1.48],
      color: 'cfc8b4',
      deg: 89.01,
      near: 2
    },
    {
      t: 'box',
      at: [6.746552236549831,2.82,5.500029719890199],
      size: [1.1,0.23,1.46],
      color: 'cfc8b4',
      deg: 89.01,
      near: 2
    },
    {
      t: 'box',
      at: [6.553447763450169,10.85,-5.7000297198902015],
      size: [1.8,0.36,1.48],
      color: 'cfc8b4',
      deg: 89.01,
      near: 1
    },
    {
      t: 'box',
      at: [6.553447763450169,8.32,-5.7000297198902015],
      size: [1.6,0.23,1.46],
      color: 'cfc8b4',
      deg: 89.01,
      near: 2
    },
    { t: 'box', at: [6.65,10.85,-0.10000000000000142], size: [1.8,0.36,1.48], color: 'cfc8b4', deg: 89.01, near: 1 },
    { t: 'box', at: [6.65,8.32,-0.10000000000000142], size: [1.6,0.23,1.46], color: 'cfc8b4', deg: 89.01, near: 2 },
    {
      t: 'box',
      at: [6.746552236549831,10.85,5.500029719890199],
      size: [1.8,0.36,1.48],
      color: 'cfc8b4',
      deg: 89.01,
      near: 1
    },
    {
      t: 'box',
      at: [6.746552236549831,8.32,5.500029719890199],
      size: [1.6,0.23,1.46],
      color: 'cfc8b4',
      deg: 89.01,
      near: 2
    },
    {
      t: 'box',
      at: [-4.999133073092352,7.3500000000000005,0.5583694552878187],
      size: [1.3,0.36,1.48],
      color: 'cfc8b4',
      deg: -177.61,
      near: 2
    },
    {
      t: 'box',
      at: [-4.999133073092352,5.82,0.5583694552878187],
      size: [1.1,0.23,1.46],
      color: 'cfc8b4',
      deg: -177.61,
      near: 2
    },
    {
      t: 'box',
      at: [-2.805345911949686,9.5,-8.213836477987421],
      size: [0.14,3,0.2],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'box',
      at: [-2.805345911949686,11.9,-8.213836477987421],
      size: [1.6,0.14,0.2],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    { t: 'box', at: [3.185220125786164,9.5,-8.59119496855346], size: [0.14,3,0.2], color: 'cfc8b4', deg: -3.6, near: 2 },
    {
      t: 'box',
      at: [3.185220125786164,11.9,-8.59119496855346],
      size: [1.6,0.14,0.2],
      color: 'cfc8b4',
      deg: -3.6,
      near: 2
    },
    {
      t: 'wall',
      path: [[-5.09,-7.29],[-7.31,-7.29],[-7.31,-9.51],[-5.09,-9.51]],
      h: 17.5,
      thick: 0.8,
      ragged: 0.04,
      step: 1.8,
      closed: true,
      color: '9a968a'
    },
    {
      t: 'wall',
      path: [[1.21,-7.79],[-0.81,-7.79],[-0.81,-9.81],[1.21,-9.81]],
      h: 16.5,
      thick: 0.8,
      ragged: 0.04,
      step: 1.8,
      closed: true,
      color: '9a968a'
    },
    {
      t: 'wall',
      path: [[7.71,-7.89],[5.49,-7.89],[5.49,-10.11],[7.71,-10.11]],
      h: 17,
      thick: 0.8,
      ragged: 0.04,
      step: 1.8,
      closed: true,
      color: '9a968a'
    },
    {
      t: 'wall',
      path: [[7.91,9.71],[5.69,9.71],[5.69,7.49],[7.91,7.49]],
      h: 15.5,
      thick: 0.8,
      ragged: 0.04,
      step: 1.8,
      closed: true,
      color: '9a968a'
    },
    { t: 'box', at: [-3.6500000000000004,14.6,-8.25], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-2.15,14.6,-8.35], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [2.75,14.4,-8.65], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [4.25,14.4,-8.75], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [6.609999999999999,13.6,-5.7], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [6.63,13.6,-3.1], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [6.65,13.6,-0.5], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [6.67,13.6,2.0999999999999996], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [6.69,13.6,4.699999999999999], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-3.6,7.2],[-2,21.2],[-17.7,21.5],[-17.9,5.6],[-10.6,5.2],[-6.4,0.5]],
      h: [10,9,9,8,9,10],
      thick: 1.2,
      ragged: 0.18,
      step: 1.8,
      color: '8c887d',
      holes: [
        { edge: 1, n: 2, bay: 7.551432990225415, sill: 2.5, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 1, n: 2, bay: 7.551432990225415, sill: 6, w: 1, h: 1.6, head: 'round' },
        { edge: 2, n: 2, bay: 7.65062890594197, sill: 2.5, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 2, n: 2, bay: 7.65062890594197, sill: 6, w: 1, h: 1.6, head: 'round' },
        { edge: 1, at: 8, w: 2, h: 3, sill: 0, head: 'round' }
      ]
    },
    {
      t: 'box',
      at: [-6.074972623018743,3.85,21.277865718911187],
      size: [1.3,0.36,1.38],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-6.074972623018743,2.32,21.277865718911187],
      size: [1.1,0.23,1.3599999999999999],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-13.625027376981258,3.85,21.422134281088812],
      size: [1.3,0.36,1.38],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-13.625027376981258,2.32,21.422134281088812],
      size: [1.1,0.23,1.3599999999999999],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-6.074972623018743,7.55,21.277865718911187],
      size: [1.5,0.36,1.38],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-6.074972623018743,5.82,21.277865718911187],
      size: [1.3,0.23,1.3599999999999999],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-13.625027376981258,7.55,21.422134281088812],
      size: [1.5,0.36,1.38],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-13.625027376981258,5.82,21.422134281088812],
      size: [1.3,0.23,1.3599999999999999],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    {
      t: 'box',
      at: [-17.75188664320489,3.85,17.37501186521122],
      size: [1.3,0.36,1.38],
      color: 'cfc8b4',
      deg: -90.72,
      near: 2
    },
    {
      t: 'box',
      at: [-17.75188664320489,2.32,17.37501186521122],
      size: [1.1,0.23,1.3599999999999999],
      color: 'cfc8b4',
      deg: -90.72,
      near: 2
    },
    {
      t: 'box',
      at: [-17.848113356795107,3.85,9.724988134788779],
      size: [1.3,0.36,1.38],
      color: 'cfc8b4',
      deg: -90.72,
      near: 2
    },
    {
      t: 'box',
      at: [-17.848113356795107,2.32,9.724988134788779],
      size: [1.1,0.23,1.3599999999999999],
      color: 'cfc8b4',
      deg: -90.72,
      near: 2
    },
    {
      t: 'box',
      at: [-9.998539894332971,2.95,21.352838341929928],
      size: [2.5,0.36,1.38],
      color: 'cfc8b4',
      deg: 178.91,
      near: 1
    },
    {
      t: 'box',
      at: [-9.998539894332971,-0.18,21.352838341929928],
      size: [2.3,0.23,1.3599999999999999],
      color: 'cfc8b4',
      deg: 178.91,
      near: 2
    },
    { t: 'box', at: [-16.391666666666666,8.2,21.475], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-13.775,8.2,21.425], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-11.158333333333331,8.2,21.375], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-8.541666666666666,8.2,21.325], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-5.925000000000001,8.2,21.275], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-3.3083333333333336,8.2,21.224999999999998], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-17.88,8,7.9], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-17.84,8,10.7], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-17.799999999999997,8,13.5], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-17.759999999999998,8,16.3], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    { t: 'box', at: [-17.72,8,19.1], size: [1.1,1.2,1.1], color: '8c887d', deg: 0, near: 1 },
    {
      t: 'sheet',
      faces: [[[-2.2,9,5.2],[-10.6,9,5.4],[-6.4,14,5.3]],[[-10.6,9,5.4],[-2.2,9,5.2],[-6.4,14,5.3]]],
      color: '9a968a'
    },
    {
      t: 'wall',
      path: [[-10.7,5.3],[-2.4,5.1]],
      h: [9.2,9.2],
      thick: 1,
      ragged: 0.05,
      step: 1.8,
      color: '9a968a',
      holes: [{"edge":0,"w":2,"h":3.2,"head":"pointed"},{"edge":0,"w":1,"h":1.8,"sill":5,"head":"pointed"}]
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
