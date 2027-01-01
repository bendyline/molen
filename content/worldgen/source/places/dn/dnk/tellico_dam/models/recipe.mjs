// Tellico Dam: Tellico Dam: a short concrete wall with three gated spillway bays between heavy sloping piers. The long earth dam that joins it on the right stands in the terrain and is not part of the model.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tellico_dam',
  title: 'Tellico Dam',
  anchor: [-84.25971134,35.77785213],
  heading: 16,
  description: 'Tellico Dam: a short concrete wall with three gated spillway bays between heavy sloping piers. The long earth dam that joins it on the right stands in the terrain and is not part of the model.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -70,
    z: -10.5,
    step: 6,
    nx: 29,
    h: [8.6,8.5,7.1,4.6,0.2,-8,-11.8,-11.6,-9.4,-9.7,-9.6,-9.5,-9.8,-9.6,-9.5,-12,-11.1,-10.3,-8.2,-6.2,-4.2,-2.3,-0.3,1.2,2.9,4.9,6.5,7.3,7.5,8.8,8.8,7.7,4.2,-2.1,-4,-3.4,-3.2,-6.2,-5.9,-5.2,-6,-5.9,-5.4,-6.1,-3.7,-3.1,-4,-3.3,-2.8,-3.2,-1.8,0.5,1.3,3.5,5.8,8.2,9.9,10.2,9.6,7.4,7.4,3.9,3,2.6,2.8,2.6,2.1,2.4,1.9,2.3,2.5,2,2,2.8,2.5,2.8,2.9,2.5,2.7,2.9,2.7,3.1,3.8,5.8,7.4,10.3,10.7,10.5,7.4,7.4,5.9,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,5.4,5.4,3.5,3.5,3.5,3.5,4.2,5.7,8.5,8.8,13.2,7.4,7.4,6.9,3.5,3.5,5.5,4.8,4.5,4.5,4.9,5.5,6.3,7.2,6.5,5.7,5.1,5.3,5.4,5.4,5.4,5.4,3.5,3.5,3.5,4.2,5.7,6,6.1]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[-66,1],[-2,1],[90,1]],
      down: [-2,-100],
      y: 9.9,
      h: 39,
      walk: 8,
      batter: 0.12,
      color: 'a5a195',
      block: 12,
      parapet: { h: 1.2, t: 0.25, color: '6f7672' },
      spill: [
        {
          at: 64,
          w: 46,
          bays: 3,
          rise: 0.25,
          gate: 13,
          pier: 3,
          gates: true,
          gateColor: '565a58',
          pierColor: 'bdb8aa',
          nose: 4,
          wall: 7,
          flow: true,
          bridge: true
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
