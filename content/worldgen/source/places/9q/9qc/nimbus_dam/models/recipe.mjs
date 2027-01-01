// The Gate Between Two Rivers: Nimbus: a long low row of eighteen gates between heavy pale concrete piers that slope down into the river, with a road deck across them and the powerhouse with its tan gantry crane at the north end. Gate and crane sizes are estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nimbus_dam',
  title: 'The Gate Between Two Rivers',
  anchor: [-121.22,38.6361],
  heading: 74,
  description: 'Nimbus: a long low row of eighteen gates between heavy pale concrete piers that slope down into the river, with a road deck across them and the powerhouse with its tan gantry crane at the north end. Gate and crane sizes are estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -175.5,
    z: -36.8,
    step: 6,
    nx: 58,
    h: [11.5,10.4,10.4,10.4,10.4,10.4,10.4,11,11.1,11.1,11.1,11.1,11.1,11.2,11.4,11.3,11.2,11.1,11.1,11.1,11.1,11.3,11.5,11.8,11.8,11.6,11.4,11.2,11,10.9,10.9,11,11.3,11.2,11.2,11.1,11.1,11.1,11.1,11.1,11.2,11.3,11.2,11.1,11.1,11.1,10.8,10.7,10.7,10.7,10.8,11,11.2,10.4,10.4,10.6,12.5,13.1,12.6,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.8,10.9,10.7,10.7,10.6,10.5,10.6,10.6,10.8,10.9,10.9,10.7,10.6,10.6,10.6,10.7,10.9,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.4,10.5,10.7,10.4,10.4,10.6,12.5,13.2,13.9,10.4,10.4,10.4,10.4,10.3,10.2,10.3,10.4,10.4,10.1,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,6.2,6.2,6.2,6.2,6.2,13.8,13.9,4.4,1.7,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,13.8,13.8,13.8,13.8,13.8,13.9,13.9,4.4,1.7,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0,0,-0.1,0,0,-0.4,-0.5,-0.3,-0.3,-0.7,-0.9,0.5,13,13.1,13,13.3,13.7,13.8,13.9,13.9,13.9,0.5,0.5,0.3,0.5,0.4,0.4,0.3,-0.1,-0.1,-0.1,-0.1,-0.6,-0.6,-0.6,-0.5,-0.7,-1.1,-1.1,-1,-1,-1.4,-1.4,-1.4,-1.5,-1.5,-1.7,-1.8,-1.8,-1.8,-2,-2,-2.1,-2.1,-2.1,-2.2,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.4,-2.5,-2.6,-2.7,-2.8,-2.9,-3,11,11.2,11.3,11.2,12.5,13.6,13.8,9.4,5.8,3.6,-2.9,-3,-3.1,-3.2,-3.3,-3.3,-3.4,-3.5,-3.6,-3.7,-3.8,-3.9,-3.9,-4,-4.1,-4.2,-4.3,-4.4,-4.5,-4.5,-4.6,-4.7,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-0.5,8.8,8.8,8.9,9.3,11.1,13.2,13.8,8.9,5.1,1.7,-2.1,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-0.9,7.7,7.7,8.1,8.3,9.7,13.2,13.8,8.8,5,1.7,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-1.7,4.4,6.1,7.7,8.1,9.5,13.2,13.9,9,5.2,1.8,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-0.6,3.4,7.1,8.1,9.5,13.2]
  }
};

const design = {
  masses: [
    {
      h: 14,
      floors: 2,
      face: { style: 'slits', bay: 6, w: 1.6 },
      roof: { type: 'flat', parapet: 1, color: '8a877c' },
      color: 'aaa38f',
      of: { ring: [[-166.9,-1.1],[-117.7,-2],[-117.8,-24.7],[-167.4,-23.6]] }
    }
  ],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[159.4,-26.1],[-171.4,-19]],
      down: [-7.1,206],
      y: 15,
      h: 20,
      walk: 9,
      batter: 1.5,
      color: '8d8878',
      road: '9e998a',
      spill: [
        {
          at: 152.4,
          w: 249,
          bays: 18,
          gate: 8,
          pier: 3,
          color: '6f6b5f',
          pierColor: 'b3ab94',
          gateColor: '606a66',
          rise: 0.6,
          deck: 7,
          chute: false
        }
      ]
    },
    {
      t: 'dam',
      type: 'gravity',
      path: [[159.4,-26.1],[-171.4,-19]],
      down: [-7.1,206],
      y: 9,
      h: 1,
      walk: 0.8,
      batter: 0.001,
      parapet: false,
      cut: false,
      color: '8a867c',
      road: '8a867c',
      near: 1,
      houses: [
        {
          at: 323.5,
          w: 3.9999999999999996,
          d: 1,
          out: -4,
          h: 25.5,
          drop: -3,
          color: 'b9a06a',
          roofColor: 'b9a06a',
          windows: false
        },
        {
          at: 323.5,
          w: 3.9999999999999996,
          d: 1,
          out: 19.5,
          h: 25.5,
          drop: -3,
          color: 'b9a06a',
          roofColor: 'b9a06a',
          windows: false
        },
        { at: 323.5, w: 4.4, d: 26.4, out: 8, h: 27.9, drop: -25.5, color: 'b9a06a', roofColor: 'a8966a', windows: false }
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
