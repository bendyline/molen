// Anaconda Smelter Stack: The Anaconda Smelter Stack above Anaconda, Montana: a tapered round brick chimney about 178 m tall on an eight-sided brick base, darkening to black at the top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'anaconda_smelter_stack',
  title: 'Anaconda Smelter Stack',
  anchor: [-112.913779,46.110025],
  heading: -0.396471,
  description: 'The Anaconda Smelter Stack above Anaconda, Montana: a tapered round brick chimney about 178 m tall on an eight-sided brick base, darkening to black at the top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.83,-6.47],[-14.84,4.76],[-7.3,14.17],[5.89,15.16],[14.93,6.2],[14.92,-4.55],[7.38,-15.09],[-5.32,-15.38]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: '5b4a43', trim: '40332e', roof: '2b2726', base: '5b4a43' },
  mat: { wall: 'brick' },
  masses: [{"of":"plan","h":1.2,"face":"blank","base":false,"cornice":"none","roof":{"type":"flat"}}],
  parts: [
    { t: 'prism', of: 'plan', h: 30, inset: 2.2, color: '5b4a43' },
    { t: 'turned', at: [0,0], layers: [[30,13.4],[31.6,13.4],[31.7,12.5]], color: '40332e' },
    { t: 'turned', at: [0,0], layers: [[31.7,12.4],[90,11.2],[152,10]], color: '5b4a43' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[152,10],[174,9.6],[175,10.1],[178.3,10.1],[178.3,8.4],[172,8.4]],
      color: '2b2726'
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[55,11.984000000000002],[55.7,12.134],[56.4,11.914000000000001]],
      color: '40332e'
    },
    { t: 'turned', at: [0,0], layers: [[82,11.444],[82.7,11.594],[83.4,11.374]], color: '40332e' },
    { t: 'turned', at: [0,0], layers: [[110,10.884],[110.7,11.033999999999999],[111.4,10.814]], color: '40332e' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[138,10.324000000000002],[138.7,10.474],[139.4,10.254000000000001]],
      color: '40332e'
    }
  ],
  bury: 1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
