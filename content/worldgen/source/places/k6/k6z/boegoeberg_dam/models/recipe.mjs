// Boegoeberg Dam: Boegoeberg: a long, low, narrow stone-coloured wall running straight across the Orange River valley and bending at its southern end, divided by upright joints. The line is mapped; height, width, joints and color are estimated. No photograph or record shows where its sluices or overflow are, so none are drawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boegoeberg_dam',
  title: 'Boegoeberg Dam',
  anchor: [22.20355973,-29.04299617],
  heading: -53,
  description: 'Boegoeberg: a long, low, narrow stone-coloured wall running straight across the Orange River valley and bending at its southern end, divided by upright joints. The line is mapped; height, width, joints and color are estimated. No photograph or record shows where its sluices or overflow are, so none are drawn.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -395.8,
    z: -247.3,
    step: 11,
    nx: 58,
    h: [2.8,-5.6,-6.8,-7.2,-7.1,-7.1,-7.5,-8.3,-9.2,-9.8,-10.2,-10.5,-10.3,-9.6,-9.5,-9.5,-9.5,-9.5,-9.5,-9.5,-9.9,-10.2,-9.8,-9.2,-8.4,-7.5,-7.5,-7.5,-7.4,-8.2,-9.2,-9.9,-9.4,-6.9,-6,-6.4,-8.1,-10.5,-10.5,-10.4,-9.9,-9.5,-9.5,-9.5,-9.5,-9.9,-9.9,-9.2,-9.1,-9.3,-8.9,-8.4,-7.4,-6.5,-5.7,-4.5,5.9,9,3.3,1.9,0.9,-0.3,-1.7,-2.5,-7.5,-8.4,-9.2,-9.8,-10.2,-10.5,-10.3,-9.5,-9.5,-9.5,-9.5,-9.5,-9.5,-9.5,-10,-10.2,-9.7,-9.1,-8.3,-7.5,-7.5,-7.5,-7.4,-8.3,-9.2,-9.9,-9.3,-6.8,-6,-6.4,-8.2,-10.5,-10.5,-10.4,-9.9,-9.5,-9.5,-9.6,-9.5,-9.9,-9.9,-9.2,-9.1,-9.3,-8.8,-8.4,-7.3,-6.5,-5.6,-4.5,7.1,10.3,4.7,3.5,2.4,1.3,0.6,-0.2,-0.4,-0.2,-0.8,-1.6,-1.9,-1.5,-0.2,0.9,1.7,2.5,1.6,0.1,-0.6,-0.5,-0.4,-0.3,-0.1,-0.1,0,0.1,0.1,0.1,0,0,-0.2,-0.3,-0.3,-0.5,-0.6,-6.5,-8.4,-10.5,-10.5,-10.4,-9.8,-9.5,-9.5,-9.6,-9.5,-10,-9.9,-9.1,-9.1,-9.3,-8.8,-8.3,-7.3,-6.4,-5.6,-4.4,7.6,11,6.1,5.2,3.7,3,2.3,1.7,1.8,1.4,0.7,0.1,-0.2,0.4,1.2,2.1,2.2,1.2,0,-0.1,0,0.1,0.3,0.4,0.5,0.5,0.6,0.6,0.6,0.5,0.5,0.4,0.2,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.6,-0.6,-0.5,-0.1,0.9,1.5,1.5,1.5,1.5,1.8,2.4,3.1,3.9,4.1,3.6,-6.4,-5.5,-4.4,7.2,11,7,5.6,4.3,3.7,3.1,2.8,2.7,2.6,1.9,1.3,1,1,1.9,2.6,1.7,0.3,0.3,0.5,0.6,0.7,0.9,0.9,1,1.1,1.1,1.1,1,1,0.9,0.7,0.6,0.5,0.4,0.2,0,-0.1,-0.2,-0.3,-0.3,-0.4,-0.3,-0.1,0.4,1.2,1.5,1.5,1.6,2,2.7,3.4,4.2,5.1,4.4,3.6,4.3,5.5,7.9,11.2]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[218.3,-212.1],[-90.5,-229.8],[-318.9,-235.5],[-391.7,-240.7]],
      down: [-133,-425.7],
      y: 3,
      h: 12,
      walk: 3.5,
      batter: 0.35,
      block: 9,
      color: '9a8f7c',
      road: 'a89f8d',
      parapet: false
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
