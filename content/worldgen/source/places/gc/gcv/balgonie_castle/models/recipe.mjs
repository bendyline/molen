// Balgonie Castle: Balgonie Castle: a tall square tower house of warm sandstone with a corbelled parapet and small slate-roofed cap house, behind a high courtyard wall with an arched gate, beside roofless ranges with stepped gables and chimney stubs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balgonie_castle',
  title: 'Balgonie Castle',
  anchor: [-3.10926658,56.19377046],
  heading: -14.03624347,
  description: 'Balgonie Castle: a tall square tower house of warm sandstone with a corbelled parapet and small slate-roofed cap house, behind a high courtyard wall with an arched gate, beside roofless ranges with stepped gables and chimney stubs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.7,
    z: -22.6,
    step: 6,
    nx: 12,
    h: [-1,-1,-1,-1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.7,-0.8,-0.9,-0.7,-0.7,-0.7,-0.7,-0.7,-0.5,-0.5,-0.4,-0.4,-0.5,-0.6,-0.7,-0.4,-0.4,-0.5,-0.5,-0.5,-0.3,-0.3,-0.2,-0.3,-0.3,-0.5,-0.6,-0.1,-0.2,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.5,0.2,0.1,0,-0.1,0,0,0,0,0,0,-0.2,-0.3,0.4,0.3,0.2,0.2,0.2,0.2,0.2,0.1,0.1,0.1,0,-0.1,0.7,0.6,0.5,0.4,0.4,0.4,0.3,0.3,0.2,0.2,0.1,0,1,0.9,0.8,0.7,0.6,0.6,0.5,0.4,0.4,0.4,0.3,0.1,1.3,1.2,1,0.9,0.9,0.8,0.7,0.6,0.5,0.5,0.4,0.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a58f66', base: '857656', roof: '6a6a66', trim: 'c8b48a', glass: '34383a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-8.2,-11.9,13.4,10.6,0] },
      h: 19,
      floors: 4,
      face: {
        style: 'slits',
        bay: 4.6,
        w: 0.9,
        h: 0.38,
        rows: { "2": { style: 'georgian', w: 1.1, h: 0.42, surround: 'flat' } }
      },
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.4, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [-9.6,-11.9,7.6,7,0] },
      y: 19,
      h: 2.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 40, verge: 'stepped' }
    }
  ],
  parts: [
    { t: 'turret', mass: 0, corner: 2, r: 1.2, y: 17, h: 4.5, corbel: 1.5 },
    { t: 'flag', at: [-3,-9], y: 20, h: 5, color: '2e4a86' },
    { t: 'wall', path: [[-26,-17],[-19,15.6],[-3,16.2]], h: 7.4, thick: 1.4 },
    { t: 'gate', at: [0,16.3], deg: 2, w: 7, h: 7.4, thick: 1.6, arches: [{"w":3,"h":4.2}], roof: false },
    { t: 'wall', path: [[3.4,16.4],[16,16.8]], h: 7.4, thick: 1.4 },
    { t: 'wall', path: [[-26,-17.4],[-15.4,-17.4]], h: 6, thick: 1.2 },
    {
      t: 'wall',
      path: [[15.6,6],[23.6,6.3],[23.6,17.2],[15.6,17]],
      h: 9,
      thick: 1,
      ragged: 0.03,
      step: 1.8,
      color: 'a58f66',
      holes: [
        { edge: 1, at: 5.5, w: 1, h: 1.6, sill: 5 },
        { edge: 2, w: 1, h: 1.6, sill: 3 },
        { edge: 3, at: 5.5, w: 1, h: 1.6, sill: 5 }
      ],
      closed: true
    },
    { t: 'box', at: [23.6,6.55,11.8], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 90, near: 2 },
    { t: 'box', at: [23.6,4.82,11.8], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 90, near: 2 },
    { t: 'box', at: [19.6,4.55,17.1], size: [1.5,0.36,1.18], color: 'c8b48a', deg: -178.57, near: 2 },
    { t: 'box', at: [19.6,2.82,17.1], size: [1.3,0.23,1.16], color: 'c8b48a', deg: -178.57, near: 2 },
    { t: 'box', at: [15.6,6.55,11.5], size: [1.5,0.36,1.18], color: 'c8b48a', deg: -90, near: 2 },
    { t: 'box', at: [15.6,4.82,11.5], size: [1.3,0.23,1.16], color: 'c8b48a', deg: -90, near: 2 },
    { t: 'box', at: [19.6,8.6,16.6], size: [1.2,0.02,0], color: '968668', deg: 0 },
    { t: 'box', at: [19.6,8.6,16.6], size: [1.2,0.02,0], color: '968668', deg: 0 },
    { t: 'box', at: [19.6,8.6,16.6], size: [1.2,0.02,0], color: '968668', deg: 0 },
    { t: 'box', at: [19.6,8.6,16.6], size: [1.2,0.02,0], color: '968668', deg: 0 },
    { t: 'box', at: [19.6,8.6,16.6], size: [1.2,0.02,0], color: '968668', deg: 0 },
    {
      t: 'sheet',
      faces: [
        [[15.6,8.8,17],[23.6,8.8,17.2],[19.6,15,17.1]],
        [[23.6,8.8,17.2],[15.6,8.8,17],[19.6,15,17.1]],
        [[15.6,8.8,6],[23.6,8.8,6.3],[19.6,15,6.1]],
        [[23.6,8.8,6.3],[15.6,8.8,6],[19.6,15,6.1]]
      ],
      color: '968668'
    },
    { t: 'box', at: [16.2,9.2,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [23,9.2,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [17.15,10.649999999999999,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [22.05,10.649999999999999,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [18.099999999999998,12.1,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [21.1,12.1,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [19.049999999999997,13.549999999999999,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [20.15,13.549999999999999,17], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [16.2,9.2,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [23,9.2,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [17.15,10.649999999999999,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [22.05,10.649999999999999,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [18.099999999999998,12.1,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [21.1,12.1,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [19.049999999999997,13.549999999999999,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [20.15,13.549999999999999,6.2], size: [0.9,0.7,1.1], color: 'c8b48a', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[18,6],[17.8,-8]],
      h: [8,8],
      thick: 0.9,
      ragged: 0.05,
      step: 1.8,
      color: '968668',
      holes: [
        { edge: 0, n: 3, bay: 4.467142832849904, sill: 1.2, w: 1, h: 1.5, head: 'flat' },
        { edge: 0, n: 3, bay: 4.467142832849904, sill: 4.8, w: 1, h: 1.7, head: 'flat' }
      ]
    },
    {
      t: 'box',
      at: [17.963809815310096,2.6500000000000004,3.466687071706765],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    {
      t: 'box',
      at: [17.963809815310096,1.02,3.466687071706765],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    { t: 'box', at: [17.9,2.6500000000000004,-1], size: [1.5,0.36,1.08], color: 'c8b48a', deg: -90.82, near: 2 },
    { t: 'box', at: [17.9,1.02,-1], size: [1.3,0.23,1.06], color: 'c8b48a', deg: -90.82, near: 2 },
    {
      t: 'box',
      at: [17.836190184689904,2.6500000000000004,-5.466687071706765],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    {
      t: 'box',
      at: [17.836190184689904,1.02,-5.466687071706765],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    {
      t: 'box',
      at: [17.963809815310096,6.45,3.466687071706765],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    {
      t: 'box',
      at: [17.963809815310096,4.62,3.466687071706765],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    { t: 'box', at: [17.9,6.45,-1], size: [1.5,0.36,1.08], color: 'c8b48a', deg: -90.82, near: 2 },
    { t: 'box', at: [17.9,4.62,-1], size: [1.3,0.23,1.06], color: 'c8b48a', deg: -90.82, near: 2 },
    {
      t: 'box',
      at: [17.836190184689904,6.45,-5.466687071706765],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    {
      t: 'box',
      at: [17.836190184689904,4.62,-5.466687071706765],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -90.82,
      near: 2
    },
    {
      t: 'wall',
      path: [[24.4,6],[26.4,-17]],
      h: [8,9],
      thick: 0.9,
      ragged: 0.08,
      step: 1.8,
      color: '968668',
      holes: [
        { edge: 0, n: 5, bay: 4.497358552246078, sill: 2, w: 1, h: 1.5, head: 'flat' },
        { edge: 0, n: 5, bay: 4.497358552246078, sill: 5.4, w: 1, h: 1.5, head: 'flat' }
      ]
    },
    {
      t: 'box',
      at: [24.62079110792756,3.45,3.460902258833035],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [24.62079110792756,1.82,3.460902258833035],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [25.01039555396378,3.45,-1.019548870583482],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [25.01039555396378,1.82,-1.019548870583482],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    { t: 'box', at: [25.4,3.45,-5.5], size: [1.5,0.36,1.08], color: 'c8b48a', deg: -85.03, near: 2 },
    { t: 'box', at: [25.4,1.82,-5.5], size: [1.3,0.23,1.06], color: 'c8b48a', deg: -85.03, near: 2 },
    {
      t: 'box',
      at: [25.78960444603622,3.45,-9.980451129416517],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [25.78960444603622,1.82,-9.980451129416517],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [26.179208892072438,3.45,-14.460902258833034],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [26.179208892072438,1.82,-14.460902258833034],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [24.62079110792756,6.8500000000000005,3.460902258833035],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [24.62079110792756,5.220000000000001,3.460902258833035],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [25.01039555396378,6.8500000000000005,-1.019548870583482],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [25.01039555396378,5.220000000000001,-1.019548870583482],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    { t: 'box', at: [25.4,6.8500000000000005,-5.5], size: [1.5,0.36,1.08], color: 'c8b48a', deg: -85.03, near: 2 },
    { t: 'box', at: [25.4,5.220000000000001,-5.5], size: [1.3,0.23,1.06], color: 'c8b48a', deg: -85.03, near: 2 },
    {
      t: 'box',
      at: [25.78960444603622,6.8500000000000005,-9.980451129416517],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [25.78960444603622,5.220000000000001,-9.980451129416517],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [26.179208892072438,6.8500000000000005,-14.460902258833034],
      size: [1.5,0.36,1.08],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'box',
      at: [26.179208892072438,5.220000000000001,-14.460902258833034],
      size: [1.3,0.23,1.06],
      color: 'c8b48a',
      deg: -85.03,
      near: 2
    },
    {
      t: 'wall',
      path: [[0.9,-17.6],[21,-17.6],[21,-8],[0.9,-8]],
      h: [12,12,11.5,12],
      thick: 1,
      ragged: 0.06,
      step: 1.8,
      color: '968668',
      holes: [
        { edge: 0, n: 4, bay: 4.875, sill: 1.2, w: 1, h: 1.6, head: 'flat' },
        { edge: 0, n: 4, bay: 4.875, sill: 4.8, w: 1.1, h: 2, head: 'flat' },
        { edge: 0, n: 4, bay: 4.875, sill: 8.6, w: 1.1, h: 1.8, head: 'flat' },
        { edge: 2, n: 4, bay: 4.875, sill: 1.2, w: 1, h: 1.6, head: 'flat' },
        { edge: 2, n: 4, bay: 4.875, sill: 4.8, w: 1.1, h: 2, head: 'flat' },
        { edge: 2, n: 4, bay: 4.875, sill: 8.6, w: 1.1, h: 1.8, head: 'flat' },
        { edge: 1, n: 1, bay: 9.000000000000002, sill: 4.8, w: 1, h: 1.6, head: 'flat' }
      ],
      closed: true
    },
    { t: 'box', at: [3.6375000000000006,2.75,-17.6], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [3.6375000000000006,1.02,-17.6], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [8.512500000000001,2.75,-17.6], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [8.512500000000001,1.02,-17.6], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [13.387500000000001,2.75,-17.6], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [13.387500000000001,1.02,-17.6], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [18.2625,2.75,-17.6], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [18.2625,1.02,-17.6], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [3.6375000000000006,6.75,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [3.6375000000000006,4.62,-17.6],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [8.512500000000001,6.75,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [8.512500000000001,4.62,-17.6],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [13.387500000000001,6.75,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [13.387500000000001,4.62,-17.6],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [18.2625,6.75,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 1 },
    { t: 'box', at: [18.2625,4.62,-17.6], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [3.6375000000000006,10.35,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    {
      t: 'box',
      at: [3.6375000000000006,8.42,-17.6],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [8.512500000000001,10.35,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    {
      t: 'box',
      at: [8.512500000000001,8.42,-17.6],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [13.387500000000001,10.35,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    {
      t: 'box',
      at: [13.387500000000001,8.42,-17.6],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [18.2625,10.35,-17.6], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [18.2625,8.42,-17.6], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 0, near: 2 },
    { t: 'box', at: [18.2625,2.75,-8], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [18.2625,1.02,-8], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [13.3875,2.75,-8], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [13.3875,1.02,-8], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [8.5125,2.75,-8], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [8.5125,1.02,-8], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [3.6374999999999993,2.75,-8], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [3.6374999999999993,1.02,-8], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [18.2625,6.75,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 1 },
    { t: 'box', at: [18.2625,4.62,-8], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [13.3875,6.75,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 1 },
    { t: 'box', at: [13.3875,4.62,-8], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [8.5125,6.75,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 1 },
    { t: 'box', at: [8.5125,4.62,-8], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [3.6374999999999993,6.75,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 1 },
    {
      t: 'box',
      at: [3.6374999999999993,4.62,-8],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 180,
      near: 2
    },
    { t: 'box', at: [18.2625,10.35,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [18.2625,8.42,-8], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [13.3875,10.35,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [13.3875,8.42,-8], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [8.5125,10.35,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [8.5125,8.42,-8], size: [1.4000000000000001,0.23,1.16], color: 'c8b48a', deg: 180, near: 2 },
    { t: 'box', at: [3.6374999999999993,10.35,-8], size: [1.6,0.36,1.18], color: 'c8b48a', deg: 180, near: 2 },
    {
      t: 'box',
      at: [3.6374999999999993,8.42,-8],
      size: [1.4000000000000001,0.23,1.16],
      color: 'c8b48a',
      deg: 180,
      near: 2
    },
    { t: 'box', at: [21,6.3500000000000005,-12.8], size: [1.5,0.36,1.18], color: 'c8b48a', deg: 90, near: 2 },
    { t: 'box', at: [21,4.62,-12.8], size: [1.3,0.23,1.16], color: 'c8b48a', deg: 90, near: 2 },
    { t: 'box', at: [2,9,-12.8], size: [1.3,8,2], color: 'a58f66', deg: 0 },
    { t: 'box', at: [20.2,9,-12.8], size: [1.3,8,2], color: 'a58f66', deg: 0 },
    { t: 'box', at: [11,9,-17.4], size: [1.3,8,2], color: 'a58f66', deg: 0 },
    { t: 'box', at: [2,17,-12.8], size: [1.6,0.4,2.3], color: 'c8b48a', deg: 0 },
    { t: 'box', at: [20.2,17,-12.8], size: [1.6,0.4,2.3], color: 'c8b48a', deg: 0 },
    { t: 'box', at: [11,17,-17.4], size: [1.6,0.4,2.3], color: 'c8b48a', deg: 0 }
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
