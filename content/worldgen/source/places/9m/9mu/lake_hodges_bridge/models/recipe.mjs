// Lake Hodges Bridge: Lake Hodges Bridge: the low I-15 crossing, two wide concrete roadways with solid barriers on rows of round columns. The one photograph shows it only from far off: bent spacing, column count and girder depth are estimates. The second picture in the set shows another, railway bridge and was not used.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lake_hodges_bridge',
  title: 'Lake Hodges Bridge',
  anchor: [-117.06999464,33.05909669],
  heading: 108.27031,
  description: 'Lake Hodges Bridge: the low I-15 crossing, two wide concrete roadways with solid barriers on rows of round columns. The one photograph shows it only from far off: bent spacing, column count and girder depth are estimates. The second picture in the set shows another, railway bridge and was not used.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: 'b0aa9d', wall: 'b0aa9d', trim: 'c9c5ba' },
  mat: { base: 'concrete_plain', wall: 'concrete_plain', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-110.048,0,-13.6],[0.641,0,-16.444],[110.048,0,-13.6]],
      w: 24.4,
      thick: 0.35,
      lanes: 5,
      color: 'bdb8ab',
      deck: '6b6a67',
      girders: { n: 4, h: 1.45, w: 1.2, in: 1.6, color: 'aaa497' },
      parapet: { style: 'solid', h: 0.95, t: 0.4, color: 'c9c5ba' }
    },
    { t: 'turned', at: [-88,-21.67], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-88,-14.17], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-88,-6.67], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [-88,-2.95,-14.17], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [-66,-22.23], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-66,-14.73], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-66,-7.23], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [-66,-2.95,-14.73], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [-44,-22.8], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-44,-15.3], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-44,-7.8], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [-44,-2.95,-15.3], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [-22,-23.36], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-22,-15.86], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-22,-8.36], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [-22,-2.95,-15.86], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [0,-23.93], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [0,-16.43], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [0,-8.93], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [0,-2.95,-16.43], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [22,-23.39], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [22,-15.89], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [22,-8.39], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [22,-2.95,-15.89], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [44,-22.82], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [44,-15.32], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [44,-7.82], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [44,-2.95,-15.32], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [66,-22.25], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [66,-14.75], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [66,-7.25], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [66,-2.95,-14.75], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [88,-21.67], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [88,-14.17], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [88,-6.67], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [88,-2.95,-14.17], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    {
      t: 'deck',
      path: [[-110.048,0,13.6],[0.641,0,10.756],[110.048,0,13.6]],
      w: 24.4,
      thick: 0.35,
      lanes: 5,
      color: 'bdb8ab',
      deck: '6b6a67',
      girders: { n: 4, h: 1.45, w: 1.2, in: 1.6, color: 'aaa497' },
      parapet: { style: 'solid', h: 0.95, t: 0.4, color: 'c9c5ba' }
    },
    { t: 'turned', at: [-88,5.53], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-88,13.03], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-88,20.53], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [-88,-2.95,13.03], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [-66,4.97], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-66,12.47], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-66,19.97], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [-66,-2.95,12.47], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [-44,4.4], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-44,11.9], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [-44,19.4], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [-44,-2.95,11.9], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [-22,3.84], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-22,11.34], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [-22,18.84], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [-22,-2.95,11.34], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [0,3.27], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [0,10.77], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [0,18.27], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [0,-2.95,10.77], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [22,3.81], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [22,11.31], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [22,18.81], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [22,-2.95,11.31], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [44,4.38], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [44,11.88], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [44,19.38], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [44,-2.95,11.88], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [66,4.95], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [66,12.45], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'turned', at: [66,19.95], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d', near: 1 },
    { t: 'box', at: [66,-2.95,12.45], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    { t: 'turned', at: [88,5.53], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [88,13.03], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'turned', at: [88,20.53], layers: [[-8,0.75],[-2.9,0.75]], color: 'b0aa9d' },
    { t: 'box', at: [88,-2.95,13.03], size: [1.9,1.15,19], deg: 0, color: 'b4aea1' },
    {
      t: 'deck',
      path: [[-110.048,0,0],[0.641,0,-2.844],[110.048,0,0]],
      w: 2.9,
      thick: 0.28,
      color: 'bdb8ab',
      deck: 'a9a498',
      parapet: false
    },
    {
      t: 'deck',
      path: [[-110.048,0.02,0],[0.641,0.02,-2.844],[110.048,0.02,0]],
      w: 0.7,
      thick: 0.02,
      color: 'c9c5ba',
      deck: 'c9c5ba',
      parapet: { style: 'solid', h: 0.85, t: 0.3, color: 'c9c5ba' },
      near: 1
    },
    { t: 'box', at: [-108.5,-7.4,0], size: [3,7,53], deg: 0, color: 'a49e91' },
    { t: 'box', at: [108.5,-7.4,0], size: [3,7,53], deg: 0, color: 'a49e91' }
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
