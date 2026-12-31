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
    z: -37.4,
    step: 6,
    nx: 58,
    h: [11.6,11.1,10.9,10.8,10.8,10.9,11,11,11.1,11.2,11.1,11.1,11.2,11.3,11.4,11.3,11.2,11.1,11.1,11.1,11.2,11.3,11.6,11.8,11.7,11.5,11.3,11.2,11,10.9,10.9,11.1,11.3,11.2,11.2,11.1,11.1,11.1,11.1,11.1,11.2,11.3,11.2,11.1,11.1,11.2,10.9,10.8,10.8,10.8,10.9,11,11.2,11.6,12,12.5,12.8,13.1,11.6,11.1,10.8,10.6,10.5,10.4,10.5,10.6,10.9,10.9,10.8,10.7,10.6,10.6,10.7,10.7,10.9,11,10.9,10.8,10.7,10.7,10.7,10.8,11.1,11.2,11.4,11.2,10.9,10.6,10.4,10.3,10.3,10.4,10.6,10.9,10.9,10.8,10.6,10.5,10.4,10.3,10.3,10.4,10.7,10.6,10.1,9.8,9.6,9.5,9.6,10.2,10.8,11.5,12.1,12.6,12.9,13.2,11.3,10.7,10.5,10.4,10,9.7,9.6,9.5,9.5,9.6,9.7,9.9,10,9.9,9.7,9.6,9.6,9.6,9.6,9.7,9.8,9.9,9.7,9.6,9.6,9.6,9.7,9.7,9.8,9.9,9.8,9.4,9.1,8.9,8.8,8.9,9.1,9.4,9.6,9.8,9.4,9.1,8.9,8.7,8.7,8.6,8.4,8.3,8.3,8.1,8.4,2.8,5,7.3,9.3,11.2,13.1,13.4,10.7,9.8,9.2,8.8,-1.3,-1.6,-1.9,-1.9,-2,-2.1,-2,-1.8,-1.7,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.1,-2,-1.9,-1.9,-2,-2.1,-2.2,-2.4,-2.6,-2.6,-2.4,-2.2,-1.6,-0.5,0.8,2.7,4.9,7.2,9.2,11.2,13.1,13.6,9.9,8.5,4.9,-0.3,-1.3,-1.6,-1.9,-1.9,-2,-2.1,-2,-1.8,-1.7,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.1,-2,-1.9,-1.9,-2,-2.1,-2.2,-2.4,-2.6,-2.6,-2.4,-2.2,-1.7,-0.5,0.7,2.7,4.9,7.2,9.2,11.1,13.3,13.8,9.7,7.6,5.1,-0.3,-1.3,-1.6,-1.9,-1.9,-2,-2.1,-2,-1.8,-1.7,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.1,-2,-1.9,-1.9,-2,-2.1,-2.2,-2.4,-2.6,-2.6,-2.4,-2.2,-1.7,-0.5,0.7,2.6,4.8,7.1,9.2,11.1,13.2,13.9,9.1,6.5,4.3,-0.2,-1.3,-1.6,-1.9,-1.9,-2,-2.1,-2,-1.8,-1.7,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.1,-2,-1.9,-1.9,-2,-2.1,-2.2,-2.4,-2.6,-2.6,-2.4,-2.2,-1.7,-0.6,0.7,2.6,4.8,7.1,9.1,11,13.2,13.7,9.2,5.4,2.6,-0.2,-1.3,-1.6,-1.8,-1.9,-2,-2.1,-2,-1.8,-1.7,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.1,-2,-1.9,-1.9,-2,-2.1,-2.2,-2.4,-2.6,-2.6,-2.4,-2.2,-1.7,-0.6,0.6,2.5,4.7,7,9.1,11,13.1,13.6,9.6,5.3,2.6,-0.1,-1.2,-1.6,-1.8,-1.9,-2,-2.1,-2,-1.8,-1.7,-1.8,-2.1,-2.1,-2.1,-2.3,-2.4,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2.1,-2.3,-2.2,-2.2,-2.2,-2.1,-2,-1.9,-2,-2.2,-2.3,-2.3,-2.4,-2.6,-2.6,-2.4,-2.2,-1.8,-0.6,0.6,2.5,4.7,7,9,11,12.5,13.3,9.8,4.9,2.5,-0.1,-1.2,-1.5,-1.8,-1.9,-2,-2.1,-2,-1.8,-1.7,-1.8,-2,-2,-2.2,-2.3,-2.5,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.1,-2.1,-2.1,-2,-2,-2,-2.1,-2.2,-2.2,-2.2,-2.2,-2.1,-2,-1.9,-1.8,-1.9,-1.9,-2,-2.3,-2.5,-2.8,-2.5,-2.3,-1.8,-0.7,0.5,2.4,4.5,6.7,8.7,10.7,12.1,13]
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
          at: 136,
          w: 264,
          bays: 18,
          gate: 8,
          pier: 3.4,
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
      walk: 1,
      batter: 0.001,
      parapet: false,
      cut: false,
      near: 1,
      color: '8d8878',
      road: '8d8878',
      houses: [
        { at: 286, out: 0.001, w: 1.8, d: 1.8, h: 19, drop: -3, color: 'b9a06a', roofColor: 'a8966a', windows: false },
        { at: 322, out: 0.001, w: 1.8, d: 1.8, h: 19, drop: -3, color: 'b9a06a', roofColor: 'a8966a', windows: false },
        { at: 304, out: 0.001, w: 40, d: 3.4, h: 21.2, drop: -18.6, color: 'b9a06a', roofColor: 'a8966a', windows: false }
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
