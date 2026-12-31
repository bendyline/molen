// Tono Dam: Tono: a two-kilometre low earth ridge in dry grass with a dirt track on top, bending at its southern end. The line is mapped; height, slopes and colors are estimated. No spillway is mapped, so none is drawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tono_dam',
  title: 'Tono Dam',
  anchor: [-1.14819383,10.8720216],
  heading: -62.5,
  description: 'Tono: a two-kilometre low earth ridge in dry grass with a dirt track on top, bending at its southern end. The line is mapped; height, slopes and colors are estimated. No spillway is mapped, so none is drawn.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -1276.8,
    z: -152.9,
    step: 41,
    nx: 58,
    h: [4,0.1,0.1,4.6,8.4,-2.4,-2.9,-3.5,-3.8,-4,-4,-3.9,-3.8,-3.6,-3.4,-3.1,-2.8,-2.8,-3.1,-3.5,-4,-4.2,-4.3,-4.2,-4,-3.6,-3.3,-3.1,-3,-3.1,-3.3,-3.6,-3.7,-3.7,-3.7,-3.7,-3.7,-3.7,-3.7,-3.7,-3.7,-3.8,-3.9,-3.9,-3.9,-3.9,-3.9,-3.9,-4,-4,-3.9,-3.9,-3.7,-3.7,-3.7,-3.7,-3.4,-2.6,3.5,1.2,1.2,1.2,2.1,0.8,-2.8,-3.3,-3.7,-3.9,-4,-3.9,-3.8,-3.5,-3.2,-3,-2.8,-2.9,-3.2,-3.8,-4.3,-4.6,-4.8,-4.7,-4.3,-3.9,-3.6,-3.3,-3.2,-3.4,-3.7,-3.9,-4,-4,-3.9,-3.9,-3.7,-3.7,-3.6,-3.6,-3.7,-3.9,-4,-4,-4,-3.9,-3.9,-3.9,-3.9,-3.9,-3.7,-3.7,-3.6,-3.6,-3.6,-3.2,-2.6,0.2,-0.9,-7.5,-11,-1.4,-2,-3.4,-2.8,-2.2,-0.6,-4,-4,-4,-3.8,-3.7,-3.5,-3.3,-3.3,-3.4,-3.9,-4.3,-5,-5.3,-5.4,-5.2,-4.9,-4.4,-4,-3.8,-3.9,-4.1,-4.4,-4.6,-4.6,-2.4,-2.6,-4,-3,-3.6,-3.7,-3.8,-3.9,-4,-4.2,-4.2,-4.1,-4,-3.9,-3.9,-3.7,-3.6,-3.6,-3.4,-3.3,-3.3,-3.1,-2.7,-0.9,2.2,-3.3,-7.8,-11.1,-9.1,-6.9,-5.7,-2.2,-2.8,-0.6,-0.9,-3.4,-3.4,-4.2,-1.3,-0.9,1.5,-4.1,-4.5,-2.2,-3.6,-2.8,-6.2,-6.2,-2.2,-2.4,-2.3,-2.5,-3,-4.8,0.1,-5.4,-3.5,-2.8,-0.2,-1,-0.2,-1.7,-2.1,-3.5,-1.5,-4.4,-2.8,-3.2,-4.6,-4.4,-2.6,-3.9,-2.3,-0.4,-0.8,-3.1,-3.1,-3,-2,-2.6,-2.3,0,2,-5.7,-8,-11.1,-8.8,-6.9,-5.6,-2,-3.7,-7.4,-5.4,-3.6,-4.3,-3.1,-0.7,-0.7,0.2,0,-1.9,-3.2,-5.7,-3.8,-3.5,-4.2,-4.5,-4.4,-3.4,-5.1,-5.6,-3.4,-1.4,-0.7,-0.5,-3.2,-4,-3.5,-1.4,-2.5,-2.1,-3,-4.8,-3.1,-2.8,-2.4,-2.1,-3.1,-2.1,-1.6,0.3,-1.3,-1.9,0,0.3,-0.9,-0.4,-0.9,-1,1,2.1,-10.9,-10.2,-10.6,-6.9,-6.3,-5.5,-3.3,-5.1,-7.8,-8.3,-8.8,-9.1,-6.9,-4.9,-5.2,-4.4,-7.3,-10,-12,-13.3,-15.1,-12.9,-7.5,-8.1,-11.5,-12.3,-11.5,-12,-11,-12.1,-13.2,-13.9,-12.7,-13.9,-13.5,-11.4,-13,-11,-9.1,-9.5,-9.7,-9.9,-6.3,-5.7,-7.5,-6.9,-6.1,-5.4,-7.1,-5.8,-2.6,-2.5,-2.8,-2.8,-2.9,-2.7,0.7,1.2,-5.6,-9.7,-10,-5,-3.4,-2.8,-2.8,-4.5,-6.1,-6.9,-8,-10.4,-9.1,-6.7,-5.4,-2.2,-7.3,-10.9,-10.4,-11.1,-15.9,-13.9,-7.4,-8.7,-12.1,-13.4,-13.5,-12.4,-10,-11.5,-12.5,-13.9,-12.3,-13.9,-13.3,-11.3,-13.1,-10.8,-9.1,-9.4,-9.7,-9.7,-6.1,-5.8,-7.5,-7.4,-7.1,-5.9,-7.2,-5.9,-2.9,-0.2,-2.6,-3,-2.8,-2.7,1.2,2.3]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'embankment',
      path: [[1021.4,15.1],[-823,23.7],[-929.3,10.2],[-1257.2,-104.3]],
      down: [-123.9,628.2],
      y: 1,
      h: 17,
      walk: 7,
      batter: 2.5,
      up: 2.5,
      parapet: false,
      color: '998b63',
      upColor: '8b857a',
      road: 'ae9674',
      fine: true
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
