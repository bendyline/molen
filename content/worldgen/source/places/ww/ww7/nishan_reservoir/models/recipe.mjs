// Nishan Reservoir: Nishan Reservoir: a long, straight, low earth bank with a grassed outer face, a stone-grey lake face and a road along the top. The line is mapped; height, slopes and colors are estimated. No spillway or outlet is mapped, so none is drawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nishan_reservoir',
  title: 'Nishan Reservoir',
  anchor: [117.19385979,35.48765192],
  heading: 119,
  description: 'Nishan Reservoir: a long, straight, low earth bank with a grassed outer face, a stone-grey lake face and a road along the top. The line is mapped; height, slopes and colors are estimated. No spillway or outlet is mapped, so none is drawn.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -344,
    z: -22.2,
    step: 30,
    nx: 57,
    h: [1,1,1,0.5,-1.2,-2.1,-1.8,-2.5,-1.3,-0.9,-6,-4,-3.1,-2.9,-4.1,-7,-5.2,-5,-0.9,-2.8,-2.3,-1.4,-2.1,-3,-1.5,-2,-0.7,-1.2,-0.6,-2.3,-1.3,-2.8,-3.6,-4.9,-3.1,-2.6,-4.3,-6,-4.5,-2.6,-2.3,-1.6,-2.6,-3,-2.8,-2.4,-2.8,-2.7,-2.2,-2.1,-0.2,1.8,1.7,1.4,3.2,4.7,5.6,2.7,2.7,3.7,3.1,2.2,1.6,2.2,2.5,2.3,2.2,1.6,1.1,0.2,0.9,0.8,0.8,0.3,-0.3,1.5,0.2,-1.7,-1.6,-0.7,-1,-0.8,-0.3,-0.3,-0.1,0.9,0.6,-0.2,0,-0.7,-0.7,-0.5,-1,-1.8,-2.3,-1,-0.3,1,2.9,2.8,1.1,0.2,-0.2,0.8,1,-0.6,0.4,2.5,3.5,2.6,2.3,3.5,5.2,6.1,5,-5.8,-7.4,-8.7,-8.8,-11.4,-12.5,-10.3,-8.2,-8.4,-10.3,-10.8,-9.1,-9.3,-12.9,-12.1,-11.1,-13.5,-15.8,-16.2,-16.4,-17.7,-16.7,-14.1,-13,-14.5,-14.8,-14.7,-13.2,-12.4,-12.2,-13.2,-13.3,-14.1,-14.2,-13.6,-12.2,-13,-14.7,-15.7,-13.9,-10.5,-7.9,-6.3,-2,1.4,0.8,0.8,-0.8,-0.2,2,2.6,2.7,2.7,4.3,6.1,7.7,5.8,-5.8,-7.5,-8.7,-8.8,-11.4,-12.6,-10.3,-8.2,-8.5,-10.3,-10.8,-9.1,-9.3,-12.9,-12.1,-11.1,-13.5,-15.8,-16.2,-16.4,-17.7,-16.7,-14.1,-13,-14.5,-14.8,-14.7,-13.2,-12.4,-12.2,-13.2,-13.3,-14.1,-14.2,-13.6,-12.2,-13,-14.8,-15.7,-13.9,-10.5,-7.9,-6.3,-2,1.3,0,-1.6,-1.8,-0.9,-0.3,1.3,2,2.7,3.4,5.3,8.4]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'embankment',
      path: [[-339.5,16.7],[0.5,11.2],[1305.9,25]],
      down: [290.9,524.8],
      y: 3,
      h: 12,
      walk: 9,
      batter: 2.4,
      up: 2,
      parapet: false,
      color: '7c815a',
      upColor: '98958a',
      road: 'aaa69a',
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
