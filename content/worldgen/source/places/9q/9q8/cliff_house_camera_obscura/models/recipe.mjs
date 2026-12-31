// The Camera Obscura at Cliff House: The Giant Camera at Cliff House in San Francisco: a small cream hut built as a box camera, with chamfered corners, blue stripes, black round knobs either side of its open blue doorway, a sign board and a round turret with a pointed cap for the lens.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cliff_house_camera_obscura',
  title: 'The Camera Obscura at Cliff House',
  anchor: [-122.51423299,37.77825746],
  heading: -71.565,
  description: 'The Giant Camera at Cliff House in San Francisco: a small cream hut built as a box camera, with chamfered corners, blue stripes, black round knobs either side of its open blue doorway, a sign board and a round turret with a pointed cap for the lens.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'e6d9ae', trim: 'f0ead2', roof: '6d685c', base: 'b9ae8a', glass: '243039', door: '6b9ccc' },
  mat: { wall: 'wood_painted_lap', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-3.3,3.2],[2.7,3.2],[2.7,-3.2],[-3.3,-3.2],[-4.2,-2],[-4.2,2]] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[2.7,3.2],[3.5,3.2],[3.5,1.3],[2.7,1.3]] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[2.7,-1.3],[3.5,-1.3],[3.5,-3.2],[2.7,-3.2]] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.1,0,0.7999999999999998,2.6,0] },
      y: 2.75,
      h: 0.55,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-0.4,0,1.55,16,0] },
      y: 3.35,
      h: 1.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-0.4,0,1.25,16,0] },
      y: 4.85,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-0.4,0,1.15,8,22.5] },
      y: 5.75,
      h: 0.12,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 1.25, over: 0.1, color: '6d685c' }
    }
  ],
  parts: [
    { t: 'turned', at: [-0.4,0], color: '5f9bd0', layers: [[4.55,1.85],[4.95,1.85]] },
    { t: 'box', at: [2.74,0,0], size: [0.06,2.7,2.6], color: '6b9ccc' },
    { t: 'box', at: [2.86,0,0], size: [0.2,1.1,2.5], color: '5688bd' },
    { t: 'box', at: [2.8,1.3,-0.45], size: [0.06,1.1,0.8], slot: 'glass' },
    { t: 'box', at: [3.95,0.07499999999999996,-1.42], size: [0.9,2.65,0.1], color: 'f0ead2' },
    { t: 'box', at: [3.95,0.34999999999999987,-1.48], size: [0.55,2.1,0.04], slot: 'glass', bars: false },
    { t: 'box', at: [3.95,0.07499999999999996,1.42], size: [0.9,2.65,0.1], color: 'f0ead2' },
    { t: 'box', at: [3.95,0.34999999999999987,1.48], size: [0.55,2.1,0.04], slot: 'glass', bars: false },
    {
      t: 'sheet',
      color: '1d1e20',
      faces: [
        [[3.62,1.75,-2.96],[3.62,2.0025710653609594,-2.9097604914574493],[3.62,2.216690475583121,-2.7666904755831214],[3.62,2.3597604914574495,-2.5525710653609592],[3.62,2.41,-2.3],[3.62,2.3597604914574495,-2.0474289346390404],[3.62,2.2166904755831216,-1.8333095244168784],[3.62,2.0025710653609594,-1.6902395085425506],[3.62,1.75,-1.6399999999999997],[3.62,1.4974289346390408,-1.6902395085425503],[3.62,1.2833095244168786,-1.8333095244168782],[3.62,1.140239508542551,-2.04742893463904],[3.62,1.0899999999999999,-2.3],[3.62,1.140239508542551,-2.5525710653609592],[3.62,1.2833095244168784,-2.766690475583121],[3.62,1.4974289346390404,-2.909760491457449]]
      ]
    },
    {
      t: 'sheet',
      color: '1d1e20',
      faces: [
        [[3.62,1.75,1.6399999999999997],[3.62,2.0025710653609594,1.6902395085425506],[3.62,2.216690475583121,1.8333095244168784],[3.62,2.3597604914574495,2.0474289346390404],[3.62,2.41,2.3],[3.62,2.3597604914574495,2.5525710653609592],[3.62,2.2166904755831216,2.766690475583121],[3.62,2.0025710653609594,2.9097604914574493],[3.62,1.75,2.96],[3.62,1.4974289346390408,2.9097604914574493],[3.62,1.2833095244168786,2.7666904755831214],[3.62,1.140239508542551,2.5525710653609597],[3.62,1.0899999999999999,2.3],[3.62,1.140239508542551,2.0474289346390404],[3.62,1.2833095244168784,1.8333095244168787],[3.62,1.4974289346390404,1.6902395085425508]]
      ]
    },
    { t: 'box', at: [3.53,1.48,-2.25], size: [0.08,0.14,1.9], color: '2c3440' },
    { t: 'box', at: [3.53,1.48,2.25], size: [0.08,0.14,1.9], color: '2c3440' },
    { t: 'box', at: [-0.3,1.48,-3.23], size: [6,0.14,0.08], color: '2c3440' },
    { t: 'box', at: [-0.3,1.48,3.23], size: [6,0.14,0.08], color: '2c3440' },
    { t: 'box', at: [3.53,1.6800000000000002,-2.25], size: [0.08,0.24,1.9], color: '5f9bd0' },
    { t: 'box', at: [3.53,1.6800000000000002,2.25], size: [0.08,0.24,1.9], color: '5f9bd0' },
    { t: 'box', at: [-0.3,1.6800000000000002,-3.23], size: [6,0.24,0.08], color: '5f9bd0' },
    { t: 'box', at: [-0.3,1.6800000000000002,3.23], size: [6,0.24,0.08], color: '5f9bd0' },
    { t: 'box', at: [3.53,1.9999999999999998,-2.25], size: [0.08,0.1,1.9], color: '2c3440' },
    { t: 'box', at: [3.53,1.9999999999999998,2.25], size: [0.08,0.1,1.9], color: '2c3440' },
    { t: 'box', at: [-0.3,1.9999999999999998,-3.23], size: [6,0.1,0.08], color: '2c3440' },
    { t: 'box', at: [-0.3,1.9999999999999998,3.23], size: [6,0.1,0.08], color: '2c3440' },
    { t: 'box', at: [3.75,3.05,0], size: [0.14,1.1,3], color: '1f2022' },
    { t: 'sign', at: [3.9,0], deg: -90, y: 3.7, h: 0.28, text: 'CAMERA OBSCURA', color: 'eeeae0', w: 2.7 },
    { t: 'sign', at: [3.9,0], deg: -90, y: 3.27, h: 0.17, text: 'HOLOGRAPH GALLERY', color: 'eeeae0', w: 2.5 }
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
