// Sweetwater Dam: Sweetwater: a short, strongly curved pale wall with a dark line under its crest, a small red-capped intake tower with a footbridge in the lake and a long side channel spillway with cross struts beside its south end. Tower size and spillway depth are estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sweetwater_dam',
  title: 'Sweetwater Dam',
  anchor: [-117.008,32.6914],
  heading: 88,
  description: 'Sweetwater: a short, strongly curved pale wall with a dark line under its crest, a small red-capped intake tower with a footbridge in the lake and a long side channel spillway with cross struts beside its south end. Tower size and spillway depth are estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -90.3,
    z: -40.8,
    step: 6,
    nx: 30,
    h: [-0.2,-0.6,-2.9,-4.3,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-1.3,-1.3,-1.3,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.8,-0.9,-0.9,-0.9,-4.3,-4.3,-3.6,-0.6,0.7,3.7,8.5,-0.2,-0.5,-2.8,-4.3,-0.8,-0.9,-1,-1.1,-1.3,-1.4,-1.6,-1.6,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.9,-0.9,-0.9,-4.3,-4.3,-2.5,0.1,-0.5,4.2,9.3,-0.3,-1,-3.2,-4.3,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.7,-0.7,-0.6,-0.7,-0.7,-0.8,-0.8,-0.9,-0.9,-1,-4.3,-4,-0.9,-0.3,0.6,6.8,11.3,-0.3,-1.4,-2.6,-4,-0.8,-0.7,-0.5,-0.3,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.3,-0.6,-0.9,-1,-1,-4.3,-3.4,-0.1,-1,2.7,8.8,12.8,-0.1,-0.7,-1.7,-3.8,-0.7,-0.6,-0.3,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.4,-0.9,-1.1,-4.3,-4.3,-2.9,-0.6,-0.2,5.1,10.4,14.2,-0.2,-0.9,-2.1,-4,-4.3,-0.6,-0.4,-0.2,-0.1,-0.1,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.1,-0.1,-0.3,-0.8,-1,-4.3,-4.2,-2.2,-1.5,1.5,8,12.2,15.5,-0.2,-0.5,-2.5,-4.2,-4.3,-0.7,-0.6,-0.4,-4.3,-4.3,-4.3,-4.3,-4.3,-20.1,-20.1,-4.3,-4.3,-4.3,-0.6,-0.6,-0.7,-4.3,-4.3,-4,-2.1,-2.1,1.5,10,13.3,16.1,0.3,-1.2,-2.2,-3.9,-4.3,-4.3,-4.3,-4.3,-4.3,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-4.3,-4.3,-4.3,-4.3,-4.3,-2.9,-2.4,-2.4,3.9,11.8,14.4,17,-0.8,-2.2,-2.6,-3.1,-4.2,-4.3,-4.3,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-20.1,-4.3,-4.3,-4.2,-2.3,-2.7,-2.4,7.7,12.5,14.9,17.2,-0.6,-2.5,-2.7,-2.9,-3.3,-4.3,-20.1,-20.1,-20.1,-20.1,-20.1,-23.4,-24.9,-26.5,-25.4,-24,-20.6,-20.1,-20.1,-20.1,-20.1,-4.2,-2.8,-2.9,-3,-1.5,7.4,12.4,14.9,17.3,-0.3,-2.6,-2.8,-2.8,-2.9,-13.2,-17.4,-20.1,-20.1,-23,-28,-25.9,-26.8,-27.7,-28.2,-28.3,-30,-25.8,-20.1,-20.1,-20.1,-20.1,-2.5,-3.3,-3.3,0.9,8.9,12.1,14.7,17,0.2,-2.4,-2.8,-2.8,-8.3,-11.9,-13.2,-10.5,-25.4,-24.4,-25.8,-26.4,-27.7,-28.1,-29.1,-28.8,-28.7,-27.1,-26.3,-20.1,-20.1,-20.1,-17.7,-4,-3.6,4.1,9.3,11.3,13.9,16.4,0.9,-2.2,-2.6,-5.5,-0.8,-3,-6.9,-11.1,-18,-25,-26,-27.1,-27.5,-28,-29,-29.5,-29.2,-27.2,-24.2,-25.8,-20.1,-17.7,-17.7,-17.2,-2.2,-0.6,8.6,11.1,13.2,15.9,-0.6,-1.8,-5.5,-1.5,-0.5,-2.1,-8.3,-11.6,-18.5,-25,-26,-27.3,-27.5,-27.8,-28.8,-29.5,-29.5,-27.9,-25.7,-18.6,-12.8,-9.4,-17.2,-17,-17.2,-0.6,7.2,10.1,12.1,14.7,4,-5.5,-1.5,-1.5,-0.9,-3.2,-13.6,-16,-16.5,-23.8,-26.2,-27.6,-27.8,-27.8,-28.5,-29.2,-29.6,-28.4,-26.3,-19.5,-15.6,-12.7,-10,-17.2,-17,4.9,6.3,8.8,11.1,13.5,6.9,4.1,1,-0.6,-3.4,-13.7,-17.5,-19.1,-19.6,-22.3,-25.1,-27.9,-28.2,-28.4,-28.8,-29.5,-30.6,-30.6,-28.2,-23.8,-19.2,-16.3,-12.4,-5.2,0.7,3.6,4.8,7.5,10,12.5,8.3,7,4,-0.2,-13.1,-17.3,-19,-19.9,-20.7,-21.5,-24.2,-28.1,-28.6,-28.8,-29.1,-30.2,-31.4,-31.5,-30.7,-26.7,-21.3,-18.3,-13.5,-6.5,-1.3,2.3,4,5.4,8.8,11.4,7.6,6.6,5.4,1.3,-12.7,-18.9,-19.9,-20.6,-21.3,-23.5,-25.1,-28.1,-29.3,-29.2,-29.8,-30.6,-31.5,-31.5,-30.9,-26.3,-21.7,-17.8,-15.7,-9.9,-3.7,0.9,3.8,4.5,8,10.5]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'arch',
      path: [[-84,42],[-71,30],[-57.5,18],[-46,9],[-30,0],[-12,-2.7],[5,-0.5],[22,7],[37,23],[47,33],[57,42]],
      down: [-7,199.9],
      y: 1.9,
      h: 31,
      walk: 6,
      batter: 0.58,
      neck: 4,
      color: 'c9c4b4',
      road: 'b9b4a6'
    },
    {
      t: 'dam',
      type: 'gravity',
      path: [[-84.99,42.92],[-71,30],[-57.5,18],[-46,9],[-30,0],[-12,-2.7],[5,-0.5],[22,7],[37,23],[47,33],[58,42.9]],
      down: [-7,199.9],
      y: -4,
      h: 1,
      walk: 2.6,
      batter: 0.001,
      parapet: false,
      cut: false,
      color: '8a867c',
      road: '8a867c',
      near: 1,
      houses: [
        {
          at: 32.75,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 43.65,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 54.45,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 65.35,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 76.15,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 87.05,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 97.85,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 108.75,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 119.55,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 130.35,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 141.25,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        },
        {
          at: 152.05,
          w: 10.24719591574838,
          d: 0.09999999999999998,
          out: 3.2,
          h: 3.1999999999999997,
          drop: -2.9000000000000004,
          color: '9b9586',
          roofColor: '9b9586',
          windows: false
        }
      ]
    },
    {
      t: 'dam',
      type: 'gravity',
      path: [[-85.21,43.12],[-71,30],[-57.5,18],[-46,9],[-30,0],[-12,-2.7],[5,-0.5],[22,7],[37,23],[47,33],[58.23,43.1]],
      down: [-7,199.9],
      y: -5,
      h: 1,
      walk: 3.1,
      batter: 0.001,
      parapet: false,
      cut: false,
      color: '8a867c',
      road: '8a867c',
      near: 0,
      houses: [
        {
          at: 74.35,
          w: 3.9999999999999996,
          d: 3.9999999999999996,
          out: -19,
          h: 8.5,
          drop: 3,
          color: 'cfc9b8',
          roofColor: 'cfc9b8',
          windows: false
        },
        { at: 74.35, w: 5.4, d: 5.4, out: -19, h: 9.6, drop: -9, color: '9a5240', roofColor: '9a5240', windows: false },
        { at: 74.35, w: 3, d: 3, out: -19, h: 10.6, drop: -10.1, color: '9a5240', roofColor: '9a5240', windows: false },
        {
          at: 74.35,
          w: 1.2000000000000002,
          d: 14.4,
          out: -10,
          h: 8,
          drop: -7.6000000000000005,
          color: 'cfc9b8',
          roofColor: 'cfc9b8',
          windows: false
        }
      ]
    },
    {
      t: 'dam',
      type: 'gravity',
      path: [[46.95,30.14],[72.05,-35.14]],
      down: [200,40],
      y: -6,
      h: 1,
      walk: 0.6,
      batter: 0.001,
      parapet: false,
      cut: false,
      color: '8a867c',
      road: '8a867c',
      near: 0,
      houses: [
        {
          at: 34.95,
          w: 69.04194138592061,
          d: 0.4,
          out: -4.2,
          h: 7.5,
          drop: -1,
          color: 'bdb7a8',
          roofColor: 'bdb7a8',
          windows: false
        },
        {
          at: 34.95,
          w: 69.04194138592061,
          d: 0.4,
          out: 4.2,
          h: 7.5,
          drop: -1,
          color: 'bdb7a8',
          roofColor: 'bdb7a8',
          windows: false
        }
      ]
    },
    {
      t: 'dam',
      type: 'gravity',
      path: [[46.84,30.42],[72.16,-35.42]],
      down: [200,40],
      y: -7,
      h: 1,
      walk: 1.1,
      batter: 0.001,
      parapet: false,
      cut: false,
      color: '8a867c',
      road: '8a867c',
      near: 1,
      houses: [
        {
          at: 4.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 10.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 16.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 22.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 28.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 34.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 40.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 46.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 52.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 58.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        },
        {
          at: 64.45,
          w: 0.4,
          d: 7.800000000000001,
          out: 0.001,
          h: 7.8,
          drop: -7.4,
          color: 'a9a393',
          roofColor: 'a9a393',
          windows: false
        }
      ]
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
